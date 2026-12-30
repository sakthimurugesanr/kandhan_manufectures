import fs from 'node:fs/promises';
import sharp from 'sharp';

const source = 'public/updated-cloths';
const files = {
  'school-uniform': '120bfd4c7fe061d3 (1)',
  'blue-sports-jersey': '120bfd4c7fe061d3',
  'black-track': '2623b875da25582f',
  'cream-long-sleeve': '42410f3094a1953f (1)',
  'black-tee': '42410f3094a1953f (2)',
  'pink-hoodie': '42410f3094a1953f (3)',
  'burgundy-polo': '42410f3094a1953f (4)',
  'olive-long-sleeve': '42410f3094a1953f (5)',
  'navy-tee': '42410f3094a1953f (6)',
  'grey-hoodie': '42410f3094a1953f (7)',
  'blue-polo': '42410f3094a1953f',
  'graphic-tee': '6a4152b996dca666',
  'pink-sleeveless': 'f5b3d19ab7432145',
};

await fs.mkdir('public/product-images', { recursive: true });
for (const [name, file] of Object.entries(files)) {
  await sharp(`${source}/Gemini_Generated_Image_${file}.png`).rotate()
    .resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 84 })
    .toFile(`public/product-images/${name}.webp`);
}
