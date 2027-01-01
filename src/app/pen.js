/**
 * Writes a drawn signature on a small canvas, along the road of the pen. Each stroke carries its own pace, taken from how a hand really
 * moves: quick on the long runs, slow in the turns, soft where it lands and lifts (brand/make-signature.py). The canvas is a layer of
 * its own the size of the name, so nothing else on the page is painted again while it runs.
 * The same engine as on his own site (src/lib/pen.ts in the begamal repository).
 */
export function writeInk(canvas, viewBox, strokes, onDone) {
  const ctx = canvas.getContext('2d');
  const [x, y, w] = viewBox.split(' ').map(Number);
  if (!ctx || typeof Path2D === 'undefined') {
    onDone();
    return () => {};
  }
  const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  const k = canvas.width / w;
  const colour = getComputedStyle(canvas).color;
  const ready = strokes.map((s) => {
    // the pen's road, unpacked: x, y and the width of the nib there, each written as a step from the one before, in tenths
    const points = [];
    let at = [0, 0, 0];
    for (let i = 0; i < s.pen.length; i += 3) {
      at = [at[0] + s.pen[i], at[1] + s.pen[i + 1], at[2] + s.pen[i + 2]];
      points.push([at[0] / 10, at[1] / 10, at[2] / 10]);
    }
    return { ...s, ink: new Path2D(s.d), points };
  });
  const end = Math.max(...strokes.map((s) => s.start + s.time));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const covered = (s, now) => {
    const at = Math.min(1, Math.max(0, (now - s.start) / s.time)) * (s.pace.length - 1);
    const i = Math.min(s.pace.length - 2, Math.floor(at));
    return (s.pace[i] + (s.pace[i + 1] - s.pace[i]) * (at - i)) / 1000;
  };
  const draw = (now) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, -x * k, -y * k);
    ctx.fillStyle = ctx.strokeStyle = colour;
    const moving = ready.find((s) => now >= s.start && now < s.start + s.time);
    if (moving) {
      const { points } = moving;
      const reach = covered(moving, now) * (points.length - 1);
      for (let i = 0; i < reach; i++) {
        const [ax, ay, aw] = points[i];
        const [bx, by, bw] = points[i + 1];
        const part = Math.min(1, reach - i);
        ctx.lineWidth = (aw + bw) / 2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-in';
      ctx.fill(moving.ink);
      ctx.globalCompositeOperation = 'source-over';
    }
    for (const s of ready) if (now >= s.start + s.time) ctx.fill(s.ink);
  };

  let frame = 0;
  let last = 0;
  let now = 0;
  const step = (time) => {
    // a busy moment on the page slows the hand for a frame; it never makes it jump
    if (last) now += Math.min(0.05, (time - last) / 1000);
    last = time;
    draw(now);
    if (now >= end) {
      onDone();
      return;
    }
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
