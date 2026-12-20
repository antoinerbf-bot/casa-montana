import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fr } from './fr';
import { en } from './en';
import { nl } from './nl';

export type Dict = typeof fr & {
  photos: {
    [key: string]: {
      alt?: string;
      caption?: string;
    };
  };
};
export type Lang = 'fr' | 'en' | 'nl';

export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'nl', label: 'Nederlands', short: 'NL' },
];

const DICTS: Record<Lang, Dict> = { fr, en, nl };
const STORAGE_KEY = 'cm_lang_v1';

export function isLang(value: unknown): value is Lang {
  return value === 'fr' || value === 'en' || value === 'nl';
}

export function localeFor(lang: Lang): string {
  return lang === 'fr' ? 'fr-BE' : lang === 'nl' ? 'nl-BE' : 'en-GB';
}

/** Remplace les variables {nom} d'une chaîne traduite. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`));
}

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
}

const I18nContext = createContext<I18nContextValue>({ lang: 'fr', setLang: () => {}, t: fr });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');

  useEffect(() => {
    let initial: Lang = 'fr';
    try {
      const query = new URLSearchParams(window.location.search).get('lang');
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isLang(query)) initial = query;
      else if (isLang(stored)) initial = stored;
    } catch {
      /* stockage indisponible */
    }
    setLangState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* stockage indisponible */
    }
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => ({ lang, setLang: setLangState, t: DICTS[lang] }), [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
