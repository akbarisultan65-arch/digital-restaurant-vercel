import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang } from '../types';
import { dirOf, translate } from '../i18n';

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
  isRtl: boolean;
}

const LangContext = createContext<LangContextValue | null>(null);

const STORAGE_KEY = 'dr.lang';

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'ps' || saved === 'en' || saved === 'da' ? saved : 'da';
  });

  const dir = dirOf(lang);

  useEffect(() => {
    document.documentElement.lang = lang === 'da' ? 'fa' : lang;
    document.documentElement.dir = dir;
    document.body.lang = lang === 'da' ? 'fa' : lang;
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang, dir]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const t = useCallback((key: string) => translate(lang, key), [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t, dir, isRtl: dir === 'rtl' }),
    [lang, setLang, t, dir]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used within LangProvider');
  return ctx;
}
