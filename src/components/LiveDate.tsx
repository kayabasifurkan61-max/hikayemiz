import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Compass } from 'lucide-react';
import { getLiveIstanbulDateTime } from '../utils/dateUtils';

export const LiveDate: React.FC = () => {
  const [dateTime, setDateTime] = useState(getLiveIstanbulDateTime);

  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(getLiveIstanbulDateTime());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="story" className="relative max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-2xl bg-[#11141A]/80 border border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-2xl"
      >
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-[#FF4D6D]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Left info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FF4D6D] animate-pulse" />
              <span className="text-[11px] font-semibold tracking-[0.25em] text-[#FF4D6D] uppercase">
                BUGÜN
              </span>
              <span className="text-xs text-[#C97A8E] font-light">• Türkiye (Europe/Istanbul)</span>
            </div>
            
            <div className="flex items-baseline flex-wrap gap-3 sm:gap-4">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-[#FFF0F3] font-normal tracking-tight">
                {dateTime.formattedDate}
              </h2>
              <span className="text-sm sm:text-base text-[#FFB3C1] font-light font-sans">
                {dateTime.dayName}
              </span>
            </div>
          </div>

          {/* Right Live Ticking Clock & Subtitle */}
          <div className="flex flex-col md:items-end gap-2 pt-4 md:pt-0 border-t md:border-t-0 border-white/5 w-full md:w-auto">
            <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#270F16] border border-white/5 font-mono text-xl sm:text-2xl text-[#FFF0F3] tracking-wider shadow-inner">
              <Clock size={16} className="text-[#FF4D6D]" />
              <span>{dateTime.formattedTime}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#FFB3C1] font-editorial italic text-left md:text-right">
              "Ve hikâyemiz her an devam ediyor."
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
