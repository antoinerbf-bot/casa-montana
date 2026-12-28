// Télécharge les polices Google Fonts (Cormorant Garamond, Manrope, Caveat)
// et génère src/styles/fonts.css pour les héberger sur le site.
// Usage : node scripts/self-host-fonts.mjs
import fs from 'node:fs';
import path from 'node:path';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const QUERY =
  'family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600' +
  '&family=Manrope:wght@300;400;500;600;700' +
  '&family=Caveat:wght@500;600&display=swap';

const root = process.cwd();
const outDir = path.join(root, 'public', 'fonts');
const cssOut = path.join(root, 'src', 'styles', 'fonts.css');
fs.mkdirSync(outDir, { recursive: true });

const res = await fetch(`https://fonts.googleapis.com/css2?${QUERY}`, { headers: { 'User-Agent': UA } });
if (!res.ok) {
  console.error('Échec de récupération du CSS Google Fonts :', res.status);
  process.exit(1);
}
const css = await res.text();

// Chaque bloc est précédé d'un commentaire de sous-ensemble (latin, latin-ext, ...).
const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g)];
const keepSubsets = new Set(['latin', 'latin-ext']);
const entries = [];
for (const [, subset, body] of blocks) {
  if (!keepSubsets.has(subset)) continue;
  const get = (prop) => (body.match(new RegExp(`${prop}:\\s*([^;]+);`)) ?? [])[1]?.trim() ?? '';
  const family = get('font-family').replace(/['"]/g, '');
  const style = get('font-style') || 'normal';
  const weight = get('font-weight') || '400';
  const url = (get('src').match(/url\((https:[^)]+)\)/) ?? [])[1];
  const unicodeRange = get('unicode-range');
  if (!family || !url) continue;
  entries.push({ subset, family, style, weight, url, unicodeRange });
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Regroupe par famille + style + sous-ensemble + fichier : les polices variables
// partagent le même fichier pour plusieurs graisses.
const groups = new Map();
for (const e of entries) {
  const key = `${e.family}|${e.style}|${e.subset}|${e.url}`;
  if (!groups.has(key)) groups.set(key, { ...e, weights: [] });
  groups.get(key).weights.push(Number(e.weight));
}

const rules = [];
const files = new Map();
for (const g of groups.values()) {
  const weights = [...new Set(g.weights)].sort((a, b) => a - b);
  const range = weights.length > 1 ? `${weights[0]} ${weights[weights.length - 1]}` : `${weights[0]}`;
  const styleTag = g.style === 'italic' ? '-italic' : '';
  const fileName = `${slug(g.family)}${styleTag}-${weights.length > 1 ? 'var' : weights[0]}-${g.subset}.woff2`;
  files.set(g.url, fileName);
  rules.push({ ...g, fileName, range });
}

for (const [url, fileName] of files) {
  const fileRes = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!fileRes.ok) {
    console.error('Échec du téléchargement :', fileName, fileRes.status);
    process.exit(1);
  }
  const buf = Buffer.from(await fileRes.arrayBuffer());
  fs.writeFileSync(path.join(outDir, fileName), buf);
  console.log(fileName, `${(buf.length / 1024).toFixed(1)} Ko`);
}

const out = [
  '/* Généré par scripts/self-host-fonts.mjs — polices hébergées localement (latin + latin-ext). */',
  ...rules.map(
    (r) =>
      `@font-face {\n  font-family: '${r.family}';\n  font-style: ${r.style};\n  font-weight: ${r.range};\n  font-display: swap;\n  src: url('/fonts/${r.fileName}') format('woff2');\n  unicode-range: ${r.unicodeRange};\n}`,
  ),
  '',
].join('\n');
fs.writeFileSync(cssOut, out);
console.log(`${rules.length} règles @font-face écrites dans ${path.relative(root, cssOut)}`);
