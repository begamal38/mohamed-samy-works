# Mohamed Samy Works — Official Website

Static production website for **Mohamed Samy Works** (`https://www.mohamedsamyworks.com/`), hosted on Cloudflare Pages from this repo (`main` auto-deploys).

## Structure
- `index.html` — single page (Three.js scroll scene, project gallery with zoom & pan). Project data lives in the `PROJECTS` array.
- `assets/v2/*.webp` — real project photos (up to 2048 px), re-exported from the original shoots in `E:\محمد سامي\سامية\website` and `E:\محمد سامي\After 8` (After 8 kept as delivered).
- `assets/v2/sm/*.webp` — 800 px copies used by cards, thumbnails and grid tiles (the full file loads only in the zoom stage).
- `assets/v2/og-cover.jpg` — 1200×630 share image for Facebook / WhatsApp previews.
- `assets/v2/site.<hash>.css` — compiled Tailwind CSS (no Tailwind CDN at runtime).
- `_headers` — caching, HSTS, security headers, `noindex` on `*.pages.dev`.
- `_redirects` — 301 redirects for legacy/alias paths (`/contact`, `/vision`, `/projects`, `/works/al-narges-zayed`); real routes are static `.html` files and anything else returns `404.html`.

- `sw.js` — offline copy for the installed app. Pages are always network first; the saved copy (index.html, CSS, scripts, fonts, project covers) opens only without a connection. `tools/build-pages.mjs` stamps its file list and version, so always run it after an edit. Never delete `/sw.js`: installed phones check it.
- `manifest.webmanifest` — installed app; its pictures are in `assets/v2/app/` (new file names when replaced).
- Fonts, icons and three.js are served from `/assets/`, not from outside CDNs.

## After editing PROJECTS/CAMPAIGNS or any page text
Run:
```
node tools/build-pages.mjs
```
This regenerates `works.html`, `campaigns.html`, `method.html`, `about.html`, `works/<id>.html`, `sitemap.xml`, `llms.txt`, and updates the `<!-- SEO-STATIC -->` block in `index.html`.
- Do not hand-edit generated files (`works.html`, `campaigns.html`, `method.html`, `about.html`, `works/*.html`, `sitemap.xml`, `llms.txt`); always edit `index.html` and re-run `node tools/build-pages.mjs`.
- Note: project and photo counts (`12` / `179`) are hardcoded in several places in `index.html` and must be updated manually when adding a project.

## After editing classes in index.html, rebuild the CSS
```
npx tailwindcss@3.4.17 -c tailwind.config.js -i in.css -o assets/v2/site.<newhash>.css --minify
```
(config: content `index.html` + `404.html`, colors obsidian/charcoal/surface/crimson/crimson-dark, font Inter). Use a new file name each time, because `/assets/*` is cached for a year, and update the `<link>` in `index.html` and `404.html`.

## Icons
Only the Lucide icons listed in `tools/icons.js` are shipped; `build-pages.mjs` stops if a page uses one that is missing. After adding one there, with `lucide@0.460.0` and `esbuild` installed outside this repo:
```
esbuild tools/icons.js --bundle --minify --format=iife --target=es2019 --legal-comments=eof --outfile=assets/v2/icons.<newhash>.js
```
Then point `index.html` at the new name and delete the old file.

## Adding a project
Add an entry at the top of `PROJECTS` (newest first), put photos in `assets/v2/` and `assets/v2/sm/`, then update the counts (hero stats, nav, filters, regions card, JSON-LD `ItemList`, `sitemap.xml`).
