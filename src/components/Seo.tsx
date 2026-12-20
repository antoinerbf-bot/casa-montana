import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getRouteMeta, getSiteUrl, buildJsonLd } from '../seo';
import { useI18n, type Lang } from '../i18n';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

const OG_LOCALE: Record<Lang, string> = { fr: 'fr_BE', en: 'en_GB', nl: 'nl_BE' };

/** Met à jour titre, description et balises sociales lors de la navigation côté client. */
export function useDocumentSeo() {
  const { pathname } = useLocation();
  const { lang, t } = useI18n();
  useEffect(() => {
    const base = getRouteMeta(pathname);
    const localized = t.meta[base.path as keyof typeof t.meta];
    const meta = localized ? { ...base, title: localized.title, description: localized.description } : base;
    const url = `${getSiteUrl()}${meta.path === '/' ? '/' : meta.path}`;
    document.title = meta.title;
    document.documentElement.lang = lang;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:locale', OG_LOCALE[lang]);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:image', `${getSiteUrl()}/og/og-default.jpg`);
    setMeta('property', 'og:image:alt', meta.title);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', `${getSiteUrl()}/og/og-default.jpg`);
    setMeta('name', 'twitter:image:alt', meta.title);
    const link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (link) link.setAttribute('href', url);
    if (!document.getElementById('cm-jsonld') && !meta.noindex) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = 'cm-jsonld';
      s.textContent = buildJsonLd(getSiteUrl());
      document.head.appendChild(s);
    }
  }, [pathname, lang, t]);
}
