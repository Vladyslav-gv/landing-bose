import sharp from 'sharp';
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src/assets/source');
const OUT = path.join(ROOT, 'src/assets/images');

// ratio = висота / ширина кадру; null - зберігаємо пропорції вихідника.
// Перша група, чий test збігся з іменем файла, перемагає.
const GROUPS = [
  { test: /^hero/, widths: [800, 1296, 1600, 2592], ratio: 992 / 1296 },
  { test: /^product-/, widths: [320, 560, 784], ratio: 1 },
  { test: /-narrow$/, widths: [184, 324, 648], ratio: 1 },
  { test: /-wide$/, widths: [400, 700, 1344], ratio: 324 / 672 },
  { test: /^banner/, widths: [800, 1296, 1920, 2520], ratio: null },
];

const FORMATS = {
  avif: (img) => img.avif({ quality: 50 }),
  webp: (img) => img.webp({ quality: 75 }),
  jpg: (img) => img.flatten({ background: '#ffffff' }).jpeg({ quality: 78, mozjpeg: true }),
};

await mkdir(OUT, { recursive: true });

const files = (await readdir(SRC)).filter((f) => /\.(webp|jpe?g|png)$/i.test(f));
const totals = { source: 0, avif: 0, webp: 0, jpg: 0 };

for (const file of files) {
  const name = path.parse(file).name;
  const group = GROUPS.find((g) => g.test.test(name));

  if (!group) {
    console.warn(`Skipped ${file}: no matching group`);
    continue;
  }

  const input = path.join(SRC, file);
  const { width: sourceWidth } = await sharp(input).metadata();
  const largest = Math.max(...group.widths);

  if (sourceWidth < largest) {
    throw new Error(`${file}: source is ${sourceWidth}px wide, need at least ${largest}px`);
  }

  totals.source += (await stat(input)).size;

  for (const width of group.widths) {
    const size = group.ratio
      ? { width, height: Math.round(width * group.ratio), fit: 'cover' }
      : { width };
    const resized = sharp(input).resize(size);

    for (const [ext, encode] of Object.entries(FORMATS)) {
      const output = path.join(OUT, `${name}-${width}.${ext}`);
      await encode(resized.clone()).toFile(output);
      totals[ext] += (await stat(output)).size;
    }
  }

  console.log(`✓ ${file}`);
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;
console.table({
  source: kb(totals.source),
  'avif, all sizes': kb(totals.avif),
  'webp, all sizes': kb(totals.webp),
  'jpg, all sizes': kb(totals.jpg),
});
