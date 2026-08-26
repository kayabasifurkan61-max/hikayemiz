import React from 'react';
import { motion } from 'motion/react';
import { 
  Music, 
  Film, 
  Coffee, 
  Plane, 
  Camera, 
  Moon, 
  UtensilsCrossed, 
  Sparkles,
  Heart,
  LucideIcon
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

const iconMap: Record<string, LucideIcon> = {
  Music,
  Film,
  Coffee,
  Plane,
  Camera,
  Moon,
  UtensilsCrossed,
  Sparkles,
  Heart,
};

export const SharedTraits: React.FC = () => {
  const { data } = useSiteData();
  const sharedTraitsData = data.traits || [];

  return (
    <section id="traits" className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-18">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#FF4D6D] text-xs uppercase tracking-[0.25em] font-medium mb-4">
          <Sparkles size={13} />
          <span>BİZ</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-4">
          BİZ
        </h2>
        <p className="text-sm sm:text-base text-[#FFB3C1] font-light leading-relaxed">
          Birbirimize benzeyen küçük şeyler.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {sharedTraitsData.map((trait, index) => {
          const IconComponent = iconMap[trait.iconName] || Sparkles;

          return (
            <motion.div
              key={trait.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: (index % 4) * 0.08 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className="p-6 rounded-2xl bg-[#11141A]/75 border border-white/10 backdrop-blur-xl shadow-lg hover:border-[#FF4D6D]/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#FF4D6D] mb-5 group-hover:bg-[#FF4D6D]/10 group-hover:border-[#FF4D6D]/30 transition-all">
                  <IconComponent size={20} />
                </div>
                <h3 className="text-lg font-serif text-[#FFF0F3] mb-2 group-hover:text-[#FFF0F3] transition-colors">
                  {trait.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#FFB3C1] font-light leading-relaxed">
                  {trait.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
