import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { assets } from '../assets/assets';
import { SpotifyContext } from '../context/SpotifyContext.jsx';
import { loginToSpotify } from '../utils/SpotifyAuth';

const Navbar = () => {
  const navigate = useNavigate();
  const { token, setToken } = useContext(SpotifyContext);
  console.log('Navbar: Rendering with token:', token || 'none');

  const handleLogout = () => {
    console.log('Navbar: Logging out');
    localStorage.clear();
    setToken(null);
    navigate('/login');
  };

  return (
    <div className="w-full flex items-center justify-between gap-2 px-7 py-2 bg-[#121212]">
      <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
        <img src={assets.spotify_logo} alt="Spotify" className="w-10 h-10" />
      </div>
      <div className="flex items-center gap-5">
        <div
          onClick={() => navigate('/')}
          className="bg-[#2C2C2C] rounded-full p-2 cursor-pointer border border-gray-600 hover:bg-[#3b424d] transition"
        >
          <img src={assets.home_icon} alt="Home" className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-3 w-[450px] bg-[#242424] px-4 py-2 rounded-full shadow-md">
          <input
            type="text"
            placeholder="What do you want to listen to?"
            className="bg-transparent outline-none text-white placeholder-gray-400 w-full text-[15px]"
          />
          <img src={assets.search_icon} alt="Search" className="w-5 h-5 opacity-80 cursor-pointer" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        {!token ? (
          <button
            onClick={loginToSpotify}
            className="bg-green-500 text-black text-[15px] px-4 py-1 rounded-full cursor-pointer"
          >
            Log In
          </button>
        ) : (
          <button
            onClick={handleLogout}
            className="bg-red-500 text-black text-[15px] px-4 py-1 rounded-full cursor-pointer"
          >
            Log Out
          </button>
        )}
        <p className="bg-white text-black text-[14px] px-4 py-1 rounded-full hidden md:block cursor-pointer">
          Explore Premium
        </p>
        <p className="bg-black text-white border border-white py-1 px-3 rounded-full text-[14px] cursor-pointer">
          Install App
        </p>
        <p className="bg-purple-500 text-black w-7 h-7 rounded-full flex items-center justify-center">
          A
        </p>
      </div>
    </div>
  );
};

export default Navbar;