// Logo officiel et image Open Graph.
// Usage :
//   node scripts/brand-assets.mjs                    → décline public/brand/logo-master.png + image OG
//   node scripts/brand-assets.mjs --from <fichier>   → crée logo-master.png depuis une source carrée
//   npm run brand                                    → même chose que sans option
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = process.cwd();
const brandDir = path.join(root, 'public', 'brand');
const masterPath = path.join(brandDir, 'logo-master.png');

function isFresh(srcFile, outFile) {
  if (!fs.existsSync(outFile)) return false;
  return fs.statSync(outFile).mtimeMs >= fs.statSync(srcFile).mtimeMs;
}

/**
 * Crée le maître du logo : médaillon rond sur fond transparent, recadré au carré (1024 px).
 * La source est un carré sur fond blanc ; le disque est mesuré automatiquement.
 */
export async function createLogoMaster(srcPath) {
  const { data, info } = await sharp(srcPath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const isWhite = (x, y) => {
    const i = (y * W + x) * 3;
    return data[i] >= 240 && data[i + 1] >= 240 && data[i + 2] >= 240;
  };
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!isWhite(x, y)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const radius = (Math.max(maxX - minX, maxY - minY) + 1) / 2;
  // Léger fondu vers l'extérieur pour lisser le bord, sans laisser de liseré blanc.
  const solid = radius - 6;
  const faded = radius - 1;
  const side = Math.floor((faded + 1) * 2);
  const left = Math.round(cx - side / 2);
  const top = Math.round(cy - side / 2);
  const s = side;
  const rgba = Buffer.alloc(s * s * 4);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const sx = left + x;
      const sy = top + y;
      const di = (y * s + x) * 4;
      if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
      const si = (sy * W + sx) * 3;
      const d = Math.hypot(sx + 0.5 - cx, sy + 0.5 - cy);
      let a = 255;
      if (d >= faded) a = 0;
      else if (d > solid) a = Math.round((255 * (faded - d)) / (faded - solid));
      rgba[di] = data[si];
      rgba[di + 1] = data[si + 1];
      rgba[di + 2] = data[si + 2];
      rgba[di + 3] = a;
    }
  }
  await sharp(rgba, { raw: { width: s, height: s, channels: 4 } })
    .resize(1024, 1024, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9, effort: 10 })
    .toFile(masterPath);
  console.log(`Logo maître : public/brand/logo-master.png (1024×1024, disque r=${radius.toFixed(0)} px sur ${W}×${H}).`);
}

async function buildLogoVariants() {
  if (!fs.existsSync(masterPath)) {
    console.warn('Logo maître absent : public/brand/logo-master.png');
    return;
  }
  const master = sharp(masterPath);
  for (const w of [160, 320, 512, 640]) {
    const out = path.join(brandDir, `logo-${w}.png`);
    if (!isFresh(masterPath, out)) {
      await master.clone().resize({ width: w }).png({ compressionLevel: 9, effort: 10 }).toFile(out);
    }
  }
  for (const w of [32, 48]) {
    const out = path.join(brandDir, `favicon-${w}.png`);
    if (!isFresh(masterPath, out)) {
      await master.clone().resize({ width: w }).png({ compressionLevel: 9, effort: 10 }).toFile(out);
    }
  }
  const appleOut = path.join(brandDir, 'apple-touch-icon.png');
  if (!isFresh(masterPath, appleOut)) {
    const size = 180;
    const badge = await master.clone().resize({ width: 148, height: 148 }).png().toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: '#FFF8EF' } })
      .composite([{ input: badge, gravity: 'center' }])
      .flatten({ background: '#FFF8EF' })
      .png({ compressionLevel: 9, effort: 10 })
      .toFile(appleOut);
  }
  const social = path.join(root, 'public', 'og', 'logo-social.png');
  if (!isFresh(masterPath, social)) {
    fs.mkdirSync(path.dirname(social), { recursive: true });
    await master.clone().resize({ width: 512 }).png({ compressionLevel: 9, effort: 10 }).toFile(social);
  }
  console.log('Logo : logo-160/320/512/640.png, favicon-32/48.png, apple-touch-icon.png, og/logo-social.png prêts.');
}

async function buildOgImage() {
  const heroSrc = path.join(root, 'originals', 'Photo Site internet', 'SELECTION CASA', 'CASA-7.jpg');
  const ogOut = path.join(root, 'public', 'og', 'og-default.jpg');
  if (!fs.existsSync(heroSrc)) {
    console.log('OG image : photo source absente, image existante conservée.');
    return;
  }
  const newer = [heroSrc, masterPath].filter((f) => fs.existsSync(f));
  if (fs.existsSync(ogOut) && newer.every((f) => fs.statSync(ogOut).mtimeMs >= fs.statSync(f).mtimeMs)) return;

  const base = sharp(heroSrc).rotate().resize(1200, 630, { fit: 'cover', position: 'center' });
  const overlay = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#211B18" stop-opacity="0.88"/><stop offset="0.6" stop-color="#492822" stop-opacity="0.55"/><stop offset="1" stop-color="#211B18" stop-opacity="0.82"/>
      </linearGradient>
      <radialGradient id="h" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.55" stop-color="#492822" stop-opacity="0.55"/><stop offset="1" stop-color="#492822" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <circle cx="1000" cy="315" r="245" fill="url(#h)"/>
    <text x="72" y="120" font-family="Manrope, Arial, sans-serif" font-size="22" letter-spacing="6" fill="#E3B37A">APERITIVO ITALIANO · WAVRE</text>
    <text x="68" y="272" font-family="Georgia, 'Times New Roman', serif" font-size="100" fill="#FFF8EF">Casa Montana</text>
    <text x="72" y="340" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="42" fill="#E3B37A">La Dolce Vita, au cœur de Wavre.</text>
    <rect x="72" y="398" width="70" height="4" fill="#BC5835"/>
    <text x="72" y="560" font-family="Manrope, Arial, sans-serif" font-size="24" fill="#F4E5D3">Rue Charles Sambon 21, 1300 Wavre</text>
  </svg>`);
  const layers = [{ input: overlay }];
  if (fs.existsSync(masterPath)) {
    const badge = await sharp(masterPath).resize({ width: 250, height: 250 }).png().toBuffer();
    layers.push({ input: badge, left: 875, top: 190 });
  }
  fs.mkdirSync(path.dirname(ogOut), { recursive: true });
  await base.composite(layers).jpeg({ quality: 84, mozjpeg: true }).toFile(ogOut);
  console.log('OG image : public/og/og-default.jpg');
}

export async function buildBrandAssets() {
  await buildLogoVariants();
  await buildOgImage();
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const fromIdx = process.argv.indexOf('--from');
  if (fromIdx > -1 && process.argv[fromIdx + 1]) {
    fs.mkdirSync(brandDir, { recursive: true });
    await createLogoMaster(process.argv[fromIdx + 1]);
  }
  await buildBrandAssets();
}
