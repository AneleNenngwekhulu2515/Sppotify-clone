// src/components/DisplayAlbum.jsx
import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { assets } from '../assets/assets';
import { SpotifyContext } from '../context/SpotifyContext.jsx';
import { PlayerContext } from '../context/PlayerContext.jsx';

const DisplayAlbum = ({ setHoverColor }) => {
  const { id } = useParams();
  const { token, fetchWithTokenRefresh } = useContext(SpotifyContext);
  const { playTrack } = useContext(PlayerContext);
  const [album, setAlbum] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  console.log('DisplayAlbum: Rendering with ID:', id, 'token:', token ? '[REDACTED]' : 'null');

  useEffect(() => {
    console.log('DisplayAlbum: useEffect triggered for ID:', id);
    if (!token) {
      console.log('DisplayAlbum: No token, setting error');
      setError('Please log in to view this album');
      setLoading(false);
      return;
    }

    const fetchAlbum = async () => {
      try {
        setLoading(true);
        console.log('DisplayAlbum: Fetching album with ID:', id, 'at', new Date().toISOString());
        const response = await fetchWithTokenRefresh(`https://api.spotify.com/v1/albums/${id}`);
        console.log('DisplayAlbum: API response status:', response.status);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`Failed to fetch album: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }
        const data = await response.json();
        console.log('DisplayAlbum: Fetched album data:', {
          name: data.name,
          image: data.images?.[0]?.url || 'none',
          trackCount: data.tracks.items.length,
          tracks: data.tracks.items.map(t => ({ name: t.name, uri: t.uri })),
        });
        setAlbum(data);
        setTracks(data.tracks.items || []);
        setError(null);
      } catch (error) {
        console.error('DisplayAlbum: Fetch error:', error.message);
        setError(`Failed to load album: ${error.message}`);
        setTracks([]);
      } finally {
        setLoading(false);
        console.log('DisplayAlbum: Fetch completed, loading:', false);
      }
    };

    fetchAlbum();
  }, [id, token, fetchWithTokenRefresh]);

  if (loading) {
    return <p className="text-white p-4 text-center">Loading album...</p>;
  }

  if (error) {
    return (
      <div className="text-red-500 p-4 text-center">
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 bg-green-500 text-black px-4 py-2 rounded-full hover:bg-green-600"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!album) {
    return <p className="text-white p-4 text-center">No album data available.</p>;
  }

  const albumImage = album.images?.[0]?.url || assets.placeholder || 'https://via.placeholder.com/192';
  console.log('DisplayAlbum: Using album image:', albumImage);

  return (
    <div className="flex-1 p-8 bg-gradient-to-b from-gray-800 to-black overflow-y-auto">
      <div className="flex items-end gap-5">
        <img
          className="w-48 h-48 rounded shadow-lg"
          src={albumImage}
          alt={album.name}
          onError={(e) => {
            console.error('DisplayAlbum: Image load failed for URL:', e.target.src);
            e.target.src = assets.placeholder || 'https://via.placeholder.com/192';
          }}
        />
        <div className="flex flex-col gap-2">
          <p className="text-sm font-bold">Album</p>
          <h1 className="text-5xl font-extrabold text-white">{album.name}</h1>
          <p className="text-gray-400 text-sm">
            {album.artists?.[0]?.name || 'Unknown Artist'} • {album.total_tracks} songs •{' '}
            {album.release_date ? new Date(album.release_date).getFullYear() : 'N/A'}
          </p>
        </div>
      </div>
      <div className="mt-8 flex flex-col gap-4">
        <div className="grid grid-cols-4 sm:grid-cols-[1fr_2fr_1fr_1fr] gap-2 items-center text-gray-400">
          <p># Title</p>
          <p>Artist</p>
          <p className="hidden sm:block">Album</p>
          <p>Duration</p>
        </div>
        <hr className="border-t border-gray-700" />
        {tracks.length > 0 ? (
          tracks.map((track, index) => (
            <div
              key={track.id}
              className="grid grid-cols-4 sm:grid-cols-[1fr_2fr_1fr_1fr] gap-2 p-2 items-center text-[#a7a7a7] hover:bg-[#ffffff2b] cursor-pointer"
              onClick={() => {
                console.log('DisplayAlbum: Attempting to play track:', track.uri);
                if (track.uri) {
                  playTrack(track.uri);
                } else {
                  console.error('DisplayAlbum: No URI for track:', track.name);
                }
              }}
            >
              <p className="text-white flex items-center gap-4">
                <b className="mr-4 text-[#a7a7a7]">{index + 1}</b>
                <img
                  className="w-10 rounded"
                  src={albumImage}
                  alt={track.name}
                  onError={(e) => {
                    console.error('DisplayAlbum: Track image load failed for URL:', e.target.src);
                    e.target.src = assets.placeholder || 'https://via.placeholder.com/40';
                  }}
                />
                <span className="truncate">{track.name}</span>
              </p>
              <p className="text-[15px] truncate hidden sm:block">
                {track.artists?.[0]?.name || 'Unknown Artist'}
              </p>
              <p className="text-[15px] hidden sm:block">{album.name}</p>
              <p className="text-[15px]">
                {track.duration_ms
                  ? `${Math.floor(track.duration_ms / 60000)}:${Math.floor(
                      (track.duration_ms % 60000) / 1000
                    )
                      .toString()
                      .padStart(2, '0')}`
                  : 'N/A'}
              </p>
            </div>
          ))
        ) : (
          <p className="text-white p-4 text-center">No tracks found for this album.</p>
        )}
      </div>
    </div>
  );
};

export default DisplayAlbum;