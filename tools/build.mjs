// Writes public/ from src/. Run after every edit: node tools/build.mjs
// No packages needed. Everything it writes carries a content hash in its name or is listed in README.md as generated.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS } from '../src/data/projects.js';
import { VIDEOS } from '../src/data/videos.js';
import { SITE, VIEWS, WHATSAPP_MESSAGES, projectTitle, whatsapp } from '../src/data/site.js';
import * as draw from '../src/app/templates.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const PUBLIC = path.join(ROOT, 'public');
const read = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8').replace(/\r\n/g, '\n');
const write = (file, text) => {
  const target = path.join(PUBLIC, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
};
const hash = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 10);

const SUMMARY_EN = 'Beni Suef-based civil engineering and interior architecture studio led by Eng. Mohamed Samy: core-to-key residential and commercial finishing across Beni Suef, Sheikh Zayed and Cairo.';
const SUMMARY_AR = 'محمد سامي ووركس استوديو للهندسة المدنية والتصميم الداخلي مقرّه بني سويف. يتولى المهندس محمد سامي تشطيب الشقق والفلل والدوبلكس والمشروعات التجارية من الطوب الأحمر حتى التسليم، بإشراف هندسي في الموقع، في بني سويف والشيخ زايد والقاهرة. من أعماله المنفذة: كافيه After 8 وكافيه BUNO في بني سويف، وشقة 140 م² في كمبوند One Kattameya، وشقة 60 م² في المقطم تم تسليمها خلال 45 يومًا.';
const HOME_PROJECTS = ['one-kattameya-cairo', 'buno-cafe', 'pyramids-heights', 'east-nile-first'];
// The home row holds the newest four that play inside the site
const HOME_VIDEOS = VIDEOS.filter((v) => !v.noEmbed).slice(0, 4);
const PILLARS = [
  ['ruler', 'Foundation and plastering first', 'Plumbing, electrical conduits, waterproofing and plumb plastering form the backbone before any finish goes on.'],
  ['hard-hat', 'A civil engineer on site', 'A dedicated civil engineer on site prevents costly trade errors, misalignment and wasted material.'],
  ['layers', 'Refined material craft', 'Large-format Mega Slab porcelain, Emperador marble stairs, custom walnut and fluted paneling, and flush joinery.'],
  ['lightbulb', 'Layered lighting and handover', 'Magnetic tracks, warm indirect gypsum coves and step LED profiles, delivered to millimetre accuracy on handover.'],
];
const HERO_SIZES = '(min-width: 1024px) 46vw, 100vw';

const PHOTOS = PROJECTS.reduce((n, p) => n + p.photos.length, 0);
const inCity = (city) => PROJECTS.filter((p) => p.city === city).length;
const CITIES = ['Beni Suef', 'Cairo', 'Sheikh Zayed'];
const project = (id) => PROJECTS.find((p) => p.id === id);
const counts = { projects: PROJECTS.length, photos: PHOTOS, videos: VIDEOS.length, cities: CITIES.length };
const meta = (text) => text.replace(/\{\{(\w+)\}\}/g, (_, key) => counts[key]);

/* ---------- Checks on the lists ---------- */

for (const p of PROJECTS) {
  for (let i = 0; i < p.photos.length; i++) {
    for (const url of [draw.full(draw.photo(p, i).file), draw.small(draw.photo(p, i).file)]) {
      if (!fs.existsSync(path.join(PUBLIC, url))) throw new Error(`${p.id}: missing photo ${url}`);
    }
  }
}
for (const v of VIDEOS) {
  if (!fs.existsSync(path.join(PUBLIC, draw.videoStill(v)))) throw new Error(`Missing still for video ${v.title}`);
  if (v.project && !PROJECTS.some((p) => p.id === v.project)) throw new Error(`${v.title}: no project called ${v.project}`);
}

/* ---------- Styles and scripts, each release under a new name ---------- */

const styles = ['base', 'layout', 'pages', 'viewer', 'motion'].map((name) => read('styles', `${name}.css`)).join('\n');
const modules = {
  ...Object.fromEntries(fs.readdirSync(path.join(SRC, 'app')).sort().map((f) => [`app/${f}`, read('app', f)])),
  ...Object.fromEntries(['icons.js', 'pen.js', 'projects.js', 'site.js', 'videos.js'].map((f) => [`data/${f}`, read('data', f)])),
};
modules['data/site.js'] = meta(modules['data/site.js']);
fs.rmSync(path.join(PUBLIC, 'assets/site'), { recursive: true, force: true });
const CSS = `/assets/site/${hash(styles)}.css`;
write(CSS, styles);
const CODE = `/assets/site/${hash(JSON.stringify(modules))}`;
for (const [name, text] of Object.entries(modules)) write(`${CODE}/${name}`, text);

/* ---------- Pages ---------- */

