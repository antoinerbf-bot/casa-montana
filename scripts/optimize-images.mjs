// Pipeline d'optimisation des photographies.
// Usage : npm run images
// - lit les originaux dans originals/ (jamais servis publiquement)
// - génère des variantes responsives AVIF + WebP dans public/images/
// - écrit le manifeste src/data/images.generated.json
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { images } from './images.config.mjs';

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

// --- Logo provisoire : déclinaisons légères pour l'en-tête et le pied de page ---
const logoSrc = path.join(root, 'public', 'brand', 'logo-provisoire.png');
if (fs.existsSync(logoSrc)) {
  for (const w of [160, 320]) {
    const out = path.join(root, 'public', 'brand', `logo-${w}.png`);
    if (!isFresh(logoSrc, out)) {
      await sharp(logoSrc).resize({ width: w }).png({ quality: 86, compressionLevel: 9 }).toFile(out);
    }
  }
  console.log('Logo: logo-160.png / logo-320.png prêts.');
}

// --- Image Open Graph par défaut (1200 x 630) ---
const heroSrc = path.join(root, 'originals', 'Photo Site internet', 'SELECTION CASA', 'CASA-7.jpg');
const ogOut = path.join(root, 'public', 'og', 'og-default.jpg');
fs.mkdirSync(path.dirname(ogOut), { recursive: true });
if (fs.existsSync(heroSrc) && (!fs.existsSync(ogOut) || fs.statSync(ogOut).mtimeMs < fs.statSync(heroSrc).mtimeMs)) {
  const base = sharp(heroSrc).rotate().resize(1200, 630, { fit: 'cover', position: 'center' });
  const overlay = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#211B18" stop-opacity="0.82"/><stop offset="0.65" stop-color="#492822" stop-opacity="0.45"/><stop offset="1" stop-color="#211B18" stop-opacity="0.7"/>
    </linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <text x="72" y="120" font-family="Manrope, Arial, sans-serif" font-size="22" letter-spacing="6" fill="#E3B37A">APERITIVO ITALIANO · WAVRE</text>
    <text x="68" y="280" font-family="Georgia, 'Times New Roman', serif" font-size="104" fill="#FFF8EF">Casa Montana</text>
    <text x="72" y="350" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="44" fill="#E3B37A">La Dolce Vita, au cœur de Wavre.</text>
    <rect x="72" y="410" width="70" height="4" fill="#BC5835"/>
    <text x="72" y="565" font-family="Manrope, Arial, sans-serif" font-size="24" fill="#F4E5D3">Rue Charles Sambon 21, 1300 Wavre</text>
  </svg>`);
  await base.composite([{ input: overlay }]).jpeg({ quality: 82, mozjpeg: true }).toFile(ogOut);
  console.log('OG image: public/og/og-default.jpg');
}
