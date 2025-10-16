// C:\Projects\Spotify Clone\src\components\DisplayHome.jsx
import { useState, useEffect, useContext, useRef } from 'react';
import { SpotifyContext } from '../context/SpotifyContext.jsx';
import { Link } from 'react-router-dom';
import ColorThief from 'colorthief';

const DisplayHome = ({ setHoverColor }) => {
  const { token } = useContext(SpotifyContext);
  const [playlists, setPlaylists] = useState([]);
  const imgRefs = useRef({});

  useEffect(() => {
    if (!token) {
      console.log('DisplayHome: No token, showing login prompt');
      return;
    }

    const fetchPlaylists = async () => {
      console.log('DisplayHome: Fetching playlists at', new Date().toISOString());
      try {
        const response = await fetch('https://api.spotify.com/v1/me/playlists?limit=10', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          const errorData = await response.json();
          console.error('DisplayHome: Playlist fetch error:', errorData);
          throw new Error(`Failed to fetch playlists: ${errorData.error.message}`);
        }
        const data = await response.json();
        console.log('DisplayHome: Playlists fetched:', data.items);
        setPlaylists(data.items);
      } catch (error) {
        console.error('DisplayHome: Error fetching playlists:', error);
        setPlaylists([]);
      }
    };

    fetchPlaylists();
  }, [token]);

  const handleMouseEnter = (index, img) => {
    const colorThief = new ColorThief();
    try {
      img.crossOrigin = 'Anonymous';
      const [r, g, b] = colorThief.getColor(img);
      setHoverColor(`rgb(${r}, ${g}, ${b})`);
    } catch (error) {
      console.error('Error extracting color:', error);
      setHoverColor('#121212');
    }
  };

  if (!token) {
    return (
      <div className="flex-1 p-8 bg-gradient-to-b from-[#1a1a1a] to-[#121212]">
        <h2 className="text-3xl font-bold text-white mb-6">Please log in to view your playlists</h2>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-gradient-to-b from-[#1a1a1a] to-[#121212] transition-colors duration-1000 overflow-y-auto">
      <h2 className="text-3xl font-bold text-white mb-6">Your Playlists</h2>
      {playlists.length === 0 ? (
        <p className="text-gray-400 text-lg">No playlists found</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {playlists.map((playlist, index) => (
            <Link
              key={playlist.id}
              to={`/album/${playlist.id}`}
              className="flex flex-col"
              onMouseEnter={() => imgRefs.current[index] && handleMouseEnter(index, imgRefs.current[index])}
              onMouseLeave={() => setHoverColor('#121212')}
            >
              <img
                ref={(el) => (imgRefs.current[index] = el)}
                src={playlist.images?.[0]?.url || 'https://via.placeholder.com/150'}
                alt={playlist.name}
                className="w-full h-40 object-cover rounded-md mb-2"
              />
              <p className="text-white font-semibold truncate">{playlist.name}</p>
              <p className="text-gray-400 text-sm">{playlist.tracks.total} tracks</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default DisplayHome;