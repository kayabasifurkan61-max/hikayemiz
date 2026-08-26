import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useSiteData } from '../context/SiteDataContext';
import { calculateBirthdayCountdown } from '../utils/dateUtils';
import { Calendar, Cake, Sparkles, Heart } from 'lucide-react';
import { BirthdayInfo } from '../types';

interface BirthdayCardProps {
  info: BirthdayInfo;
  delayIndex?: number;
}

const BirthdayCard: React.FC<BirthdayCardProps> = ({ info, delayIndex = 0 }) => {
  const [countdown, setCountdown] = useState(() => calculateBirthdayCountdown(info));

  useEffect(() => {
    setCountdown(calculateBirthdayCountdown(info));
    const timer = setInterval(() => {
      setCountdown(calculateBirthdayCountdown(info));
    }, 1000);
    return () => clearInterval(timer);
  }, [info]);

  const monthsTr = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];
  const formattedDate = `${info.day} ${monthsTr[info.month - 1].toUpperCase()}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: delayIndex * 0.15 }}
      whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
      className="relative rounded-[24px] bg-[#1C0A10]/90 border border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between overflow-hidden group hover:border-[#FF4D6D]/40 hover:shadow-[0_20px_50px_rgba(216,167,177,0.12)] transition-all duration-300"
    >
      {/* Subtle background gradient glow on hover */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF4D6D]/5 group-hover:bg-[#FF4D6D]/10 rounded-full blur-3xl transition-all duration-500 pointer-events-none" />

      <div>
        {/* Top bar with Icon & Label */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-[#FF4D6D]">
              <Calendar size={16} />
            </div>
            <span className="text-[11px] font-semibold tracking-[0.25em] text-[#FF4D6D] uppercase">
              {info.label}
            </span>
          </div>
          <span className="text-xs text-[#C97A8E] font-mono">{info.year}</span>
        </div>

        {/* Big Date Display */}
        <div className="mb-8">
          <h3 className="text-3xl sm:text-4xl font-serif text-[#FFF0F3] tracking-tight mb-1">
            {formattedDate}
          </h3>
          <p className="text-xs text-[#FFB3C1] font-light">
            {info.name} için bir sonraki özel kutlama
          </p>
        </div>

        {/* Countdown / Today celebration */}
        {countdown.isBirthdayToday ? (
          <div className="p-6 rounded-2xl bg-[#FF4D6D]/15 border border-[#FF4D6D]/30 text-center animate-pulse">
            <Cake size={28} className="text-[#FF4D6D] mx-auto mb-2" />
            <h4 className="text-xl font-serif text-[#FFF0F3]">Bugün Doğum Günü!</h4>
            <p className="text-xs text-[#FF4D6D] mt-1 font-light">İyi ki doğdun, iyi ki varsın.</p>
          </div>
        ) : (
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-[#C97A8E] font-medium block">
              BİR SONRAKİ DOĞUM GÜNÜNE KALAN SÜRE
            </span>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              <div className="p-3 sm:p-4 rounded-xl bg-[#270F16]/90 border border-white/5 text-center">
                <span className="font-mono text-xl sm:text-2xl text-[#FFF0F3] font-medium block">
                  {countdown.days}
                </span>
                <span className="text-[9px] sm:text-[10px] font-semibold tracking-wider text-[#C97A8E] uppercase">
                  GÜN
                </span>
              </div>
              <div className="p-3 sm:p-4 rounded-xl bg-[#270F16]/90 border border-white/5 text-center">
                <span className="font-mono text-xl sm:text-2xl text-[#FFF0F3] font-medium block">
                  {countdown.hours.toString().padStart(2, '0')}
                </span>
                <span className="text-[9px] sm:text-[10px] font-semibold tracking-wider text-[#C97A8E] uppercase">
                  SAAT
                </span>
              </div>
              <div className="p-3 sm:p-4 rounded-xl bg-[#270F16]/90 border border-white/5 text-center">
                <span className="font-mono text-xl sm:text-2xl text-[#FFF0F3] font-medium block">
                  {countdown.minutes.toString().padStart(2, '0')}
                </span>
                <span className="text-[9px] sm:text-[10px] font-semibold tracking-wider text-[#C97A8E] uppercase">
                  DAKİKA
                </span>
              </div>
              <div className="p-3 sm:p-4 rounded-xl bg-[#270F16]/90 border border-white/5 text-center">
                <span className="font-mono text-xl sm:text-2xl text-[#FFF0F3] font-medium block">
                  {countdown.seconds.toString().padStart(2, '0')}
                </span>
                <span className="text-[9px] sm:text-[10px] font-semibold tracking-wider text-[#C97A8E] uppercase">
                  SANİYE
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-[#C97A8E]">
        <span>Yıllık Döngüsel Sayaç</span>
        <span className="text-[#FF4D6D] flex items-center gap-1">
          <Sparkles size={11} />
          <span>{countdown.nextBirthdayDateFormatted}</span>
        </span>
      </div>
    </motion.div>
  );
};

export const BirthdaySection: React.FC = () => {
  const { data } = useSiteData();
  const siteConfig = data.general;

  return (
    <section id="birthdays" className="py-20 sm:py-28 px-4 sm:px-6 max-w-6xl mx-auto relative z-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#FF4D6D] text-xs uppercase tracking-[0.25em] font-medium mb-4"
        >
          <Cake size={13} />
          <span>ÖZEL GÜNLERİMİZ</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-4"
        >
          Takvimdeki İki Eşsiz Tarih
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-sm sm:text-base text-[#FFB3C1] font-light leading-relaxed"
        >
          Takvimde bizim için özel iki tarih.
        </motion.p>
      </div>

      {/* Birthday Cards: 2 Columns on Desktop, Stacked on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <BirthdayCard info={siteConfig.myBirthday} delayIndex={0} />
        <BirthdayCard info={siteConfig.partnerBirthday} delayIndex={1} />
      </div>
    </section>
  );
};

