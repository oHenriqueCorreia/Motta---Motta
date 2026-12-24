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
  ['01', 'reparos', 0.18],
  ['02', 'chuveiro', 0.08],
  ['03', 'tomadas', 0.08],
  ['04', 'interruptor', 0.15],
  ['05', 'luminaria', 0.06],
  ['06', 'ventilador', 0.07],
  ['07', 'campainha', 0.1],
  ['08', 'disjuntor', 0.12],
  ['09', 'sensor', 0.08],
  ['10', 'torneira', 0.01],
  ['11', 'sifao', 0.1],
  ['12', 'vazamento', 0.08],
  ['13', 'descarga', 0.1],
  ['14', 'ducha', 0.04],
  ['15', 'registro', 0.24],
  ['16', 'hidraulica', 0.1],
  ['17', 'tv', 0.12],
  ['18', 'cortina', 0.03],
  ['19', 'prateleira', 0.1],
  ['20', 'quadro', 0.1],
  ['21', 'varal', 0.08],
  ['22', 'moveis', 0.12],
  ['23', 'acessorios', 0.08],
  ['24', 'porta', 0.08],
  ['25', 'fechadura', 0.12],
  ['26', 'silicone', 0.1],
  ['27', 'pintura', 0.19],
  ['28', 'apartamento', 0.1],
  ['29', 'armario', 0.12],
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
