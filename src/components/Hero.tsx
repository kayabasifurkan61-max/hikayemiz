import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { calculateRelationshipTime } from '../utils/dateUtils';
import { useMusic } from '../context/MusicContext';

export const Hero: React.FC = () => {
  const { data } = useSiteData();
  const siteConfig = data.general;
  const targetDate = siteConfig.relationshipDate || siteConfig.relationshipStartDate || '2026-08-24T00:00:00';
  const [time, setTime] = useState(() => calculateRelationshipTime(targetDate));
  const { isPlaying, currentTrack } = useMusic();

  useEffect(() => {
    setTime(calculateRelationshipTime(targetDate));
    const timer = setInterval(() => {
      setTime(calculateRelationshipTime(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);


  const scrollToStory = () => {
    const element = document.querySelector('#story');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      className="relative w-full min-h-[92svh] lg:min-h-[100svh] flex flex-col justify-between items-center px-4 sm:px-6 lg:px-8 pt-28 pb-12 overflow-hidden select-none"
    >
      {/* Background Video / Cinematic Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1920&q=80"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105 filter brightness-75 contrast-110"
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-young-couple-walking-on-a-beach-at-sunset-4028-large.mp4" type="video/mp4" />
        </video>

        {/* Ambient music reactive glow */}
        {isPlaying && (
          <div
            className="absolute inset-0 opacity-25 transition-opacity duration-1000 mix-blend-soft-light"
            style={{
              background: `radial-gradient(circle at center, ${currentTrack.ambientColor || '#FF4D6D'} 0%, transparent 70%)`
            }}
          />
        )}

        {/* Cinematic Vignette and Dark Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#120508]/90 via-[#120508]/60 to-[#120508]" />
        <div className="absolute inset-0 bg-radial-[circle_at_center,_transparent_30%,_rgba(8,9,12,0.85)_100%]" />
        <div className="absolute inset-0 film-grain opacity-40" />
      </div>

      {/* Top spacer */}
      <div />

      {/* Hero Central Content */}
      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center justify-center my-auto">
        {/* Label Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-6 sm:mb-8"
        >
          <Sparkles size={13} className="text-[#FF4D6D]" />
          <span className="text-[11px] font-semibold tracking-[0.3em] uppercase text-[#FFF0F3] pt-0.5">
            OUR STORY
          </span>
          <span className="w-1 h-1 rounded-full bg-[#FF4D6D]" />
          <span className="text-2xl text-[#FF4D6D] font-romantic">
            {siteConfig.coupleNames.first} &amp; {siteConfig.coupleNames.second}
          </span>
        </motion.div>

        {/* Main Big Cinematic Typography */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-serif text-[#FFF0F3] font-normal leading-[1.08] tracking-tight mb-6 max-w-3xl whitespace-pre-line"
          style={{
            fontSize: 'clamp(2.75rem, 7vw, 6.5rem)',
          }}
        >
          {siteConfig.heroTitle}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-sm sm:text-base md:text-lg text-[#FFB3C1] font-light max-w-xl mx-auto leading-relaxed mb-8 sm:mb-10 px-4"
        >
          {siteConfig.heroSubtitle}
        </motion.p>

        {/* Live Quick Counter Ribbon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="inline-flex items-center flex-wrap justify-center gap-3 sm:gap-6 px-5 sm:px-8 py-3 rounded-2xl bg-[#11141A]/70 border border-white/10 backdrop-blur-xl shadow-2xl text-xs sm:text-sm text-[#FFF0F3]"
        >
          <span className="text-[#FFB3C1] uppercase tracking-wider text-[11px] font-medium">Birlikte</span>
          <div className="flex items-center gap-3 sm:gap-4 font-mono font-medium">
            <span className="text-[#FFF0F3]"><strong className="text-[#FF4D6D] font-semibold text-sm sm:text-base">{time.days}</strong> GÜN</span>
            <span className="text-[#C97A8E]">•</span>
            <span className="text-[#FFF0F3]"><strong className="text-[#FF4D6D] font-semibold text-sm sm:text-base">{time.hours.toString().padStart(2, '0')}</strong> SAAT</span>
            <span className="text-[#C97A8E] hidden xs:inline">•</span>
            <span className="text-[#FFF0F3] hidden xs:inline"><strong className="text-[#FF4D6D] font-semibold text-sm sm:text-base">{time.minutes.toString().padStart(2, '0')}</strong> DAKİKA</span>
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Indicator ("KEŞFET") */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.7 }}
        className="relative z-10 flex flex-col items-center pt-8 cursor-pointer"
        onClick={scrollToStory}
      >
        <button
          className="group flex flex-col items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#C97A8E] hover:text-[#FF4D6D] transition-colors cursor-pointer"
          aria-label="Aşağı kaydır ve hikâyeyi keşfet"
        >
          <span>KEŞFET</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#FF4D6D]/40 transition-colors"
          >
            <ChevronDown size={15} className="text-[#FFB3C1] group-hover:text-[#FF4D6D]" />
          </motion.div>
        </button>
      </motion.div>
    </section>
  );
};
