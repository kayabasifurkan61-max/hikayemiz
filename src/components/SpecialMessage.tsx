import React from 'react';
import { motion } from 'motion/react';
import { Quote, Sparkles } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export const SpecialMessage: React.FC = () => {
  const { data } = useSiteData();
  const siteConfig = data.general;

  return (
    <section className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-3xl bg-[#11141A]/90 border border-white/10 p-8 sm:p-14 lg:p-16 backdrop-blur-2xl shadow-2xl text-center"
      >
        {/* Background Blurred Image & Ambient Glow */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
          <img
            src="https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=80"
            alt="Atmosphere"
            className="w-full h-full object-cover filter blur-xl scale-110"
          />
          <div className="absolute inset-0 bg-[#120508]/80" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-6 sm:space-y-8">
          {/* Top Quote Icon */}
          <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#FF4D6D]">
            <Quote size={20} className="rotate-180" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-semibold tracking-[0.3em] uppercase text-[#FF4D6D] block">
              BUGÜN SANA SÖYLEMEK İSTEDİĞİM...
            </span>
          </div>

          {/* Main Large Emotional Quote */}
          <blockquote className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-serif text-[#FFF0F3] font-normal leading-relaxed tracking-tight italic">
            "{siteConfig.specialMessage}"
          </blockquote>

          {/* Author Signature */}
          <div className="pt-4 flex flex-col items-center">
            <span className="font-romantic text-3xl sm:text-4xl text-[#FF4D6D]">
              {siteConfig.specialMessageAuthor}
            </span>
            <span className="text-xs uppercase tracking-[0.25em] text-[#C97A8E] mt-3 font-medium">
              {siteConfig.coupleNames.first} &amp; {siteConfig.coupleNames.second}
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
