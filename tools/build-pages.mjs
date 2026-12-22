import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://www.mohamedsamyworks.com';

const INDEX_PATH = path.join(ROOT, 'index.html');
const indexSrc = fs.readFileSync(INDEX_PATH, 'utf8');

function extractArray(source, startMarker, endMarker) {
  const startIdx = source.indexOf(startMarker);
  if (startIdx === -1) throw new Error(`Missing start marker: ${startMarker}`);
  const afterStart = startIdx + startMarker.length;
  const endIdx = source.indexOf(endMarker, afterStart);
  if (endIdx === -1) throw new Error(`Missing end marker: ${endMarker}`);
  const raw = source.slice(afterStart, endIdx).trim().replace(/;\s*$/, '');
  return vm.runInNewContext(`(${raw})`);
}

const PROJECTS = extractArray(indexSrc, 'const PROJECTS = ', '// Real campaigns');
const CAMPAIGNS = extractArray(indexSrc, 'const CAMPAIGNS = ', 'function projectTitle');

if (!Array.isArray(PROJECTS) || PROJECTS.length === 0) {
  throw new Error('Failed to extract PROJECTS array from index.html');
}
if (!Array.isArray(CAMPAIGNS) || CAMPAIGNS.length === 0) {
  throw new Error('Failed to extract CAMPAIGNS array from index.html');
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function projectTitle(p) {
  return (p.title.includes(p.city) ? p.title : p.title + ' · ' + p.city) + ' — Mohamed Samy Works';
}

const SUMMARY_EN =
  'Beni Suef-based civil engineering and interior architecture studio led by Eng. Mohamed Samy — core-to-key residential and commercial finishing across Beni Suef, Sheikh Zayed, and Cairo.';
const SUMMARY_AR =
  'محمد سامي ووركس استوديو للهندسة المدنية والتصميم الداخلي مقرّه بني سويف. يتولى المهندس محمد سامي تشطيب الشقق والفلل والدوبلكس والمشروعات التجارية من الطوب الأحمر حتى التسليم، بإشراف هندسي في الموقع، في بني سويف والشيخ زايد والقاهرة. من أعماله المنفذة: كافيه After 8 وكافيه BUNO في بني سويف، وشقة 140 م² في كمبوند One Kattameya، وشقة 60 م² في المقطم تم تسليمها خلال 45 يومًا.';

const VIEWS = {
  works: {
    file: 'works.html',
    path: '/works',
    title: 'Executed Projects (12) — Mohamed Samy Works',
    desc: '12 executed residential and commercial projects by Mohamed Samy Works in Beni Suef, Cairo and Sheikh Zayed, documented with 179 real site photos. Newest first.',
  },
  campaigns: {
    file: 'campaigns.html',
    path: '/campaigns',
    title: 'Site Videos & Campaigns — Mohamed Samy Works',
    desc: 'Real site videos from the Mohamed Samy Works Facebook page: finishing advice, project reveals and raw-to-turnkey handovers.',
  },
  method: {
    file: 'method.html',
    path: '/method',
    title: 'Core-to-Key Finishing Method — Mohamed Samy Works',
    desc: 'How Mohamed Samy Works finishes a unit: foundation and plastering first, on-site civil supervision, refined material craft and a millimetre-checked handover.',
  },
  about: {
    file: 'about.html',
    path: '/about',
    title: 'About Eng. Mohamed Samy & Contact — Mohamed Samy Works',
    desc: 'Eng. Mohamed Samy, civil engineer and interior designer: the 4-step process, press coverage, regions served and a direct WhatsApp consultation.',
  },
};

function renderProjectListHtml() {
  return `      <ul>\n${PROJECTS.map(
    (p) =>
      `        <li><a href="/works/${esc(p.id)}">${esc(p.title)}</a> — ${esc(p.category)}, ${esc(p.city)}, ${esc(p.year)}: ${esc(p.shortDesc)}</li>`
  ).join('\n')}\n      </ul>`;
}

function renderNavLinksHtml() {
  return `      <nav><a href="/">Home</a> · <a href="/works">Works (12)</a> · <a href="/campaigns">Campaigns</a> · <a href="/method">Method</a> · <a href="/about">About &amp; Contact</a></nav>`;
}

function buildStaticBlock(kind, proj = null) {
  let inner = '';
  if (kind === 'home' || kind === 'works') {
    inner = `      <h2>Mohamed Samy Works — Civil Engineering &amp; Interior Architecture</h2>
      <p>${esc(SUMMARY_EN)}</p>
      <p lang="ar" dir="rtl">${esc(SUMMARY_AR)}</p>
${renderProjectListHtml()}
${renderNavLinksHtml()}`;
  } else if (kind === 'campaigns') {
    inner = `      <h2>Featured Site Videos &amp; Campaigns — Mohamed Samy Works</h2>
      <p>${esc(SUMMARY_EN)}</p>
      <ul>
${CAMPAIGNS.map(
  (c) =>
    `        <li><strong>${esc(c.date)} — ${esc(c.title)}</strong> (${esc(c.tag)}): ${esc(c.hook)} — ${esc(c.desc)} <a href="${esc(c.fb)}">Watch on Facebook</a></li>`
).join('\n')}
      </ul>
${renderNavLinksHtml()}`;
  } else if (kind === 'method' || kind === 'about') {
    inner = `      <h2>Mohamed Samy Works — Civil Engineering &amp; Interior Architecture</h2>
      <p>${esc(SUMMARY_EN)}</p>
      <p lang="ar" dir="rtl">${esc(SUMMARY_AR)}</p>
${renderNavLinksHtml()}`;
  } else if (kind === 'project' && proj) {
    inner = `      <h1>${esc(proj.title)}</h1>
      <p>${esc(proj.category)} · ${esc(proj.city)} · ${esc(proj.year)} · ${esc(proj.scope)}</p>
      <p>${esc(proj.overview)}</p>
      <p>${esc(proj.concept)}</p>
      <p>${esc(proj.materials)}</p>
      <p>${esc(proj.challenge)}</p>
      <ul>
${(proj.gallery || []).map((g) => `        <li>${esc(g.label)}</li>`).join('\n')}
      </ul>
      <p><a href="/works">All Executed Projects</a> · <a href="/about">About &amp; Contact</a></p>`;
  } else {
    throw new Error(`Unknown static block kind: ${kind}`);
  }

  return `<!-- SEO-STATIC:START -->
  <noscript>
    <div class="max-w-4xl mx-auto p-6 text-neutral-200 text-sm">
${inner}
    </div>
  </noscript>
  <!-- SEO-STATIC:END -->`;
}

function replaceStaticBlock(html, kind, proj = null) {
  const re = /<!-- SEO-STATIC:START -->[\s\S]*?<!-- SEO-STATIC:END -->/;
  if (!re.test(html)) {
    throw new Error('Could not find <!-- SEO-STATIC:START --> ... <!-- SEO-STATIC:END --> markers in index.html');
  }
  return html.replace(re, () => buildStaticBlock(kind, proj));
}

function replaceOne(html, regex, replacement, label) {
  if (!regex.test(html)) {
    throw new Error(`Pattern not found for ${label}`);
  }
  return html.replace(regex, () => replacement);
}

function buildProjectJsonLd(proj) {
  const url = `${SITE}/works/${proj.id}`;
  const address = {
    '@type': 'PostalAddress',
    ...(proj.city !== 'Egypt' ? { addressLocality: proj.city } : {}),
    addressCountry: 'EG',
  };
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#work`,
        name: proj.title,
        description: proj.shortDesc,
        url,
        image: (proj.gallery || []).map((g) => `${SITE}${g.src}`),
        dateCreated: proj.year,
        genre: proj.category,
        locationCreated: {
          '@type': 'Place',
          name: proj.city,
          address,
        },
        creator: { '@id': `${SITE}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Works', item: `${SITE}/works` },
          { '@type': 'ListItem', position: 3, name: proj.title, item: url },
        ],
      },
    ],
  };
  const json = JSON.stringify(data, null, 2).replace(/<\//g, '<\\/');
  return `  <script type="application/ld+json">\n${json
    .split('\n')
    .map((line) => '    ' + line)
    .join('\n')}\n  </script>\n`;
}

function applyPageMeta(templateHtml, { urlPath, title, desc, kind, proj = null }) {
  const fullUrl = `${SITE}${urlPath}`;
  let out = templateHtml;
  // Show this page's own section in the static HTML (index.html ships with Home visible),
  // so the page reads right before JavaScript runs, without it, and to crawlers.
  const visibleView = kind === 'project' ? 'works' : kind;
  out = out.replace(/<section id="([^"]+)" data-view="([^"]+)" class="([^"]*)">/g, (m, id, view, cls) => {
    const parts = cls.split(/\s+/).filter((c) => c && c !== 'hidden');
    if (view !== visibleView) parts.unshift('hidden');
    return `<section id="${id}" data-view="${view}" class="${parts.join(' ')}">`;
  });
  out = replaceOne(
    out,
    /^<!DOCTYPE html>/,
    '<!DOCTYPE html>\n<!-- GENERATED from index.html by tools/build-pages.mjs. Do not edit; edit index.html and re-run. -->',
    'DOCTYPE'
  );
  out = replaceOne(out, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`, '<title>');
  out = replaceOne(
    out,
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${esc(desc)}" />`,
    'meta description'
  );
  out = replaceOne(
    out,
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${esc(fullUrl)}" />`,
    'canonical'
  );
  out = replaceOne(
    out,
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${esc(fullUrl)}" />`,
    'og:url'
  );
  out = replaceOne(
    out,
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${esc(title)}" />`,
    'og:title'
  );
  out = replaceOne(
    out,
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${esc(desc)}" />`,
    'og:description'
  );
  out = replaceOne(
    out,
    /<meta name="twitter:url" content="[^"]*"\s*\/>/,
    `<meta name="twitter:url" content="${esc(fullUrl)}" />`,
    'twitter:url'
  );
  out = replaceOne(
    out,
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    'twitter:title'
  );
  out = replaceOne(
    out,
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    'twitter:description'
  );
  out = replaceStaticBlock(out, kind, proj);
  if (proj) {
    out = replaceOne(out, /<\/head>/, `${buildProjectJsonLd(proj)}</head>`, '</head>');
  }
  return out;
}

