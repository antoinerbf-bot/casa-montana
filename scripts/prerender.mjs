// Prérendu statique de toutes les routes et des trois langues + sitemap.xml + robots.txt.
// Exécuté automatiquement après `vite build` (voir package.json).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const siteUrl = (process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://casa-montana.example').replace(/\/+$/, '');

const serverEntry = path.join(dist, 'server', 'entry-server.js');
if (!fs.existsSync(serverEntry)) {
  console.error('Entrée SSR introuvable : ', serverEntry);
  process.exit(1);
}
const { render, ROUTES, renderHeadTags, DEFAULT_SITE_URL, SEO_LANGS, localizedRoutePath } = await import(pathToFileURL(serverEntry).href);

const templatePath = path.join(dist, 'index.html');
const template = fs.readFileSync(templatePath, 'utf8');
if (!template.includes('<div id="root"></div>')) {
  console.error('Le template dist/index.html ne contient pas <div id="root"></div>');
  process.exit(1);
}

let count = 0;
for (const lang of SEO_LANGS) {
  for (const route of ROUTES) {
    // La page 404 est rendue une seule fois, en français (dist/404.html).
    if (route.path === '/404' && lang !== 'fr') continue;
    const base = route.path === '/404' ? '/page-introuvable' : route.path;
    const renderPath = route.path === '/404' ? base : localizedRoutePath(route.path, lang);
    const outRoute = route.path === '/404' ? '/404' : localizedRoutePath(route.path, lang);
    let appHtml = '';
    try {
      appHtml = await render(renderPath);
    } catch (err) {
      console.error('Erreur de rendu pour', renderPath, err);
      process.exit(1);
    }
    const head = renderHeadTags(route.path, siteUrl, lang);
    let html = template
      .replace(/<!--SEO_START-->[\s\S]*?<!--SEO_END-->/, `<!--SEO_START-->\n    ${head}\n    <!--SEO_END-->`)
      .replace('<html lang="fr">', `<html lang="${lang}" class="js">`)
      .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
    if (route.path === '/' && lang === 'fr') {
      html = html.replace('</head>', '    <link rel="preload" as="image" href="/images/hero-1-1440.webp" imagesrcset="/images/hero-1-768.webp 768w, /images/hero-1-1080.webp 1080w, /images/hero-1-1440.webp 1440w, /images/hero-1-1920.webp 1920w" imagesizes="100vw" media="(min-width: 761px)" fetchpriority="high" />\n  </head>');
    }

    if (outRoute === '/') {
      fs.writeFileSync(templatePath, html);
    } else {
      const dir = path.join(dist, outRoute.replace(/^\//, ''));
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
    }
    if (route.path === '/404') {
      fs.writeFileSync(path.join(dist, '404.html'), html);
    }
    count++;
    console.log('prérendu', outRoute);
  }
}

// sitemap.xml : chaque page dans les trois langues, avec les liens hreflang.
const today = new Date().toISOString().slice(0, 10);
const indexable = ROUTES.filter((r) => !r.noindex);
const urls = indexable
  .flatMap((r) =>
    SEO_LANGS.map((lang) => {
      const loc = siteUrl + localizedRoutePath(r.path, lang);
      const alternates = [
        ...SEO_LANGS.map(
          (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${siteUrl}${localizedRoutePath(r.path, l)}" />`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${localizedRoutePath(r.path, 'fr')}" />`,
      ].join('\n');
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.path === '/evenements' || r.path === '/la-carte' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${r.path === '/' ? '1.0' : r.path === '/reservation' || r.path === '/la-carte' ? '0.9' : '0.7'}</priority>\n${alternates}\n  </url>`;
    }),
  )
  .join('\n');
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
);

// robots.txt
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
);

console.log(`\n${count} routes prérendues (${indexable.length} pages × ${SEO_LANGS.length} langues + 404).`);
console.log(`URL du site utilisée : ${siteUrl}${siteUrl === DEFAULT_SITE_URL ? '  (définir VITE_SITE_URL avant le build pour le domaine réel)' : ''}`);
