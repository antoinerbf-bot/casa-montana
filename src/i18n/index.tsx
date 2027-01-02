import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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

export function isLang(value: unknown): value is Lang {
  return value === 'fr' || value === 'en' || value === 'nl';
}

export function localeFor(lang: Lang): string {
  return lang === 'fr' ? 'fr-BE' : lang === 'nl' ? 'nl-BE' : 'en-GB';
}

/** Préfixe d'URL de chaque langue : le français reste à la racine, le néerlandais sous /nl, l'anglais sous /en. */
export const LANG_PREFIX: Record<Lang, string> = { fr: '', nl: '/nl', en: '/en' };

/** Langue d'après l'adresse : /nl/... → nl, /en/... → en, sinon fr. */
export function langFromPath(pathname: string): Lang {
  const first = pathname.split(/[?#]/)[0].split('/').filter(Boolean)[0];
  return first === 'en' || first === 'nl' ? first : 'fr';
}

/** Chemin sans préfixe de langue : /nl/la-carte → /la-carte, /nl → /. */
export function stripLang(pathname: string): string {
  const clean = (pathname.split(/[?#]/)[0] || '/').replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'en' || parts[0] === 'nl') parts.shift();
  return '/' + parts.join('/');
}

/** Chemin localisé à partir d'un chemin de base (liens internes, chemins avec ? et #). */
export function localizedPath(to: string, lang: Lang): string {
  if (!to.startsWith('/') || to.startsWith('//')) return to;
  const match = to.match(/^([^?#]*)(.*)$/);
  const base = stripLang(match?.[1] || '/');
  const rest = match?.[2] || '';
  const prefix = LANG_PREFIX[lang];
  return (prefix + (base === '/' ? '' : base) || '/') + rest;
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

/** La langue vient de l'adresse (comme le HTML prérendu), pas du navigateur : le rendu serveur et le navigateur restent identiques. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const lang = langFromPath(pathname);

  const redirected = useRef(false);
  useEffect(() => {
    // Langue choisie auparavant : on l'applique à l'arrivée sur la racine (adresse sans préfixe).
    if (redirected.current) return;
    redirected.current = true;
    try {
      const saved = window.localStorage.getItem('cm_lang');
      if ((saved === 'en' || saved === 'nl') && lang === 'fr' && (pathname === '/' || pathname === '')) {
        navigate('/' + saved, { replace: true });
      }
    } catch {
      /* stockage indisponible : on reste en français */
    }
  }, [lang, pathname, navigate]);

  const setLang = useCallback(
    (code: Lang) => {
      try {
        window.localStorage.setItem('cm_lang', code);
      } catch {
        /* stockage indisponible */
      }
      const base = stripLang(pathname);
      const prefix = LANG_PREFIX[code];
      const next = (prefix + (base === '/' ? '' : base) || '/') + search + hash;
      navigate(next);
    },
    [pathname, search, hash, navigate],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => ({ lang, setLang, t: DICTS[lang] }), [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
