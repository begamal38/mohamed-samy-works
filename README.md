# Mohamed Samy Works

The studio's website, https://www.mohamedsamyworks.com. Static pages on Cloudflare Pages: `main` goes live by itself, any other branch gets a preview address.

No packages to install. Node 20 or newer is enough.

```
node tools/build.mjs    # writes public/ from src/ (run after every edit, and commit public/ too)
node tools/check.mjs    # dead links, missing pictures, known mistakes (run before a release)
node tools/serve.mjs    # the site at http://localhost:8080
```

## What is where

| | |
|---|---|
| `src/data/` | `projects.js`, `videos.js`: the content. `site.js`: page titles, addresses, WhatsApp messages. `icons.js`, `schema.json` |
| `src/pages/` | The words and structure of each page, one file each. `page.html` is the shell around them |
| `src/styles/` | `base` (type, buttons), `layout` (header, footer, the 3D scene), `pages`, `viewer`, `motion` |
| `src/app/` | What runs in the browser, one file per job. `main.js` starts them |
| `src/sw.js` | Offline copy for the installed app |
| `tools/` | The three commands above |
| `public/` | What visitors get. Pictures, fonts, icons, `_headers` and `_redirects` are edited here; everything else is written by the build |

Written by the build, never by hand: every `.html` in `public/`, `public/assets/site/`, `public/sw.js`, `public/sitemap.xml`, `public/llms.txt`.

## Adding a project

1. Put the photos in `public/assets/v2/` (up to 2048 px, `.webp`) and 800 px copies under the same names in `public/assets/v2/sm/`.
2. Add the project at the top of `src/data/projects.js`, cover photo first.
3. Build. Counts, menus, filters, its page, the sitemap and the offline copy follow by themselves.

A replaced picture needs a new file name: browsers keep `/assets/` for a year.

## Adding a video

Add it at the top of `src/data/videos.js` with the id from its Facebook address, and a 600 × 750 still in `public/assets/v2/camp/`. Open it on the site: if Facebook answers "Unavailable" (music rights), mark it `noEmbed: true`.

Rules for changes are in [CLAUDE.md](CLAUDE.md).
