import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Feather, ArrowUpRight, Heart, Copy, Check, Search, Sparkles, BookOpen } from 'lucide-react';
import { PoemItem } from '../types';
import { PoemReader } from './PoemReader';
import { useSiteData } from '../context/SiteDataContext';

export const PoetrySection: React.FC = () => {
  const { data } = useSiteData();
  const poems = data.poems && data.poems.length > 0 ? data.poems : [];

  const [selectedPoemIndex, setSelectedPoemIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Local likes tracking in localStorage
  const [likedMap, setLikedMap] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem('site_liked_poems');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleLike = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setLikedMap((prev) => {
      const updated = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('site_liked_poems', JSON.stringify(updated));
      } catch (err) {
        // ignore
      }
      return updated;
    });
  };

  const copyExcerpt = (e: React.MouseEvent, poem: PoemItem) => {
    e.stopPropagation();
    const textToCopy = `"${poem.excerpt}"\n— ${poem.title} (${poem.author || 'Bizim Hikâyemiz'})`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(poem.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  // Categories extracted dynamically
  const categories = useMemo(() => {
    const set = new Set<string>();
    poems.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['all', ...Array.from(set)];
  }, [poems]);

  // Filtered poems
  const filteredPoems = useMemo(() => {
    return poems.filter((poem) => {
      const matchesCategory = activeCategory === 'all' || poem.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        poem.title.toLowerCase().includes(q) ||
        poem.excerpt.toLowerCase().includes(q) ||
        poem.content.toLowerCase().includes(q) ||
        (poem.author && poem.author.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [poems, activeCategory, searchQuery]);

  const activePoem: PoemItem | null =
    selectedPoemIndex !== null ? filteredPoems[selectedPoemIndex] || poems[selectedPoemIndex] || null : null;

  const handleOpenPoem = (index: number) => {
    setSelectedPoemIndex(index);
  };

  const handleClose = () => {
    setSelectedPoemIndex(null);
  };

  const handlePrev = () => {
    if (selectedPoemIndex !== null && selectedPoemIndex > 0) {
      setSelectedPoemIndex(selectedPoemIndex - 1);
    }
  };

  const handleNext = () => {
    if (selectedPoemIndex !== null && selectedPoemIndex < filteredPoems.length - 1) {
      setSelectedPoemIndex(selectedPoemIndex + 1);
    }
  };

  return (
    <section id="poems" className="py-24 sm:py-32 px-4 sm:px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FF4D6D]/10 border border-[#FF4D6D]/20 text-xs font-medium text-[#FF4D6D] uppercase tracking-[0.2em] mb-4 backdrop-blur-md shadow-sm"
          >
            <Feather size={13} />
            <span>SÖZLER & MISRALAR</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#FFF0F3] font-normal tracking-tight mb-4"
          >
            Şiirlerimiz
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg text-[#FFB3C1] font-light italic"
          >
            Sana yazılmış her mısra, kalbimde çarpan tek bir cümlenin yankısı.
          </motion.p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 pb-6 border-b border-white/5">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-xl text-xs tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#FF4D6D] text-white font-medium shadow-md shadow-[#FF4D6D]/20'
                    : 'bg-white/5 text-[#FFB3C1] hover:bg-white/10 hover:text-[#FFF0F3]'
                }`}
              >
                {cat === 'all' ? 'Tüm Şiirler' : cat}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C97A8E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Şiirlerde ara..."
              className="w-full bg-[#1C0A10]/80 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-[#FFF0F3] placeholder-[#C97A8E]/60 focus:outline-none focus:border-[#FF4D6D]/40 transition-colors"
            />
          </div>
        </div>

        {/* Poems Grid */}
        {filteredPoems.length === 0 ? (
          <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-3xl p-8">
            <BookOpen size={32} className="mx-auto text-[#FF4D6D]/40 mb-3" />
            <p className="text-[#FFB3C1] text-sm">Aramanıza uygun şiir bulunamadı.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {filteredPoems.map((poem, index) => {
              const isLiked = !!likedMap[poem.id];
              const isCopied = copiedId === poem.id;

              return (
                <motion.article
                  key={poem.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.08 }}
                  onClick={() => handleOpenPoem(index)}
                  className="group relative cursor-pointer rounded-2xl bg-gradient-to-br from-[#1C0A10]/90 to-[#120508]/90 hover:from-[#250D15] hover:to-[#18070C] border border-white/10 hover:border-[#FF4D6D]/40 p-7 sm:p-9 transition-all duration-300 backdrop-blur-md overflow-hidden flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:shadow-[0_20px_45px_rgba(255,77,109,0.12)] hover:-translate-y-1"
                >
                  {/* Ambient Glow */}
                  <div className="absolute -top-20 -right-20 w-44 h-44 bg-[#FF4D6D]/0 group-hover:bg-[#FF4D6D]/10 rounded-full blur-3xl transition-all duration-500 pointer-events-none" />

                  <div>
                    {/* Header: Number, Date, and Actions */}
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[11px] font-mono text-[#FF4D6D] tracking-widest uppercase font-semibold bg-[#FF4D6D]/10 px-2 py-0.5 rounded border border-[#FF4D6D]/20">
                          {poem.number || `0${index + 1}`}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-white/20" />
                        <span className="text-xs text-[#C97A8E] font-light">
                          {poem.date}
                        </span>
                        {poem.category && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-white/20" />
                            <span className="text-[11px] text-[#FFB3C1]/80 italic">
                              {poem.category}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Top Action buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => copyExcerpt(e, poem)}
                          className={`p-2 rounded-full transition-colors cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/5 text-[#C97A8E] hover:text-[#FFF0F3] hover:bg-white/10'
                          }`}
                          title="Alıntıyı Kopyala"
                          aria-label="Alıntıyı Kopyala"
                        >
                          {isCopied ? <Check size={14} /> : <Copy size={14} />}
                        </button>

                        <button
                          onClick={(e) => toggleLike(e, poem.id)}
                          className={`p-2 rounded-full transition-colors cursor-pointer ${
                            isLiked
                              ? 'bg-[#FF4D6D]/20 text-[#FF4D6D]'
                              : 'bg-white/5 text-[#C97A8E] hover:text-[#FF4D6D] hover:bg-white/10'
                          }`}
                          title={isLiked ? 'Beğenildi' : 'Beğen'}
                          aria-label="Beğen"
                        >
                          <Heart size={14} className={isLiked ? 'fill-[#FF4D6D]' : ''} />
                        </button>

                        <div className="p-2 rounded-full bg-white/5 text-[#C97A8E] group-hover:text-[#FFF0F3] group-hover:bg-[#FF4D6D]/20 transition-all duration-300">
                          <ArrowUpRight size={14} />
                        </div>
                      </div>
                    </div>

                    {/* Poem Title */}
                    <h3 className="text-2xl sm:text-3xl font-serif text-[#FFF0F3] font-normal group-hover:text-[#FF4D6D] transition-colors duration-300 mb-4">
                      {poem.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-base sm:text-lg text-[#FFB3C1]/90 group-hover:text-[#FFF0F3] leading-relaxed italic line-clamp-3 font-serif">
                      "{poem.excerpt}"
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-8 pt-5 border-t border-white/5 flex items-center justify-between text-xs text-[#C97A8E] group-hover:text-[#FF4D6D] transition-colors">
                    <span className="tracking-widest uppercase font-medium flex items-center gap-1.5">
                      <Sparkles size={12} />
                      Şiiri Oku
                    </span>
                    <span className="italic text-sm text-[#FFB3C1]">
                      {poem.dedication || (poem.author ? `— ${poem.author}` : "Bu şiir sana.")}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Reading Modal */}
      <PoemReader
        poem={activePoem}
        isOpen={selectedPoemIndex !== null}
        onClose={handleClose}
        onPrev={handlePrev}
        onNext={handleNext}
        hasPrev={selectedPoemIndex !== null && selectedPoemIndex > 0}
        hasNext={selectedPoemIndex !== null && selectedPoemIndex < filteredPoems.length - 1}
      />
    </section>
  );
};
