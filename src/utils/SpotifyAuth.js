// C:\Projects\Spotify Clone\src\utils\SpotifyAuth.js
import CryptoJS from 'crypto-js';

export const CLIENT_ID = '4b75bb33c0a74092a17a91fd3d9e301a';
export const REDIRECT_URI = 'http://127.0.0.1:5173/callback';
export const AUTH_ENDPOINT = 'https://accounts.spotify.com/authorize';
export const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';
export const SCOPES = [
  'user-read-private',
  'user-read-email',
  'playlist-read-private',
  'playlist-read-collaborative',
  'streaming',
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-top-read',
];

export const generateRandomString = (length) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

export const generateCodeChallenge = (codeVerifier) => {
  try {
    const hashed = CryptoJS.SHA256(codeVerifier);
    return hashed.toString(CryptoJS.enc.Base64).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (error) {
    console.error('SpotifyAuth: Error generating code challenge:', error);
    throw new Error('Failed to generate code challenge');
  }
};

export const loginToSpotify = () => {
  console.log('SpotifyAuth: Initiating login at', new Date().toISOString());
  const codeVerifier = generateRandomString(128);
  let codeChallenge;
  try {
    codeChallenge = generateCodeChallenge(codeVerifier);
    console.log('SpotifyAuth: Generated code_verifier:', codeVerifier);
    console.log('SpotifyAuth: Generated code_challenge:', codeChallenge);
  } catch (error) {
    console.error('SpotifyAuth: Failed to generate code challenge:', error);
    alert('Authentication error: Failed to generate code challenge.');
    return;
  }

  try {
    localStorage.setItem('code_verifier', codeVerifier);
    console.log('SpotifyAuth: Stored code_verifier in localStorage');
  } catch (error) {
    console.error('SpotifyAuth: Failed to store code_verifier:', error);
    alert('Cannot store authentication data. Please disable incognito mode or allow localStorage.');
    return;
  }

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES.join(' '),
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
  });

  console.log('SpotifyAuth: Redirecting to Spotify login with params:', params.toString());
  window.location.href = `${AUTH_ENDPOINT}?${params.toString()}`;
};

export const getAccessToken = async (code) => {
  console.log('SpotifyAuth: Fetching access token with code:', code);
  let codeVerifier;
  try {
    codeVerifier = localStorage.getItem('code_verifier');
    console.log('SpotifyAuth: Retrieved code_verifier:', codeVerifier ? '[REDACTED]' : 'null');
  } catch (error) {
    console.error('SpotifyAuth: Failed to retrieve code_verifier:', error);
    alert('Authentication error: Cannot access localStorage. Please try again in a non-incognito window.');
    throw new Error('Failed to access localStorage');
  }

  if (!codeVerifier) {
    console.error('SpotifyAuth: Missing code_verifier. Clearing localStorage.');
    localStorage.clear();
    alert('Authentication error: Missing code_verifier. Please log in again.');
    throw new Error('Missing code_verifier');
  }

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: codeVerifier,
  });

  try {
    console.log('SpotifyAuth: Sending token request to', TOKEN_ENDPOINT);
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('SpotifyAuth: Token response error:', errorData);
      throw new Error(`Failed to fetch token: ${errorData.error_description || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('SpotifyAuth: Token response:', {
      access_token: data.access_token ? '[REDACTED]' : 'null',
      refresh_token: data.refresh_token ? '[REDACTED]' : 'null',
      expires_in: data.expires_in,
    });
    try {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      localStorage.setItem('expires_in', Date.now() + data.expires_in * 1000);
      localStorage.removeItem('code_verifier');
      console.log('SpotifyAuth: Token stored in localStorage');
    } catch (error) {
      console.error('SpotifyAuth: Failed to store tokens in localStorage:', error);
      throw new Error('Failed to store tokens');
    }
    return data.access_token;
  } catch (error) {
    console.error('SpotifyAuth: Token fetch error:', error);
    localStorage.clear();
    throw error;
  }
};

export const refreshAccessToken = async () => {
  console.log('SpotifyAuth: Refreshing access token at', new Date().toISOString());
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) {
    console.error('SpotifyAuth: No refresh token available');
    localStorage.clear();
    throw new Error('No refresh token available');
  }

  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: CLIENT_ID,
  });

  try {
    console.log('SpotifyAuth: Sending refresh token request to', TOKEN_ENDPOINT);
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('SpotifyAuth: Refresh token error:', errorData);
      localStorage.clear();
      throw new Error(`Failed to refresh token: ${errorData.error_description}`);
    }

    const data = await response.json();
    console.log('SpotifyAuth: Refresh token response:', {
      access_token: data.access_token ? '[REDACTED]' : 'null',
      expires_in: data.expires_in,
      refresh_token: data.refresh_token ? '[REDACTED]' : 'unchanged',
    });
    try {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('expires_in', Date.now() + data.expires_in * 1000);
      if (data.refresh_token) {
        localStorage.setItem('refresh_token', data.refresh_token);
      }
      console.log('SpotifyAuth: New token stored');
    } catch (error) {
      console.error('SpotifyAuth: Failed to store refreshed tokens:', error);
      throw new Error('Failed to store refreshed tokens');
    }
    return data.access_token;
  } catch (error) {
    console.error('SpotifyAuth: Refresh token error:', error);
    localStorage.clear();
    throw error;
  }
};