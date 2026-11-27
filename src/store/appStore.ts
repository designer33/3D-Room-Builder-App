import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '../types';
import en from '../locales/en.json';
import ar from '../locales/ar.json';

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, any>> = { en, ar };

function getNestedValue(obj: Record<string, any>, key: string): string {
  const parts = key.split('.');
  let current: any = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return key;
    }
  }
  return typeof current === 'string' ? current : key;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'en',
      setLanguage: (lang: Language) => {
        set({ language: lang });
        document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        document.documentElement.setAttribute('lang', lang);
      },
      t: (key: string) => {
        const { language } = get();
        return getNestedValue(translations[language], key);
      },
    }),
    { name: 'mdc-app-store', partialize: (s) => ({ language: s.language }) }
  )
);
