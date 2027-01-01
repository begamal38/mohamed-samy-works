// Site videos play inside the site, in Facebook's own player. Facebook picks the quality and starts on a press.
import { VIDEOS } from '../data/videos.js';
import { hideOverlay, showOverlay } from './overlay.js';

const el = document.getElementById('player');
const frame = document.getElementById('player-frame');
const title = document.getElementById('player-title');
const post = document.getElementById('player-post');
const closeButton = document.getElementById('player-close');

export const findVideo = (id) => VIDEOS.find((v) => v.fb === id);
const address = (video) => `https://www.facebook.com/watch/?v=${video.fb}`;

export function openPlayer(video) {
  title.textContent = video.title;
  document.getElementById('player-caption').textContent = video.hook;
  post.href = address(video);
  showOverlay(el);
  const box = frame.getBoundingClientRect();
  const ratio = video.wide ? 16 / 9 : 9 / 16;
  const width = Math.floor(Math.min(box.width - 24, (box.height - 24) * ratio));
  const height = Math.floor(width / ratio);
  const player = document.createElement('iframe');
  player.width = width;
  player.height = height;
  player.title = video.title;
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen; web-share';
  player.allowFullscreen = true;
  player.src = `https://www.facebook.com/plugins/video.php?${new URLSearchParams({ href: address(video), show_text: 'false', width, height })}`;
  frame.replaceChildren(player);
}

export function closePlayer() {
  frame.replaceChildren();
  hideOverlay(el);
}

export function startPlayer(close) {
  closeButton.addEventListener('click', close);
  frame.addEventListener('click', (e) => e.target === frame && close());
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !el.hidden && close());
}
