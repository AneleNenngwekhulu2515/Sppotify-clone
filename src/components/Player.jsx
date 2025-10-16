// src/components/Player.jsx
import { useContext, useEffect, useState } from 'react';
import { PlayerContext } from '../context/PlayerContext.jsx';
import { assets } from '../assets/assets';

const Player = () => {
  const { player, deviceId } = useContext(PlayerContext);
  const [isPaused, setIsPaused] = useState(true);
  const [currentTrack, setCurrentTrack] = useState(null);

  console.log('Player: Rendering at', new Date().toISOString(), 'deviceId:', deviceId);

  useEffect(() => {
    if (!player || !deviceId) {
      console.log('Player: No player or deviceId, skipping playback setup');
      return;
    }

    const stateChangedListener = (state) => {
      console.log('Player: State changed:', state);
      if (!state) {
        console.log('Player: No playback state');
        return;
      }
      const track = state.track_window?.current_track;
      if (track) {
        setCurrentTrack(track);
        setIsPaused(state.paused);
        console.log('Player: Current track:', track.name, 'by', track.artists[0]?.name);
        console.log('Player: Playback paused state:', state.paused);
      }
    };

    player.addListener('player_state_changed', stateChangedListener);
    player.getCurrentState().then((state) => {
      if (state) {
        stateChangedListener(state);
      }
    });

    return () => {
      console.log('Player: Cleaning up listeners');
      player.removeListener('player_state_changed', stateChangedListener);
    };
  }, [player, deviceId]);

  // src/components/Player.jsx - Only the corrected return statement
return (
  <div className="h-[90px] bg-[#181818] border-t border-[#282828] flex items-center justify-between px-4">
    <div className="flex items-center gap-4">
      {currentTrack ? (
        <>
          <img
            src={currentTrack.album?.images?.[0]?.url || 'https://via.placeholder.com/56'}
            alt="Track"
            className="w-14 h-14 rounded"
          />
          <div>
            <p className="text-white font-semibold">{currentTrack.name || 'No track'}</p>
            <p className="text-gray-400 text-sm">
              {currentTrack.artists?.[0]?.name || 'Unknown artist'}
            </p>
          </div>
        </>
      ) : (
  <img src={assets.img2} alt="" className="w-14 h-14 rounded opacity-60" />
)}
    </div>

    <div className="flex-1 flex flex-col justify-center items-center">
      <div className="flex items-center gap-4">
        <img src={assets.shuffle_icon} alt="Shuffle" className="w-4 opacity-80 cursor-pointer" />
        <img
          onClick={() => player?.previousTrack()}
          src={assets.prev_icon}
          alt="Previous"
          className="w-4 opacity-80 cursor-pointer"
        />
        <img
            onClick={() => player?.togglePlay()}
            src={isPaused ? assets.play_icon : assets.pause_icon}
            alt="Play/Pause"
            className="w-5 h-5 cursor-pointer" 
          />
        <img
          onClick={() => player?.nextTrack()}
          src={assets.next_icon}
          alt="Next"
          className="w-4 opacity-80 cursor-pointer"
        />
        <img src={assets.loop_icon} alt="Repeat" className="w-4 opacity-80 cursor-pointer" />
      </div>
      <div className="flex items-center mt-3 gap-2 text-white">
        <p>0:00</p>
        <div className="w-[60vw] h-1 bg-gray-500 rounded-full cursor-pointer">
          <div className="h-1 w-0 bg-white rounded-full"></div>
        </div>
        <p>4:00</p>
      </div>
    </div>

    <div className="flex items-center gap-4">
      <img src={assets.mic_icon} alt="Microphone" className="w-4 opacity-80 cursor-pointer" />
      <img src={assets.queue_icon} alt="Queue" className="w-4 opacity-80 cursor-pointer" />
      <img src={assets.speaker_icon} alt="Speaker" className="w-4 opacity-80 cursor-pointer" />
      <img src={assets.mini_player_icon} alt="Mini Player" className="w-4 opacity-80 cursor-pointer" />
      <img src={assets.volume_icon} alt="Volume" className="w-4 opacity-80 cursor-pointer" />
      <div className="w-24 h-1 bg-gray-500 rounded-full cursor-pointer">
        <div className="h-1 w-[80%] bg-white rounded-full"></div>
      </div>
    </div>
  </div>
);
};

export default Player;