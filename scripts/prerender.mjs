// Prérendu statique de toutes les routes + sitemap.xml + robots.txt.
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
const { render, ROUTES, renderHeadTags, DEFAULT_SITE_URL } = await import(pathToFileURL(serverEntry).href);

const templatePath = path.join(dist, 'index.html');
let template = fs.readFileSync(templatePath, 'utf8');
if (!template.includes('<div id="root"></div>')) {
  console.error('Le template dist/index.html ne contient pas <div id="root"></div>');
  process.exit(1);
}

let count = 0;
for (const route of ROUTES) {
  const renderPath = route.path === '/404' ? '/page-introuvable' : route.path;
  let appHtml = '';
  try {
    appHtml = await render(renderPath);
  } catch (err) {
    console.error('Erreur de rendu pour', route.path, err);
    process.exit(1);
  }
  const head = renderHeadTags(route.path, siteUrl);
  let html = template
    .replace(/<!--SEO_START-->[\s\S]*?<!--SEO_END-->/, `<!--SEO_START-->\n    ${head}\n    <!--SEO_END-->`)
    .replace('<html lang="fr">', '<html lang="fr" class="js">')
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  if (route.path === '/') {
    fs.writeFileSync(templatePath, html);
  } else {
    const dir = path.join(dist, route.path.replace(/^\//, ''));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  }
  if (route.path === '/404') {
    fs.writeFileSync(path.join(dist, '404.html'), html);
  }
  count++;
  console.log('prérendu', route.path);
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const urls = ROUTES.filter((r) => !r.noindex)
  .map((r) => `  <url>\n    <loc>${siteUrl}${r.path === '/' ? '/' : r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.path === '/evenements' || r.path === '/la-carte' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${r.path === '/' ? '1.0' : r.path === '/reservation' || r.path === '/la-carte' ? '0.9' : '0.7'}</priority>\n  </url>`)
  .join('\n');
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);

// robots.txt
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
);

console.log(`\n${count} routes prérendues.`);
console.log(`URL du site utilisée : ${siteUrl}${siteUrl === DEFAULT_SITE_URL ? '  (définir VITE_SITE_URL avant le build pour le domaine réel)' : ''}`);
