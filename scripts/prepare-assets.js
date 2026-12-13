import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const images = path.join(root, 'public', 'images');
const fonts = path.join(root, 'public', 'fonts');
await Promise.all([fs.mkdir(images, { recursive: true }), fs.mkdir(fonts, { recursive: true })]);

// Photographs are illustrative stock, never evidence of company employees or projects.
// Attribution, source pages and licensing are recorded in docs/ASSETS.md.
const photographs = [
  ['hero', '5691503', 1800],
  ['about', '5691544', 1200],
  ['eletrica', '5691588', 1000],
  ['hidraulica', '6419128', 1000],
  ['instalacoes', '5691502', 1000],
  ['manutencao', '5691622', 1000],
];

for (const [name, id, width] of photographs) {
  const output = path.join(images, `${name}.webp`);
  try { await fs.access(output); continue; } catch { /* download missing asset */ }
  const response = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`, {
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Failed to download ${name}: HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(output);
}

// Background montage for the home hero: a blurred 4 × 3 grid of service photographs.
// The blur is baked in so the browser downloads one small file and applies no filter.
const collagePexels = ['5691617', '5691635', '5691605', '5691593', '5691629', '5691548'];
const collageOutput = path.join(images, 'hero-colagem.webp');
try { await fs.access(collageOutput); } catch {
  const tileW = 480, tileH = 360;
  const local = ['hero', 'eletrica', 'hidraulica', 'instalacoes', 'manutencao', 'about'].map((name) => fs.readFile(path.join(images, `${name}.webp`)));
  const remote = collagePexels.map(async (id) => {
    const response = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Failed to download collage photo ${id}: HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  });
  const sources = await Promise.all([...local, ...remote]);
  // Interleave local and new photographs so similar shots never sit side by side.
  const order = [0, 6, 1, 7, 8, 2, 9, 3, 4, 10, 5, 11];
  const tiles = await Promise.all(order.map((index) => sharp(sources[index]).rotate().resize(tileW, tileH, { fit: 'cover' }).toBuffer()));
  const grid = await sharp({ create: { width: tileW * 4, height: tileH * 3, channels: 3, background: '#10243a' } })
    .composite(tiles.map((input, i) => ({ input, left: (i % 4) * tileW, top: Math.floor(i / 4) * tileH })))
    .png().toBuffer();
  await sharp(grid).blur(4).webp({ quality: 58, effort: 6 }).toFile(collageOutput);
}

const logos = [
  ['Logo-Horizontal.jpg', 'logo.webp', 700],
  ['Logo-Principal.jpg', 'logo-principal.webp', 900],
];
for (const [source, target, width] of logos) {
  const input = path.join(root, 'LOGO', source);
  const output = path.join(images, target);
  try { await fs.access(input); } catch {
    await fs.access(output); // Source originals are private; generated assets are committed.
    continue;
  }
  // Trim only surplus background; keep proportions and all original brand colours.
  const corner = await sharp(input).extract({ left: 0, top: 0, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
  const background = { r: corner[0], g: corner[1], b: corner[2] };
  await sharp(input).trim({ threshold: 18 }).extend({ top: 60, bottom: 60, left: 80, right: 80, background }).resize({ width, withoutEnlargement: true }).webp({ quality: 95 }).toFile(output);
}
const iconSource = path.join(root, 'LOGO', 'Icone.jpg');
try {
  await fs.access(iconSource);
  // The supplied JPG is a three-variant presentation sheet: extract its navy icon.
  await sharp(iconSource).extract({ left: 100, top: 180, width: 560, height: 560 }).resize(192, 192).png().toFile(path.join(images, 'favicon.png'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  await fs.access(path.join(images, 'favicon.png'));
}
for (const weight of [400, 600, 700, 800]) {
  await fs.copyFile(path.join(root, 'node_modules', '@fontsource', 'manrope', 'files', `manrope-latin-${weight}-normal.woff2`), path.join(fonts, `manrope-${weight}.woff2`));
}
await fs.copyFile(path.join(root, 'node_modules', '@fontsource', 'manrope', 'LICENSE'), path.join(fonts, 'LICENSE-Manrope.txt'));

for (const name of await fs.readdir(images)) {
  const file = path.join(images, name);
  const [stat, metadata] = await Promise.all([fs.stat(file), sharp(file).metadata()]);
  console.log(`${name}: ${metadata.width} × ${metadata.height}, ${Math.round(stat.size / 1024)} KB`);
}
