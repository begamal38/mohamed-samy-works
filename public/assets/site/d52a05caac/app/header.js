// Header: menus, the line that fills as the page is read, the chapter name on phones, and the WhatsApp button.
import { onScroll } from './scroll.js';

const phoneMenu = document.getElementById('phone-menu');
const menuButton = document.getElementById('menu-button');
const worksMenu = document.getElementById('works-menu');
const fab = document.getElementById('wa-fab');
const progress = document.getElementById('progress');
const line = progress.firstElementChild;
const chapterName = document.getElementById('chapter-name');
const worksPanel = worksMenu.querySelector('.works-menu__panel');

function togglePhoneMenu(open) {
  phoneMenu.hidden = !open;
  menuButton.setAttribute('aria-expanded', open);
}

export function closeMenus() {
  togglePhoneMenu(false);
  worksMenu.classList.remove('is-open');
}

export function markCurrent(path) {
  document.querySelectorAll('.header__nav a, #phone-menu a').forEach((a) => {
    if (a.getAttribute('href') === path && !a.closest('.works-menu__panel, details')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function drawNotches(page) {
  progress.querySelectorAll('b').forEach((b) => b.remove());
  if (page.chapters.length < 3) return;
  for (const chapter of page.chapters.slice(1)) {
    const notch = document.createElement('b');
    notch.style.left = `${Math.min(99.8, (Math.max(0, chapter.top - page.height * 0.45) / page.max) * 100)}%`;
    progress.append(notch);
  }
}

let shownChapter = -1;
let typed = false;
function follow(page) {
  line.style.transform = `scaleX(${page.progress.toFixed(4)})`;
  progress.querySelectorAll('b').forEach((b, i) => b.classList.toggle('is-past', page.index > i));

  const key = `${page.chapters[page.index].name}${page.y > 40}`;
  if (key !== shownChapter) {
    shownChapter = key;
    chapterName.textContent = page.y > 40 ? page.chapters[page.index].name : '';
  }

  // After the first screen, and gone again where the page has its own WhatsApp button
  const nearEnd = page.y > page.max - 900;
  const shown = page.y > page.height * 0.9 && !nearEnd;
  if (shown === fab.classList.contains('is-shown')) return;
  fab.classList.toggle('is-shown', shown);
  if (shown && !typed) {
    typed = true;
    setTimeout(() => fab.classList.add('is-typing'), 450);
  }
}

export function startHeader() {
  onScroll(follow, (page) => { shownChapter = -1; drawNotches(page); });

  menuButton.addEventListener('click', () => togglePhoneMenu(phoneMenu.hidden));
  document.addEventListener('pointerdown', (e) => {
    if (!phoneMenu.hidden && !e.target.closest('#site-header')) togglePhoneMenu(false);
  });

  // The list of projects opens for a mouse or the keyboard; a tap on a tablet goes straight to the page
  const open = (on) => worksMenu.classList.toggle('is-open', on);
  worksMenu.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && open(true));
  worksMenu.addEventListener('pointerleave', () => open(false));
  worksMenu.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && open(true));
  worksMenu.addEventListener('focusout', (e) => !worksMenu.contains(e.relatedTarget) && open(false));
  worksPanel.addEventListener('click', () => open(false));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!phoneMenu.hidden) { togglePhoneMenu(false); menuButton.focus(); }
    open(false);
  });
}
