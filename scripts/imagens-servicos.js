// Prepara as fotos dos serviços a partir do banco de imagens da campanha (quadradas, em PNG).
// Uso: node scripts/imagens-servicos.js ["pasta das imagens finais"]
// Cada foto vira public/images/servicos/<chave>.webp (960 × 720) e <chave>-600.webp.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = process.argv[2] || path.join(root, '..', 'Banco de Imagens - 29 Servicos', '01 - Imagens finais');
const target = path.join(root, 'public', 'images', 'servicos');
await fs.mkdir(target, { recursive: true });

// [número no banco, chave no site, início do corte 4:3, de 0 (topo) a 0.25 (base)]
const photographs = [
  ['02', 'chuveiro', 0.08],
  ['10', 'torneira', 0.01],
  ['17', 'tv', 0.12],
  ['06', 'ventilador', 0.07],
  ['03', 'tomadas', 0.08],
  ['05', 'luminaria', 0.06],
  ['22', 'moveis', 0.12],
  ['11', 'sifao', 0.1],
  ['08', 'disjuntor', 0.12],
  ['25', 'fechadura', 0.12],
  ['07', 'campainha', 0.1],
  ['27', 'pintura', 0.12],
];
const files = await fs.readdir(source);
await Promise.all(photographs.map(async ([number, key, top]) => {
  const file = files.find((name) => name.startsWith(`${number}-`) && /\.png$/i.test(name));
  if (!file) return console.log(`${number} ${key}: ainda não está na pasta`);
  const input = path.join(source, file), { width, height } = await sharp(input).metadata();
  const crop = { left: 0, top: Math.round(height * top), width, height: Math.round(width * 0.75) };
  const sizes = await Promise.all([[960, '', 74], [600, '-600', 72]].map(([size, suffix, quality]) => sharp(input).extract(crop).resize(size, size * 0.75).webp({ quality, effort: 6 }).toFile(path.join(target, `${key}${suffix}.webp`))));
  console.log(`${number} ${key}: ${sizes.map((info) => `${Math.round(info.size / 1024)} KB`).join(' e ')}`);
}));
