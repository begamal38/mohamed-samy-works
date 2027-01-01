// Zoom and pan of the photograph on the stage: wheel, click, buttons, drag with a glide, pinch, and swipe at 100%.
import { still } from './reveal.js';

const MIN = 1;
const MAX = 3.5;
const limit = (v, low, high) => Math.max(low, Math.min(high, v));
const span = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
const middle = (t) => ({ clientX: (t[0].clientX + t[1].clientX) / 2, clientY: (t[0].clientY + t[1].clientY) / 2 });
// Past either end the photograph still gives a little, and springs back on release
const stretch = (s) => (s > MAX ? Math.min(MAX + 0.45, MAX + (s - MAX) * 0.3) : s < MIN ? Math.max(0.84, MIN - (MIN - s) * 0.35) : s);

export function createZoom({ stage, photo, label, onSwipe, onDismiss }) {
  let scale = 1;
  let x = 0;
  let y = 0;
  let glide = 0;
  let trail = [];

  // How far the photograph may move: its own edges, not the edges of the black around it
  function bounds() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const fit = Math.min(w / (photo.naturalWidth || w), h / (photo.naturalHeight || h));
    const room = (size, natural) => Math.max(0, ((natural || size / fit) * fit * scale - size) / 2);
    return { x: room(w, photo.naturalWidth), y: room(h, photo.naturalHeight) };
  }

  function draw(ms = 0, dx = 0, dy = 0) {
    if (scale > 1) {
      const room = bounds();
      x = limit(x, -room.x, room.x);
      y = limit(y, -room.y, room.y);
    } else if (!dx && !dy) { x = 0; y = 0; }
    photo.style.transition = ms && !still ? `transform ${ms}ms cubic-bezier(.22, 1, .36, 1)` : 'none';
    photo.style.transform = `translate3d(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    label.textContent = `${Math.round(limit(scale, MIN, MAX) * 100)}%`;
    stage.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
  }

  const centre = (point) => {
    const box = stage.getBoundingClientRect();
    return { x: point.clientX - box.left - box.width / 2, y: point.clientY - box.top - box.height / 2 };
  };

  function stopGlide() {
    cancelAnimationFrame(glide);
    glide = 0;
  }

  function nudge() {
    if (still) return;
    label.classList.remove('is-limit');
    void label.offsetWidth;
    label.classList.add('is-limit');
  }

  function zoomTo(next, point, ms = 200) {
    stopGlide();
    if ((next > MAX && scale >= MAX) || (next < MIN && scale <= MIN)) nudge();
    next = limit(next, MIN, MAX);
    if (next <= 1.02) next = 1;
    if (point) {
      const c = centre(point);
      x = c.x - (c.x - x) * (next / scale);
      y = c.y - (c.y - y) * (next / scale);
    }
    scale = next;
    draw(ms);
  }
  const reset = (ms = 200) => { stopGlide(); scale = 1; x = 0; y = 0; draw(ms); };

  function remember() {
    const t = performance.now();
    trail.push({ t, x, y });
    while (trail.length > 2 && t - trail[0].t > 100) trail.shift();
  }

  function release() {
    const a = trail[0];
    const b = trail.at(-1);
    trail = [];
    if (still || scale <= 1 || !a || b.t - a.t < 12 || performance.now() - b.t > 70) return;
    let vx = limit((b.x - a.x) / (b.t - a.t), -2.6, 2.6);
    let vy = limit((b.y - a.y) / (b.t - a.t), -2.6, 2.6);
    let last = 0;
    const step = (now) => {
      // The first frame only starts the clock: its time can be earlier than the release
      const dt = last ? limit(now - last, 0, 32) : 16;
      last = now;
      const decay = 0.935 ** (dt / 16.67);
      vx *= decay;
      vy *= decay;
      x += vx * dt;
      y += vy * dt;
      draw();
      glide = Math.hypot(vx, vy) > 0.015 ? requestAnimationFrame(step) : 0;
    };
    if (Math.hypot(vx, vy) > 0.12) glide = requestAnimationFrame(step);
  }

  /* ---------- Mouse ---------- */

  let drag = null;
  let dragged = false;
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomTo(scale * Math.exp(-limit(e.deltaY, -120, 120) * (e.ctrlKey ? 0.012 : 0.0028)), e, e.ctrlKey ? 0 : 160);
  }, { passive: false });
  stage.addEventListener('mousedown', (e) => {
    if (e.button || e.target.closest('button')) return;
    stopGlide();
    dragged = false;
    trail = [];
    drag = { x: e.clientX - x, y: e.clientY - y, fromX: e.clientX, fromY: e.clientY };
  });
  window.addEventListener('mousemove', (e) => {
    if (!drag || scale <= 1) return;
    if (Math.hypot(e.clientX - drag.fromX, e.clientY - drag.fromY) > 4) dragged = true;
    x = e.clientX - drag.x;
    y = e.clientY - drag.y;
    draw();
    stage.style.cursor = 'grabbing';
    remember();
  });
  window.addEventListener('mouseup', () => {
    if (!drag) return;
    drag = null;
    if (scale > 1) stage.style.cursor = 'grab';
    if (dragged) release();
  });
  stage.addEventListener('click', (e) => {
    if (e.target.closest('button') || dragged || touched) return;
    if (scale > 1) reset(280);
    else zoomTo(2.2, e, 280);
  });

  /* ---------- Fingers ---------- */

  let touch = null; // what the fingers are doing: { kind: 'pinch' | 'pan' | 'swipe', ... }
  let touched = false; // a tap also arrives as a click: double tap zooms, a single tap does nothing
  let lastTap = 0;

  stage.addEventListener('touchstart', (e) => {
    if (e.target.closest('button')) return;
    stopGlide();
    touched = true;
    trail = [];
    const t = e.touches;
    if (t.length === 2) {
      const c = centre(middle(t));
      touch = { kind: 'pinch', distance: span(t), scale, px: (c.x - x) / scale, py: (c.y - y) / scale, atLimit: false };
    } else if (t.length === 1) {
      const from = { fromX: t[0].clientX, fromY: t[0].clientY, moved: false };
      touch = scale > 1 ? { kind: 'pan', dx: t[0].clientX - x, dy: t[0].clientY - y, ...from } : { kind: 'swipe', axis: '', dx: 0, dy: 0, ...from };
    }
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (!touch) return;
    e.preventDefault();
    const t = e.touches;
    if (touch.kind === 'pinch' && t.length === 2) {
      const raw = touch.scale * (span(t) / touch.distance);
      const over = raw > MAX || raw < MIN;
      if (over && !touch.atLimit) nudge();
      touch.atLimit = over;
      scale = stretch(raw);
      const c = centre(middle(t));
      touch.middle = middle(t);
      x = c.x - touch.px * scale;
      y = c.y - touch.py * scale;
      draw();
    } else if (touch.kind === 'pan') {
      touch.moved ||= Math.hypot(t[0].clientX - touch.fromX, t[0].clientY - touch.fromY) > 6;
      x = t[0].clientX - touch.dx;
      y = t[0].clientY - touch.dy;
      draw();
      remember();
    } else if (touch.kind === 'swipe') {
      touch.dx = t[0].clientX - touch.fromX;
      touch.dy = t[0].clientY - touch.fromY;
      if (!touch.axis && Math.hypot(touch.dx, touch.dy) > 8) touch.axis = Math.abs(touch.dx) >= Math.abs(touch.dy) ? 'x' : 'y';
      touch.moved ||= Boolean(touch.axis);
      if (touch.axis === 'x') draw(0, touch.dx * 0.85, 0);
      if (touch.axis === 'y' && touch.dy > 0) draw(0, 0, touch.dy * 0.85);
    }
  }, { passive: false });

  function endTouch(e) {
    if (!touch) return;
    const done = touch;
    touch = null;
    if (done.kind === 'pinch') {
      if (scale > MAX) zoomTo(MAX, done.middle, 320);
      else if (scale < 1.02) reset(320);
      // one finger left on the glass carries on as a pan
      if (e.touches.length === 1 && scale > 1) touch = { kind: 'pan', dx: e.touches[0].clientX - x, dy: e.touches[0].clientY - y, moved: true };
      return;
    }
    if (done.kind === 'pan' && done.moved) { release(); return; }
    if (done.kind === 'swipe' && done.moved) {
      if (done.axis === 'x' && Math.abs(done.dx) > 50) onSwipe(done.dx < 0 ? 1 : -1);
      else if (done.axis === 'y' && done.dy > 90) onDismiss();
      else draw(280);
      return;
    }
    const now = performance.now();
    if (now - lastTap < 320) {
      lastTap = 0;
      if (scale > 1) reset(280);
      else zoomTo(2.2, e.changedTouches[0], 280);
    } else lastTap = now;
  }
  stage.addEventListener('touchend', endTouch);
  stage.addEventListener('touchcancel', () => { touch = null; if (scale <= 1) draw(200); });

  return {
    reset,
    by: (amount) => zoomTo(scale + amount),
    get zoomed() { return scale > 1; },
  };
}
