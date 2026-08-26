import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Camera, MapPin, Calendar, Maximize2, Sparkles } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { Lightbox } from './Lightbox';

export const Gallery: React.FC = () => {
  const { data } = useSiteData();
  const photos = data.photos || [];
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);


  const openLightbox = (index: number) => {
    setSelectedIndex(index);
  };

  const closeLightbox = () => {
    setSelectedIndex(null);
  };

  const handlePrev = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((prev) => (prev! - 1 + photos.length) % photos.length);
    }
  };

  const handleNext = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((prev) => (prev! + 1) % photos.length);
    }
  };

  return (
    <section id="gallery" className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#FF4D6D] text-xs uppercase tracking-[0.25em] font-medium mb-4">
          <Camera size={13} />
          <span>FOTOĞRAF GALERİSİ</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-4">
          BİZDEN KARELER
        </h2>
        <p className="text-sm sm:text-base text-[#FFB3C1] font-light leading-relaxed">
          Birlikte dondurduğumuz en kıymetli anlar ve yüzümüzü güldüren hatıralar.
        </p>
      </div>

      {/* Empty State Fallback */}
      {photos.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl bg-[#11141A]/50 border border-white/5">
          <Sparkles size={24} className="text-[#FF4D6D] mx-auto mb-3" />
          <h3 className="text-lg font-serif text-[#FFF0F3]">Henüz bir anı eklenmedi.</h3>
          <p className="text-xs text-[#C97A8E] mt-1">Yakında burası güzel karelerle dolacak.</p>
        </div>
      ) : (
        /* Masonry Grid (Columns) */
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {photos.map((photo, index) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: (index % 4) * 0.08 }}
              onClick={() => openLightbox(index)}
              className="relative group cursor-pointer overflow-hidden rounded-2xl bg-[#11141A] border border-white/10 break-inside-avoid shadow-lg transition-all duration-300 hover:border-[#FF4D6D]/40 hover:shadow-2xl"
            >
              {/* Image */}
              <div className="relative overflow-hidden aspect-auto">
                <img
                  src={photo.image}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Top Location / Date pill on image */}
                <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#120508]/80 backdrop-blur-md text-[10px] text-[#FFF0F3] border border-white/10 font-medium">
                    {photo.date}
                  </span>
                </div>

                {/* Hover overlay with Gradient & Info reveal */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#120508] via-[#120508]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <div className="transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-[11px] text-[#FF4D6D] font-medium">
                        <MapPin size={11} />
                        {photo.location}
                      </span>
                      <Maximize2 size={14} className="text-[#FFF0F3]/70" />
                    </div>
                    <h3 className="text-base font-serif text-[#FFF0F3]">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-[#FFB3C1] line-clamp-2 font-light">
                      {photo.description}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Lightbox
        photos={photos}
        selectedIndex={selectedIndex}
        onClose={closeLightbox}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </section>
  );
};
