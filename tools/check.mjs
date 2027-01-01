// Run before a release: node tools/check.mjs
// Dead links, missing files, and the mistakes this site has already made once.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : path.join(dir, e.name)));
const problems = [];
const fail = (file, message) => problems.push(`${path.relative(ROOT, file)}: ${message}`);

const files = walk(PUBLIC);
const exists = (url) => {
  const clean = decodeURIComponent(url.split(/[?#]/)[0]);
  const file = path.join(PUBLIC, clean === '/' ? 'index.html' : clean);
  return files.includes(file) || files.includes(`${file}.html`);
};

for (const file of files.filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!exists(url)) fail(file, `dead link ${url}`);
  for (const [, set] of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) for (const part of set.split(',')) if (!exists(part.trim().split(' ')[0])) fail(file, `missing picture ${part.trim()}`);
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) if (!/ alt="/.test(tag)) fail(file, `picture without alt: ${tag.slice(0, 90)}`);
  const h1 = (html.match(/<h1\b/g) ?? []).length;
  if (!h1) fail(file, 'no h1');
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) fail(file, `id used twice: ${id}`);
  if (/\{\{|undefined|\bNaN\b/.test(html)) fail(file, 'an unfilled value reached the page');
  // A near-black status bar hides the black clock of Android in light mode
  if (!html.includes('(prefers-color-scheme: light)" content="#E61E1E"')) fail(file, 'the light status bar must be the brand red');
}

const styles = walk(path.join(ROOT, 'src/styles')).map((f) => [f, fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')]);
for (const [file, css] of styles) {
  if (/backdrop-filter|filter:\s*blur/.test(css)) fail(file, 'live blur: it is repainted on every frame of a scroll');
  if (/position:\s*fixed[^}]*box-shadow:(?![^;]*\b0 0 0\b)/.test(css)) fail(file, 'blurred shadow on a fixed piece: it froze Safari in the first swipe');
}
for (const file of walk(path.join(ROOT, 'src/app'))) {
  const code = fs.readFileSync(file, 'utf8');
  if (!file.endsWith('scroll.js') && /addEventListener\('scroll'/.test(code)) fail(file, 'listens to the scroll by itself: subscribe through scroll.js');
}
for (const f of files.filter((x) => /\.(html|js|css|txt)$/.test(x))) if (/[A-Z]:\\/.test(fs.readFileSync(f, 'utf8')) && !f.includes('three-')) fail(f, 'a path from someone’s computer');

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${files.filter((f) => f.endsWith('.html')).length} pages checked: links, pictures, status bar, scroll rules.`);
