import { readFile, writeFile } from 'node:fs/promises';
import postcss from 'postcss';

const file = 'components/Tarrow.css';
const css = await readFile(file, 'utf8');
const root = postcss.parse(css, { from: file });
const fonts = [];
root.walkAtRules('font-face', (rule) => {
  const family = rule.nodes.find((node) => node.prop === 'font-family')?.value.replace(/["']/g, '');
  const source = rule.nodes.find((node) => node.prop === 'src');
  const data = source?.value.match(/url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\)/)?.[1];
  if (!family || !source || !data) return;
  const filename = 'tarrow-' + family.toLowerCase().replace(/\s+/g, '-') + '.woff2';
  fonts.push(writeFile('public/fonts/' + filename, Buffer.from(data, 'base64')));
  source.value = 'url("/fonts/' + filename + '") format("woff2")';
});
root.walkRules((rule) => {
  if (rule.parent?.type === 'atrule' && /keyframes/i.test(rule.parent.name)) return;
  if (rule.selector.includes('html:has(.tarrow)')) {
    rule.remove();
    return;
  }
  rule.selectors = rule.selectors.map((selector) =>
    selector.startsWith('.tarrow') || selector.startsWith(':where(.tarrow)')
      ? selector : '.tarrow ' + selector,
  );
});
root.walkAtRules('media', (rule) => {
  if (rule.params.includes('max-height:500px')) {
    rule.remove();
  } else if (rule.params === '(max-aspect-ratio:115/100),(max-width:540px)') {
    rule.params = '(max-width:900px)';
  } else if (rule.params === '(max-aspect-ratio:115/100) and (min-width:720px)') {
    rule.params = '(min-width:720px) and (max-width:900px)';
  }
});
await Promise.all(fonts);
await writeFile(file, root.toString());
