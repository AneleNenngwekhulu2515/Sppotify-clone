// src/context/PlayerContext.jsx
import { createContext, useState, useEffect, useContext } from 'react';
import { SpotifyContext } from './SpotifyContext.jsx';

export const PlayerContext = createContext();

export const PlayerContextProvider = ({ children }) => {
  const { token, fetchWithTokenRefresh } = useContext(SpotifyContext);
  const [player, setPlayer] = useState(null);
  const [deviceId, setDeviceId] = useState(null);

  console.log('PlayerContext: Initializing with token:', token ? '[REDACTED]' : 'null');

  useEffect(() => {
    if (!token) {
      console.log('PlayerContext: No token, skipping player initialization');
      return;
    }

    if (!window.Spotify) {
      console.log('PlayerContext: Spotify SDK not loaded');
      return;
    }

    console.log('PlayerContext: Initializing Spotify Player at', new Date().toISOString());
    const spotifyPlayer = new window.Spotify.Player({
      name: 'Spotify Clone Player',
      getOAuthToken: (cb) => cb(token),
      volume: 0.5,
    });

    spotifyPlayer.addListener('ready', ({ device_id }) => {
      console.log('PlayerContext: Player ready with device_id:', device_id);
      setDeviceId(device_id);
    });

    spotifyPlayer.addListener('not_ready', ({ device_id }) => {
      console.log('PlayerContext: Device offline:', device_id);
    });

    spotifyPlayer.addListener('initialization_error', ({ message }) => {
      console.error('PlayerContext: Initialization error:', message);
    });

    spotifyPlayer.addListener('authentication_error', ({ message }) => {
      //console.error('PlayerContext: Authentication error:', message);
      setDeviceId(null);
    });

    spotifyPlayer.connect().then((success) => {
      if (success) {
        console.log('PlayerContext: Player connected successfully');
        setPlayer(spotifyPlayer);
      } else {
        console.error('PlayerContext: Player connection failed');
      }
    });

    return () => {
      console.log('PlayerContext: Disconnecting player');
      spotifyPlayer.disconnect();
    };
  }, [token]);

  
const playTrack = async (trackUri) => {
  if (!token || !deviceId || !trackUri) {
    console.log('PlayerContext: Cannot play track, missing token, deviceId, or trackUri');
    return;
  }

  try {
    console.log('PlayerContext: Playing track:', trackUri, 'on device:', deviceId);
    await fetchWithTokenRefresh(
      `https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          uris: [trackUri],
        }),
      }
    );
    console.log('PlayerContext: Playback started successfully');
  } catch (error) {
    console.error('PlayerContext: Error playing track:', error);
  }
};

  return (
    <PlayerContext.Provider value={{ player, deviceId, playTrack }}>
      {children}
    </PlayerContext.Provider>
  );
};