import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Eye, EyeOff, Sparkles, ArrowRight } from 'lucide-react';
import { useMusic } from '../context/MusicContext';

interface LoginProps {
  onLoginSuccess: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { startPlayback, togglePlay, isPlaying } = useMusic();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pin }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setIsSuccess(true);
        // Start music immediately on user gesture
        try {
          startPlayback();
        } catch (audioErr) {
          console.warn('Audio play trigger:', audioErr);
        }
        
        // 700ms cinematic transition
        setTimeout(() => {
          onLoginSuccess();
        }, 700);
      } else {
        setError(data.message || 'Bu alan sadece bizim için.');
        setIsLoading(false);
      }
    } catch {
      setError('Bağlantı hatası oluştu. Lütfen tekrar deneyin.');
      setIsLoading(false);
    }
  };


  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: 'blur(12px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120508] px-4 py-8 overflow-hidden select-none film-grain"
    >
      {/* Ambient background glow & film grain atmosphere */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#FF4D6D]/8 rounded-full blur-[140px]" />
        <div className="absolute -bottom-[20%] left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#C9184A]/6 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#120508]/60 to-[#120508]" />
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={isSuccess ? { opacity: 0, scale: 0.95, y: -16 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[420px] rounded-2xl bg-[#1C0A10]/90 border border-white/10 p-8 sm:p-10 shadow-2xl backdrop-blur-xl z-10"
      >
        {/* Subtle top indicator: OUR STORY */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D]/80 animate-pulse" />
          <span className="text-[11px] font-medium tracking-[0.25em] text-[#FF4D6D] uppercase">
            OUR STORY
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D]/80 animate-pulse" />
        </div>

        {/* Title & Subtitle */}
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-2">
            İkimize ait bir dünya.
          </h1>
          <p className="text-sm text-[#FFB3C1] font-light leading-relaxed">
            Bu hikâyeye girmek için özel şifreni gir.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-medium uppercase tracking-wider text-[#FFB3C1]">
              ŞİFRE
            </label>
            <div className="relative group">
              <input
                type={showPassword ? 'text' : 'password'}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Şifre"
                autoComplete="off"
                autoFocus
                disabled={isLoading || isSuccess}
                className="w-full h-12 px-4 pr-12 rounded-xl bg-[#270F16]/90 border border-white/10 text-[#FFF0F3] placeholder-[#C97A8E] text-sm tracking-wider focus:outline-none focus:border-[#FF4D6D]/60 focus:ring-1 focus:ring-[#FF4D6D]/30 transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#C97A8E] hover:text-[#FFF0F3] transition-colors p-1"
                aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="p-3 rounded-lg bg-red-950/30 border border-red-500/20 text-xs text-red-300/90 text-center"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || isSuccess || !pin.trim()}
            className="w-full h-12 rounded-xl bg-[#FFF0F3] hover:bg-[#FFF0F3] text-[#120508] font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_24px_rgba(216,167,177,0.25)]"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-[#120508]/30 border-t-[#120508] rounded-full animate-spin" />
                <span>Doğrulanıyor...</span>
              </div>
            ) : isSuccess ? (
              <div className="flex items-center gap-2 text-[#120508]">
                <Sparkles size={16} className="text-[#C9184A]" />
                <span>Hoş Geldin</span>
              </div>
            ) : (
              <>
                <span>Giriş Yap</span>
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        {/* Minimal Footer Info */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-[11px] text-[#C97A8E] font-light flex items-center justify-center gap-1.5">
            <Lock size={12} className="text-[#FF4D6D]/60" />
            <span>Kişisel & Gizli Dijital Hatıra Arşivi</span>
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
