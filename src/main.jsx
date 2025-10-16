// C:\Projects\Spotify Clone\src\main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { SpotifyProvider } from './context/SpotifyContext.jsx';
import { PlayerContextProvider } from './context/PlayerContext.jsx';

console.log('main.jsx: Starting app initialization at', new Date().toISOString());
console.log('main.jsx: Node version:', 'v22.19.0');
console.log('main.jsx: Checking for root element:', !!document.getElementById('root'));

try {
  if (!document.getElementById('root')) {
    console.error('main.jsx: Root element not found. Check index.html for <div id="root"></div>');
    document.body.innerHTML = '<div style="color: red; padding: 20px;">Error: No root element found</div>';
    throw new Error('Root element not found');
  }

  // Define Spotify SDK callback
  window.onSpotifyWebPlaybackSDKReady = () => {
    console.log('main.jsx: Spotify Web Playback SDK ready at', new Date().toISOString());
  };

  const loadSpotifySDK = () => {
    console.log('main.jsx: Attempting to load Spotify SDK at', new Date().toISOString());
    return new Promise((resolve, reject) => {
      if (window.Spotify) {
        console.log('main.jsx: Spotify SDK already loaded');
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://sdk.scdn.co/spotify-player.js';
      script.async = true;
      script.onload = () => {
        console.log('main.jsx: Spotify SDK loaded successfully');
        resolve();
      };
      script.onerror = () => {
        console.error('main.jsx: Failed to load Spotify SDK');
        reject(new Error('Failed to load Spotify SDK'));
      };
      document.body.appendChild(script);
    });
  };

  console.log('main.jsx: Mounting app');
  loadSpotifySDK()
    .then(() => {
      console.log('main.jsx: Rendering with Spotify SDK');
      createRoot(document.getElementById('root')).render(
        <StrictMode>
          <SpotifyProvider>
            <PlayerContextProvider>
              <App />
            </PlayerContextProvider>
          </SpotifyProvider>
        </StrictMode>
      );
    })
    .catch((error) => {
      console.error('main.jsx: SDK load error:', error);
      console.log('main.jsx: Rendering without Spotify SDK');
      createRoot(document.getElementById('root')).render(
        <StrictMode>
          <SpotifyProvider>
            <App />
          </SpotifyProvider>
        </StrictMode>
      );
    });
} catch (error) {
  console.error('main.jsx: Fatal error during initialization:', error);
  document.body.innerHTML = '<div style="color: red; padding: 20px;">Error: App failed to initialize - check console</div>';
}