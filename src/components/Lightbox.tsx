import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Calendar, MapPin } from 'lucide-react';
import { PhotoItem } from '../types';

interface LightboxProps {
  photos: PhotoItem[];
  selectedIndex: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  photos,
  selectedIndex,
  onClose,
  onPrev,
  onNext,
}) => {
  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, onClose, onPrev, onNext]);

  // Lock body scroll when lightbox is open
  useEffect(() => {
    if (selectedIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedIndex]);

  return (
    <AnimatePresence>
      {activePhoto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120508]/95 backdrop-blur-2xl p-4 sm:p-6 lg:p-10 select-none"
          onClick={onClose}
        >
          {/* Close Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-4 sm:top-6 right-4 sm:right-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF0F3] transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>

          {/* Navigation Controls */}
          {photos.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF0F3] transition-colors cursor-pointer"
                aria-label="Önceki Fotoğraf"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF0F3] transition-colors cursor-pointer"
                aria-label="Sonraki Fotoğraf"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          {/* Main Photo Card & Metadata */}
          <motion.div
            key={activePhoto.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center justify-center rounded-2xl overflow-hidden bg-[#11141A] border border-white/10 shadow-2xl"
          >
            {/* Image display */}
            <div className="relative w-full max-h-[68vh] overflow-hidden flex items-center justify-center bg-black/40">
              <img
                src={activePhoto.image}
                alt={activePhoto.title}
                className="max-h-[68vh] w-auto max-w-full object-contain rounded-t-2xl"
                loading="eager"
              />
            </div>

            {/* Bottom Photo Information */}
            <div className="w-full p-5 sm:p-6 bg-[#11141A] border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-3 text-xs text-[#FF4D6D]">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={13} />
                    {activePhoto.date}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5 text-[#FFB3C1]">
                    <MapPin size={13} />
                    {activePhoto.location}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-serif text-[#FFF0F3]">
                  {activePhoto.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#FFB3C1] font-light leading-relaxed">
                  {activePhoto.description}
                </p>
              </div>

              {/* Photo Index Tracker */}
              <div className="text-xs font-mono text-[#C97A8E] self-end sm:self-center">
                {(selectedIndex ?? 0) + 1} / {photos.length}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
