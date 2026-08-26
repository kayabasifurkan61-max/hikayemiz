import React, { useState, useEffect } from 'react';
import { Bell, BellRing, BellOff, Check, Sparkles, ShieldCheck, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  getNotificationPermission, 
  requestNotificationPermission, 
  sendLocalNotification, 
  isNotificationSupported 
} from '../utils/notificationUtils';
import { useSiteData } from '../context/SiteDataContext';

export const NotificationSettings: React.FC = () => {
  const { data } = useSiteData();
  const siteConfig = data.general;
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [isTestSent, setIsTestSent] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);


  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  const handleEnableNotifications = async () => {
    setIsLoading(true);
    const result = await requestNotificationPermission();
    setPermission(result);
    setIsLoading(false);

    if (result === 'granted') {
      sendLocalNotification('Bizim Hikâyemiz', {
        body: 'Özel gün ve yıldönümü hatırlatıcıları başarıyla aktif edildi.',
      });
      setIsTestSent(true);
      setTimeout(() => setIsTestSent(false), 5000);
    }
  };

  const handleSendTestNotification = () => {
    const success = sendLocalNotification('Bizim Hikâyemiz — Hatırlatıcı Testi', {
      body: `${siteConfig.partnerBirthday.name} ve ${siteConfig.myBirthday.name} için tüm anma günleri devrede!`,
    });
    if (success) {
      setIsTestSent(true);
      setTimeout(() => setIsTestSent(false), 4000);
    }
  };

  return (
    <section id="notifications" className="py-16 px-4 sm:px-6 relative z-10">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6 }}
          className="relative rounded-2xl bg-[#1C0A10]/90 border border-white/10 p-6 sm:p-8 backdrop-blur-xl overflow-hidden shadow-2xl"
        >
          {/* Subtle glow accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF4D6D]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2 text-[#FF4D6D] text-xs font-medium tracking-widest uppercase">
                <Bell size={14} />
                <span>ÖZEL GÜN HATIRLATICI</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif text-[#FFF0F3]">
                Özel Günleri Hiç Kaçırma
              </h3>
              <p className="text-sm text-[#FFB3C1] leading-relaxed font-light">
                Doğum günleri, tanışma ve sevgili olma yıldönümlerimiz yaklaştığında tarayıcından sessiz ve zarif bildirimler al.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              {permission === 'granted' ? (
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                    <Check size={14} className="text-emerald-400" />
                    <span>Hatırlatıcılar Aktif</span>
                  </div>
                  <button
                    onClick={handleSendTestNotification}
                    disabled={isTestSent}
                    className="px-4 py-2.5 rounded-xl bg-[#270F16] hover:bg-[#1c202a] border border-white/10 text-xs text-[#FFF0F3] font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Sparkles size={13} className="text-[#FF4D6D]" />
                    <span>{isTestSent ? 'Test Gönderildi' : 'Test Bildirimi Gönder'}</span>
                  </button>
                </div>
              ) : permission === 'denied' ? (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-950/30 border border-amber-500/20 text-amber-200/90 text-xs">
                  <BellOff size={14} className="text-amber-400 shrink-0" />
                  <span>Tarayıcı ayarlarından bildirimlere izin vermen gerekiyor.</span>
                </div>
              ) : permission === 'unsupported' ? (
                <div className="text-xs text-[#C97A8E] p-2">
                  Bu tarayıcı anlık bildirimleri desteklemiyor.
                </div>
              ) : (
                <button
                  onClick={handleEnableNotifications}
                  disabled={isLoading}
                  className="px-6 py-3 rounded-xl bg-[#FFF0F3] hover:bg-[#FFF0F3] text-[#120508] font-medium text-xs tracking-wide uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(216,167,177,0.15)] hover:shadow-[0_0_25px_rgba(216,167,177,0.3)] disabled:opacity-50"
                >
                  <BellRing size={15} className="text-[#120508]" />
                  <span>{isLoading ? 'İzin İsteniyor...' : 'Bildirimleri Aç'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Info Badges */}
          <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#FFB3C1]">
              <Calendar size={13} className="text-[#FF4D6D]" />
              <span>23 Ağustos (Tanışma)</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#FFB3C1]">
              <Calendar size={13} className="text-[#FF4D6D]" />
              <span>24 Ağustos (Sevgili Olma)</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#FFB3C1]">
              <ShieldCheck size={13} className="text-[#FF4D6D]" />
              <span>25 Mayıs & 22 Ağustos (Doğum Günleri)</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
