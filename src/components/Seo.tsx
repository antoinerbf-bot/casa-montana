import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getLocalizedMeta, getSiteUrl, localizedUrl, hreflangLinks, OG_LOCALES, SEO_LANGS, ogImageFilename } from '../seo';
import { useI18n, stripLang, langFromPath } from '../i18n';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Met à jour titre, description, adresse canonique, langues et balises sociales lors de la navigation côté client. */
export function useDocumentSeo() {
  const { pathname } = useLocation();
  const { lang, t } = useI18n();
  useEffect(() => {
    const basePath = stripLang(pathname);
    const meta = { ...getLocalizedMeta(basePath, langFromPath(pathname)), ...(t.meta[basePath as keyof typeof t.meta] ?? {}) };
    const siteUrl = getSiteUrl();
    const url = meta.noindex ? `${siteUrl}/404` : localizedUrl(basePath, lang, siteUrl);
    document.title = meta.title;
    document.documentElement.lang = lang;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:locale', OG_LOCALES[lang]);
    setMeta('property', 'og:url', meta.noindex ? siteUrl : url);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:image', `${siteUrl}/og/${ogImageFilename(basePath)}`);
    setMeta('property', 'og:image:alt', meta.title);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', `${siteUrl}/og/${ogImageFilename(basePath)}`);
    setMeta('name', 'twitter:image:alt', meta.title);
    const link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (link) link.setAttribute('href', url);

    // Liens hreflang : fr, nl, en et x-default (on remplace ceux du prérendu).
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
    if (!meta.noindex) {
      for (const alt of hreflangLinks(basePath, siteUrl)) {
        const a = document.createElement('link');
        a.rel = 'alternate';
        a.hreflang = alt.hreflang;
        a.href = alt.href;
        document.head.appendChild(a);
      }
    }
    // Langues alternatives Open Graph.
    document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach((el) => el.remove());
    for (const l of SEO_LANGS.filter((code) => code !== lang)) {
      setMeta('property', 'og:locale:alternate', OG_LOCALES[l]);
    }
  }, [pathname, lang, t]);
}
