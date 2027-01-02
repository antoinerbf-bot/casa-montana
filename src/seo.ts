import { business } from './lib/business';
import { fr } from './i18n/fr';
import { nl } from './i18n/nl';
import { en } from './i18n/en';

export type SeoLang = 'fr' | 'en' | 'nl';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
}

const DICTS = { fr, en, nl } as const;

export const SEO_LANGS: SeoLang[] = ['fr', 'nl', 'en'];

export const OG_LOCALES: Record<SeoLang, string> = { fr: 'fr_BE', nl: 'nl_BE', en: 'en_GB' };

export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'Casa Montana Wavre | Aperitivo Italiano & Bar à Spritz',
    description:
      'Découvrez Casa Montana à Wavre : un aperitivo italien, des cocktails, des antipasti et une ambiance chaleureuse. Découvrez la carte et préparez votre visite.',
  },
  {
    path: '/la-casa',
    title: "La Casa | Casa Montana Wavre — Un petit bout d'Italie",
    description:
      "L'esprit de Casa Montana à Wavre : un lieu chaleureux inspiré de l'arte di vivere italienne, des rencontres, des antipasti et des soirées qui rassemblent.",
  },
  {
    path: '/la-carte',
    title: 'La carte | Casa Montana Wavre — Spritz & antipasti',
    description:
      'Découvrez la carte de Casa Montana à Wavre : spritz et cocktails, vins, antipasti et planches à partager. Une carte qui évolue au fil des saisons.',
  },
  {
    path: '/evenements',
    title: 'Soirées & musique live | Casa Montana Wavre',
    description:
      'Concerts, DJ sets et soirées à Casa Montana, bar à spritz à Wavre. Retrouvez nos prochaines soirées sur Instagram et préparez votre venue.',
  },
  {
    path: '/galerie',
    title: 'Galerie photos | Casa Montana Wavre',
    description:
      "L'ambiance de Casa Montana en images : l'aperitivo, les visages, la salle, la musique et la terrasse de notre bar à spritz à Wavre.",
  },
  {
    path: '/reservation',
    title: 'Réserver une table | Casa Montana Wavre',
    description:
      'Préparez votre aperitivo à Casa Montana, Wavre : choisissez votre date, votre heure et le nombre de personnes. Nous confirmons chaque demande.',
  },
  {
    path: '/contact',
    title: 'Contact & accès | Casa Montana Wavre',
    description:
      'Rue Charles Sambon 21, 1300 Wavre. Horaires, itinéraire et contacts de Casa Montana, votre bar à spritz et aperitivo italien à Wavre.',
  },
  {
    path: '/mentions-legales',
    title: 'Mentions légales | Casa Montana',
    description: "Mentions légales et informations sur l'éditeur du site de Casa Montana (CASA MONTANA SRL, Wavre).",
  },
  {
    path: '/confidentialite',
    title: 'Politique de confidentialité | Casa Montana',
    description: 'Comment Casa Montana traite vos données personnelles : réservations, formulaire de contact, mesure d’audience et vos droits RGPD.',
  },
  {
    path: '/404',
    title: 'Page introuvable | Casa Montana',
    description: "Cette page n'existe pas ou a été déplacée. Retournez à l'accueil de Casa Montana, bar à spritz à Wavre.",
    noindex: true,
  },
];

export const DEFAULT_SITE_URL = 'https://casa-montana.vercel.app';

/** Image Open Graph par route de base (1200×630). */
const OG_IMAGE_BY_PATH: Record<string, string> = {
  '/': 'og-home.jpg',
  '/la-casa': 'og-la-casa.jpg',
  '/la-carte': 'og-la-carte.jpg',
  '/evenements': 'og-evenements.jpg',
  '/galerie': 'og-galerie.jpg',
  '/reservation': 'og-reservation.jpg',
  '/contact': 'og-contact.jpg',
  '/mentions-legales': 'og-mentions-legales.jpg',
  '/confidentialite': 'og-confidentialite.jpg',
};

export function ogImageFilename(path: string): string {
  return OG_IMAGE_BY_PATH[path] ?? 'og-default.jpg';
}

export function getSiteUrl(): string {
  let url = DEFAULT_SITE_URL;
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (env?.VITE_SITE_URL) url = env.VITE_SITE_URL;
  } catch {
    /* ignore */
  }
  return url.replace(/\/+$/, '');
}