function writeIfChanged(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const normalized = content.replace(/\r\n/g, '\n');
  if (fs.existsSync(filePath)) {
    const prev = fs.readFileSync(filePath, 'utf8');
    if (prev === normalized) return false;
  }
  fs.writeFileSync(filePath, normalized, 'utf8');
  return true;
}

// 1. Update index.html SEO-STATIC block in place (idempotent)
const updatedIndex = replaceStaticBlock(indexSrc, 'home');
writeIfChanged(INDEX_PATH, updatedIndex);

const writtenFiles = ['index.html'];

// 2. Generate view pages
for (const [kind, view] of Object.entries(VIEWS)) {
  const html = applyPageMeta(updatedIndex, {
    urlPath: view.path,
    title: view.title,
    desc: view.desc,
    kind,
  });
  writeIfChanged(path.join(ROOT, view.file), html);
  writtenFiles.push(view.file);
}

// 3. Generate project pages (works/<id>.html)
for (const proj of PROJECTS) {
  const relFile = path.join('works', `${proj.id}.html`);
  const html = applyPageMeta(updatedIndex, {
    urlPath: `/works/${proj.id}`,
    title: projectTitle(proj),
    desc: proj.shortDesc,
    kind: 'project',
    proj,
  });
  writeIfChanged(path.join(ROOT, relFile), html);
  writtenFiles.push(relFile.replace(/\\/g, '/'));
}

