// Markup of everything drawn from the project and video lists. Pure functions: the build uses them to write the
// pages, and the browser uses the viewer ones again when a visitor moves from one project to another.
import { PROJECTS } from '../data/projects.js';
import { ICONS } from '../data/icons.js';
import { projectInquiry } from '../data/site.js';

const TOTAL = PROJECTS.length;
const two = (n) => String(n).padStart(2, '0');

// A measure never breaks from its unit
export const esc = (v) => String(v).replace(/(\d) (m²)/g, '$1\u00a0$2').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const number = (p) => two(PROJECTS.indexOf(p) + 1);
export const photo = (p, i) => (Array.isArray(p.photos[i]) ? { file: p.photos[i][0], caption: p.photos[i][1] } : { file: p.photos[i], caption: '' });
export const full = (file) => `/assets/v2/${file}.webp`;
export const small = (file) => `/assets/v2/sm/${file}.webp`;
export const nextProject = (p) => PROJECTS[(PROJECTS.indexOf(p) + 1) % TOTAL];

export const icon = (name) => {
  if (!ICONS[name]) throw new Error(`No icon called ${name} in src/data/icons.js`);
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
};
export const mark = (name) => `<svg class="icon icon--mark" viewBox="0 0 24 24" aria-hidden="true">${ICONS[`mark-${name}`]}</svg>`;
export const waIcon = () => `<span class="wa-icon">${icon('message-circle')}<span><i></i><i></i><i></i></span></span>`;

const place = (p) => `${p.category} · ${p.city} · ${p.year}`;
const alt = (p) => `${p.title}, ${p.category.toLowerCase()} project in ${p.city} by Mohamed Samy Works`;
const href = (p) => `/works/${p.id}`;
const reveal = (p) => `data-reveal data-category="${p.category}" data-accent="${p.accent}"`;
const count = (p) => `<span class="count" aria-label="Project ${number(p)} of ${TOTAL}">${number(p)} / ${TOTAL}</span>`;

export const spread = (p) => `
          <a href="${href(p)}" class="spread" ${reveal(p)}>
            <span class="frame"><img src="${small(photo(p, 0).file)}" srcset="${small(photo(p, 0).file)} 800w, ${full(photo(p, 0).file)} 1600w" sizes="(min-width: 1024px) 58vw, 100vw" alt="${esc(alt(p))}" loading="lazy" decoding="async" /></span>
            <span class="spread__text">
              ${count(p)}
              <span class="meta">${place(p)}</span>
              <strong>${esc(p.title)}</strong>
              <span class="text">${esc(p.shortDesc)}</span>
              <span class="go">View project, ${p.photos.length} photos ${icon('arrow-up-right')}</span>
            </span>
          </a>`;

export const indexRow = (p) => `
          <a href="${href(p)}" data-accent="${p.accent}"><span>${number(p)}</span><strong>${esc(p.title)}</strong><span>${p.category} · ${p.city}</span><span>${p.year}</span><span>${p.photos.length} photos</span>${icon('arrow-up-right')}</a>`;

export const card = (p) => `
          <a href="${href(p)}" class="card" ${reveal(p)} data-city="${p.city}">
            <span class="frame"><img src="${small(photo(p, 0).file)}" alt="${esc(alt(p))}" loading="lazy" decoding="async" /></span>
            ${count(p)}
            <strong>${esc(p.title)}</strong>
            <span class="meta">${place(p)}</span>
            <span class="text">${esc(p.shortDesc)}</span>
            <span class="go">${p.photos.length} photos and details ${icon('arrow-up-right')}</span>
          </a>`;

export const videoStill = (v) => `/assets/v2/camp/${v.still ?? v.fb}.webp`;
const still = (v) => `<span class="frame"><img src="${videoStill(v)}" alt="" loading="lazy" decoding="async" /><span class="play">${icon(v.noEmbed ? 'external-link' : 'play')}</span></span>`;
const watch = (v) => `href="https://www.facebook.com/watch/?v=${v.fb}" ${v.noEmbed ? 'target="_blank" rel="noopener"' : `data-video="${v.fb}"`}`;

export const reel = (v) => `
          <a ${watch(v)} class="reel">${still(v)}<span class="meta">${esc(v.tag)} · ${v.date}</span><strong>${esc(v.title)}</strong></a>`;

export const videoCard = (v) => `
          <article class="video">
            <a ${watch(v)}>${still(v)}<span class="meta">${esc(v.tag)} · ${v.date}</span><strong>${esc(v.title)}</strong></a>
            <p class="text">${esc(v.desc)}</p>
            <blockquote dir="auto">${esc(v.hook)}</blockquote>
            ${v.project ? `<a class="go" href="/works/${v.project}">See the project ${icon('arrow-up-right')}</a>` : ''}
          </article>`;

export const menuProject = (p) => `
              <a href="${href(p)}"><img src="${small(photo(p, 0).file)}" alt="" loading="lazy" decoding="async" /><span><b>${esc(p.title)}</b><small>${place(p)}</small></span></a>`;
export const phoneProject = (p) => `<a href="${href(p)}">${esc(p.title)}</a>`;

/* ---------- Viewer ---------- */

export const viewerAlt = (p, i) => `${p.title}, ${p.city}. ${photo(p, i).caption || `Photo ${i + 1} of ${p.photos.length}`}`;
export const viewerCaption = (p, i) => `${i + 1} / ${p.photos.length}${photo(p, i).caption ? ` · ${photo(p, i).caption}` : ''}`;

const thumbs = (p, lazyFrom) =>
  p.photos.map((_, i) => `<button type="button" data-photo="${i}" aria-label="Photo ${i + 1}"><img src="${small(photo(p, i).file)}" alt="" ${i >= lazyFrom ? 'loading="lazy" ' : ''}decoding="async" /></button>`).join('');

export const viewerStrip = (p) => thumbs(p, 8);
export const viewerGrid = (p) => thumbs(p, 0);

export const viewerSheet = (p) => {
  const next = nextProject(p);
  const part = (title, text) => `<h3>${title}</h3><p>${esc(text)}</p>`;
  return `
        <h2>${esc(p.title)}</h2>
        <p class="meta">${place(p)}</p>
        <p class="sheet__scope">${esc(p.scope)}</p>
        <ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
        ${part('Overview', p.overview)}
        ${part('Design concept', p.concept)}
        ${part('Materials and finishes', p.materials)}
        ${part('The challenge', p.challenge)}
        <a class="btn btn--red wa" href="${projectInquiry(p)}" target="_blank" rel="noopener">${waIcon()}<span>Ask about a similar space</span></a>
        <a class="sheet__next" href="${href(next)}"><small>Next project</small><strong>${esc(next.title)}</strong>${icon('arrow-right')}</a>`;
};
