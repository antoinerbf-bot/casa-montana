// Pipeline d'optimisation des photographies.
// Usage : npm run images
// - lit les originaux dans originals/ (jamais servis publiquement)
// - génère des variantes responsives AVIF + WebP dans public/images/
// - écrit le manifeste src/data/images.generated.json
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { images } from './images.config.mjs';
import { buildBrandAssets } from './brand-assets.mjs';

const root = process.cwd();
const outDir = path.join(root, 'public', 'images');
fs.mkdirSync(outDir, { recursive: true });

const manifestPath = path.join(root, 'src', 'data', 'images.generated.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

function isFresh(srcFile, outFile) {
  if (!fs.existsSync(outFile)) return false;
  return fs.statSync(outFile).mtimeMs >= fs.statSync(srcFile).mtimeMs;
}

let created = 0;
let skipped = 0;

for (const entry of images) {
  const srcFile = path.join(root, 'originals', entry.src);
  if (!fs.existsSync(srcFile)) {
    console.error('MISSING SOURCE', entry.key, srcFile);
    process.exitCode = 1;
    continue;
  }
  const meta = await sharp(srcFile).rotate().metadata();
  const nativeW = meta.width ?? 0;
  const nativeH = meta.height ?? 0;
  if (!nativeW || !nativeH) continue;
  const widths = [...new Set(entry.widths)].filter((w) => w <= nativeW).sort((a, b) => a - b);
  if (!widths.includes(nativeW) && nativeW < Math.max(...entry.widths)) {
    // Le fichier natif est plus petit que la plus grande taille demandée : on utilise sa taille native.
    widths.push(nativeW);
    widths.sort((a, b) => a - b);
  }
  const base = sharp(srcFile).rotate();
  const heights = {};
  for (const w of widths) {
    const ratio = w / nativeW;
    heights[w] = Math.round(nativeH * ratio);
    const avif = path.join(outDir, `${entry.key}-${w}.avif`);
    const webp = path.join(outDir, `${entry.key}-${w}.webp`);
    const upToDate = isFresh(srcFile, avif) && isFresh(srcFile, webp);
    if (upToDate) {
      skipped += 2;
      continue;
    }
    await Promise.all([
      base.clone().resize({ width: w }).avif({ quality: 52, effort: 4 }).toFile(avif).then(() => created++),
      base.clone().resize({ width: w }).webp({ quality: 76, effort: 4 }).toFile(webp).then(() => created++),
    ]);
  }
  manifest[entry.key] = {
    width: nativeW,
    height: nativeH,
    widths,
    // hauteur de chaque largeur, pour les attributs width/height des <source>
    sizes: widths.map((w) => ({ w, h: heights[w] })),
  };
  process.stdout.write(`\r${entry.key} (${widths.join(', ')})            `);
}

fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`\nImages: ${created} fichiers créés, ${skipped} déjà à jour.`);

// --- Logo officiel (déclinaisons) et image Open Graph (1200 x 630) ---
await buildBrandAssets();
