import React, { createContext, useContext, useState, useEffect } from 'react';
import { SiteData, SiteConfig, PoemItem, MusicTrack, PhotoItem, TimelineItem, SharedTrait, LoveNote, CustomCodeConfig } from '../types';
import { siteConfig as defaultSiteConfig } from '../data/siteConfig';
import { poemsData as defaultPoems } from '../data/poems';
import { playlistData as defaultMusic } from '../data/music';
import { photosData as defaultPhotos } from '../data/photos';
import { timelineData as defaultTimeline } from '../data/timeline';
import { sharedTraitsData as defaultTraits } from '../data/traits';
import { loveNotesData as defaultLoveNotes } from '../data/loveNotes';

export const initialSiteData: SiteData = {
  general: defaultSiteConfig,
  poems: defaultPoems,
  music: defaultMusic,
  photos: defaultPhotos,
  timeline: defaultTimeline,
  traits: defaultTraits,
  loveNotes: defaultLoveNotes,
  customCode: {
    css: '',
    js: '',
    html: ''
  }
};

interface SiteDataContextType {
  data: SiteData;
  isLoading: boolean;
  isSaving: boolean;
  setData: React.Dispatch<React.SetStateAction<SiteData>>;
  updateGeneral: (general: Partial<SiteConfig>) => void;
  updatePoems: (poems: PoemItem[]) => void;
  updateMusic: (music: MusicTrack[]) => void;
  updatePhotos: (photos: PhotoItem[]) => void;
  updateTimeline: (timeline: TimelineItem[]) => void;
  updateTraits: (traits: SharedTrait[]) => void;
  updateLoveNotes: (loveNotes: LoveNote[]) => void;
  updateCustomCode: (customCode: Partial<CustomCodeConfig>) => void;
  saveData: (customData?: SiteData) => Promise<{ success: boolean; message?: string }>;
  resetToDefaults: () => void;
  refreshData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextType | null>(null);

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SiteData>(initialSiteData);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const fetchDbData = async () => {
    try {
      const res = await fetch('/api/admin/db');
      if (res.ok) {
        const json = await res.json();
        if (json && Object.keys(json).length > 0) {
          // Merge with fallback defaults to ensure every section has valid structured data
          setData({
            general: {
              ...initialSiteData.general,
              ...(json.general || {}),
              coupleNames: {
                ...initialSiteData.general.coupleNames,
                ...(json.general?.coupleNames || {})
              },
              myBirthday: {
                ...initialSiteData.general.myBirthday,
                ...(json.general?.myBirthday || {})
              },
              partnerBirthday: {
                ...initialSiteData.general.partnerBirthday,
                ...(json.general?.partnerBirthday || {})
              }
            },
            poems: Array.isArray(json.poems) && json.poems.length > 0 ? json.poems : initialSiteData.poems,
            music: Array.isArray(json.music) && json.music.length > 0 ? json.music : initialSiteData.music,
            photos: Array.isArray(json.photos) && json.photos.length > 0 ? json.photos : initialSiteData.photos,
            timeline: Array.isArray(json.timeline) && json.timeline.length > 0 ? json.timeline : initialSiteData.timeline,
            traits: Array.isArray(json.traits) && json.traits.length > 0 ? json.traits : initialSiteData.traits,
            loveNotes: Array.isArray(json.loveNotes) && json.loveNotes.length > 0 ? json.loveNotes : initialSiteData.loveNotes,
            customCode: {
              ...initialSiteData.customCode,
              ...(json.customCode || {})
            }
          });
        }
      }
    } catch (e) {
      console.warn('Failed to load database data, falling back to local defaults:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDbData();
  }, []);

  const updateGeneral = (general: Partial<SiteConfig>) => {
    setData((prev) => ({
      ...prev,
      general: {
        ...prev.general,
        ...general
      }
    }));
  };

  const updatePoems = (poems: PoemItem[]) => {
    setData((prev) => ({ ...prev, poems }));
  };

  const updateMusic = (music: MusicTrack[]) => {
    setData((prev) => ({ ...prev, music }));
  };

  const updatePhotos = (photos: PhotoItem[]) => {
    setData((prev) => ({ ...prev, photos }));
  };

  const updateTimeline = (timeline: TimelineItem[]) => {
    setData((prev) => ({ ...prev, timeline }));
  };

  const updateTraits = (traits: SharedTrait[]) => {
    setData((prev) => ({ ...prev, traits }));
  };

  const updateLoveNotes = (loveNotes: LoveNote[]) => {
    setData((prev) => ({ ...prev, loveNotes }));
  };

  const updateCustomCode = (customCode: Partial<CustomCodeConfig>) => {
    setData((prev) => ({
      ...prev,
      customCode: {
        ...prev.customCode,
        ...customCode
      }
    }));
  };

  const saveData = async (customData?: SiteData) => {
    setIsSaving(true);
    const payload = customData || data;
    try {
      const res = await fetch('/api/admin/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        return { success: true, message: 'Değişiklikler başarıyla kaydedildi!' };
      } else {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err.error || 'Kaydetme başarısız oldu.' };
      }
    } catch (err: any) {
      return { success: false, message: err?.message || 'Bağlantı hatası oluştu.' };
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefaults = () => {
    setData(initialSiteData);
  };

  const refreshData = async () => {
    await fetchDbData();
  };

  return (
    <SiteDataContext.Provider
      value={{
        data,
        isLoading,
        isSaving,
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
        refreshData
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export const useSiteData = () => {
  const context = useContext(SiteDataContext);
  if (!context) {
    throw new Error('useSiteData must be used within a SiteDataProvider');
  }
  return context;
};
