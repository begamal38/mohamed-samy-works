// Filters on /works: one sector and one city at a time.
import { remeasure } from './scroll.js';

export function startFilters() {
  const buttons = [...document.querySelectorAll('#filters button')];
  const city = document.getElementById('city-filter');
  const cards = [...document.querySelectorAll('#project-cards .card')];
  const none = document.getElementById('no-match');
  let category = '';

  function apply() {
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.category === category));
    for (const card of cards) {
      card.hidden = Boolean((category && card.dataset.category !== category) || (city.value && card.dataset.city !== city.value));
    }
    none.hidden = cards.some((card) => !card.hidden);
    remeasure();
  }

  buttons.forEach((b) => b.addEventListener('click', () => { category = b.dataset.category; apply(); }));
  city.addEventListener('change', apply);
  document.getElementById('reset-filters').addEventListener('click', () => { category = ''; city.value = ''; apply(); });
}