// 4. Generate sitemap.xml (UTF-8 without BOM)
const now = new Date();
const TODAY = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

function sitemapUrl(locPath, priority, images = []) {
  const imgXml = images
    .map(
      (img) => `    <image:image>
      <image:loc>${escXml(img.loc)}</image:loc>
      <image:title>${escXml(img.title)}</image:title>
    </image:image>`
    )
    .join('\n');
  return `  <url>
    <loc>${escXml(SITE + locPath)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>${imgXml ? '\n' + imgXml : ''}
  </url>`;
}

const sitemapEntries = [
  sitemapUrl(
    '/',
    '1.0',
    PROJECTS.map((p) => ({
      loc: `${SITE}${p.image}`,
      title: `${p.title} — ${p.city} — Mohamed Samy Works`,
    }))
  ),
  sitemapUrl('/works', '0.9'),
  sitemapUrl('/campaigns', '0.7'),
  sitemapUrl('/method', '0.6'),
  sitemapUrl('/about', '0.8'),
  ...PROJECTS.map((p) =>
    sitemapUrl(
      `/works/${p.id}`,
      '0.8',
      (p.gallery || []).map((g) => ({
        loc: `${SITE}${g.src}`,
        title: `${p.title} — ${p.city} — Mohamed Samy Works`,
      }))
    )
  ),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemapEntries.join('\n')}
</urlset>
`;
writeIfChanged(path.join(ROOT, 'sitemap.xml'), sitemapXml);

// 5. Generate llms.txt
const llmsTxt = `# Mohamed Samy Works

