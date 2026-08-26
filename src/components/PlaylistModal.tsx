import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Pause, Music2, Sparkles } from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { formatAudioTime } from '../utils/dateUtils';

export const PlaylistModal: React.FC = () => {
  const {
    tracks,
    currentTrackIndex,
    isPlaying,
    isPlaylistOpen,
    setIsPlaylistOpen,
    playTrack,
    togglePlay,
  } = useMusic();

  if (!isPlaylistOpen) return null;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsPlaylistOpen(false)}
      >
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.96 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl bg-[#11141A]/95 border border-white/10 p-5 sm:p-6 shadow-2xl backdrop-blur-2xl mb-24 sm:mb-0"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 mb-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Music2 size={16} className="text-[#FF4D6D]" />
              <h3 className="text-xs uppercase tracking-[0.25em] font-semibold text-[#FFF0F3]">
                OUR PLAYLIST
              </h3>
            </div>
            <button
              onClick={() => setIsPlaylistOpen(false)}
              className="p-1.5 rounded-lg text-[#C97A8E] hover:text-[#FFF0F3] hover:bg-white/5 transition-colors cursor-pointer"
              aria-label="Çalma listesini kapat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Tracks List */}
          <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
            {tracks.map((track, idx) => {
              const isCurrent = currentTrackIndex === idx;

              return (
                <div
                  key={track.id}
                  onClick={() => {
                    if (isCurrent) {
                      togglePlay();
                    } else {
                      playTrack(idx);
                    }
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all duration-200 ${
                    isCurrent
                      ? 'bg-white/10 border border-[#FF4D6D]/30 text-[#FFF0F3]'
                      : 'hover:bg-white/5 text-[#FFB3C1] hover:text-[#FFF0F3]'
                  }`}
                >
                  {/* Left: Index & Artwork & Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-black/40 border border-white/5">
                      <img
                        src={track.cover}
                        alt={track.title}
                        className="w-full h-full object-cover"
                      />
                      {isCurrent && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          {isPlaying ? (
                            <div className="flex items-end gap-[2px] h-3">
                              <span className="w-1 bg-[#FF4D6D] animate-eq-1 rounded-full" />
                              <span className="w-1 bg-[#FF4D6D] animate-eq-2 rounded-full" />
                              <span className="w-1 bg-[#FF4D6D] animate-eq-3 rounded-full" />
                            </div>
                          ) : (
                            <Play size={14} className="text-[#FFF0F3]" />
                          )}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate text-[#FFF0F3]">
                        {track.title}
                      </div>
                      <div className="text-[11px] text-[#C97A8E] truncate flex items-center gap-1.5">
                        <span>{track.artist}</span>
                        {track.sourceType === 'youtube' || track.youtubeId || (track.src && track.src.includes('youtu')) ? (
                          <span className="px-1 text-[8px] font-medium bg-red-600/30 text-red-300 border border-red-500/30 rounded">
                            YT
                          </span>
                        ) : null}
                      </div>
                    </div>

                  </div>

                  {/* Right: Duration */}
                  <div className="text-[11px] font-mono text-[#C97A8E] ml-2 flex-shrink-0">
                    {formatAudioTime(track.durationSeconds || 180)}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
