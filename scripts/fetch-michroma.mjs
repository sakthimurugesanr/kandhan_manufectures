import { writeFile } from 'node:fs/promises';

const cssUrl = 'https://fonts.googleapis.com/css2?family=Michroma&display=swap';
const response = await fetch(cssUrl, { headers: {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
} });
if (!response.ok) throw new Error('Unable to fetch Michroma stylesheet.');
const css = await response.text();
const latin = css.split('/* latin */')[1];
const url = latin?.match(/url\((https:[^)]+)\)/)?.[1];
if (!url) throw new Error('Unable to find the Latin font file.');
for (const [source, target] of [
  [url, 'public/fonts/michroma-latin.woff2'],
  ['https://raw.githubusercontent.com/google/fonts/main/ofl/michroma/OFL.txt', 'public/fonts/Michroma-OFL.txt'],
]) {
  const file = await fetch(source);
  if (!file.ok) throw new Error('Unable to fetch ' + target);
  await writeFile(target, Buffer.from(await file.arrayBuffer()));
}
