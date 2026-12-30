import { writeFile } from 'node:fs/promises';

const url = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&display=swap';
const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' } });
if (!response.ok) throw new Error('Font stylesheet could not be downloaded.');
const css = await response.text();
for (const style of ['normal', 'italic']) {
  for (const subset of ['latin', 'latin-ext']) {
    const block = css.split('/* ' + subset + ' */').slice(1).map((part) => part.split('}')[0])
      .find((part) => part.includes('font-style: ' + style));
    const src = block?.match(/url\((https:[^)]+)\)/)?.[1];
    if (!src) throw new Error('Missing font subset ' + style + ' ' + subset);
    const font = await fetch(src);
    if (!font.ok) throw new Error('Font download failed.');
    await writeFile('public/fonts/jakarta-' + style + '-' + subset + '.woff2', Buffer.from(await font.arrayBuffer()));
  }
}
