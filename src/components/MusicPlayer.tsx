import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  ListMusic, 
  Minimize2, 
  Maximize2,
  Sparkles,
  Tv
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { formatAudioTime } from '../utils/dateUtils';
import { PlaylistModal } from './PlaylistModal';

export const MusicPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isMinimized,
    isYouTube,
    showVideo,
    setShowVideo,
    togglePlay,
    prevTrack,
    nextTrack,
    seek,
    setVolume,
    toggleMute,
    togglePlaylist,
    toggleMinimize,
  } = useMusic();


  const [isHoveringProgress, setIsHoveringProgress] = useState(false);
  const [showNowPlayingBadge, setShowNowPlayingBadge] = useState(false);

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    seek(val);
  };

  const handlePlayClick = () => {
    if (!isPlaying) {
      setShowNowPlayingBadge(true);
      setTimeout(() => setShowNowPlayingBadge(false), 3000);
    }
    togglePlay();
  };

  return (
    <>
      {/* Floating Playlist Modal Popover */}
      <PlaylistModal />

      {/* "NOW PLAYING" Toast notification badge */}
      <AnimatePresence>
        {showNowPlayingBadge && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-[#11141A]/90 border border-[#FF4D6D]/40 shadow-xl backdrop-blur-md flex items-center gap-2 pointer-events-none text-xs text-[#FFF0F3]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D] animate-ping" />
            <span className="text-[11px] font-semibold tracking-widest uppercase text-[#FF4D6D]">
              ŞU AN ÇALIYOR
            </span>
            <span className="text-[#FFB3C1] font-light">• {currentTrack.title}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Player Shell */}
      <div className="fixed bottom-3 sm:bottom-6 left-0 right-0 z-40 flex justify-center px-3 pointer-events-none select-none">
        <AnimatePresence mode="wait">
          {isMinimized ? (
            /* ================= Minimized Floating Pill ================= */
            <motion.div
              key="minimized"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-auto flex items-center gap-3 px-3.5 py-2.5 rounded-full bg-[#0F1015]/90 border border-white/10 shadow-[0_15px_40px_rgba(0,0,0,0.4)] backdrop-blur-2xl cursor-pointer hover:border-[#FF4D6D]/40 transition-colors"
              onClick={toggleMinimize}
            >
              {/* Spinning Album Art when playing */}
              <div className={`relative w-8 h-8 rounded-full overflow-hidden border border-white/10 ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`}>
                <img
                  src={currentTrack.cover}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title info */}
              <div className="max-w-[120px] sm:max-w-[160px] truncate text-left">
                <div className="text-xs font-medium text-[#FFF0F3] truncate">
                  {currentTrack.title}
                </div>
              </div>

              {/* Play / Expand icon */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlayClick();
                }}
                className="w-7 h-7 rounded-full bg-[#FFF0F3] text-[#120508] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                aria-label={isPlaying ? 'Durdur' : 'Oynat'}
              >
                {isPlaying ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMinimize();
                }}
                className="text-[#C97A8E] hover:text-[#FFF0F3] transition-colors p-1"
                aria-label="Genişlet"
              >
                <Maximize2 size={13} />
              </button>
            </motion.div>
          ) : (
            /* ================= Normal Full Glass Player ================= */
            <motion.div
              key="expanded"
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto relative w-full max-w-[500px] rounded-[22px] bg-[#0F1015]/85 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl p-3 sm:p-3.5 flex flex-col justify-between"
            >
              {/* Ambient Glow synced with track */}
              <div 
                className="absolute -inset-1 rounded-[24px] blur-xl opacity-15 pointer-events-none transition-colors duration-700"
                style={{ backgroundColor: currentTrack.ambientColor || '#FF4D6D' }}
              />

              {/* Main Player Row */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                {/* Left: Album Cover & Track Title */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden flex-shrink-0 bg-black/40 border border-white/10 shadow-md">
                    <img
                      src={currentTrack.cover}
                      alt={currentTrack.title}
                      className="w-full h-full object-cover"
                    />
                    {isPlaying && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="flex items-end gap-[2px] h-3">
                          <span className="w-0.5 bg-[#FF4D6D] animate-eq-1 rounded-full" />
                          <span className="w-0.5 bg-[#FF4D6D] animate-eq-2 rounded-full" />
                          <span className="w-0.5 bg-[#FF4D6D] animate-eq-3 rounded-full" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pr-1">
                    <h4 className="text-xs sm:text-sm font-medium text-[#FFF0F3] truncate flex items-center gap-1.5">
                      {currentTrack.title}
                    </h4>
                    <p className="text-[11px] text-[#FFB3C1] truncate font-light flex items-center gap-1.5">
                      <span>{currentTrack.artist}</span>
                      {currentTrack.sourceType === 'youtube' || currentTrack.youtubeId || (currentTrack.src && currentTrack.src.includes('youtu')) ? (
                        <span className="px-1.5 py-0.2 text-[9px] font-medium bg-red-600/30 text-red-300 border border-red-500/30 rounded">
                          YouTube
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>


                {/* Center / Right: Audio Action Controls */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                  <button
                    onClick={prevTrack}
                    className="p-2 text-[#FFB3C1] hover:text-[#FFF0F3] hover:bg-white/5 rounded-full transition-colors cursor-pointer"
                    aria-label="Önceki Şarkı"
                  >
                    <SkipBack size={16} />
                  </button>

                  {/* Primary 44x44 Circular Play/Pause Button */}
                  <button
                    onClick={handlePlayClick}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FFF0F3] hover:bg-[#FFF0F3] text-[#120508] flex items-center justify-center transition-all duration-200 hover:scale-105 shadow-[0_0_20px_rgba(255,255,255,0.2)] cursor-pointer"
                    aria-label={isPlaying ? 'Durdur' : 'Oynat'}
                  >
                    {isPlaying ? (
                      <Pause size={17} className="text-[#120508]" />
                    ) : (
                      <Play size={17} className="text-[#120508] ml-0.5" />
                    )}
                  </button>

                  <button
                    onClick={nextTrack}
                    className="p-2 text-[#FFB3C1] hover:text-[#FFF0F3] hover:bg-white/5 rounded-full transition-colors cursor-pointer"
                    aria-label="Sonraki Şarkı"
                  >
                    <SkipForward size={16} />
                  </button>

                  {/* Desktop Volume Slider */}
                  <div className="hidden md:flex items-center gap-1.5 pl-1">
                    <button
                      onClick={toggleMute}
                      className="p-1.5 text-[#C97A8E] hover:text-[#FFF0F3] transition-colors cursor-pointer"
                      aria-label={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
                    >
                      {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={isMuted ? 0 : volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className="w-14 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#FF4D6D]"
                      aria-label="Ses Seviyesi"
                    />
                  </div>

                  {/* Mobile Mute Toggle */}
                  <button
                    onClick={toggleMute}
                    className="flex md:hidden p-2 text-[#FFB3C1] hover:text-[#FFF0F3] transition-colors cursor-pointer"
                    aria-label={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
                  >
                    {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>

                  {/* Video Clip Toggle (Only for YouTube tracks) */}
                  {isYouTube && (
                    <button
                      onClick={() => setShowVideo(!showVideo)}
                      className={`p-2 rounded-full transition-colors cursor-pointer ${
                        showVideo
                          ? 'bg-red-600/30 text-red-300 border border-red-500/40'
                          : 'text-[#FFB3C1] hover:text-white hover:bg-white/5'
                      }`}
                      title={showVideo ? 'Klibi Gizle' : 'Klibi İzle'}
                      aria-label="Klip Göster/Gizle"
                    >
                      <Tv size={15} />
                    </button>
                  )}

                  {/* Playlist Toggle */}
                  <button
                    onClick={togglePlaylist}
                    className="p-2 text-[#FFB3C1] hover:text-[#FF4D6D] hover:bg-white/5 rounded-full transition-colors cursor-pointer"
                    aria-label="Çalma Listesi"
                  >
                    <ListMusic size={16} />
                  </button>


                  {/* Minimize Toggle */}
                  <button
                    onClick={toggleMinimize}
                    className="p-1.5 text-[#C97A8E] hover:text-[#FFF0F3] transition-colors cursor-pointer"
                    aria-label="Player'ı küçült"
                  >
                    <Minimize2 size={14} />
                  </button>
                </div>
              </div>

              {/* Bottom Interactive Progress Bar & Time */}
              <div 
                className="relative z-10 pt-2.5 mt-1"
                onMouseEnter={() => setIsHoveringProgress(true)}
                onMouseLeave={() => setIsHoveringProgress(false)}
              >
                <div className="relative w-full flex items-center">
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleSeekChange}
                    className={`w-full appearance-none bg-transparent cursor-pointer relative z-20 ${
                      isHoveringProgress ? 'h-2' : 'h-1.5'
                    }`}
                  />
                  {/* Visual progress track */}
                  <div className="absolute inset-0 top-1/2 -translate-y-1/2 w-full h-1 bg-white/10 rounded-full overflow-hidden pointer-events-none">
                    <div
                      className="h-full bg-[#FF4D6D] rounded-full transition-all duration-75"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-[#C97A8E] mt-1 px-0.5">
                  <span>{formatAudioTime(currentTime)}</span>
                  <span>{formatAudioTime(duration || currentTrack.durationSeconds || 180)}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
