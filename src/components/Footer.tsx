import React from 'react';
import { Infinity as InfinityIcon, Heart } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export const Footer: React.FC = () => {
  const { data } = useSiteData();
  const siteConfig = data.general;

  return (
    <footer className="relative pt-20 pb-36 px-4 sm:px-6 lg:px-8 border-t border-white/5 overflow-hidden select-none">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        {/* Large End Title */}
        <div className="space-y-3">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif text-[#FFF0F3] font-normal tracking-tight">
            Bizim hikâyemiz burada bitmiyor.
          </h2>
          <p className="text-xs sm:text-sm text-[#C97A8E] font-light">
            Birlikte yazacağımız daha nice güzel günlere.
          </p>
        </div>

        {/* Minimal Infinity Symbol */}
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#FF4D6D]">
          <InfinityIcon size={22} />
        </div>

        {/* Bottom Credits & Initials */}
        <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C97A8E] font-light">
          <div className="text-2xl text-[#FF4D6D] font-romantic">
            {siteConfig.coupleNames.first} &amp; {siteConfig.coupleNames.second}
          </div>
          <div className="flex items-center gap-1.5">
            <span>Made with love.</span>
          </div>
          <div>
            © {new Date().getFullYear()} — Tüm Hatıralar Saklıdır
          </div>
        </div>
      </div>
    </footer>
  );
};
