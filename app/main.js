// DealHawk router and filters. Two routes, both hash based so the static
// site works from any file server:
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict and store link
//
// Filter state lives in this module and survives going to a deal and back.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { dealPage, listPage, missingPage, percentOff, rows, saved } from './views.js';

const app = document.getElementById('app');

const VERDICT_RANK = { low: 0, strong: 1, value: 2 };

const state = {
  q: '',
  category: 'All',
  store: 'All',
  minOff: 0,
  sort: 'verdict',
  lowsOnly: false,
};

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (state.lowsOnly && d.verdict !== 'low') return false;
    if (percentOff(d) < state.minOff) return false;
    if (
      q !== '' &&
      !`${d.title} ${d.store} ${d.category} ${d.blurb}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });
  const by = {
    verdict: (a, b) =>
      VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
      percentOff(b) - percentOff(a),
    pct: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    save: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  shown = [...shown].sort(by);
  return shown;
}

function renderList() {
  const shown = applyFilters();
  app.innerHTML = listPage(state, shown, deals.length);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Deal not found'} | DealHawk`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = 'DealHawk — Black Friday Deal Finder 2026';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Typing in the search box refreshes only the grid and the count, so the
// input keeps focus while the list narrows live.
app.addEventListener('input', (event) => {
  if (event.target.id !== 'q') return;
  state.q = event.target.value;
  const shown = applyFilters();
  const grid = app.querySelector('.grid');
  const count = app.querySelector('.count');
  if (grid) grid.innerHTML = rows(shown);
  if (count) {
    count.innerHTML = `Showing <strong>${shown.length}</strong> of ${deals.length} deals`;
  }
});

// Selects, the checkbox and the category chips re-render the whole list.
app.addEventListener('change', (event) => {
  const target = event.target;
  if (target.id === 'store') state.store = target.value;
  else if (target.id === 'minoff') state.minOff = Number(target.value);
  else if (target.id === 'sort') state.sort = target.value;
  else if (target.id === 'lows') state.lowsOnly = target.checked;
  else return;
  renderList();
  const focusId = { store: 'store', minoff: 'minoff', sort: 'sort', lows: 'lows' }[
    target.id
  ];
  const again = document.getElementById(focusId);
  if (again) again.focus();
});

app.addEventListener('click', (event) => {
  const chip = event.target.closest('[data-category]');
  if (!chip) return;
  const picked = chip.dataset.category;
  state.category = picked;
  renderList();
  const again = app.querySelector(`[data-category="${picked}"]`);
  if (again) again.focus();
});

window.addEventListener('hashchange', render);
render();
