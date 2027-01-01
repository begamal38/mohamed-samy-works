// The project viewer: one photograph at a time, all of them as a sheet of contacts, and the project's details.
import { PROJECTS } from '../data/projects.js';
import { hideOverlay, showOverlay } from './overlay.js';
import { still } from './reveal.js';
import { full, photo as photoOf, viewerAlt, viewerCaption, viewerGrid, viewerSheet, viewerStrip } from './templates.js';
import { createZoom } from './zoom.js';

const $ = (id) => document.getElementById(id);
const el = $('viewer');
const stage = $('stage');
const shown = $('stage-photo');
const strip = $('viewer-strip');
const grid = $('viewer-grid');
const sheet = $('viewer-sheet');
const gridButton = $('viewer-grid-button');
const sheetButton = $('viewer-sheet-button');
const wide = window.matchMedia('(min-width: 1100px)');

let project = null;
let index = 0;
let swap = 0;
let zoom;

export const findProject = (id) => PROJECTS.find((p) => p.id === id);

function toggleSheet(open) {
  el.classList.toggle('has-sheet', open);
  sheetButton.setAttribute('aria-expanded', open);
  if (!zoom.zoomed) zoom.reset(0);
}

function toggleGrid(open) {
  grid.hidden = !open;
  stage.hidden = open;
  strip.hidden = open;
  gridButton.setAttribute('aria-pressed', open);
  if (open && !wide.matches) toggleSheet(false);
  if (open && !grid.childElementCount) grid.innerHTML = viewerGrid(project);
}

function markThumb(behavior) {
  strip.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const thumb = strip.children[index];
  thumb.setAttribute('aria-current', 'true');
  // scrollIntoView could move the page behind as well, so the strip is scrolled by itself
  strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2, behavior });
}

// The photograph on show is swept away by one straight edge while the next, already loaded, settles under it
function showPhoto(next, direction = Math.sign(next - index) || 1) {
  const total = project.photos.length;
  next = (next + total) % total;
  const animate = !still && !stage.hidden && next !== index;
  const wasZoomed = zoom.zoomed;
  index = next;
  $('stage-caption').textContent = viewerCaption(project, index);
  markThumb(still ? 'auto' : 'smooth');
  const src = full(photoOf(project, index).file);
  const turn = ++swap;
  stage.querySelectorAll('.stage__leaving').forEach((x) => x.remove());

  const put = () => {
    if (turn !== swap) return;
    clearTimeout(slow);
    swapDone = true;
    let leaving = null;
    if (animate) {
      leaving = shown.cloneNode();
      leaving.removeAttribute('id');
      leaving.alt = '';
      leaving.className = 'stage__leaving';
      shown.after(leaving);
    }
    shown.src = src;
    shown.alt = viewerAlt(project, index);
    zoom.reset(0);
    if (!leaving) return;
    shown.style.transform = `translate3d(${direction * 28}px, 0, 0) scale(1.03)`;
    void leaving.offsetWidth;
    requestAnimationFrame(() => {
      if (turn !== swap) return;
      leaving.classList.add(direction > 0 ? 'to-left' : 'to-right');
      shown.style.transition = 'transform .64s cubic-bezier(.2, .8, .2, 1)';
      shown.style.transform = 'translate3d(0, 0, 0) scale(1)';
    });
    setTimeout(() => leaving.remove(), 620);
  };

  let swapDone = false;
  const ready = new Image();
  ready.src = src;
  ready.decode().then(() => swapDone || put(), () => swapDone || put());
  // On a slow line the change starts anyway and the photograph finishes loading in place
  const slow = setTimeout(() => swapDone || put(), wasZoomed ? 0 : 450);
}

export function openViewer(next) {
  const fresh = el.dataset.project !== next.id;
  project = next;
  index = 0;
  swap++;
  stage.querySelectorAll('.stage__leaving').forEach((x) => x.remove());
  if (fresh) {
    el.dataset.project = next.id;
    $('viewer-title').textContent = next.title;
    strip.innerHTML = viewerStrip(next);
    sheet.innerHTML = viewerSheet(next);
    shown.src = full(photoOf(next, 0).file);
    shown.alt = viewerAlt(next, 0);
  }
  grid.replaceChildren();
  grid.scrollTop = 0;
  sheet.scrollTop = 0;
  $('stage-caption').textContent = viewerCaption(next, 0);
  showOverlay(el);
  zoom.reset(0);
  toggleGrid(false);
  toggleSheet(wide.matches);
  markThumb('auto');
}

export const closeViewer = () => hideOverlay(el);

export function startViewer(close) {
  zoom = createZoom({ stage, photo: shown, label: $('zoom-reset'), onSwipe: (d) => showPhoto(index + d, d), onDismiss: close });
  $('viewer-close').addEventListener('click', (e) => { e.preventDefault(); close(); });
  $('stage-prev').addEventListener('click', () => showPhoto(index - 1, -1));
  $('stage-next').addEventListener('click', () => showPhoto(index + 1, 1));
  $('zoom-in').addEventListener('click', () => zoom.by(0.6));
  $('zoom-out').addEventListener('click', () => zoom.by(-0.6));
  $('zoom-reset').addEventListener('click', () => zoom.reset());
  gridButton.addEventListener('click', () => toggleGrid(grid.hidden));
  sheetButton.addEventListener('click', () => toggleSheet(!el.classList.contains('has-sheet')));
  for (const list of [strip, grid]) {
    list.addEventListener('click', (e) => {
      const button = e.target.closest('[data-photo]');
      if (!button) return;
      const target = Number(button.dataset.photo);
      if (list === grid) { toggleGrid(false); index = target; showPhoto(target); } else if (target !== index) showPhoto(target);
    });
  }
  window.addEventListener('resize', () => el.hidden || zoom.reset(0));
  document.addEventListener('keydown', (e) => {
    if (el.hidden) return;
    const keys = {
      ArrowRight: () => showPhoto(index + 1, 1),
      ArrowLeft: () => showPhoto(index - 1, -1),
      '+': () => zoom.by(0.5),
      '=': () => zoom.by(0.5),
      '-': () => zoom.by(-0.5),
      0: () => zoom.reset(),
      Escape: () => {
        if (zoom.zoomed) zoom.reset();
        else if (!wide.matches && el.classList.contains('has-sheet')) toggleSheet(false);
        else if (!grid.hidden) toggleGrid(false);
        else close();
      },
    };
    keys[e.key]?.();
  });
}
