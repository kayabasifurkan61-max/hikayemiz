import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Calendar, MapPin, Milestone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export const Timeline: React.FC = () => {
  const { data } = useSiteData();
  const timelineData = data.timeline || [];

  return (
    <section id="timeline" className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#FF4D6D] text-xs uppercase tracking-[0.25em] font-medium mb-4">
          <Milestone size={13} />
          <span>HİKÂYEMİZİN BAŞLANGICI</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-4">
          Hikâyemizin Başlangıcı
        </h2>
        <p className="text-sm sm:text-base text-[#FFB3C1] font-light leading-relaxed">
          Her şeyin başladığı iki tarih.
        </p>
      </div>

      {timelineData.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl bg-[#11141A]/50 border border-white/5">
          <Sparkles size={24} className="text-[#FF4D6D] mx-auto mb-3" />
          <h3 className="text-lg font-serif text-[#FFF0F3]">Hikâyemize yeni bir sayfa ekleniyor.</h3>
          <p className="text-xs text-[#C97A8E] mt-1">Gelecekteki anılarımız burada yer alacak.</p>
        </div>
      ) : (
        /* Timeline Container with Center Line */
        <div className="relative">
          {/* Vertical Line for Desktop (Centered) & Mobile (Left-aligned) */}
          <div className="absolute top-0 bottom-0 left-4 sm:left-6 md:left-1/2 -translate-x-1/2 w-[1px] bg-gradient-to-b from-transparent via-white/20 to-transparent" />

          {/* Timeline Items */}
          <div className="space-y-12 sm:space-y-16">
            {timelineData.map((item, index) => {
              const isEven = index % 2 === 0;

              return (
                <div
                  key={item.id}
                  className={`relative flex flex-col md:flex-row items-start md:items-center ${
                    isEven ? 'md:flex-row-reverse' : ''
                  } gap-6 md:gap-12 pl-10 sm:pl-14 md:pl-0`}
                >
                  {/* Center Node Indicator */}
                  <div className="absolute left-4 sm:left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#120508] border-2 border-[#FF4D6D] flex items-center justify-center shadow-xl z-20">
                    <span className="text-[10px] font-mono font-bold text-[#FFF0F3]">
                      {item.stepNumber}
                    </span>
                  </div>

                  {/* Content Card (Takes half width on desktop) */}
                  <motion.div
                    initial={{ opacity: 0, x: isEven ? 40 : -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full md:w-[calc(50%-2.5rem)] rounded-2xl bg-[#11141A]/85 border border-white/10 p-5 sm:p-7 backdrop-blur-xl shadow-xl hover:border-[#FF4D6D]/30 transition-all duration-300 group"
                  >
                    {/* Top Metadata */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 text-xs text-[#FF4D6D] font-medium">
                        <Calendar size={13} />
                        <span>{item.date}</span>
                      </div>
                      {item.location && (
                        <div className="flex items-center gap-1 text-[11px] text-[#C97A8E]">
                          <MapPin size={11} />
                          <span>{item.location}</span>
                        </div>
                      )}
                    </div>

                    {/* Milestone Image if present */}
                    {item.image && (
                      <div className="relative w-full h-44 sm:h-52 rounded-xl overflow-hidden mb-4 bg-black/40">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#11141A]/80 via-transparent to-transparent" />
                      </div>
                    )}

                    {/* Title & Description */}
                    <h3 className="text-xl sm:text-2xl font-serif text-[#FFF0F3] font-normal mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#FFB3C1] font-light leading-relaxed">
                      {item.description}
                    </p>
                  </motion.div>

                  {/* Empty spacer for balancing the opposing side on desktop */}
                  <div className="hidden md:block md:w-[calc(50%-2.5rem)]" />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
