// src/components/Display.jsx
import { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { SpotifyContext } from '../context/SpotifyContext.jsx';
import { PlayerContext } from '../context/PlayerContext.jsx';
import { assets } from '../assets/assets';
import ColorThief from 'colorthief';

// Debounce function to prevent rapid hover updates
const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

const Display = ({ setHoverColor, hoverColor }) => {
  const { id } = useParams();
  const location = useLocation();
  const { token, fetchWithTokenRefresh } = useContext(SpotifyContext);
  const { playTrack } = useContext(PlayerContext);
  const [data, setData] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const imgRefs = useRef({});
  const albumImgRef = useRef();
  const bgRef = useRef(null);

  useEffect(() => {
    if (!token) {
      setError('Please log in to view content');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        console.log('Display: Fetching data for', id ? `album ${id}` : 'new releases');
        const endpoint = id
          ? `https://api.spotify.com/v1/albums/${id}`
          : 'https://api.spotify.com/v1/browse/new-releases?limit=10';
        const response = await fetchWithTokenRefresh(endpoint);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`Failed to fetch ${id ? 'album' : 'new releases'}: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }
        const result = await response.json();
        console.log('Display: Fetched data:', id ? result : result.albums?.items);
        setData(id ? result : result.albums?.items || []);

        if (id) {
          setTracks(result.tracks?.items || []);
        }
        setLoading(false);
      } catch (err) {
        console.error('Display: Fetch error:', err.message);
        setError(err.message);
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token, fetchWithTokenRefresh]);

  useEffect(() => {
    if (id && data && albumImgRef.current && bgRef.current) {
      const colorThief = new ColorThief();
      const img = albumImgRef.current;
      img.crossOrigin = 'Anonymous';
      if (img.complete) {
        try {
          const [r, g, b] = colorThief.getColor(img);
          const newColor = `rgb(${r}, ${g}, ${b})`;
          console.log('Display: Album color extracted:', newColor);
          setHoverColor(newColor);
          bgRef.current.style.backgroundColor = newColor;
        } catch (error) {
          console.error('Display: Error extracting album color:', error);
          setHoverColor('#121212');
          bgRef.current.style.backgroundColor = '#121212';
        }
      } else {
        img.onload = () => {
          try {
            const [r, g, b] = colorThief.getColor(img);
            const newColor = `rgb(${r}, ${g}, ${b})`;
            console.log('Display: Album color extracted (onload):', newColor);
            setHoverColor(newColor);
            bgRef.current.style.backgroundColor = newColor;
          } catch (error) {
            console.error('Display: Error extracting album color (onload):', error);
            setHoverColor('#121212');
            bgRef.current.style.backgroundColor = '#121212';
          }
        };
      }
    }
  }, [id, data, setHoverColor]);

  const handleMouseEnter = debounce((index, img) => {
    if (!id) {
      const colorThief = new ColorThief();
      try {
        img.crossOrigin = 'Anonymous';
        if (img.complete) {
          const [r, g, b] = colorThief.getColor(img);
          const newColor = `rgb(${r}, ${g}, ${b})`;
          console.log('Display: Album color extracted:', newColor);
          setHoverColor(newColor);
          if (bgRef.current) {
            bgRef.current.style.backgroundColor = newColor;
          }
        } else {
          img.onload = () => {
            const [r, g, b] = colorThief.getColor(img);
            const newColor = `rgb(${r}, ${g}, ${b})`;
            console.log('Display: Album color extracted (onload):', newColor);
            setHoverColor(newColor);
            if (bgRef.current) {
              bgRef.current.style.backgroundColor = newColor;
            }
          };
        }
      } catch (error) {
        console.error('Display: Error extracting album color:', error);
        setHoverColor('#121212');
        if (bgRef.current) {
          bgRef.current.style.backgroundColor = '#121212';
        }
      }
    }
  }, 200);

  const handleMouseLeave = () => {
    console.log('Display: Resetting to default color: #121212');
    setHoverColor('#121212');
    if (bgRef.current) {
      bgRef.current.style.backgroundColor = '#121212';
    }
  };

  if (loading) {
    return <div className="text-white p-4">Loading...</div>;
  }

  if (error) {
    return (
      <div className="text-red-500 p-4">
        Error: {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-4 bg-green-500 text-black px-4 py-2 rounded-full hover:bg-green-600"
        >
          Retry
        </button>
      </div>
    );
  }

  if (id && !data) {
    return <div className="text-white p-4">No album data found for ID: {id}</div>;
  }

  return (
    <div className="flex-1 overflow-y-auto relative">
      <div
        ref={bgRef}
        className="absolute inset-0"
        style={{ backgroundColor: hoverColor, transition: 'background-color 1s ease' }}
      />
      <div
        className="p-8 min-h-[100vh] relative"
        style={{ background: 'linear-gradient(to bottom, transparent 0%, #000000 100%)' }}
      >
        {id ? (
          <>
            <div className="mt-10 flex gap-8 flex-col md:flex-row md:items-end">
              <img
                ref={albumImgRef}
                className="w-48 rounded"
                src={data?.images?.[0]?.url || assets.placeholder}
                alt={data?.name}
              />
              <div className="flex flex-col">
                <p>Album</p>
                <h2 className="text-5xl font-bold mb-4 md:text-7xl">{data?.name || 'Unknown Album'}</h2>
                <h4>{data?.artists?.[0]?.name || 'No artist'}</h4>
                <p className="mt-1">
                  <img className="inline-block w-5" src={assets.spotify_logo} alt="" />
                  <b>Spotify</b> • {data?.total_tracks || 0} songs •{' '}
                  <b>{data?.release_date ? new Date(data.release_date).getFullYear() : 'N/A'}</b>
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 mt-10 mb-4 pl-2 text-[#a7a7a7]">
              <p><b className="mr-4">#</b>Title</p>
              <p>Artist</p>
              <p className="hidden sm:block">Album</p>
              <img className="m-auto w-4" src={assets.clock_icon} alt="" />
            </div>
            <hr />
            {tracks.length > 0 ? (
              tracks.map((track, index) => (
                <div
                  key={track.id}
                  className="grid grid-cols-3 sm:grid-cols-4 gap-2 p-2 items-center text-[#a7a7a7] hover:bg-[#ffffff2b] cursor-pointer"
                  onClick={() => track.uri && playTrack(track.uri)}
                >
                  <p className="text-white">
                    <b className="mr-4 text-[#a7a7a7]">{index + 1}</b>
                    <img
                      className="inline w-10 mr-5"
                      src={data?.images?.[0]?.url || assets.placeholder}
                      alt={track.name || 'Unknown Track'}
                    />
                    {track.name || 'Unknown Track'}
                  </p>
                  <p className="text-[15px]">{track.artists?.[0]?.name || 'Unknown Artist'}</p>
                  <p className="text-[15px] hidden sm:block">{data?.name || 'Unknown Album'}</p>
                  <p className="text-[15px] text-center">
                    {track.duration_ms
                      ? `${Math.floor(track.duration_ms / 60000)}:${String(
                          Math.floor((track.duration_ms % 60000) / 1000)
                        ).padStart(2, '0')}`
                      : 'N/A'}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-white p-4">No tracks found for this album.</p>
            )}
          </>
        ) : (
          <>
            <h2 className="text-3xl font-bold text-white mb-6">New Releases</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {data.length > 0 ? (
                data.map((album, index) => (
                  <Link
                    key={album.id}
                    to={`/album/${album.id}`}
                    className="flex flex-col"
                    onMouseEnter={() => imgRefs.current[index] && handleMouseEnter(index, imgRefs.current[index])}
                    onMouseLeave={handleMouseLeave}
                  >
                    <img
                      ref={(el) => (imgRefs.current[index] = el)}
                      src={album.images?.[0]?.url || assets.placeholder}
                      alt={album.name}
                      className="w-full h-40 object-cover rounded-md mb-2"
                    />
                    <p className="text-white font-semibold truncate">{album.name}</p>
                    <p className="text-gray-400 text-sm">{album.artists?.[0]?.name || 'Unknown Artist'}</p>
                  </Link>
                ))
              ) : (
                <p className="text-white">No albums found.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Display;