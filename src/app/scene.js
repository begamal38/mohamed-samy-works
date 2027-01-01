// The building behind the page: a dark pavilion the camera walks round. One walk round it is one read of the site:
// on the home page each chapter is a stop on the way and the last one is back at the front door; every other page
// has its own side of the building, in menu order, so "Next" carries on from where the last page ended.
import { still } from './reveal.js';
import { onScroll } from './scroll.js';

const THREE_URL = '/assets/v2/three-r128.min.js';
const TURN = Math.PI * 2;
const RED = 0xff1e1e;
// Where each page's walk begins and how far it goes, in turns
const WALKS = { home: [0, 1], works: [0.08, 0.17], campaigns: [0.27, 0.17], method: [0.46, 0.17], about: [0.65, 0.35] };
const RADIUS = 16; // wide enough to pass outside every block

const canvas = document.getElementById('scene');
let walk = WALKS.home;
let angle = 0; // where the camera should be, in radians, never wrapped
let now = 0; // where it is
let accent = RED;
let lastActive = 0;
const wake = () => { lastActive = performance.now(); };

export function turnTo(view) {
  walk = WALKS[view];
  // Take the short way round to the new page's side
  now -= Math.round((now - walk[0] * TURN) / TURN) * TURN;
  wake();
}

onScroll((page) => {
  const along = page.chapters.length > 2 ? page.position / page.chapters.length : page.progress;
  angle = (walk[0] + walk[1] * along) * TURN;
  wake();
});

const load = (src) => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = src;
  script.onload = resolve;
  script.onerror = reject;
  document.head.append(script);
});

export async function startScene() {
  try {
    await load(THREE_URL);
    build(window.THREE);
  } catch {
    canvas.remove(); // no WebGL on this device: the page is complete without it
  }
}

