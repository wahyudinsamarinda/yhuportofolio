import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import idDict from './id.json';
import enDict from './en.json';
import type { Locale } from '../types/portfolio';
import { getLocalizedText } from '../lib/portfolioHelpers';

type Dict = typeof idDict;

const LOCALE_STORAGE_KEY = 'portfoliocraft_locale';

interface LanguageContextValue {
  locale: Locale;
  t: Dict;
  isSwitchingLocale: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  pick: (idText?: string | null, enText?: string | null) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });
  const [isSwitchingLocale, setIsSwitchingLocale] = useState(false);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState((prev) => {
      if (prev === next) return prev;
      setIsSwitchingLocale(true);
      window.setTimeout(() => setIsSwitchingLocale(false), 260);
      return next;
    });
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'id' ? 'en' : 'id');
  }, [locale, setLocale]);

  const pick = useCallback(
    (idText?: string | null, enText?: string | null) =>
      getLocalizedText(locale, idText, enText),
    [locale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      t: locale === 'en' ? enDict : idDict,
      isSwitchingLocale,
      setLocale,
      toggleLocale,
      pick,
    }),
    [locale, isSwitchingLocale, setLocale, toggleLocale, pick]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
