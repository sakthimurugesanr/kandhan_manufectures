import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const clothing = 'public/Cloths-Assets';
for (const file of await readdir(clothing)) {
  if (!file.toLowerCase().endsWith('.png')) continue;
  await sharp(path.join(clothing, file)).resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 84 }).toFile(path.join(clothing, file.replace(/\.png$/i, '.webp')));
}
await sharp('public/banner/wt-banner.png').resize({ width: 2000, withoutEnlargement: true })
  .webp({ quality: 86 }).toFile('public/banner/wt-banner.webp');
await sharp('public/banner/wt-banner.png').resize(1200, 630, { fit: 'cover' })
  .jpeg({ quality: 82, mozjpeg: true }).toFile('public/banner/social-preview.jpg');

const logo = 'public/logo/logo-kandhan.png';
const icon = (size) => sharp(logo).trim().resize(size, size, {
  fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 },
}).png().toBuffer();
await writeFile('public/logo/kandhan-icon.png', await icon(64));
await writeFile('public/logo/apple-touch-icon.png', await sharp(logo).resize(180, 180, {
  fit: 'contain', background: '#ffffff',
}).png().toBuffer());
const sizes = [32, 48, 64];
const images = await Promise.all(sizes.map(icon));
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((image, i) => {
  const entry = 6 + i * 16;
  header[entry] = sizes[i] === 256 ? 0 : sizes[i];
  header[entry + 1] = header[entry];
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(image.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile('app/favicon.ico', Buffer.concat([header, ...images]));
