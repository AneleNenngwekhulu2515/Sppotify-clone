// src/App.jsx
import { useState, useEffect, useContext } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Display from './components/Display';
import DisplayAlbum from './components/DisplayAlbum';
import Player from './components/Player';
import { SpotifyContext } from './context/SpotifyContext.jsx';
import { getAccessToken, loginToSpotify } from './utils/SpotifyAuth';

console.log('App.jsx: File loaded at', new Date().toISOString());

const Callback = () => {
  const navigate = useNavigate();
  const { setToken } = useContext(SpotifyContext);

  useEffect(() => {
    console.log('Callback: Processing Spotify auth callback at', new Date().toISOString());
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const error = urlParams.get('error');

    if (error) {
      console.error('Callback: Spotify auth error:', error);
      alert(`Authentication failed: ${error}`);
      localStorage.clear();
      navigate('/login', { replace: true });
      return;
    }

    if (!code) {
      console.error('Callback: No authorization code provided');
      alert('Authentication failed: No authorization code received.');
      localStorage.clear();
      navigate('/login', { replace: true });
      return;
    }

    console.log('Callback: Code received, fetching token:', code);
    getAccessToken(code)
      .then((newToken) => {
        console.log('Callback: Access token obtained:', newToken ? '[REDACTED]' : 'null');
        setToken(newToken);
        localStorage.setItem('token_set_timestamp', Date.now().toString());
        window.history.replaceState({}, document.title, '/');
        setTimeout(() => {
          console.log('Callback: Navigating to /');
          navigate('/', { replace: true });
        }, 500);
      })
      .catch((error) => {
        console.error('Callback: Token fetch error:', error.message);
        alert('Authentication failed: Unable to obtain access token. Please try again.');
        localStorage.clear();
        navigate('/login', { replace: true });
      });
  }, [navigate, setToken]);

  return <div>Authenticating...</div>;
};

const LoginPrompt = () => {
  return (
    <div className="h-[100vh] flex flex-col items-center justify-center bg-[#121212] text-white">
      <h1 className="text-3xl font-bold mb-4">Welcome to Spotify Clone</h1>
      <button
        onClick={loginToSpotify}
        className="bg-green-500 text-black text-lg px-6 py-2 rounded-full cursor-pointer hover:bg-green-600 transition"
      >
        Log in to Spotify
      </button>
    </div>
  );
};

const ProtectedLayout = ({ children }) => {
  const { token } = useContext(SpotifyContext);
  console.log('ProtectedLayout: Token status:', token ? '[REDACTED]' : 'null');
  return token ? children : <Navigate to="/login" replace />;
};

const App = () => {
  const { token, setToken } = useContext(SpotifyContext);
  const [hoverColor, setHoverColor] = useState('#121212');

  console.log('App: Rendering with token:', token ? '[REDACTED]' : 'none', 'at', new Date().toISOString());

  useEffect(() => {
    const checkStoredToken = () => {
      const storedToken = localStorage.getItem('access_token');
      const expiresIn = localStorage.getItem('expires_in');
      const tokenSetTimestamp = localStorage.getItem('token_set_timestamp');
      if (storedToken && expiresIn && Date.now() < parseInt(expiresIn)) {
        if (!token || (tokenSetTimestamp && Date.now() - parseInt(tokenSetTimestamp) < 6000)) {
          console.log('App: Found valid token in localStorage, setting in context:', storedToken ? '[REDACTED]' : 'null');
          setToken(storedToken);
        }
      } else if (storedToken && expiresIn) {
        console.log('App: Token expired, clearing localStorage');
        localStorage.clear();
        setToken(null);
      }
    };

    checkStoredToken();
    const interval = setInterval(checkStoredToken, 100);
    setTimeout(() => {
      console.log('App: Stopping token polling');
      clearInterval(interval);
    }, 6000);
    return () => clearInterval(interval);
  }, [token, setToken]);

  return (
    <BrowserRouter>
      <div className="h-[100vh] flex flex-col bg-[#121212] text-white">
        <Routes>
          <Route path="/login" element={<LoginPrompt />} />
          <Route path="/callback" element={<Callback />} />
          <Route
            path="/"
            element={
              <ProtectedLayout>
                <div className="flex flex-1 overflow-hidden">
                  <Sidebar />
                  <div className="flex-1 overflow-y-auto">
                    <Navbar />
                    <Display setHoverColor={setHoverColor} hoverColor={hoverColor} />
                  </div>
                </div>
                <Player />
              </ProtectedLayout>
            }
          />
          <Route
            path="/album/:id"
            element={
              <ProtectedLayout>
                <div className="flex flex-1 overflow-hidden">
                  <Sidebar />
                  <div className="flex-1 overflow-y-auto">
                    <Navbar />
                    <DisplayAlbum setHoverColor={setHoverColor} />
                  </div>
                </div>
                <Player />
              </ProtectedLayout>
            }
          />
          <Route path="*" element={<div className="text-red-500 p-4">No route matched: {window.location.pathname}</div>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;