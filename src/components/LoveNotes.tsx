import React from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles, Feather, Bookmark } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export const LoveNotes: React.FC = () => {
  const { data } = useSiteData();
  const loveNotesData = data.loveNotes || [];

  return (
    <section id="notes" className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-18">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#FF4D6D] text-xs uppercase tracking-[0.25em] font-medium mb-4">
          <Feather size={13} />
          <span>ÖZEL NOTLAR</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-4">
          Sana bırakılmış birkaç satır.
        </h2>
        <p className="text-sm sm:text-base text-[#FFB3C1] font-light leading-relaxed">
          Günün her anında aklıma düştüğünde kalbimden dökülen kelimeler.
        </p>
      </div>

      {/* Note Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loveNotesData.map((note, index) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, delay: index * 0.12 }}
            whileHover={{ y: -6, transition: { duration: 0.25 } }}
            className="relative flex flex-col justify-between p-7 sm:p-8 rounded-2xl bg-[#270F16]/90 border border-white/10 shadow-2xl backdrop-blur-xl group hover:border-[#FF4D6D]/40 transition-all duration-300"
          >
            {/* Top decorative badge */}
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FF4D6D]">
                {note.date}
              </span>
              <Bookmark size={14} className="text-[#C97A8E] group-hover:text-[#FF4D6D] transition-colors" />
            </div>

            {/* Note Content */}
            <div className="my-2">
              <p className="text-sm sm:text-base font-editorial text-[#FFF0F3] leading-relaxed italic">
                "{note.content}"
              </p>
            </div>

            {/* Note Footer */}
            <div className="pt-6 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#C97A8E]">
              <span className="text-[11px] uppercase tracking-wider font-light">Özel Not</span>
              <span className="font-serif italic text-sm text-[#FFB3C1]">{note.sender || '∞'}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