function build(THREE) {
  const phone = window.innerWidth < 768;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101010);
  scene.fog = new THREE.FogExp2(0x101010, 0.032);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.75));

  scene.add(new THREE.AmbientLight(0xffffff, 0.36));
  const key = new THREE.DirectionalLight(0xfff1e0, 1.15);
  key.position.set(10, 16, 12);
  const rim = new THREE.PointLight(RED, 2.8, 36);
  rim.position.set(-7, 5, -4);
  const fill = new THREE.PointLight(0x4a6fa5, 0.9, 30);
  fill.position.set(9, 3, -9);
  scene.add(key, rim, fill);

  const grid = new THREE.GridHelper(60, 40, RED, 0x262626);
  grid.position.y = -2.2;
  grid.material.opacity = 0.45;
  grid.material.transparent = true;
  scene.add(grid);

  const stone = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.32, metalness: 0.72 });
  const concrete = new THREE.MeshStandardMaterial({ color: 0x242424, roughness: 0.65, metalness: 0.25 });
  const light = new THREE.MeshStandardMaterial({ color: RED, emissive: RED, emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.4 });
  const edge = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14 });
  const glowEdge = new THREE.LineBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.85 });
  // size, position, material, and how fast a loose block floats
  const blocks = [
    [[7.5, 0.35, 5.5], [0, -1.8, 0], stone],
    [[7.5, 0.3, 5.5], [0, 3.4, 0], stone],
    [[0.45, 5.2, 0.45], [-3.2, 0.8, -2.2], concrete],
    [[0.45, 5.2, 0.45], [3.2, 0.8, -2.2], concrete],
    [[0.45, 5.2, 0.45], [-3.2, 0.8, 2.2], concrete],
    [[0.45, 5.2, 0.45], [3.2, 0.8, 2.2], concrete],
    [[4.8, 3.6, 0.32], [0.8, 0.9, -1.2], stone],
    [[12, 0.045, 0.045], [2.2, -1.62, -2.6], light],
    [[0.045, 6.4, 0.045], [5.8, 1.2, -3.2], light],
    [[2.4, 4.6, 2.4], [-7.5, 0.3, -4.5], concrete, 1.12],
    [[3.2, 2.8, 2.2], [7.2, -0.6, -5.2], stone, 1.2],
    [[1.8, 6.4, 1.8], [6.4, 1.2, 4.2], concrete, 1.28],
    [[2.8, 1.4, 4.2], [-6.8, 2.2, 4.8], stone, 1.36],
    [[4.2, 0.4, 2.8], [-2.2, 5.2, -6.5], stone, 1.44],
  ];
  const loose = [];
  for (const [size, at, material, speed] of blocks) {
    const shape = new THREE.BoxGeometry(...size);
    const block = new THREE.Mesh(shape, material);
    block.position.set(...at);
    block.add(new THREE.LineSegments(new THREE.EdgesGeometry(shape), material === light ? glowEdge : edge));
    scene.add(block);
    if (speed) loose.push({ block, y: at[1], speed, phase: speed * 9 });
  }

  // Site dust: soft round specks
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const pen = dot.getContext('2d');
  const glow = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(1, 'transparent');
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 32, 32);
  const specks = new Float32Array((phone ? 110 : 220) * 3).map((_, i) => (i % 3 === 1 ? Math.random() * 16 - 2 : (Math.random() - 0.5) * 38));
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(specks, 3)),
    new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.11, transparent: true, opacity: 0.5, depthWrite: false })
  );
  scene.add(dust);

  const pointer = { x: 0, y: 0 };
  const sway = { x: 0, y: 0 };
  const accentColour = new THREE.Color();
  const began = performance.now();
  let last = began;
  let tick = 0;

  function draw(time, step) {
    const ease = (speed) => 1 - Math.exp(-speed * step);
    now += (angle - now) * (still ? 1 : ease(4.2));
    sway.x += (pointer.x - sway.x) * ease(4);
    sway.y += (pointer.y - sway.y) * ease(4);
    const t = still ? 0 : (time - began) / 1000;
    for (const { block, y, speed, phase } of loose) block.position.y = y + Math.sin(t * speed + phase) * 0.22;
    dust.rotation.y = t * 0.015;
    rim.color.lerp(accentColour.setHex(accent), ease(3));
    rim.intensity = 2.6 + Math.sin(t * 1.4) * 0.35;
    const a = now + sway.x * 0.055;
    camera.position.set(Math.sin(a) * RADIUS, 3.2 + (1 - Math.cos(now)) * 1.6 + sway.y * 0.5, Math.cos(a) * RADIUS);
    camera.lookAt(0, 1.5, 0);
    renderer.render(scene, camera);
  }

  // The canvas is as tall as the phone screen ever gets, so a hiding address bar changes nothing here. Changing its
  // size clears it, so it is drawn again at once.
  let width = 0;
  let height = 0;
  function fit() {
    const box = canvas.getBoundingClientRect();
    if (box.width === width && Math.abs(box.height - height) < 1) return;
    ({ width, height } = box);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw(performance.now(), 0);
  }

  function animate(time) {
    requestAnimationFrame(animate);
    // Hidden tab, or a project or a video covering the screen
    if (document.hidden || document.documentElement.classList.contains('is-locked')) { last = time; return; }
    // At rest the drift needs fewer frames; with reduced motion, none
    if (performance.now() - lastActive > 1400) {
      if (still) return;
      if (++tick % (phone ? 3 : 2)) return;
    }
    draw(time, Math.min(0.1, Math.max(0, time - last) / 1000));
    last = time;
  }

  window.addEventListener('resize', fit);
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = 1 - (e.clientY / window.innerHeight) * 2;
    wake();
  }, { passive: true });
  // The rim light takes the colour of the project under the pointer
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const project = e.target.closest('[data-accent]');
    accent = project ? parseInt(project.dataset.accent.slice(1), 16) : RED;
  });

  now = angle;
  wake();
  fit();
  requestAnimationFrame(animate);
  canvas.classList.add('is-ready');
}