/** Chemin d'une route de base dans une langue : /la-carte en nl → /nl/la-carte. */
export function localizedRoutePath(basePath: string, lang: SeoLang): string {
  const prefix = lang === 'fr' ? '' : `/${lang}`;
  return (prefix + (basePath === '/' ? '' : basePath)) || '/';
}

export function localizedUrl(basePath: string, lang: SeoLang, siteUrl: string): string {
  return siteUrl + localizedRoutePath(basePath, lang);
}

export function getRouteMeta(path: string): RouteMeta {
  const clean = path.split('?')[0].replace(/\/+$/, '') || '/';
  return ROUTES.find((r) => r.path === clean) ?? ROUTES[ROUTES.length - 1];
}

/** Titre et description traduits pour une route de base. */
export function getLocalizedMeta(path: string, lang: SeoLang): RouteMeta {
  const base = getRouteMeta(path);
  if (base.noindex) return base;
  const localized = DICTS[lang].meta[base.path as keyof typeof fr.meta];
  return localized ? { ...base, title: localized.title, description: localized.description } : base;
}

/** Liens hreflang (fr, nl, en + x-default) pour une route de base. */
export function hreflangLinks(basePath: string, siteUrl: string): { hreflang: string; href: string }[] {
  return [
    ...SEO_LANGS.map((lang) => ({ hreflang: lang, href: localizedUrl(basePath, lang, siteUrl) })),
    { hreflang: 'x-default', href: localizedUrl(basePath, 'fr', siteUrl) },
  ];
}

export function buildJsonLd(siteUrl: string): string {
  const dayMap: Record<string, string> = {
    '0': 'Sunday',
    '1': 'Monday',
    '2': 'Tuesday',
    '3': 'Wednesday',
    '4': 'Thursday',
    '5': 'Friday',
    '6': 'Saturday',
  };
  const openingHoursSpecification = Object.entries(business.hours.days)
    .filter(([, v]) => v !== null)
    .map(([day, v]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${dayMap[day]}`,
      opens: v!.open,
      closes: v!.close,
    }));

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BarOrPub',
    '@id': `${siteUrl}/#casamontana`,
    name: business.name,
    alternateName: 'Casa Montana Wavre',
    description:
      "Bar à spritz et aperitivo italien à Wavre : spritz et cocktails, vins, antipasti et planches à partager, dans une ambiance chaleureuse.",
    url: `${siteUrl}/`,
    image: `${siteUrl}/og/og-home.jpg`,
    logo: `${siteUrl}/brand/logo-640.png`,
    legalName: business.company,
    taxID: business.enterpriseNumber,
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.address.street,
      postalCode: business.address.postalCode,
      addressLocality: business.address.city,
      addressCountry: business.address.countryCode,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: business.geo.latitude,
      longitude: business.geo.longitude,
    },
    openingHoursSpecification,
    sameAs: [business.social.instagram, business.social.facebook],
    hasMap: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Casa Montana Rue Charles Sambon 21 1300 Wavre'),
  };
  if (business.phone) data.telephone = business.phone;
  if (business.email) data.email = business.email;
  return JSON.stringify(data);
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Bloc <head> complet pour le prérendu d'une route, dans une langue donnée. */
export function renderHeadTags(path: string, siteUrl: string, lang: SeoLang = 'fr'): string {
  const meta = getLocalizedMeta(path, lang);
  const canonical = meta.noindex ? `${siteUrl}/404` : localizedUrl(meta.path, lang, siteUrl);
  const image = `${siteUrl}/og/${ogImageFilename(path)}`;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow" />',
    `<link rel="canonical" href="${esc(canonical)}" />`,
  ];
  if (!meta.noindex) {
    for (const alt of hreflangLinks(meta.path, siteUrl)) {
      tags.push(`<link rel="alternate" hreflang="${alt.hreflang}" href="${esc(alt.href)}" />`);
    }
  }
  tags.push(
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Casa Montana" />',
    `<meta property="og:locale" content="${OG_LOCALES[lang]}" />`,
    ...SEO_LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALES[l]}" />`),
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(meta.noindex ? siteUrl : canonical)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(meta.title)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<meta name="twitter:image:alt" content="${esc(meta.title)}" />`,
  );
  if (!meta.noindex) {
    tags.push(`<script type="application/ld+json">${buildJsonLd(siteUrl).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.join('\n    ');
}
