// What the project viewer and the video player share: the page behind is locked and out of reach of the keyboard,
// focus goes in and comes back to where it was.
const behind = () => document.querySelectorAll('#site-header, main, #site-footer, #wa-fab');
let opener = null;

export function showOverlay(el) {
  if (el.hidden) opener = document.activeElement;
  el.hidden = false;
  document.documentElement.classList.add('is-locked');
  behind().forEach((x) => { x.inert = true; });
  el.focus({ preventScroll: true });
}

export function hideOverlay(el) {
  if (el.hidden) return;
  el.hidden = true;
  document.documentElement.classList.remove('is-locked');
  behind().forEach((x) => { x.inert = false; });
  opener?.focus?.({ preventScroll: true });
  opener = null;
}
