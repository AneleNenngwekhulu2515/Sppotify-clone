// C:\Projects\Spotify Clone\src\context\SpotifyContext.jsx
import { createContext, useState, useEffect } from 'react';
import { refreshAccessToken, getAccessToken } from '../utils/SpotifyAuth';

export const SpotifyContext = createContext();

export const SpotifyProvider = ({ children }) => {
  console.log('SpotifyContext: Initializing at', new Date().toISOString());
  const [token, setToken] = useState(() => {
    const storedToken = localStorage.getItem('access_token');
    const expiresIn = localStorage.getItem('expires_in');
    console.log('SpotifyContext: Initial token check - token:', storedToken ? '[REDACTED]' : 'null', 'expiresIn:', expiresIn);
    if (storedToken && expiresIn && Date.now() < parseInt(expiresIn)) {
      console.log('SpotifyContext: Valid token found');
      return storedToken;
    }
    console.log('SpotifyContext: No valid token found');
    return null;
  });

  // Use a separate useEffect to handle the redirect and token exchange
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const storedToken = localStorage.getItem('access_token');
    
    if (code && !storedToken) {
      console.log('SpotifyContext: Found auth code, exchanging for token');
      getAccessToken(code).then(accessToken => {
        if (accessToken) {
          console.log('SpotifyContext: Access token received, setting state.');
          setToken(accessToken);
          window.history.pushState({}, '', '/');
        } else {
          console.error('SpotifyContext: Failed to get access token from code');
        }
      }).catch(error => {
        console.error('SpotifyContext: Error during token exchange:', error);
      });
    }
  }, []);

  const fetchWithTokenRefresh = async (url, options = {}) => {
    if (!token) {
      console.error('SpotifyContext: No token available for fetch');
      throw new Error('No token available');
    }
    console.log('SpotifyContext: Fetching with token:', token ? '[REDACTED]' : 'null');
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      console.log('SpotifyContext: 401 Unauthorized, attempting to refresh token');
      try {
        const newToken = await refreshAccessToken();
        console.log('SpotifyContext: Token refreshed successfully');
        setToken(newToken);
        return fetch(url, {
          ...options,
          headers: {
            ...options.headers,
            Authorization: `Bearer ${newToken}`,
          },
        });
      } catch (error) {
        console.error('SpotifyContext: Token refresh failed:', error);
        setToken(null);
        localStorage.clear();
        throw error;
      }
    }
    return response;
  };

  useEffect(() => {
    const refreshTokenIfNeeded = async () => {
      const expiresIn = localStorage.getItem('expires_in');
      if (token && expiresIn && Date.now() >= parseInt(expiresIn) - 60000) {
        console.log('SpotifyContext: Token expiring, refreshing at', new Date().toISOString());
        try {
          const newToken = await refreshAccessToken();
          console.log('SpotifyContext: Token refreshed:', newToken ? '[REDACTED]' : 'null');
          setToken(newToken);
        } catch (error) {
          console.error('SpotifyContext: Token refresh failed:', error);
          setToken(null);
          localStorage.clear();
        }
      }
    };
    refreshTokenIfNeeded();
    const interval = setInterval(refreshTokenIfNeeded, 60000);
    return () => {
      console.log('SpotifyContext: Clearing refresh interval');
      clearInterval(interval);
    };
  }, [token]);

  return (
    <SpotifyContext.Provider value={{ token, setToken, fetchWithTokenRefresh }}>
      {children}
    </SpotifyContext.Provider>
  );
};