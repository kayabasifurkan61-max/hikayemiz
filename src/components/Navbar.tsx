import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, LogOut, Infinity as InfinityIcon, Sparkles } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

interface NavbarProps {
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onLogout }) => {
  const { data } = useSiteData();
  const siteConfig = data.general;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);


  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Ana Sayfa', href: '#hero' },
    { name: 'Hikâyemiz', href: '#timeline' },
    { name: 'Zamanımız', href: '#time' },
    { name: 'Özel Günler', href: '#birthdays' },
    { name: 'Şiirler', href: '#poems' },
    { name: 'Biz', href: '#traits' },
    { name: 'Fotoğraflar', href: '#gallery' },
  ];

  const handleLinkClick = (href: string) => {
    setIsMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          isScrolled
            ? 'bg-[#120508]/85 backdrop-blur-xl border-b border-white/10 py-3.5 shadow-2xl'
            : 'bg-transparent py-5 sm:py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo / Title */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#FF4D6D]/40 transition-colors">
              <InfinityIcon size={14} className="text-[#FF4D6D]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold tracking-[0.25em] text-[#FFF0F3] uppercase group-hover:text-[#FF4D6D] transition-colors">
                OUR STORY
              </span>
              <span className="text-[10px] text-[#C97A8E] tracking-wider">
                {siteConfig.coupleNames.first} &amp; {siteConfig.coupleNames.second}
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => handleLinkClick(link.href)}
                className="text-xs uppercase tracking-[0.18em] text-[#FFB3C1] hover:text-[#FFF0F3] transition-colors duration-200 cursor-pointer font-medium"
              >
                {link.name}
              </button>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={onLogout}
              className="p-2 rounded-lg text-[#C97A8E] hover:text-[#FFF0F3] hover:bg-white/5 transition-all duration-200 cursor-pointer"
              title="Güvenli Çıkış"
              aria-label="Çıkış Yap"
            >
              <LogOut size={16} />
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[#FFF0F3] hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Menüyü aç"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed inset-0 z-30 pt-24 pb-8 px-6 bg-[#120508]/95 backdrop-blur-2xl md:hidden flex flex-col justify-between"
          >
            <div className="space-y-6 pt-4">
              <div className="flex items-center gap-2 text-[#FF4D6D] text-xs uppercase tracking-[0.2em] font-medium mb-6">
                <Sparkles size={14} />
                <span>Navigasyon</span>
              </div>
              <div className="flex flex-col gap-4">
                {navLinks.map((link, idx) => (
                  <motion.button
                    key={link.name}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.25 }}
                    onClick={() => handleLinkClick(link.href)}
                    className="text-left text-xl font-serif text-[#FFF0F3] hover:text-[#FF4D6D] transition-colors py-2 border-b border-white/5 flex items-center justify-between"
                  >
                    <span>{link.name}</span>
                    <span className="text-xs font-sans text-[#C97A8E]">0{idx + 1}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="pt-8 border-t border-white/10 flex items-center justify-between">
              <div className="text-xs text-[#C97A8E]">
                {siteConfig.coupleNames.first} &amp; {siteConfig.coupleNames.second}
              </div>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onLogout();
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-[#FFB3C1] hover:text-[#FFF0F3] transition-colors"
              >
                <LogOut size={14} />
                <span>Çıkış Yap</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
