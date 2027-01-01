import { PEN } from '../data/pen.js';
import { writeInk } from './pen.js';

// Photographs below the first screen arrive under drafting blinds, once. What is already on screen is left alone,
// so nothing flashes, and without this script every picture is simply there.
const MOODS = { Commercial: ['#000', 0.42], Residential: ['#1e1e1e', 0.5] };

export const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const blinds = () => {
  const el = document.createElement('span');
  el.className = 'blinds';
  el.innerHTML = '<i></i>'.repeat(6);
  return el;
};

// The open top margin counts everything above the screen as seen: a fast swipe never leaves a closed picture behind
const seen = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    seen.unobserve(target);
    target.classList.replace('is-waiting', 'is-seen');
    setTimeout(() => {
      target.querySelector('.blinds')?.remove();
      target.classList.remove('is-seen');
    }, 1600);
  }
}, { rootMargin: '100000px 0px -12% 0px' });

// The page darkens beside a café and warms beside a home
const mood = document.getElementById('mood');
const beside = new Set();
const tint = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (isIntersecting) beside.add(target);
    else beside.delete(target);
  }
  const [colour, strength] = MOODS[[...beside].pop()?.dataset.category] ?? ['', 0];
  if (colour) mood.style.backgroundColor = colour;
  mood.style.opacity = strength;
}, { rootMargin: '-40% 0px' });

export function watchReveals() {
  document.querySelectorAll('[data-reveal]').forEach((el) => tint.observe(el));
}

// Called each time a view opens, before it is painted
export function prepareReveals(view) {
  if (still) return;
  const fold = window.scrollY + window.innerHeight;
  for (const el of view.querySelectorAll('[data-reveal]:not([data-reveal="done"])')) {
    el.dataset.reveal = 'done';
    if (el.getBoundingClientRect().top + window.scrollY < fold) continue;
    el.classList.add('is-waiting');
    el.querySelector('.frame').append(blinds());
    seen.observe(el);
  }
}

// The signature at the foot of the page is written once, the first time it is reached
export function watchSignature() {
  const name = document.querySelector('.signature b');
  if (still || !name) return;
  const drawing = name.querySelector('svg');
  const inks = [...drawing.querySelectorAll('path')].map((path) => path.getAttribute('d'));
  const canvas = document.createElement('canvas');
  name.prepend(canvas);
  const reached = new IntersectionObserver(([{ isIntersecting }]) => {
    if (!isIntersecting) return;
    reached.disconnect();
    writeInk(canvas, drawing.getAttribute('viewBox'), PEN.map((stroke, i) => ({ ...stroke, d: inks[i] })), 9, () => canvas.remove());
  }, { threshold: 1 });
  reached.observe(name);
}
