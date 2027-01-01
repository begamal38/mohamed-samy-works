// The one place that reads the scroll. Everything that follows the page (progress line, chapter name, WhatsApp
// button, 3D camera) subscribes here and gets ready-made numbers once per frame, so nothing measures the page
// while it is moving. Positions are measured when the page changes size or view, never during a scroll.

const listeners = new Set();
const page = { y: 0, height: 0, max: 1, progress: 0, chapters: [], position: 0 };
let frame = 0;

const smooth = (t) => t * t * (3 - 2 * t);

function measure() {
  page.height = window.innerHeight;
  page.max = Math.max(1, document.documentElement.scrollHeight - page.height);
  const view = document.querySelector('[data-view]:not([hidden])');
  page.chapters = [...view.querySelectorAll('[data-chapter]')].map((el) => ({
    name: el.dataset.chapter,
    top: el.getBoundingClientRect().top + window.scrollY,
  }));
}

// Where the reader is, in chapters: 2.0 is the start of the third. It stays still for the first part of a chapter,
// while its title is being read, and travels to the next one after that.
function readingPosition() {
  const line = page.y + page.height * 0.45;
  const last = page.chapters.length - 1;
  let i = last;
  while (i > 0 && page.chapters[i].top > line) i--;
  const start = i === 0 ? page.height * 0.45 : page.chapters[i].top;
  const end = i === last ? page.max + page.height * 0.45 : page.chapters[i + 1].top;
  const part = Math.min(1, Math.max(0, (line - start) / Math.max(1, end - start)));
  return { index: i, position: i + smooth(Math.max(0, (part - 0.3) / 0.7)) };
}

function emit() {
  frame = 0;
  page.y = Math.max(0, window.scrollY);
  page.progress = Math.min(1, page.y / page.max);
  Object.assign(page, readingPosition());
  listeners.forEach((fn) => fn(page));
}
const schedule = () => { if (!frame) frame = requestAnimationFrame(emit); };

export function remeasure() {
  measure();
  listeners.forEach((fn) => fn.onMeasure?.(page));
  emit();
}

export function onScroll(fn, onMeasure) {
  fn.onMeasure = onMeasure;
  listeners.add(fn);
}

export function startScroll() {
  window.addEventListener('scroll', schedule, { passive: true });
  let width = 0;
  let content = 0;
  new ResizeObserver(() => {
    // A phone hides its address bar mid-swipe: same width, same content, so nothing to measure again
    if (window.innerWidth === width && document.body.scrollHeight === content) return;
    width = window.innerWidth;
    content = document.body.scrollHeight;
    remeasure();
  }).observe(document.body);
}