> ${SUMMARY_EN}

- **Brand / Studio:** Mohamed Samy Works (also known as Sam Works / محمد سامي)
- **Founder:** Eng. Mohamed Samy (Civil Engineer & Interior Designer)
- **Base & Service Areas:** Based in Beni Suef, Egypt; executed residential and commercial projects across Beni Suef, Sheikh Zayed, and Cairo.
- **Disambiguation:** Not to be confused with the Egyptian TV/film director Mohamed Samy.

## Services & Finishing Method

- Turnkey Residential Finishing (apartments, duplexes, villas — raw brick to handover)
- Commercial Cafés & Hospitality Fit-Out (storefront & interior execution)
- Civil & MEP Supervision (plumbing, electrical conduits, waterproofing, plumb plastering)
- Foundation & Plastering First, On-Site Civil Supervision, Refined Material Craft (Mega Slab porcelain, marble stairs, fluted joinery), and Layered Lighting & Handover

## Executed Projects (${PROJECTS.length})

${PROJECTS.map(
  (p) => `- [${p.title}](${SITE}/works/${p.id}) (${p.year}, ${p.city}, ${p.category}): ${p.shortDesc}`
).join('\n')}

## Site Pages

- [Home](${SITE}/)
- [Executed Projects](${SITE}/works)
- [Site Videos & Campaigns](${SITE}/campaigns)
- [Core-to-Key Finishing Method](${SITE}/method)
- [About Eng. Mohamed Samy & Contact](${SITE}/about)

## Press & Official Profiles

- Press coverage (Al Gomhoria Al Youm, Nov 2024): https://www.algomhoriaalyoum.com/2024/11/blog-post_28.html
- Facebook: https://www.facebook.com/mohamedsamyworks/
- Instagram: https://www.instagram.com/mohamedsamyworks/
- TikTok: https://www.tiktok.com/@mohamedsamyworks
- Contact page: ${SITE}/about

## نبذة بالعربية

${SUMMARY_AR}
`;
writeIfChanged(path.join(ROOT, 'llms.txt'), llmsTxt);

// 6. Stamp sw.js: the list of files the installed app keeps for offline use, and a version that changes with them
const iconNames = new Set([...updatedIndex.matchAll(/data-lucide="([a-z0-9-]+)"/g)].map((m) => m[1]));
const iconSource = fs.readFileSync(path.join(ROOT, 'tools/icons.js'), 'utf8');
for (const name of iconNames) {
  const pascal = name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
  if (!new RegExp(`\\b${pascal}\\b`).test(iconSource)) throw new Error(`Icon "${name}" is missing from tools/icons.js; add it and rebuild (README, "Icons")`);
}
const shellAssets = [...updatedIndex.matchAll(/["'(](\/assets\/(?:v2\/)?(?:fonts\/)?[\w.-]+\.(?:css|js|woff2)|\/assets\/samy_logo_dark\.webp)["')]/g)].map((m) => m[1]);
const covers = PROJECTS.map((p) => '/assets/v2/sm/' + path.basename(p.image));
const posters = CAMPAIGNS.map((c) => c.thumb).filter(Boolean);
const heroes = ['/assets/v2/sm/after8_real_1.webp', '/assets/v2/sm/samy_home_hero.webp'];
const offline = ['/', '/manifest.webmanifest', '/icon-192.png', ...new Set([...shellAssets, ...heroes, ...covers, ...posters])];
const hash = crypto.createHash('sha256');
for (const f of offline) {
  const file = path.join(ROOT, f === '/' ? 'index.html' : f);
  if (!fs.existsSync(file)) throw new Error(`sw.js: ${f} does not exist`);
  hash.update(f).update(fs.readFileSync(file));
}
const swPath = path.join(ROOT, 'sw.js');
const sw = fs.readFileSync(swPath, 'utf8')
  .replace(/^const VERSION = .*$/m, `const VERSION = '${hash.digest('hex').slice(0, 12)}';`)
  .replace(/^const FILES = \[[\s\S]*?\];$/m, () => `const FILES = [\n${offline.map((f) => `  '${f}',`).join('\n')}\n];`);
writeIfChanged(swPath, sw);

console.log(`Generated ${writtenFiles.length} HTML files (${PROJECTS.length} projects + 4 views + index.html), sitemap.xml (${sitemapEntries.length} URLs), and llms.txt.`);
