import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Feather, Copy, Check, Heart, Type, Sparkles } from 'lucide-react';
import { PoemItem } from '../types';

interface PoemReaderProps {
  poem: PoemItem | null;
  isOpen: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const PoemReader: React.FC<PoemReaderProps> = ({
  poem,
  isOpen,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}) => {
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [isCopied, setIsCopied] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (poem) {
      try {
        const saved = localStorage.getItem('site_liked_poems');
        const map = saved ? JSON.parse(saved) : {};
        setIsLiked(!!map[poem.id]);
      } catch {
        setIsLiked(false);
      }
    }
  }, [poem]);

  const toggleLike = () => {
    if (!poem) return;
    try {
      const saved = localStorage.getItem('site_liked_poems');
      const map = saved ? JSON.parse(saved) : {};
      const updated = { ...map, [poem.id]: !isLiked };
      localStorage.setItem('site_liked_poems', JSON.stringify(updated));
      setIsLiked(!isLiked);
    } catch {
      setIsLiked(!isLiked);
    }
  };

  const copyFullPoem = () => {
    if (!poem) return;
    const text = `${poem.title}\n\n${poem.content}\n\n${poem.dedication || ''}\n— ${poem.author || 'Bizim Hikâyemiz'}`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2200);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && hasNext) {
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onPrev, onNext, hasPrev, hasNext]);

  // Lock body scroll when reader is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!poem) return null;

  const fontClasses = {
    sm: 'text-lg sm:text-xl md:text-2xl leading-[1.7]',
    base: 'text-xl sm:text-2xl md:text-[26px] leading-[1.8]',
    lg: 'text-2xl sm:text-3xl md:text-[30px] leading-[1.9]',
    xl: 'text-3xl sm:text-4xl md:text-[36px] leading-[2.0]',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#100407]/95 px-4 py-8 sm:p-12 overflow-y-auto selection:bg-[#FF4D6D]/30 backdrop-blur-xl"
        >
          {/* Ambient Background Aura */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-[#FF4D6D]/8 rounded-full blur-[140px]" />
          </div>

          {/* Top Control Bar */}
          <div className="fixed top-5 left-0 right-0 z-50 flex items-center justify-between px-6 max-w-5xl mx-auto">
            {/* Font Size & Tool buttons */}
            <div className="flex items-center gap-2 bg-[#1C0A10]/80 border border-white/10 rounded-full px-3 py-1.5 backdrop-blur-md">
              <span className="text-[11px] text-[#C97A8E] flex items-center gap-1 font-medium pr-1 border-r border-white/10">
                <Type size={12} /> Boyut:
              </span>
              <button
                onClick={() => setFontSize('sm')}
                className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${
                  fontSize === 'sm' ? 'bg-[#FF4D6D] text-white' : 'text-[#FFB3C1] hover:text-white'
                }`}
              >
                A-
              </button>
              <button
                onClick={() => setFontSize('base')}
                className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${
                  fontSize === 'base' ? 'bg-[#FF4D6D] text-white' : 'text-[#FFB3C1] hover:text-white'
                }`}
              >
                A
              </button>
              <button
                onClick={() => setFontSize('lg')}
                className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${
                  fontSize === 'lg' ? 'bg-[#FF4D6D] text-white' : 'text-[#FFB3C1] hover:text-white'
                }`}
              >
                A+
              </button>
            </div>

            {/* Right: Actions and Close */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={copyFullPoem}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1C0A10]/80 hover:bg-[#270F16] text-xs text-[#FFB3C1] hover:text-white transition-colors backdrop-blur-md border border-white/10 cursor-pointer"
                title="Şiiri Kopyala"
              >
                {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                <span className="hidden sm:inline">{isCopied ? 'Kopyalandı!' : 'Kopyala'}</span>
              </button>

              <button
                onClick={toggleLike}
                className={`p-2.5 rounded-full backdrop-blur-md border transition-colors cursor-pointer ${
                  isLiked
                    ? 'bg-[#FF4D6D]/20 border-[#FF4D6D]/40 text-[#FF4D6D]'
                    : 'bg-[#1C0A10]/80 border-white/10 text-[#FFB3C1] hover:text-[#FF4D6D]'
                }`}
                title={isLiked ? 'Beğenildi' : 'Beğen'}
              >
                <Heart size={16} className={isLiked ? 'fill-[#FF4D6D]' : ''} />
              </button>

              <button
                onClick={onClose}
                className="p-2.5 rounded-full bg-[#1C0A10]/80 hover:bg-white/10 text-[#FFB3C1] hover:text-[#FFF0F3] transition-colors backdrop-blur-md border border-white/10 cursor-pointer"
                aria-label="Kapat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Desktop Left Nav */}
          {hasPrev && (
            <button
              onClick={onPrev}
              className="fixed left-6 sm:left-10 top-1/2 -translate-y-1/2 z-50 p-3.5 rounded-full bg-[#1C0A10]/80 hover:bg-[#FF4D6D]/20 text-[#FFB3C1] hover:text-[#FFF0F3] transition-all backdrop-blur-md border border-white/10 hidden sm:flex items-center justify-center cursor-pointer shadow-lg"
              aria-label="Önceki Şiir"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Desktop Right Nav */}
          {hasNext && (
            <button
              onClick={onNext}
              className="fixed right-6 sm:right-10 top-1/2 -translate-y-1/2 z-50 p-3.5 rounded-full bg-[#1C0A10]/80 hover:bg-[#FF4D6D]/20 text-[#FFB3C1] hover:text-[#FFF0F3] transition-all backdrop-blur-md border border-white/10 hidden sm:flex items-center justify-center cursor-pointer shadow-lg"
              aria-label="Sonraki Şiir"
            >
              <ChevronRight size={24} />
            </button>
          )}

          {/* Reader Content Card */}
          <motion.div
            key={poem.id}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl mx-auto my-auto text-center pt-20 pb-16 px-6 sm:px-12 z-10 bg-gradient-to-b from-[#19070D]/90 via-[#140509]/95 to-[#0E0306]/95 border border-[#FF4D6D]/15 rounded-3xl shadow-[0_20px_70px_rgba(0,0,0,0.6)]"
          >
            {/* Number and Date Badge */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <span className="text-[11px] font-mono tracking-widest text-[#FF4D6D] uppercase font-semibold bg-[#FF4D6D]/10 px-2.5 py-1 rounded-full border border-[#FF4D6D]/20">
                ŞİİR {poem.number || '01'}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D]/40" />
              <span className="text-xs text-[#C97A8E] font-light">
                {poem.date}
              </span>
              {poem.category && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D]/40" />
                  <span className="text-xs text-[#FFB3C1]/80 italic">
                    {poem.category}
                  </span>
                </>
              )}
            </div>

            {/* Poem Title */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-wide mb-8">
              {poem.title}
            </h2>

            {/* Subtle Divider */}
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#FF4D6D]/60 to-transparent mx-auto mb-10" />

            {/* Poem Content (Preserves line breaks) */}
            <div
              className={`font-serif text-[#FFF0F3]/95 font-normal tracking-wide whitespace-pre-line text-center max-w-xl mx-auto mb-12 select-text ${fontClasses[fontSize]}`}
            >
              {poem.content}
            </div>

            {/* Dedication and Author Footer */}
            <div className="mt-12 pt-8 border-t border-white/10 flex flex-col items-center gap-2.5">
              <div className="flex items-center gap-2 text-sm text-[#FF4D6D] italic font-serif">
                <Feather size={15} className="text-[#FF4D6D]/70" />
                <span>{poem.dedication || "Bu şiir sana."}</span>
              </div>
              {poem.author && (
                <span className="text-xs tracking-widest text-[#C97A8E] uppercase font-mono">
                  — {poem.author}
                </span>
              )}
            </div>

            {/* Mobile Navigation bar */}
            <div className="flex items-center justify-between sm:hidden mt-10 pt-4 border-t border-white/10">
              <button
                onClick={onPrev}
                disabled={!hasPrev}
                className="px-4 py-2 rounded-xl text-xs bg-white/5 text-[#FFB3C1] disabled:opacity-25 disabled:pointer-events-none flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft size={16} />
                <span>Önceki</span>
              </button>
              <span className="text-xs text-[#C97A8E] font-mono">
                {poem.number}
              </span>
              <button
                onClick={onNext}
                disabled={!hasNext}
                className="px-4 py-2 rounded-xl text-xs bg-white/5 text-[#FFB3C1] disabled:opacity-25 disabled:pointer-events-none flex items-center gap-1.5 cursor-pointer"
              >
                <span>Sonraki</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
