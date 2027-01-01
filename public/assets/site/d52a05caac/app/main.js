import { startFilters } from './filters.js';
import { startHeader } from './header.js';
import { watchReveals, watchSignature } from './reveal.js';
import { startRouter } from './router.js';
import { startScene } from './scene.js';
import { startScroll } from './scroll.js';

startHeader();
startFilters();
startRouter();
startScroll();
watchReveals();
watchSignature();

const later = (fn) => (document.readyState === 'complete' ? fn() : window.addEventListener('load', fn, { once: true }));
// The building loads after the page and its first photograph, so it never competes with them
later(() => ('requestIdleCallback' in window ? requestIdleCallback(startScene, { timeout: 1500 }) : setTimeout(startScene, 200)));
// Offline copy for the installed app
if ('serviceWorker' in navigator) later(() => setTimeout(() => navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {}), 3000));