const nextLink = (view) => {
  const words = { works: ['Back to the work', 'Executed projects'], campaigns: ['Next', 'Site videos'], method: ['Next', 'The finishing method'], about: ['Next', 'The studio and contact'] }[view];
  return `<a class="wrap next-page" href="${VIEWS[view].path}"><small>${words[0]}</small><strong>${words[1]}</strong>${draw.icon('arrow-right')}</a>`;
};
const pillars = (withIcons) => PILLARS.map(([icon, title, text], i) => `<div><span class="count">${withIcons ? draw.icon(icon) : ''}0${i + 1}</span><h3>${title}</h3><p>${text}</p></div>`).join('');

const shared = {
  ...counts,
  site: SITE,
  css: CSS,
  signature: read('pages/signature.html').trim(),
  year: new Date().getFullYear(),
  'hero-sizes': HERO_SIZES,
  'summary-ar': SUMMARY_AR,
  'wa-icon': draw.waIcon(),
  'team-photo': '<img src="/assets/v2/sm/samy_home_hero.webp" srcset="/assets/v2/sm/samy_home_hero.webp 800w, /assets/v2/samy_home_hero.webp 1600w" sizes="(min-width: 1024px) 50vw, 100vw" width="1600" height="900" alt="Eng. Mohamed Samy with his site team in safety vests in front of a villa under finishing" loading="lazy" decoding="async" />',
  'menu-projects': PROJECTS.map(draw.menuProject).join(''),
  'phone-projects': PROJECTS.map(draw.phoneProject).join('\n          '),
  spreads: HOME_PROJECTS.map((id) => draw.spread(project(id))).join(''),
  'index-rows': PROJECTS.map(draw.indexRow).join(''),
  cards: PROJECTS.map(draw.card).join(''),
  pillars: pillars(false),
  'pillars-icons': pillars(true),
  'home-videos': HOME_VIDEOS.map(draw.reel).join(''),
  'video-cards': VIDEOS.map(draw.videoCard).join(''),
  regions: CITIES.map((c) => `<div><dt>${c}</dt><dd>${inCity(c)}</dd></div>`).join(''),
  modules: Object.keys(modules)
    .map((name) => `<link rel="modulepreload" href="${CODE}/${name}" />`)
    .concat(`<script type="module" src="${CODE}/app/main.js"></script>`)
    .join('\n  '),
};
const helpers = {
  icon: draw.icon,
  mark: draw.mark,
  wa: (key) => draw.esc(whatsapp(WHATSAPP_MESSAGES[key])),
  next: nextLink,
  accent: (id) => project(id).accent,
  photos: (id) => project(id).photos.length,
  count: (word) => PROJECTS.filter((p) => p.category === word || p.city === word).length,
};

function fill(template, values) {
  return template.replace(/\{\{([\w-]+)(?::([^}]+))?\}\}/g, (token, name, argument) => {
    if (argument !== undefined && helpers[name]) return helpers[name](argument);
    const key = argument === undefined ? name : `${name}:${argument}`;
    if (!(key in values)) throw new Error(`Nothing to put in ${token}`);
    return fill(String(values[key]), values);
  });
}

function schema(proj) {
  const data = JSON.parse(read('data/schema.json'));
  data['@graph'].find((x) => x['@type'] === 'CollectionPage').mainEntity = {
    '@type': 'ItemList',
    numberOfItems: PROJECTS.length,
    itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: `${p.title}, ${p.city} (${p.category})`, url: `${SITE}/works/${p.id}` })),
  };
  if (proj) {
    const url = `${SITE}/works/${proj.id}`;
    const crumb = (position, name, item) => ({ '@type': 'ListItem', position, name, item });
    data['@graph'].push(
      {
        '@type': 'CreativeWork',
        '@id': `${url}#work`,
        name: proj.title,
        description: proj.shortDesc,
        url,
        image: proj.photos.map((_, i) => SITE + draw.full(draw.photo(proj, i).file)),
        dateCreated: proj.year,
        genre: proj.category,
        locationCreated: {
          '@type': 'Place',
          name: proj.city,
          address: { '@type': 'PostalAddress', ...(proj.city === 'Egypt' ? {} : { addressLocality: proj.city }), addressCountry: 'EG' },
        },
        creator: { '@id': `${SITE}/#organization` },
      },
      { '@type': 'BreadcrumbList', itemListElement: [crumb(1, 'Home', `${SITE}/`), crumb(2, 'Works', `${SITE}/works`), crumb(3, proj.title, url)] }
    );
  }
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

const GENERATED = '<!-- Written by tools/build.mjs from src/. Edit there, not here. -->';
const partials = Object.fromEntries(['header', ...Object.keys(VIEWS), 'footer', 'viewer', 'player'].map((name) => [name, read('pages', `${name}.html`).trimEnd()]));

