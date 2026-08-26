import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { MusicTrack } from '../types';
import { useSiteData } from './SiteDataContext';

export function extractYouTubeId(urlOrId: string): string | null {
  if (!urlOrId) return null;
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  
  // Match standard youtube, youtu.be, shorts, music.youtube, embed
  const match = trimmed.match(/(?:youtube(?:-nocookie)?\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|\S*?[?&]v=)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/i);
  return match ? match[1] : null;
}

interface MusicContextType {
  tracks: MusicTrack[];
  currentTrackIndex: number;
  currentTrack: MusicTrack;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isPlaylistOpen: boolean;
  isMinimized: boolean;
  isYouTube: boolean;
  youtubeId: string | null;
  showVideo: boolean;
  setShowVideo: (show: boolean) => void;
  togglePlay: (forcePlay?: boolean) => void;
  startPlayback: () => void;
  playTrack: (index: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (seconds: number) => void;
  setVolume: (val: number) => void;
  toggleMute: () => void;
  togglePlaylist: () => void;
  setIsPlaylistOpen: (open: boolean) => void;
  toggleMinimize: () => void;
  setIsMinimized: (minimized: boolean) => void;
}

const MusicContext = createContext<MusicContextType | null>(null);

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data } = useSiteData();
  const tracks = data.music && data.music.length > 0 ? data.music : [];
  
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(180);
  const [isPlaylistOpen, setIsPlaylistOpen] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [showVideo, setShowVideo] = useState<boolean>(false);

  // Volume & Mute State
  const [volume, setVolumeState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('site_music_volume');
      return saved ? parseFloat(saved) : 0.7;
    } catch {
      return 0.7;
    }
  });
  
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('site_music_muted') === 'true';
    } catch {
      return false;
    }
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);

  const safeIndex = currentTrackIndex < tracks.length ? currentTrackIndex : 0;
  const currentTrack: MusicTrack = tracks[safeIndex] || {
    id: 0,
    title: 'Şarkı Seçilmedi',
    artist: '—',
    src: '',
    cover: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=400&q=80'
  };

  const detectedYtId = currentTrack.youtubeId || extractYouTubeId(currentTrack.src) || (currentTrack.sourceType === 'youtube' ? extractYouTubeId(currentTrack.src) : null);
  const isYouTube = !!detectedYtId;

  // Send command to YouTube iframe via postMessage
  const postYtCommand = (func: string, args: any = '') => {
    const iframe = ytIframeRef.current || (document.getElementById('yt-universal-iframe') as HTMLIFrameElement);
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        '*'
      );
    }
  };

  // Listen to YouTube postMessage events
  useEffect(() => {
    const handleYtMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'string') return;
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.event === 'onStateChange') {
          // 0: Ended, 1: Playing, 2: Paused, 3: Buffering
          if (parsed.info === 0) {
            nextTrack();
          } else if (parsed.info === 1) {
            setIsPlaying(true);
          } else if (parsed.info === 2) {
            setIsPlaying(false);
          }
        } else if (parsed.event === 'infoDelivery' && parsed.info) {
          if (typeof parsed.info.currentTime === 'number') {
            setCurrentTime(parsed.info.currentTime);
          }
          if (typeof parsed.info.duration === 'number' && parsed.info.duration > 0) {
            setDuration(parsed.info.duration);
          }
        }
      } catch {
        // ignore non-json messages
      }
    };

    window.addEventListener('message', handleYtMessage);
    return () => window.removeEventListener('message', handleYtMessage);
  }, [safeIndex, tracks.length]);

  // Initialize HTML5 Audio Element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = isMuted ? 0 : volume;
    audioRef.current = audio;

    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      } else if (currentTrack.durationSeconds) {
        setDuration(currentTrack.durationSeconds);
      }
    };

    const onTimeUpdate = () => {
      if (!isYouTube) {
        setCurrentTime(audio.currentTime);
      }
    };

    const onEnded = () => {
      nextTrack();
    };

    const onError = () => {
      if (currentTrack.durationSeconds) {
        setDuration(currentTrack.durationSeconds);
      }
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Handle Track Changes
  useEffect(() => {
    const audio = audioRef.current;
    const wasPlaying = isPlaying;
    setCurrentTime(0);
    setDuration(currentTrack.durationSeconds || 180);

    if (isYouTube) {
      if (audio) {
        audio.pause();
      }
      // If was playing, tell YouTube iframe to play
      setTimeout(() => {
        if (wasPlaying) {
          postYtCommand('playVideo');
        }
        postYtCommand('setVolume', [isMuted ? 0 : volume * 100]);
      }, 300);
    } else {
      postYtCommand('pauseVideo');

      if (audio && currentTrack.src) {
        audio.src = currentTrack.src;
        audio.load();
        if (wasPlaying) {
          audio.play().catch(() => setIsPlaying(false));
        }
      }
    }

    // Media Session API
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: 'Bizim Hikâyemiz — Our Story',
        artwork: [
          { src: currentTrack.cover, sizes: '512x512', type: 'image/jpeg' }
        ]
      });

      navigator.mediaSession.setActionHandler('play', () => togglePlay(true));
      navigator.mediaSession.setActionHandler('pause', () => togglePlay(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => prevTrack());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime !== undefined) {
          seek(details.seekTime);
        }
      });
    }
  }, [safeIndex, isYouTube, detectedYtId]);

  // Volume & Mute Updates
  useEffect(() => {
    const effectiveVol = isMuted ? 0 : volume;
    if (audioRef.current) {
      audioRef.current.volume = effectiveVol;
    }
    postYtCommand('setVolume', [effectiveVol * 100]);
    if (isMuted) {
      postYtCommand('mute');
    } else {
      postYtCommand('unMute');
    }

    try {
      localStorage.setItem('site_music_volume', volume.toString());
      localStorage.setItem('site_music_muted', isMuted ? 'true' : 'false');
    } catch {
      // ignore
    }
  }, [volume, isMuted]);

  // Play / Pause Toggle
  const togglePlay = (forcePlay?: boolean) => {
    const shouldPlay = typeof forcePlay === 'boolean' ? forcePlay : !isPlaying;

    if (isYouTube) {
      if (shouldPlay) {
        postYtCommand('playVideo');
        setIsPlaying(true);
      } else {
        postYtCommand('pauseVideo');
        setIsPlaying(false);
      }
    } else {
      const audio = audioRef.current;
      if (!audio) return;

      if (!shouldPlay) {
        audio.pause();
        setIsPlaying(false);
      } else {
        if (!audio.src && currentTrack.src) {
          audio.src = currentTrack.src;
        }
        audio.play().then(() => {
          setIsPlaying(true);
        }).catch((e) => {
          console.warn('Audio play request error:', e);
          setIsPlaying(false);
        });
      }
    }
  };

  const startPlayback = () => {
    setIsPlaying(true);
    if (isYouTube) {
      postYtCommand('playVideo');
    } else {
      if (audioRef.current) {
        if (!audioRef.current.src && currentTrack.src) {
          audioRef.current.src = currentTrack.src;
        }
        audioRef.current.play().catch(() => {});
      }
    }
  };

  const playTrack = (index: number) => {
    if (index >= 0 && index < tracks.length) {
      setCurrentTrackIndex(index);
      setIsPlaying(true);
      setTimeout(() => {
        togglePlay(true);
      }, 100);
    }
  };

  const nextTrack = useCallback(() => {
    if (tracks.length === 0) return;
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  }, [tracks.length]);

  const prevTrack = useCallback(() => {
    if (tracks.length === 0) return;
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  }, [tracks.length]);

  const seek = (seconds: number) => {
    const clamped = Math.max(0, Math.min(seconds, duration || 1000));
    setCurrentTime(clamped);

    if (isYouTube) {
      postYtCommand('seekTo', [clamped, true]);
    } else {
      if (audioRef.current) {
        audioRef.current.currentTime = clamped;
      }
    }
  };

  const setVolume = (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const togglePlaylist = () => {
    setIsPlaylistOpen((prev) => !prev);
  };

  const toggleMinimize = () => {
    setIsMinimized((prev) => !prev);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      } else if (e.code === 'ArrowRight') {
        seek(currentTime + 5);
      } else if (e.code === 'ArrowLeft') {
        seek(currentTime - 5);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, currentTime, duration, isMuted, isYouTube]);

  return (
    <MusicContext.Provider
      value={{
        tracks,
        currentTrackIndex: safeIndex,
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isPlaylistOpen,
        isMinimized,
        isYouTube,
        youtubeId: detectedYtId,
        showVideo,
        setShowVideo,
        togglePlay,
        startPlayback,
        playTrack,
        nextTrack,
        prevTrack,
        seek,
        setVolume,
        toggleMute,
        togglePlaylist,
        setIsPlaylistOpen,
        toggleMinimize,
        setIsMinimized,
      }}
    >
      {children}

      {/* Real YouTube IFrame Embedded directly in DOM (only active outside admin panel) */}
      {isYouTube && detectedYtId && typeof window !== 'undefined' && !window.location.pathname.includes('/admin') && !window.location.pathname.includes('/yönetici') && (
        <div
          className={`fixed transition-all duration-300 z-50 ${
            showVideo
              ? 'bottom-24 right-4 sm:right-8 w-[280px] sm:w-[340px] aspect-video rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-black'
              : 'pointer-events-none opacity-0 -bottom-[999px] -right-[999px] w-64 h-36'
          }`}
        >
          <iframe
            id="yt-universal-iframe"
            ref={ytIframeRef}
            src={`https://www.youtube.com/embed/${detectedYtId}?enablejsapi=1&autoplay=1&playsinline=1&controls=1&origin=${encodeURIComponent(
              typeof window !== 'undefined' ? window.location.origin : ''
            )}`}
            title="YouTube Player"
            allow="autoplay; encrypted-media; picture-in-picture"
            className="w-full h-full border-0"
          />
        </div>
      )}

    </MusicContext.Provider>
  );
};

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};
