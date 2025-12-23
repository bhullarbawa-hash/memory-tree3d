import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export const BackgroundMusic: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Reliable source: Kevin MacLeod - Jingle Bells (Internet Archive)
  // Switched to MP3 for better cross-browser compatibility (fixes "no supported sources" error)
  const audioUrl = "https://archive.org/download/JingleBells_201306/Jingle_Bells.mp3";

  useEffect(() => {
    const audio = new Audio(audioUrl);
    audio.loop = true;
    audio.volume = 0.3; // Gentle background volume
    // MP3 is widely supported, but setting preload helps
    audio.preload = 'auto'; 
    
    audioRef.current = audio;

    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch((error) => {
          // Auto-play was prevented
          // Show a UI element to let the user manually start playback
          console.log("Autoplay prevented:", error);
          setIsPlaying(false);
        });
    }

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(e => console.error("Audio play failed:", e));
    }
  };

  return (
    <button
      onClick={togglePlay}
      className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border transition-all duration-300 shadow-lg group ${
        isPlaying 
          ? 'bg-emerald-900/60 border-emerald-500/50 text-emerald-100 shadow-emerald-900/20' 
          : 'bg-black/40 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
      }`}
      aria-label={isPlaying ? "Mute Music" : "Play Music"}
    >
      {isPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
      <span className="text-xs font-medium tracking-wide hidden sm:inline">
        {isPlaying ? 'Jingle Bells' : 'Play Music'}
      </span>
      
      {isPlaying && (
        <span className="flex h-2 w-2 relative ml-1">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
      )}
    </button>
  );
};