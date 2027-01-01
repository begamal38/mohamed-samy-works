// Addresses. Every page holds all five views, so moving between them is instant; each address is also a real page
// for a first visit. A project or a video opens on top as its own step in the history: Back closes it, and Back
// from a page returns to the place the visitor left.
import { HASH_ROUTES, PROJECT_ALIASES, SITE, VIEWS, projectTitle } from '../data/site.js';
import { closeMenus, markCurrent } from './header.js';
import { closePlayer, findVideo, openPlayer, startPlayer } from './player.js';
import { prepareReveals } from './reveal.js';
import { turnTo } from './scene.js';
import { remeasure } from './scroll.js';
import { closeViewer, findProject, openViewer, startViewer } from './viewer.js';

let view = '';

const clean = (path) => path.replace(/\/+$/, '').toLowerCase() || '/';
const viewOf = (path) => Object.keys(VIEWS).find((name) => VIEWS[name].path === path);
const projectOf = (path) => {
  if (!path.startsWith('/works/')) return undefined;
  const id = path.slice(7);
  return findProject(PROJECT_ALIASES[id] ?? id);
};
// What this site answers itself; everything else is left to the browser
const isOurs = (path) => Boolean(viewOf(path) || projectOf(path));

function describe(title, desc, path) {
  document.title = title;
  document.querySelector('meta[name="description"]').content = desc;
  document.querySelector('link[rel="canonical"]').href = SITE + path;
}

function showView(name, y = 0) {
  if (name !== view) {
    view = name;
    document.querySelectorAll('[data-view]').forEach((el) => { el.hidden = el.dataset.view !== name; });
    document.body.dataset.page = name;
    markCurrent(VIEWS[name].path);
    turnTo(name);
  }
  window.scrollTo({ top: y, behavior: 'instant' });
  prepareReveals(document.querySelector(`[data-view="${name}"]`));
  remeasure();
}

// Draws the address and history entry the visitor is on. y: where to put the page; left out, the page stays put.
function render(y) {
  const path = clean(location.pathname);
  const state = history.state ?? {};
  const project = projectOf(path);
  const name = project ? state.over ?? 'works' : viewOf(path) ?? 'home';
  if (name !== view || y !== undefined) showView(name, y);

  const video = findVideo(state.video);
  if (video) openPlayer(video);
  else closePlayer();
  if (project) {
    openViewer(project);
    describe(projectTitle(project), project.shortDesc, `/works/${project.id}`);
  } else {
    closeViewer();
    describe(VIEWS[name].title, VIEWS[name].desc, VIEWS[name].path);
  }
}

const rememberPlace = () => history.replaceState({ ...history.state, y: window.scrollY }, '');

function go(url) {
  closeMenus();
  const path = clean(url.pathname);
  const project = projectOf(path);
  if (project && projectOf(clean(location.pathname))) {
    // from one project to the next: still one step back to the page underneath
    history.replaceState(history.state, '', path);
  } else {
    rememberPlace();
    history.pushState(project ? { over: view, pushed: true, y: window.scrollY } : {}, '', path + url.search);
  }
  render(project ? undefined : 0);
}

function close() {
  if (history.state?.pushed) history.back();
  else {
    history.replaceState({}, '', VIEWS[view].path);
    render();
  }
}

export function startRouter() {
  history.scrollRestoration = 'manual';
  startViewer(close);
  startPlayer(close);

  // Old one-page links such as /#works, and /?project=buno-cafe
  const url = new URL(location.href);
  const asked = findProject(url.searchParams.get('project'));
  if (HASH_ROUTES[url.hash.slice(1)]) history.replaceState({}, '', HASH_ROUTES[url.hash.slice(1)]);
  if (asked) history.replaceState({ over: viewOf(clean(url.pathname)) ?? 'works' }, '', `/works/${asked.id}`);

  render(history.state?.y ?? 0);
  window.addEventListener('popstate', () => {
    closeMenus();
    // Closing what was open on top leaves the page exactly where it is
    const wasOnTop = document.documentElement.classList.contains('is-locked');
    render(wasOnTop ? undefined : history.state?.y ?? 0);
  });
  window.addEventListener('pagehide', rememberPlace);

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.dataset.video) {
      e.preventDefault();
      rememberPlace();
      history.pushState({ video: link.dataset.video, pushed: true, y: window.scrollY }, '');
      render();
      return;
    }
    const to = new URL(link.href);
    if (link.target === '_blank' || to.origin !== location.origin || !isOurs(clean(to.pathname))) return;
    e.preventDefault();
    go(to);
  });
}
