import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Editor from '@monaco-editor/react';
import {
  Save,
  LogOut,
  LayoutDashboard,
  Feather,
  Music,
  Image as ImageIcon,
  Clock,
  HeartHandshake,
  StickyNote,
  Code,
  Plus,
  Trash2,
  Edit2,
  Upload,
  Youtube,
  ArrowUp,
  ArrowDown,
  Sparkles,
  RefreshCw,
  Download,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  ExternalLink,
  Search,
  Settings
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { useMusic } from '../context/MusicContext';
import { PoemItem, MusicTrack, PhotoItem, TimelineItem, SharedTrait, LoveNote } from '../types';

export const AdminPanel: React.FC = () => {
  const {
    data,
    setData,
    updateGeneral,
    updatePoems,
    updateMusic,
    updatePhotos,
    updateTimeline,
    updateTraits,
    updateLoveNotes,
    updateCustomCode,
    saveData,
    resetToDefaults,
    isSaving
  } = useSiteData();

  const { togglePlay, setShowVideo } = useMusic();

  // Silence music while managing the admin panel and hide any YouTube video
  useEffect(() => {
    togglePlay(false);
    setShowVideo(false);
  }, []);

  const [activeTab, setActiveTab] = useState<
    'general' | 'poems' | 'music' | 'photos' | 'timeline' | 'traits' | 'loveNotes' | 'code' | 'backup'
  >('general');


  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // File Upload states
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Poem Modal Edit State
  const [editingPoem, setEditingPoem] = useState<PoemItem | null>(null);
  const [isPoemModalOpen, setIsPoemModalOpen] = useState(false);

  // Music Modal Edit State
  const [editingTrack, setEditingTrack] = useState<MusicTrack | null>(null);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [ytInputUrl, setYtInputUrl] = useState('');
  const [isFetchingYt, setIsFetchingYt] = useState(false);

  // Photo Modal Edit State
  const [editingPhoto, setEditingPhoto] = useState<PhotoItem | null>(null);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

  // Timeline Modal Edit State
  const [editingTimeline, setEditingTimeline] = useState<TimelineItem | null>(null);
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);

  // Love Note Modal Edit State
  const [editingLoveNote, setEditingLoveNote] = useState<LoveNote | null>(null);
  const [isLoveNoteModalOpen, setIsLoveNoteModalOpen] = useState(false);

  // Trait Modal Edit State
  const [editingTrait, setEditingTrait] = useState<SharedTrait | null>(null);
  const [isTraitModalOpen, setIsTraitModalOpen] = useState(false);

  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleGlobalSave = async () => {
    const res = await saveData();
    if (res.success) {
      notify('Tüm değişiklikler başarıyla kaydedildi!', 'success');
    } else {
      notify(res.message || 'Kaydedilirken bir hata oluştu.', 'error');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  // Upload helper
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, onUploaded: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingField('active');
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });
      const json = await res.json();
      if (res.ok && json.url) {
        onUploaded(json.url);
        notify('Dosya başarıyla yüklendi: ' + file.name, 'success');
      } else {
        notify(json.error || 'Dosya yükleme hatası', 'error');
      }
    } catch (err) {
      notify('Dosya yüklenemedi.', 'error');
    } finally {
      setUploadingField(null);
    }
  };

  // YouTube auto-fetch helper
  const handleFetchYouTubeInfo = async () => {
    if (!ytInputUrl.trim()) {
      notify('Lütfen geçerli bir YouTube linki yapıştırın.', 'error');
      return;
    }
    setIsFetchingYt(true);
    try {
      const res = await fetch(`/api/admin/youtube-info?url=${encodeURIComponent(ytInputUrl)}`);
      const json = await res.json();
      if (res.ok && json.videoId) {
        setEditingTrack((prev: any) => ({
          ...prev,
          title: prev?.title || json.title,
          artist: prev?.artist || json.author,
          src: `https://www.youtube.com/watch?v=${json.videoId}`,
          youtubeId: json.videoId,
          sourceType: 'youtube',
          cover: prev?.cover || json.thumbnail,
          durationSeconds: prev?.durationSeconds || 210,
          ambientColor: prev?.ambientColor || '#FF4D6D'
        }));
        notify('YouTube şarkı bilgileri başarıyla çekildi!', 'success');
      } else {
        notify(json.error || 'YouTube bilgisi alınamadı.', 'error');
      }
    } catch (e) {
      notify('YouTube bilgisi çekilemedi.', 'error');
    } finally {
      setIsFetchingYt(false);
    }
  };

  // ================= POEMS ACTIONS =================
  const savePoem = () => {
    if (!editingPoem) return;
    const list = [...(data.poems || [])];
    const idx = list.findIndex((p) => p.id === editingPoem.id);
    if (idx >= 0) {
      list[idx] = editingPoem;
    } else {
      list.push({ ...editingPoem, id: Date.now() });
    }
    updatePoems(list);
    setIsPoemModalOpen(false);
    setEditingPoem(null);
    notify('Şiir listesi güncellendi. Kaydet butonuna basmayı unutmayın!');
  };

  const deletePoem = (id: number) => {
    if (confirm('Bu şiiri silmek istediğinize emin misiniz?')) {
      updatePoems((data.poems || []).filter((p) => p.id !== id));
      notify('Şiir silindi.');
    }
  };

  // ================= MUSIC ACTIONS =================
  const saveTrack = () => {
    if (!editingTrack) return;
    const list = [...(data.music || [])];

    // Auto-detect YouTube
    const ytId = editingTrack.youtubeId || (editingTrack.src ? (editingTrack.src.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([^"&?\/\s]{11})/i)?.[1] || null) : null);
    
    const updatedTrack: MusicTrack = {
      ...editingTrack,
      youtubeId: ytId || undefined,
      sourceType: ytId ? 'youtube' : (editingTrack.sourceType || 'audio'),
      cover: editingTrack.cover || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=400&q=80')
    };

    const idx = list.findIndex((t) => t.id === editingTrack.id);
    if (idx >= 0) {
      list[idx] = updatedTrack;
    } else {
      list.push({ ...updatedTrack, id: Date.now() });
    }
    updateMusic(list);
    setIsTrackModalOpen(false);
    setEditingTrack(null);
    setYtInputUrl('');
    notify('Müzik listesi güncellendi. Değişiklikleri Kaydet butonuna basarak kaydedebilirsiniz!');
  };


  const deleteTrack = (id: number) => {
    if (confirm('Bu parçayı listeden kaldırmak istediğinize emin misiniz?')) {
      updateMusic((data.music || []).filter((t) => t.id !== id));
      notify('Parça silindi.');
    }
  };

  const moveTrack = (index: number, direction: 'up' | 'down') => {
    const list = [...(data.music || [])];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    updateMusic(list);
  };

  // ================= PHOTO ACTIONS =================
  const savePhoto = () => {
    if (!editingPhoto) return;
    const list = [...(data.photos || [])];
    const idx = list.findIndex((p) => p.id === editingPhoto.id);
    if (idx >= 0) {
      list[idx] = editingPhoto;
    } else {
      list.push({ ...editingPhoto, id: Date.now() });
    }
    updatePhotos(list);
    setIsPhotoModalOpen(false);
    setEditingPhoto(null);
    notify('Fotoğraf listesi güncellendi.');
  };

  const deletePhoto = (id: number) => {
    if (confirm('Bu fotoğrafı silmek istediğinize emin misiniz?')) {
      updatePhotos((data.photos || []).filter((p) => p.id !== id));
      notify('Fotoğraf silindi.');
    }
  };

  // ================= TIMELINE ACTIONS =================
  const saveTimelineItem = () => {
    if (!editingTimeline) return;
    const list = [...(data.timeline || [])];
    const idx = list.findIndex((t) => t.id === editingTimeline.id);
    if (idx >= 0) {
      list[idx] = editingTimeline;
    } else {
      list.push({ ...editingTimeline, id: Date.now() });
    }
    updateTimeline(list);
    setIsTimelineModalOpen(false);
    setEditingTimeline(null);
    notify('Zaman çizelgesi güncellendi.');
  };

  const deleteTimelineItem = (id: number) => {
    if (confirm('Bu anı adımını silmek istediğinize emin misiniz?')) {
      updateTimeline((data.timeline || []).filter((t) => t.id !== id));
      notify('Anı adımı silindi.');
    }
  };

  // ================= LOVE NOTES ACTIONS =================
  const saveLoveNote = () => {
    if (!editingLoveNote) return;
    const list = [...(data.loveNotes || [])];
    const idx = list.findIndex((n) => n.id === editingLoveNote.id);
    if (idx >= 0) {
      list[idx] = editingLoveNote;
    } else {
      list.push({ ...editingLoveNote, id: Date.now() });
    }
    updateLoveNotes(list);
    setIsLoveNoteModalOpen(false);
    setEditingLoveNote(null);
    notify('Aşk notu güncellendi.');
  };

  const deleteLoveNote = (id: number) => {
    if (confirm('Bu aşk notunu silmek istediğinize emin misiniz?')) {
      updateLoveNotes((data.loveNotes || []).filter((n) => n.id !== id));
      notify('Not silindi.');
    }
  };

  // ================= SHARED TRAITS ACTIONS =================
  const saveTrait = () => {
    if (!editingTrait) return;
    const list = [...(data.traits || [])];
    const idx = list.findIndex((t) => t.id === editingTrait.id);
    if (idx >= 0) {
      list[idx] = editingTrait;
    } else {
      list.push({ ...editingTrait, id: Date.now() });
    }
    updateTraits(list);
    setIsTraitModalOpen(false);
    setEditingTrait(null);
    notify('Ortak özellik güncellendi.');
  };

  const deleteTrait = (id: number) => {
    if (confirm('Bu özelliği silmek istediğinize emin misiniz?')) {
      updateTraits((data.traits || []).filter((t) => t.id !== id));
      notify('Özellik silindi.');
    }
  };

  // ================= BACKUP / EXPORT JSON =================
  const exportJsonBackup = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bizim-hikayemiz-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Yedek dosyası başarıyla indirildi!');
  };

  const importJsonBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object') {
          setData(parsed);
          notify('Yedek verisi yüklendi. Değişiklikleri kaydetmeyi unutmayın!', 'success');
        } else {
          notify('Geçersiz JSON dosyası.', 'error');
        }
      } catch (err) {
        notify('JSON okunurken hata oluştu.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#14060A] text-[#FFF0F3] flex flex-col md:flex-row font-['Outfit'] select-none">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-center gap-3 text-sm ${
              notification.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/90 border-rose-500/40 text-rose-200'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 size={18} className="text-emerald-400" />
            ) : (
              <AlertCircle size={18} className="text-rose-400" />
            )}
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-[#0E0306] border-r border-[#FF4D6D]/15 flex flex-col justify-between">
        <div>
          <div className="p-6 border-b border-[#FF4D6D]/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF4D6D] to-[#C9184A] flex items-center justify-center text-white shadow-lg shadow-[#FF4D6D]/20">
                <Sparkles size={18} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#FFF0F3]">Yönetim Paneli</h2>
                <p className="text-[11px] text-[#C97A8E]">Bizim Hikâyemiz CMS</p>
              </div>
            </div>
          </div>

          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-180px)]">
            <button
              onClick={() => setActiveTab('general')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'general'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <Settings size={17} />
              <span>Genel Ayarlar & Tarihler</span>
            </button>

            <button
              onClick={() => setActiveTab('poems')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'poems'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <Feather size={17} />
              <span>Şiirler Yönetimi ({data.poems?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('music')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'music'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <Music size={17} />
              <span>Müzik & YouTube ({data.music?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('photos')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'photos'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <ImageIcon size={17} />
              <span>Fotoğraf Galerisi ({data.photos?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('timeline')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'timeline'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <Clock size={17} />
              <span>Zaman Çizelgesi ({data.timeline?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('loveNotes')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'loveNotes'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <StickyNote size={17} />
              <span>Aşk Notları ({data.loveNotes?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('traits')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'traits'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <HeartHandshake size={17} />
              <span>Ortak Özellikler ({data.traits?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('code')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'code'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <Code size={17} />
              <span>Özel Kod (CSS/JS)</span>
            </button>

            <button
              onClick={() => setActiveTab('backup')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'backup'
                  ? 'bg-[#FF4D6D] text-white shadow-md shadow-[#FF4D6D]/20'
                  : 'text-[#FFB3C1] hover:bg-white/5 hover:text-[#FFF0F3]'
              }`}
            >
              <Download size={17} />
              <span>Yedekleme & Sıfırlama</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-[#FF4D6D]/10 space-y-2">
          <button
            onClick={() => (window.location.href = '/')}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 text-[#FFB3C1] hover:bg-white/10 hover:text-white text-xs transition-colors"
          >
            <ExternalLink size={14} />
            <span>Siteye Git</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-950/30 text-rose-300 hover:bg-rose-900/40 text-xs transition-colors"
          >
            <LogOut size={14} />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#14060A]">
        {/* Top Header Bar */}
        <header className="h-18 border-b border-[#FF4D6D]/15 flex items-center justify-between px-8 bg-[#0E0306]/70 backdrop-blur-md z-20">
          <div>
            <h1 className="text-lg font-semibold text-[#FFF0F3]">
              {activeTab === 'general' && 'Genel Ayarlar, Tarihler & Sayaçlar'}
              {activeTab === 'poems' && 'Şiirler ve Mısralar Yönetimi'}
              {activeTab === 'music' && 'Müzik Çalar, YouTube & Şarkı Listesi'}
              {activeTab === 'photos' && 'Fotoğraf Galerisi & Hatıralar'}
              {activeTab === 'timeline' && 'Aşk Zaman Çizelgesi & Hikâyemiz'}
              {activeTab === 'loveNotes' && 'Romantik Aşk Notları'}
              {activeTab === 'traits' && 'Ortak Noktalarımız & Özellikler'}
              {activeTab === 'code' && 'Özel Stil (CSS) ve Kod Enjeksiyonu'}
              {activeTab === 'backup' && 'Veritabanı Yedekleme & İçe Aktarma'}
            </h1>
            <p className="text-xs text-[#C97A8E]">Yaptığınız değişiklikleri sağ üstteki butondan kaydedin.</p>
          </div>

          <button
            onClick={handleGlobalSave}
            disabled={isSaving}
            className="flex items-center gap-2 bg-gradient-to-r from-[#FF4D6D] to-[#C9184A] hover:from-[#FF2D55] hover:to-[#B0123D] text-white px-6 py-2.5 rounded-xl font-medium text-xs tracking-wide shadow-lg shadow-[#FF4D6D]/25 transition-all cursor-pointer disabled:opacity-50"
          >
            <Save size={16} />
            {isSaving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
          </button>
        </header>

        {/* Dynamic Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
          {/* ================= TAB: GENERAL SETTINGS ================= */}
          {activeTab === 'general' && (
            <div className="max-w-4xl space-y-8">
              {/* Couple Names Card */}
              <div className="bg-[#1C0A10]/90 border border-[#FF4D6D]/20 rounded-2xl p-6 shadow-xl">
                <h3 className="text-base font-semibold text-[#FFF0F3] mb-4 flex items-center gap-2">
                  <Sparkles size={18} className="text-[#FF4D6D]" /> Çift İsimleri
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">1. İsim (Sen)</label>
                    <input
                      type="text"
                      value={data.general?.coupleNames?.first || ''}
                      onChange={(e) =>
                        updateGeneral({
                          coupleNames: {
                            first: e.target.value,
                            second: data.general?.coupleNames?.second || ''
                          }
                        })
                      }
                      className="w-full bg-[#120508] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">2. İsim (O)</label>
                    <input
                      type="text"
                      value={data.general?.coupleNames?.second || ''}
                      onChange={(e) =>
                        updateGeneral({
                          coupleNames: {
                            first: data.general?.coupleNames?.first || '',
                            second: e.target.value
                          }
                        })
                      }
                      className="w-full bg-[#120508] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Relationship Dates Card */}
              <div className="bg-[#1C0A10]/90 border border-[#FF4D6D]/20 rounded-2xl p-6 shadow-xl">
                <h3 className="text-base font-semibold text-[#FFF0F3] mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-[#FF4D6D]" /> Önemli Tarihler & Canlı Sayaçlar
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">
                      Tanışma Tarihi (ISO: YYYY-MM-DDTHH:mm:ss)
                    </label>
                    <input
                      type="text"
                      value={data.general?.meetingDate || '2026-08-23T00:00:00'}
                      onChange={(e) => updateGeneral({ meetingDate: e.target.value })}
                      className="w-full bg-[#120508] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none font-mono"
                    />
                    <span className="text-[11px] text-[#C97A8E] mt-1 block">Örn: 2026-08-23T00:00:00</span>
                  </div>

                  <div>
                    <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">
                      Sevgili Olma Tarihi (İlişki Başlangıcı)
                    </label>
                    <input
                      type="text"
                      value={data.general?.relationshipDate || '2026-08-24T00:00:00'}
                      onChange={(e) =>
                        updateGeneral({
                          relationshipDate: e.target.value,
                          relationshipStartDate: e.target.value
                        })
                      }
                      className="w-full bg-[#120508] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none font-mono"
                    />
                    <span className="text-[11px] text-[#C97A8E] mt-1 block">Örn: 2026-08-24T00:00:00</span>
                  </div>
                </div>
              </div>

              {/* Birthdays Card */}
              <div className="bg-[#1C0A10]/90 border border-[#FF4D6D]/20 rounded-2xl p-6 shadow-xl">
                <h3 className="text-base font-semibold text-[#FFF0F3] mb-4 flex items-center gap-2">
                  <Sparkles size={18} className="text-[#FF4D6D]" /> Doğum Günleri
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* My Birthday */}
                  <div className="p-4 bg-[#120508] rounded-xl border border-white/5 space-y-3">
                    <h4 className="text-xs font-semibold text-[#FF4D6D] uppercase tracking-wider">Benim Doğum Günüm</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] text-[#C97A8E] block">Gün</label>
                        <input
                          type="number"
                          value={data.general?.myBirthday?.day || 25}
                          onChange={(e) =>
                            updateGeneral({
                              myBirthday: {
                                ...(data.general?.myBirthday || { day: 25, month: 5, year: 2009, label: 'BENİM DOĞUM GÜNÜM', name: 'Furkan' }),
                                day: parseInt(e.target.value) || 1
                              }
                            })
                          }
                          className="w-full bg-[#1C0A10] border border-white/10 rounded-lg p-2 text-xs text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#C97A8E] block">Ay</label>
                        <input
                          type="number"
                          value={data.general?.myBirthday?.month || 5}
                          onChange={(e) =>
                            updateGeneral({
                              myBirthday: {
                                ...(data.general?.myBirthday || { day: 25, month: 5, year: 2009, label: 'BENİM DOĞUM GÜNÜM', name: 'Furkan' }),
                                month: parseInt(e.target.value) || 1
                              }
                            })
                          }
                          className="w-full bg-[#1C0A10] border border-white/10 rounded-lg p-2 text-xs text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#C97A8E] block">Yıl</label>
                        <input
                          type="number"
                          value={data.general?.myBirthday?.year || 2009}
                          onChange={(e) =>
                            updateGeneral({
                              myBirthday: {
                                ...(data.general?.myBirthday || { day: 25, month: 5, year: 2009, label: 'BENİM DOĞUM GÜNÜM', name: 'Furkan' }),
                                year: parseInt(e.target.value) || 2000
                              }
                            })
                          }
                          className="w-full bg-[#1C0A10] border border-white/10 rounded-lg p-2 text-xs text-center"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Partner Birthday */}
                  <div className="p-4 bg-[#120508] rounded-xl border border-white/5 space-y-3">
                    <h4 className="text-xs font-semibold text-[#FF4D6D] uppercase tracking-wider">Onun Doğum Günü</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] text-[#C97A8E] block">Gün</label>
                        <input
                          type="number"
                          value={data.general?.partnerBirthday?.day || 22}
                          onChange={(e) =>
                            updateGeneral({
                              partnerBirthday: {
                                ...(data.general?.partnerBirthday || { day: 22, month: 8, year: 2011, label: 'ONUN DOĞUM GÜNÜ', name: 'Hira' }),
                                day: parseInt(e.target.value) || 1
                              }
                            })
                          }
                          className="w-full bg-[#1C0A10] border border-white/10 rounded-lg p-2 text-xs text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#C97A8E] block">Ay</label>
                        <input
                          type="number"
                          value={data.general?.partnerBirthday?.month || 8}
                          onChange={(e) =>
                            updateGeneral({
                              partnerBirthday: {
                                ...(data.general?.partnerBirthday || { day: 22, month: 8, year: 2011, label: 'ONUN DOĞUM GÜNÜ', name: 'Hira' }),
                                month: parseInt(e.target.value) || 1
                              }
                            })
                          }
                          className="w-full bg-[#1C0A10] border border-white/10 rounded-lg p-2 text-xs text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#C97A8E] block">Yıl</label>
                        <input
                          type="number"
                          value={data.general?.partnerBirthday?.year || 2011}
                          onChange={(e) =>
                            updateGeneral({
                              partnerBirthday: {
                                ...(data.general?.partnerBirthday || { day: 22, month: 8, year: 2011, label: 'ONUN DOĞUM GÜNÜ', name: 'Hira' }),
                                year: parseInt(e.target.value) || 2000
                              }
                            })
                          }
                          className="w-full bg-[#1C0A10] border border-white/10 rounded-lg p-2 text-xs text-center"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero & Special Message */}
              <div className="bg-[#1C0A10]/90 border border-[#FF4D6D]/20 rounded-2xl p-6 shadow-xl space-y-4">
                <h3 className="text-base font-semibold text-[#FFF0F3] mb-4">Hero & Özel Mektup Başlıkları</h3>
                <div>
                  <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">Hero Başlık (Satır sonu için \n)</label>
                  <input
                    type="text"
                    value={data.general?.heroTitle || ''}
                    onChange={(e) => updateGeneral({ heroTitle: e.target.value })}
                    className="w-full bg-[#120508] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">Hero Alt Başlık</label>
                  <input
                    type="text"
                    value={data.general?.heroSubtitle || ''}
                    onChange={(e) => updateGeneral({ heroSubtitle: e.target.value })}
                    className="w-full bg-[#120508] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">Özel Mektup Metni</label>
                  <textarea
                    rows={4}
                    value={data.general?.specialMessage || ''}
                    onChange={(e) => updateGeneral({ specialMessage: e.target.value })}
                    className="w-full bg-[#120508] border border-white/10 rounded-xl p-4 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#FFB3C1] mb-1.5 font-medium">Özel Mektup İmzası</label>
                  <input
                    type="text"
                    value={data.general?.specialMessageAuthor || ''}
                    onChange={(e) => updateGeneral({ specialMessageAuthor: e.target.value })}
                    className="w-full bg-[#120508] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#FFF0F3] focus:border-[#FF4D6D] outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: POEMS ================= */}
          {activeTab === 'poems' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#FFF0F3]">Tüm Şiirler ({data.poems?.length || 0})</h3>
                  <p className="text-xs text-[#C97A8E]">Şiirleri düzenleyebilir, yenisini ekleyebilir veya silebilirsiniz.</p>
                </div>
                <button
                  onClick={() => {
                    const nextNum = (data.poems?.length || 0) + 1;
                    setEditingPoem({
                      id: Date.now(),
                      number: nextNum < 10 ? `0${nextNum}` : `${nextNum}`,
                      title: '',
                      date: 'Ağustos 2026',
                      excerpt: '',
                      content: '',
                      author: data.general?.coupleNames?.first || 'Furkan',
                      dedication: 'Bu şiir sana.',
                      category: 'Aşk'
                    });
                    setIsPoemModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Yeni Şiir Ekle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(data.poems || []).map((poem, idx) => (
                  <div
                    key={poem.id}
                    className="bg-[#1C0A10] border border-[#FF4D6D]/20 rounded-2xl p-5 flex flex-col justify-between hover:border-[#FF4D6D]/40 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-mono font-semibold text-[#FF4D6D] bg-[#FF4D6D]/10 px-2 py-0.5 rounded">
                          NO: {poem.number || idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingPoem(poem);
                              setIsPoemModalOpen(true);
                            }}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-[#FFB3C1] hover:text-white rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => deletePoem(poem.id)}
                            className="p-1.5 bg-rose-900/20 hover:bg-rose-900/40 text-rose-300 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <h4 className="text-lg font-serif text-[#FFF0F3] mb-1">{poem.title}</h4>
                      <p className="text-xs text-[#C97A8E] mb-3">{poem.date} {poem.category && `• ${poem.category}`}</p>
                      <p className="text-xs text-[#FFB3C1] line-clamp-3 italic font-serif">"{poem.excerpt}"</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-[#C97A8E]">
                      <span>İthaf: {poem.dedication || '—'}</span>
                      <span>Yazar: {poem.author || '—'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: MUSIC & YOUTUBE ================= */}
          {activeTab === 'music' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#FFF0F3]">Şarkı Listesi & Oynatıcı ({data.music?.length || 0})</h3>
                  <p className="text-xs text-[#C97A8E]">
                    YouTube linki yapıştırarak veya MP3/Ses dosyası yükleyerek kolayca müzik ekleyin.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingTrack({
                      id: Date.now(),
                      title: '',
                      artist: 'Bizim Şarkımız',
                      src: '',
                      cover: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=400&q=80',
                      durationSeconds: 200,
                      ambientColor: '#FF4D6D',
                      sourceType: 'audio'
                    });
                    setYtInputUrl('');
                    setIsTrackModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Şarkı Ekle</span>
                </button>
              </div>

              {/* Music List */}
              <div className="space-y-3">
                {(data.music || []).map((track, idx) => (
                  <div
                    key={track.id}
                    className="bg-[#1C0A10] border border-[#FF4D6D]/15 rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-[#FF4D6D]/30 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-black/40 border border-white/10">
                        <img src={track.cover} alt={track.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-[#FFF0F3] truncate">{track.title}</h4>
                          {track.sourceType === 'youtube' || track.youtubeId || (track.src && track.src.includes('youtu')) ? (
                            <span className="px-1.5 py-0.5 text-[9px] font-medium bg-red-600/30 text-red-300 border border-red-500/30 rounded flex items-center gap-1">
                              <Youtube size={10} /> YouTube
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 text-[9px] font-medium bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded flex items-center gap-1">
                              <Music size={10} /> Ses Dosyası
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#C97A8E] truncate">{track.artist}</p>
                        <p className="text-[10px] text-[#FFB3C1]/60 truncate font-mono mt-0.5">{track.src}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => moveTrack(idx, 'up')}
                        disabled={idx === 0}
                        className="p-2 bg-white/5 hover:bg-white/10 text-[#FFB3C1] disabled:opacity-20 rounded-lg transition-colors cursor-pointer"
                        title="Yukarı Taşı"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => moveTrack(idx, 'down')}
                        disabled={idx === (data.music?.length || 0) - 1}
                        className="p-2 bg-white/5 hover:bg-white/10 text-[#FFB3C1] disabled:opacity-20 rounded-lg transition-colors cursor-pointer"
                        title="Aşağı Taşı"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        onClick={() => {
                          setEditingTrack(track);
                          setYtInputUrl(track.src || '');
                          setIsTrackModalOpen(true);
                        }}
                        className="p-2 bg-white/5 hover:bg-white/10 text-[#FFB3C1] hover:text-white rounded-lg transition-colors cursor-pointer"
                        title="Düzenle"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteTrack(track.id)}
                        className="p-2 bg-rose-900/20 hover:bg-rose-900/40 text-rose-300 rounded-lg transition-colors cursor-pointer"
                        title="Sil"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: PHOTOS ================= */}
          {activeTab === 'photos' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#FFF0F3]">Fotoğraf Galerisi ({data.photos?.length || 0})</h3>
                  <p className="text-xs text-[#C97A8E]">Galeriye yeni anı fotoğrafları ekleyin veya mevcutları düzenleyin.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingPhoto({
                      id: Date.now(),
                      image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=85',
                      title: '',
                      date: 'Ağustos 2026',
                      description: '',
                      location: 'İstanbul',
                      aspectRatio: 'tall'
                    });
                    setIsPhotoModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Fotoğraf Ekle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {(data.photos || []).map((photo) => (
                  <div
                    key={photo.id}
                    className="bg-[#1C0A10] border border-[#FF4D6D]/15 rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-[#FF4D6D]/40 transition-colors"
                  >
                    <div className="relative aspect-4/3 w-full bg-black/40 overflow-hidden">
                      <img src={photo.image} alt={photo.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className="absolute top-2 right-2 flex gap-1">
                        <button
                          onClick={() => {
                            setEditingPhoto(photo);
                            setIsPhotoModalOpen(true);
                          }}
                          className="p-1.5 bg-black/60 hover:bg-black/90 text-white rounded-lg backdrop-blur-md cursor-pointer"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => deletePhoto(photo.id)}
                          className="p-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 rounded-lg backdrop-blur-md cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="text-sm font-semibold text-[#FFF0F3] mb-1">{photo.title || 'Başlıksız'}</h4>
                      <p className="text-xs text-[#C97A8E] mb-2">{photo.date} • {photo.location}</p>
                      <p className="text-xs text-[#FFB3C1]/80 line-clamp-2">{photo.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: TIMELINE ================= */}
          {activeTab === 'timeline' && (
            <div className="space-y-6 max-w-4xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#FFF0F3]">Zaman Çizelgesi ({data.timeline?.length || 0})</h3>
                  <p className="text-xs text-[#C97A8E]">Hikâyenizin önemli dönüm noktalarını yönetin.</p>
                </div>
                <button
                  onClick={() => {
                    const nextNum = (data.timeline?.length || 0) + 1;
                    setEditingTimeline({
                      id: Date.now(),
                      stepNumber: nextNum < 10 ? `0${nextNum}` : `${nextNum}`,
                      date: 'Ağustos 2026',
                      title: '',
                      description: '',
                      image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=85',
                      location: 'İlk Adım'
                    });
                    setIsTimelineModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Adım Ekle</span>
                </button>
              </div>

              <div className="space-y-4">
                {(data.timeline || []).map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#1C0A10] border border-[#FF4D6D]/15 rounded-2xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="flex gap-4 min-w-0">
                      <img src={item.image} alt={item.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-mono text-[#FF4D6D] bg-[#FF4D6D]/10 px-2 py-0.5 rounded font-semibold">
                            {item.stepNumber}
                          </span>
                          <span className="text-xs text-[#C97A8E]">{item.date} • {item.location}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#FFF0F3]">{item.title}</h4>
                        <p className="text-xs text-[#FFB3C1] mt-1">{item.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => {
                          setEditingTimeline(item);
                          setIsTimelineModalOpen(true);
                        }}
                        className="p-2 bg-white/5 hover:bg-white/10 text-[#FFB3C1] rounded-lg cursor-pointer"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteTimelineItem(item.id)}
                        className="p-2 bg-rose-900/20 hover:bg-rose-900/40 text-rose-300 rounded-lg cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: LOVE NOTES ================= */}
          {activeTab === 'loveNotes' && (
            <div className="space-y-6 max-w-4xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#FFF0F3]">Aşk Notları ({data.loveNotes?.length || 0})</h3>
                  <p className="text-xs text-[#C97A8E]">Sitenin altındaki küçük romantik notları yönetin.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingLoveNote({
                      id: Date.now(),
                      date: 'Sana Dair',
                      content: '',
                      sender: data.general?.coupleNames?.first?.slice(0, 1) + '.' || 'F.',
                      accent: 'rose'
                    });
                    setIsLoveNoteModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Not Ekle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {(data.loveNotes || []).map((note) => (
                  <div
                    key={note.id}
                    className="bg-[#1C0A10] border border-[#FF4D6D]/15 rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-[#FF4D6D]">{note.date}</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setEditingLoveNote(note);
                              setIsLoveNoteModalOpen(true);
                            }}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-[#FFB3C1] rounded-lg cursor-pointer"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => deleteLoveNote(note.id)}
                            className="p-1.5 bg-rose-900/20 text-rose-300 rounded-lg cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-[#FFF0F3] leading-relaxed italic">"{note.content}"</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/5 text-right text-[11px] text-[#C97A8E]">
                      — {note.sender}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: SHARED TRAITS ================= */}
          {activeTab === 'traits' && (
            <div className="space-y-6 max-w-4xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#FFF0F3]">Ortak Noktalarımız ({data.traits?.length || 0})</h3>
                  <p className="text-xs text-[#C97A8E]">Birlikte sevdiğiniz ilgi alanları ve ortak özellikleri yönetin.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingTrait({
                      id: Date.now(),
                      iconName: 'Music',
                      title: '',
                      description: ''
                    });
                    setIsTraitModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Özellik Ekle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {(data.traits || []).map((trait) => (
                  <div
                    key={trait.id}
                    className="bg-[#1C0A10] border border-[#FF4D6D]/15 rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-mono text-[#FF4D6D] bg-[#FF4D6D]/10 px-2 py-0.5 rounded">
                          İkon: {trait.iconName}
                        </span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setEditingTrait(trait);
                              setIsTraitModalOpen(true);
                            }}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-[#FFB3C1] rounded-lg cursor-pointer"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => deleteTrait(trait.id)}
                            className="p-1.5 bg-rose-900/20 text-rose-300 rounded-lg cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <h4 className="text-sm font-semibold text-[#FFF0F3] mb-1">{trait.title}</h4>
                      <p className="text-xs text-[#FFB3C1]/80 leading-relaxed">{trait.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: CODE EDITOR ================= */}
          {activeTab === 'code' && (
            <div className="space-y-4 max-w-5xl h-[calc(100vh-220px)] flex flex-col">
              <p className="text-xs text-[#FFB3C1]">
                Sitenin tasarımına veya davranışına etki edecek özel CSS kodlarını canlı olarak buraya yazabilirsiniz.
              </p>
              <div className="flex-1 border border-[#FF4D6D]/20 rounded-2xl overflow-hidden bg-[#1e1e1e] flex flex-col">
                <div className="bg-[#120508] px-4 py-2 border-b border-white/10 text-xs text-[#FF4D6D] font-mono">
                  Custom CSS
                </div>
                <div className="flex-1">
                  <Editor
                    height="100%"
                    defaultLanguage="css"
                    theme="vs-dark"
                    value={data.customCode?.css || ''}
                    onChange={(val) => updateCustomCode({ css: val || '' })}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      fontFamily: "'Fira Code', monospace",
                      padding: { top: 16 }
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: BACKUP & RESTORE ================= */}
          {activeTab === 'backup' && (
            <div className="max-w-3xl space-y-6">
              <div className="bg-[#1C0A10] border border-[#FF4D6D]/20 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-semibold text-[#FFF0F3] flex items-center gap-2">
                  <Download size={18} className="text-[#FF4D6D]" /> JSON Veritabanı Yedeği Al
                </h3>
                <p className="text-xs text-[#FFB3C1]">
                  Tüm genel ayarları, şiirleri, müzik listesini, fotoğrafları ve anıları tek bir JSON dosyası olarak bilgisayarınıza indirin.
                </p>
                <button
                  onClick={exportJsonBackup}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-[#FFF0F3] px-5 py-2.5 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Download size={15} />
                  <span>Yedek Dosyasını İndir (.json)</span>
                </button>
              </div>

              <div className="bg-[#1C0A10] border border-[#FF4D6D]/20 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-semibold text-[#FFF0F3] flex items-center gap-2">
                  <UploadCloud size={18} className="text-[#FF4D6D]" /> JSON Yedeği Geri Yükle
                </h3>
                <p className="text-xs text-[#FFB3C1]">
                  Daha önce indirdiğiniz bir JSON yedeğini seçerek tüm site içeriğini anında geri yükleyin.
                </p>
                <label className="inline-flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-5 py-2.5 rounded-xl text-xs font-medium cursor-pointer">
                  <UploadCloud size={15} />
                  <span>JSON Yedeği Seç</span>
                  <input type="file" accept=".json" onChange={importJsonBackup} className="hidden" />
                </label>
              </div>

              <div className="bg-rose-950/20 border border-rose-500/20 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-semibold text-rose-300 flex items-center gap-2">
                  <AlertCircle size={18} className="text-rose-400" /> Fabrika Ayarlarına Sıfırla
                </h3>
                <p className="text-xs text-rose-200/80">
                  Tüm verileri orijinal varsayılan Furkan & Hira hikâyesine geri döndürür.
                </p>
                <button
                  onClick={() => {
                    if (confirm('Tüm verileri varsayılana sıfırlamak istediğinize emin misiniz?')) {
                      resetToDefaults();
                      notify('Veriler varsayılana sıfırlandı. Kaydetmeyi unutmayın!');
                    }
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl text-xs font-medium cursor-pointer"
                >
                  Varsayılana Sıfırla
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ================= MODAL: EDIT POEM ================= */}
      {isPoemModalOpen && editingPoem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#1C0A10] border border-[#FF4D6D]/30 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4">
            <h3 className="text-lg font-serif text-[#FFF0F3]">Şiir Düzenle / Ekle</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Şiir No (Örn: 01)</label>
                <input
                  type="text"
                  value={editingPoem.number || ''}
                  onChange={(e) => setEditingPoem({ ...editingPoem, number: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Tarih</label>
                <input
                  type="text"
                  value={editingPoem.date || ''}
                  onChange={(e) => setEditingPoem({ ...editingPoem, date: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Kategori</label>
                <input
                  type="text"
                  value={editingPoem.category || ''}
                  onChange={(e) => setEditingPoem({ ...editingPoem, category: e.target.value })}
                  placeholder="Örn: Aşk, Hatıra"
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Şiir Başlığı</label>
              <input
                type="text"
                value={editingPoem.title || ''}
                onChange={(e) => setEditingPoem({ ...editingPoem, title: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-sm text-[#FFF0F3]"
              />
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Kısa Özet (Kartta görünen alıntı)</label>
              <textarea
                rows={2}
                value={editingPoem.excerpt || ''}
                onChange={(e) => setEditingPoem({ ...editingPoem, excerpt: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl p-3 text-xs text-[#FFF0F3]"
              />
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Şiir Metni (Satır sonları korunur)</label>
              <textarea
                rows={8}
                value={editingPoem.content || ''}
                onChange={(e) => setEditingPoem({ ...editingPoem, content: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl p-3 text-xs text-[#FFF0F3] font-serif leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">İthaf / Cümle</label>
                <input
                  type="text"
                  value={editingPoem.dedication || ''}
                  onChange={(e) => setEditingPoem({ ...editingPoem, dedication: e.target.value })}
                  placeholder="Bu şiir sana."
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Yazar / Şair</label>
                <input
                  type="text"
                  value={editingPoem.author || ''}
                  onChange={(e) => setEditingPoem({ ...editingPoem, author: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsPoemModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#FFB3C1] hover:bg-white/5 cursor-pointer"
              >
                İptal
              </button>
              <button
                onClick={savePoem}
                className="px-5 py-2 rounded-xl text-xs bg-[#FF4D6D] hover:bg-[#C9184A] text-white font-medium cursor-pointer"
              >
                Şiiri Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT MUSIC / YOUTUBE ================= */}
      {isTrackModalOpen && editingTrack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#1C0A10] border border-[#FF4D6D]/30 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#FFF0F3]">Şarkı Ekle / Düzenle</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingTrack({ ...editingTrack, sourceType: 'youtube' })}
                  className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    editingTrack.sourceType === 'youtube'
                      ? 'bg-red-600 text-white'
                      : 'bg-white/5 text-[#FFB3C1] hover:bg-white/10'
                  }`}
                >
                  <Youtube size={13} /> YouTube
                </button>
                <button
                  onClick={() => setEditingTrack({ ...editingTrack, sourceType: 'audio' })}
                  className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    editingTrack.sourceType === 'audio'
                      ? 'bg-[#FF4D6D] text-white'
                      : 'bg-white/5 text-[#FFB3C1] hover:bg-white/10'
                  }`}
                >
                  <Upload size={13} /> Ses Dosyası
                </button>
              </div>
            </div>

            {/* YouTube Input Box */}
            {editingTrack.sourceType === 'youtube' && (
              <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl space-y-3">
                <label className="text-xs text-red-300 font-medium flex items-center gap-1.5">
                  <Youtube size={14} className="text-red-400" /> YouTube Video / Şarkı Linki
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={ytInputUrl}
                    onChange={(e) => setYtInputUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="flex-1 bg-[#120508] border border-red-500/30 rounded-xl px-3 py-2 text-xs text-[#FFF0F3] outline-none"
                  />
                  <button
                    onClick={handleFetchYouTubeInfo}
                    disabled={isFetchingYt}
                    className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {isFetchingYt ? 'Çekiliyor...' : 'Bilgileri Getir'}
                  </button>
                </div>
                <span className="text-[11px] text-[#C97A8E] block">
                  YouTube linkini yapıştırıp "Bilgileri Getir" butonuna bastığınızda başlık, kanal adı ve kapak görseli otomatik doldurulur.
                </span>
              </div>
            )}

            {/* Audio File Upload Box */}
            {editingTrack.sourceType === 'audio' && (
              <div className="p-4 bg-[#120508] border border-white/10 rounded-2xl space-y-3">
                <label className="text-xs text-[#FFB3C1] font-medium flex items-center gap-1.5">
                  <Upload size={14} className="text-[#FF4D6D]" /> Cihazdan Ses Dosyası Yükle (MP3, WAV, OGG)
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer">
                    <Upload size={14} />
                    <span>{uploadingField === 'active' ? 'Yükleniyor...' : 'Ses Dosyası Seç'}</span>
                    <input
                      type="file"
                      accept="audio/*,.mp3,.ogg,.wav,.m4a"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => setEditingTrack((prev: any) => ({ ...prev, src: url })))
                      }
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs text-[#C97A8E] truncate max-w-[200px] font-mono">
                    {editingTrack.src || 'Dosya seçilmedi'}
                  </span>
                </div>
              </div>
            )}

            {/* Track Info Fields */}
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Şarkı Başlığı</label>
                <input
                  type="text"
                  value={editingTrack.title || ''}
                  onChange={(e) => setEditingTrack({ ...editingTrack, title: e.target.value })}
                  placeholder="Örn: Bizim Şarkımız"
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>

              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Sanatçı / Açıklama</label>
                <input
                  type="text"
                  value={editingTrack.artist || ''}
                  onChange={(e) => setEditingTrack({ ...editingTrack, artist: e.target.value })}
                  placeholder="Örn: Akustik Hatıralar"
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>

              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Ses Kaynağı (Dosya Yolu veya URL)</label>
                <input
                  type="text"
                  value={editingTrack.src || ''}
                  onChange={(e) => setEditingTrack({ ...editingTrack, src: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3] font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[#FFB3C1] block">Kapak Görseli</label>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-black/40 border border-white/10 flex-shrink-0">
                    <img src={editingTrack.cover} alt="Cover" className="w-full h-full object-cover" />
                  </div>
                  <input
                    type="text"
                    value={editingTrack.cover || ''}
                    onChange={(e) => setEditingTrack({ ...editingTrack, cover: e.target.value })}
                    placeholder="Görsel URL veya yükleyin"
                    className="flex-1 bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                  />
                  <label className="p-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl cursor-pointer" title="Kapak Yükle">
                    <Upload size={14} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => setEditingTrack((prev: any) => ({ ...prev, cover: url })))
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#FFB3C1] block mb-1">Süre (Saniye)</label>
                  <input
                    type="number"
                    value={editingTrack.durationSeconds || 180}
                    onChange={(e) =>
                      setEditingTrack({ ...editingTrack, durationSeconds: parseInt(e.target.value) || 180 })
                    }
                    className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#FFB3C1] block mb-1">Ambiyans Rengi</label>
                  <input
                    type="text"
                    value={editingTrack.ambientColor || '#FF4D6D'}
                    onChange={(e) => setEditingTrack({ ...editingTrack, ambientColor: e.target.value })}
                    className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsTrackModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#FFB3C1] hover:bg-white/5 cursor-pointer"
              >
                İptal
              </button>
              <button
                onClick={saveTrack}
                className="px-5 py-2 rounded-xl text-xs bg-[#FF4D6D] hover:bg-[#C9184A] text-white font-medium cursor-pointer"
              >
                Şarkıyı Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT PHOTO ================= */}
      {isPhotoModalOpen && editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#1C0A10] border border-[#FF4D6D]/30 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-4">
            <h3 className="text-lg font-semibold text-[#FFF0F3]">Fotoğraf Düzenle / Ekle</h3>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Fotoğraf Başlığı</label>
              <input
                type="text"
                value={editingPhoto.title || ''}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#FFB3C1] block">Fotoğraf Dosyası veya URL</label>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={editingPhoto.image || ''}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, image: e.target.value })}
                  className="flex-1 bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
                <label className="flex items-center gap-1.5 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-3.5 py-2 rounded-xl text-xs cursor-pointer">
                  <Upload size={13} />
                  <span>Yükle</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileUpload(e, (url) => setEditingPhoto((prev: any) => ({ ...prev, image: url })))
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Tarih</label>
                <input
                  type="text"
                  value={editingPhoto.date || ''}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, date: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Konum</label>
                <input
                  type="text"
                  value={editingPhoto.location || ''}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, location: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Açıklama</label>
              <textarea
                rows={3}
                value={editingPhoto.description || ''}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, description: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl p-3 text-xs text-[#FFF0F3]"
              />
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Görünüm Oranı (Aspect Ratio)</label>
              <select
                value={editingPhoto.aspectRatio || 'tall'}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, aspectRatio: e.target.value as any })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
              >
                <option value="tall">Dikey (Tall)</option>
                <option value="wide">Yatay (Wide)</option>
                <option value="square">Kare (Square)</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsPhotoModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#FFB3C1] hover:bg-white/5 cursor-pointer"
              >
                İptal
              </button>
              <button
                onClick={savePhoto}
                className="px-5 py-2 rounded-xl text-xs bg-[#FF4D6D] hover:bg-[#C9184A] text-white font-medium cursor-pointer"
              >
                Fotoğrafı Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT TIMELINE ================= */}
      {isTimelineModalOpen && editingTimeline && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#1C0A10] border border-[#FF4D6D]/30 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-4">
            <h3 className="text-lg font-semibold text-[#FFF0F3]">Zaman Çizelgesi Adımı</h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Adım Numarası (Örn: 01)</label>
                <input
                  type="text"
                  value={editingTimeline.stepNumber || ''}
                  onChange={(e) => setEditingTimeline({ ...editingTimeline, stepNumber: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Tarih</label>
                <input
                  type="text"
                  value={editingTimeline.date || ''}
                  onChange={(e) => setEditingTimeline({ ...editingTimeline, date: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Başlık</label>
              <input
                type="text"
                value={editingTimeline.title || ''}
                onChange={(e) => setEditingTimeline({ ...editingTimeline, title: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
              />
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Açıklama</label>
              <textarea
                rows={3}
                value={editingTimeline.description || ''}
                onChange={(e) => setEditingTimeline({ ...editingTimeline, description: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl p-3 text-xs text-[#FFF0F3]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#FFB3C1] block">Fotoğraf</label>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={editingTimeline.image || ''}
                  onChange={(e) => setEditingTimeline({ ...editingTimeline, image: e.target.value })}
                  className="flex-1 bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
                <label className="flex items-center gap-1.5 bg-[#FF4D6D] hover:bg-[#C9184A] text-white px-3.5 py-2 rounded-xl text-xs cursor-pointer">
                  <Upload size={13} />
                  <span>Yükle</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileUpload(e, (url) => setEditingTimeline((prev: any) => ({ ...prev, image: url })))
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Konum</label>
              <input
                type="text"
                value={editingTimeline.location || ''}
                onChange={(e) => setEditingTimeline({ ...editingTimeline, location: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsTimelineModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#FFB3C1] hover:bg-white/5 cursor-pointer"
              >
                İptal
              </button>
              <button
                onClick={saveTimelineItem}
                className="px-5 py-2 rounded-xl text-xs bg-[#FF4D6D] hover:bg-[#C9184A] text-white font-medium cursor-pointer"
              >
                Adımı Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT LOVE NOTE ================= */}
      {isLoveNoteModalOpen && editingLoveNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#1C0A10] border border-[#FF4D6D]/30 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4">
            <h3 className="text-lg font-semibold text-[#FFF0F3]">Aşk Notu Ekle / Düzenle</h3>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Başlık / Etiket (Örn: Sana Dair)</label>
              <input
                type="text"
                value={editingLoveNote.date || ''}
                onChange={(e) => setEditingLoveNote({ ...editingLoveNote, date: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
              />
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Not İçeriği</label>
              <textarea
                rows={4}
                value={editingLoveNote.content || ''}
                onChange={(e) => setEditingLoveNote({ ...editingLoveNote, content: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl p-3 text-xs text-[#FFF0F3]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Gönderen (İmza)</label>
                <input
                  type="text"
                  value={editingLoveNote.sender || ''}
                  onChange={(e) => setEditingLoveNote({ ...editingLoveNote, sender: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                />
              </div>
              <div>
                <label className="text-xs text-[#FFB3C1] block mb-1">Renk Teması</label>
                <select
                  value={editingLoveNote.accent || 'rose'}
                  onChange={(e) => setEditingLoveNote({ ...editingLoveNote, accent: e.target.value })}
                  className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
                >
                  <option value="rose">Gül Kurusu (Rose)</option>
                  <option value="gold">Altın Sarısı (Gold)</option>
                  <option value="stone">Taş / Gri (Stone)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsLoveNoteModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#FFB3C1] hover:bg-white/5 cursor-pointer"
              >
                İptal
              </button>
              <button
                onClick={saveLoveNote}
                className="px-5 py-2 rounded-xl text-xs bg-[#FF4D6D] hover:bg-[#C9184A] text-white font-medium cursor-pointer"
              >
                Notu Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT TRAIT ================= */}
      {isTraitModalOpen && editingTrait && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#1C0A10] border border-[#FF4D6D]/30 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4">
            <h3 className="text-lg font-semibold text-[#FFF0F3]">Ortak Özellik Ekle / Düzenle</h3>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">İkon Adı</label>
              <select
                value={editingTrait.iconName || 'Music'}
                onChange={(e) => setEditingTrait({ ...editingTrait, iconName: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
              >
                <option value="Music">Müzik</option>
                <option value="Film">Film & Sinema</option>
                <option value="Coffee">Kahve</option>
                <option value="Plane">Seyahat & Gezi</option>
                <option value="Camera">Fotoğraf</option>
                <option value="Moon">Gece & Yıldızlar</option>
                <option value="UtensilsCrossed">Tatlı & Yemek</option>
                <option value="Sparkles">Mizah & Eğlence</option>
                <option value="Heart">Aşk & Kalp</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Başlık</label>
              <input
                type="text"
                value={editingTrait.title || ''}
                onChange={(e) => setEditingTrait({ ...editingTrait, title: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#FFF0F3]"
              />
            </div>

            <div>
              <label className="text-xs text-[#FFB3C1] block mb-1">Açıklama</label>
              <textarea
                rows={3}
                value={editingTrait.description || ''}
                onChange={(e) => setEditingTrait({ ...editingTrait, description: e.target.value })}
                className="w-full bg-[#120508] border border-white/10 rounded-xl p-3 text-xs text-[#FFF0F3]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsTraitModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#FFB3C1] hover:bg-white/5 cursor-pointer"
              >
                İptal
              </button>
              <button
                onClick={saveTrait}
                className="px-5 py-2 rounded-xl text-xs bg-[#FF4D6D] hover:bg-[#C9184A] text-white font-medium cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
