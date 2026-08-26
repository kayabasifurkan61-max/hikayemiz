import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useSiteData } from '../context/SiteDataContext';
import { calculateElapsedTime } from '../utils/dateUtils';
import { Sparkles, Heart, Clock, CalendarHeart, Flame } from 'lucide-react';
import { TimeBreakdown } from '../types';

export const RelationshipCounter: React.FC = () => {
  const { data } = useSiteData();
  const siteConfig = data.general;
  const meetingDate = siteConfig.meetingDate || '2026-08-23T00:00:00';
  const relationshipDate = siteConfig.relationshipDate || siteConfig.relationshipStartDate || '2026-08-24T00:00:00';

  const [meetingTime, setMeetingTime] = useState<TimeBreakdown>(() => 
    calculateElapsedTime(meetingDate)
  );
  
  const [relationshipTime, setRelationshipTime] = useState<TimeBreakdown>(() => 
    calculateElapsedTime(relationshipDate)
  );

  useEffect(() => {
    setMeetingTime(calculateElapsedTime(meetingDate));
    setRelationshipTime(calculateElapsedTime(relationshipDate));

    const timer = setInterval(() => {
      setMeetingTime(calculateElapsedTime(meetingDate));
      setRelationshipTime(calculateElapsedTime(relationshipDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [meetingDate, relationshipDate]);


  const renderTimeGrid = (time: TimeBreakdown) => [
    { label: 'GÜN', value: time.days.toLocaleString('tr-TR') },
    { label: 'SAAT', value: time.hours.toString().padStart(2, '0') },
    { label: 'DAKİKA', value: time.minutes.toString().padStart(2, '0') },
    { label: 'SANİYE', value: time.seconds.toString().padStart(2, '0') },
  ];

  return (
    <section id="time" className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 z-10">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#FF4D6D] text-xs uppercase tracking-[0.25em] font-medium mb-4"
        >
          <Clock size={13} />
          <span>CANLI SAYAÇLAR</span>
        </motion.div>
        
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-4"
        >
          Zaman Bizim Tarafımızda
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-sm sm:text-base text-[#FFB3C1] font-light leading-relaxed"
        >
          Tanıştığımız ilk saniyeden 'biz' olduğumuz ana kadar, birlikte geçen her anın kaydı.
        </motion.p>
      </div>

      {/* Two Independent Counter Panels (Tanışma & Sevgili Olma) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
        {/* 1. TANIŞMA SAYACI */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl bg-[#1C0A10]/90 border border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between overflow-hidden group hover:border-[#FF4D6D]/30 transition-all"
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF4D6D]/5 rounded-full blur-3xl pointer-events-none" />

          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white/5 text-[#FF4D6D] border border-white/10">
                  <CalendarHeart size={20} />
                </div>
                <div>
                  <span className="text-[11px] font-semibold tracking-[0.25em] text-[#FF4D6D] uppercase block">
                    23 AĞUSTOS 2026
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-serif text-[#FFF0F3]">
                    TANIŞALI
                  </h3>
                </div>
              </div>
              <span className="text-xs text-[#C97A8E] font-mono">01</span>
            </div>

            <p className="text-xs text-[#FFB3C1] font-light mb-6">
              İlk kez göz göze geldiğimiz ve hikâyemizin ilk tohumunun atıldığı andan beri.
            </p>

            {/* Time Grid (2x2 on mobile, 4 in row on tablet/desktop) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {renderTimeGrid(meetingTime).map((item) => (
                <div
                  key={item.label}
                  className="p-4 rounded-2xl bg-[#270F16]/90 border border-white/5 text-center flex flex-col justify-center"
                >
                  <span className="font-mono text-2xl sm:text-3xl md:text-4xl text-[#FFF0F3] font-medium tracking-tight block">
                    {item.value}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-semibold tracking-widest text-[#C97A8E] uppercase mt-1">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-[#C97A8E]">
            <span>Gerçek zamanlı sayaç</span>
            <span className="text-[#FF4D6D]">İlk Karşılaşma</span>
          </div>
        </motion.div>

        {/* 2. SEVGİLİ OLMA SAYACI */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative rounded-3xl bg-[#1C0A10]/90 border border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between overflow-hidden group hover:border-[#FF4D6D]/30 transition-all"
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#C9184A]/6 rounded-full blur-3xl pointer-events-none" />

          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#FF4D6D]/10 text-[#FF4D6D] border border-[#FF4D6D]/20">
                  <Flame size={20} />
                </div>
                <div>
                  <span className="text-[11px] font-semibold tracking-[0.25em] text-[#FF4D6D] uppercase block">
                    24 AĞUSTOS 2026
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-serif text-[#FFF0F3]">
                    SEVGİLİ OLALI
                  </h3>
                </div>
              </div>
              <span className="text-xs text-[#C97A8E] font-mono">02</span>
            </div>

            <p className="text-xs text-[#FFB3C1] font-light mb-6">
              Ellerimizi kenetleyip yeni bir hayata adım attığımız, 'biz' olduğumuz andan beri.
            </p>

            {/* Time Grid (2x2 on mobile, 4 in row on tablet/desktop) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {renderTimeGrid(relationshipTime).map((item) => (
                <div
                  key={item.label}
                  className="p-4 rounded-2xl bg-[#270F16]/90 border border-white/5 text-center flex flex-col justify-center"
                >
                  <span className="font-mono text-2xl sm:text-3xl md:text-4xl text-[#FFF0F3] font-medium tracking-tight block">
                    {item.value}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-semibold tracking-widest text-[#C97A8E] uppercase mt-1">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-[#C97A8E]">
            <span>Gerçek zamanlı sayaç</span>
            <span className="text-[#FF4D6D]">Yeni Bir Sayfa</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
