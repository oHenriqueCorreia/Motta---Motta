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

// Run with --refazer to rebuild these files. Cropped photographs: [file, Pexels id, download width, output width, output height, sharp position or left offset, quality]
const crops = [
  ['sobre-luminaria', '7641361', 1800, 1400, 933, 'centre', 70],
  ['contato', '5691629', 1000, 900, 1100, 'centre', 60],
];
await Promise.all(crops.map(async ([name, id, download, width, height, position, quality]) => {
  const output = path.join(images, `${name}.webp`);
  try { if (process.argv.includes('--refazer')) throw new Error('refazer'); await fs.access(output); return; } catch { /* download missing asset */ }
  const response = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${download}`, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Failed to download ${name}: HTTP ${response.status}`);
  const image = sharp(Buffer.from(await response.arrayBuffer()));
  await image.resize(width, height, { fit: 'cover', position }).webp({ quality, effort: 6 }).toFile(output);
}));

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
// Transparent logos for the header and footer: the white background of the horizontal logo becomes alpha.
// "escuro" keeps the original colours; "claro" uses the light version of the brand (white letters, light blue roof).
try {
  const { data, info } = await sharp(path.join(root, 'LOGO', 'Logo-Horizontal.jpg')).trim({ threshold: 18 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const dark = Buffer.alloc(info.width * info.height * 4), light = Buffer.alloc(dark.length);
  for (let i = 0, o = 0; i < data.length; i += 3, o += 4) {
    const alpha = Math.min(1, Math.max(0, (255 - data[i] - 6) / 215));
    if (!alpha) continue;
    const ink = [0, 1, 2].map((k) => Math.min(255, Math.max(0, 255 - (255 - data[i + k]) / alpha)));
    const roof = Math.min(1, Math.max(0, (ink[2] - 130) / 40));
    dark.set([...ink, alpha * 255], o);
    light.set([255 - 99 * roof, 255 - 60 * roof, 255 - 13 * roof, alpha * 255], o);
  }
  const raw = { raw: { width: info.width, height: info.height, channels: 4 } };
  await Promise.all([['logo-escuro', dark], ['logo-claro', light]].map(([name, pixels]) => sharp(pixels, raw).resize({ width: 400 }).webp({ quality: 90, effort: 6 }).toFile(path.join(images, `${name}.webp`))));
} catch (error) {
  if (!/missing|ENOENT/i.test(error.message)) throw error;
}
// The supplied JPG is a three-variant presentation sheet: extract its navy icon.
// Browser tabs get a tighter crop with transparent corners, so the mark stays readable at 16 px.
const iconSource = [path.join(root, 'LOGO', 'Icone.jpg'), path.join(root, '..', 'LOGO', 'Icone.jpg')];
for (const source of iconSource) {
  try { await fs.access(source); } catch { continue; }
  const pub = path.join(root, 'public');
  const tight = await sharp(source).extract({ left: 160, top: 236, width: 440, height: 440 }).png().toBuffer();
  const icon = async (size) => {
    const mask = Buffer.from(`<svg width="440" height="440"><rect width="440" height="440" rx="84"/></svg>`);
    const rounded = await sharp(tight).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
    return sharp(rounded).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
  };
  await fs.writeFile(path.join(images, 'favicon.png'), await icon(192));
  await sharp(tight).resize(180, 180).png({ compressionLevel: 9, palette: true }).toFile(path.join(pub, 'apple-touch-icon.png'));
  const sizes = [16, 32, 48], files = await Promise.all(sizes.map(icon));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((size, i) => {
    const at = 6 + 16 * i;
    head[at] = size; head[at + 1] = size; head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(files[i].length, at + 8); head.writeUInt32LE(offset, at + 12); offset += files[i].length;
  });
  await fs.writeFile(path.join(pub, 'favicon.ico'), Buffer.concat([head, ...files]));
  break;
}
await fs.copyFile(path.join(root, 'node_modules', '@fontsource', 'manrope', 'LICENSE'), path.join(fonts, 'LICENSE-Manrope.txt'));

for (const name of await fs.readdir(images)) {
  const file = path.join(images, name);
  const [stat, metadata] = await Promise.all([fs.stat(file), sharp(file).metadata()]);
  console.log(`${name}: ${metadata.width} × ${metadata.height}, ${Math.round(stat.size / 1024)} KB`);
}