function page({ file, view, url, title, desc, proj }) {
  const first = proj && draw.photo(proj, 0).file;
  const preload = proj
    ? `<link rel="preload" as="image" href="${draw.full(first)}" fetchpriority="high" />`
    : view === 'home'
      ? `<link rel="preload" as="image" href="${draw.small('after8_real_1')}" imagesrcset="${draw.small('after8_real_1')} 800w, /assets/v2/md/after8_real_1.webp 1200w, ${draw.full('after8_real_1')} 1600w" imagesizes="${HERO_SIZES}" fetchpriority="high" />`
      : '';
  const values = {
    ...shared,
    ...partials,
    generated: GENERATED,
    title: draw.esc(title),
    desc: draw.esc(desc),
    url: SITE + url,
    page: view,
    preload,
    schema: schema(proj),
    'viewer-project': proj ? proj.id : '',
    'viewer-hidden': proj ? '' : ' hidden',
    'viewer-title': proj ? draw.esc(proj.title) : '',
    'viewer-alt': proj ? draw.esc(draw.viewerAlt(proj, 0)) : '',
    'viewer-src': proj ? ` src="${draw.full(first)}"` : '',
    'viewer-caption': proj ? draw.viewerCaption(proj, 0) : '',
    'viewer-strip': proj ? draw.viewerStrip(proj) : '',
    'viewer-grid': '',
    'viewer-sheet': proj ? draw.viewerSheet(proj) : '',
  };
  for (const name of Object.keys(VIEWS)) values[`hidden:${name}`] = name === view ? '' : ' hidden';
  let html = fill(read('pages/page.html'), values);
  // The page a visitor lands on names itself: one h1, the project's own when a project is open.
  if (proj) html = html.replace('<p id="viewer-title" class="viewer__title">', '<h1 id="viewer-title" class="viewer__title">').replace(/(<h1 id="viewer-title"[^>]*>[^<]*)<\/p>/, '$1</h1>');
  write(file, html);
  return html;
}

const home = page({ file: 'index.html', view: 'home', url: '/', title: VIEWS.home.title, desc: VIEWS.home.desc });
for (const [view, v] of Object.entries(VIEWS)) {
  if (view !== 'home') page({ file: `${view}.html`, view, url: v.path, title: meta(v.title), desc: meta(v.desc) });
}
for (const p of PROJECTS) page({ file: `works/${p.id}.html`, view: 'works', url: `/works/${p.id}`, title: projectTitle(p), desc: p.shortDesc, proj: p });
write('404.html', fill(read('pages/404.html'), { ...shared, generated: GENERATED }));

/* ---------- Offline copy ---------- */

const offline = [
  '/', '/manifest.webmanifest', '/icon-192.png', CSS,
  ...Object.keys(modules).map((name) => `${CODE}/${name}`),
  '/assets/v2/three-r128.min.js', '/assets/fonts/inter-latin-var-5.3.2.woff2',
  '/assets/samy_logo_dark.webp', '/assets/v2/sm/samy_home_hero.webp',
  ...PROJECTS.map((p) => draw.small(draw.photo(p, 0).file)),
  ...VIDEOS.map(draw.videoStill),
];
for (const f of offline) if (f !== '/' && !fs.existsSync(path.join(PUBLIC, f))) throw new Error(`Offline copy lists a missing file: ${f}`);
const worker = read('sw.js');
write('sw.js', worker.replace('{{version}}', hash(worker + home + fs.readFileSync(path.join(PUBLIC, 'manifest.webmanifest')))).replace("['{{files}}']", `[\n${offline.map((f) => `  '${f}',`).join('\n')}\n]`));

/* ---------- Search engines and assistants ---------- */

const today = new Date().toISOString().slice(0, 10);
const entry = (url, priority, photos = []) => `  <url>
    <loc>${SITE}${url}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority}</priority>${photos.map((f) => `\n    <image:image><image:loc>${SITE}${draw.full(f)}</image:loc></image:image>`).join('')}
  </url>`;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[
  entry('/', '1.0', PROJECTS.map((p) => draw.photo(p, 0).file)),
  entry('/works', '0.9'), entry('/about', '0.8'), entry('/campaigns', '0.7'), entry('/method', '0.6'),
  ...PROJECTS.map((p) => entry(`/works/${p.id}`, '0.8', p.photos.map((_, i) => draw.photo(p, i).file))),
].join('\n')}
</urlset>
`);
write('llms.txt', fill(read('pages/llms.txt'), {
  ...shared,
  'summary-en': SUMMARY_EN,
  'project-list': PROJECTS.map((p) => `- [${p.title}](${SITE}/works/${p.id}) (${p.year}, ${p.city}, ${p.category}): ${p.shortDesc}`).join('\n'),
  'page-list': Object.values(VIEWS).map((v) => `- [${meta(v.title).split(' — ')[0]}](${SITE}${v.path})`).join('\n'),
}));

console.log(`${PROJECTS.length} projects, ${PHOTOS} photos, ${VIDEOS.length} videos -> public/ (home page ${(home.length / 1024).toFixed(0)} KB)`);
