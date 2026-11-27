// DealHawk views: the HTML for the deal list and for one deal's page.
// Every value from the data is escaped before it reaches the page, and every
// price shown is the one read on 27 Nov 2026, with its source beside it.

import { CATEGORIES, STORES, VERDICT_LABELS, deals as ALL_DEALS } from './data.js';

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${n.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;

const BRAND_WORDS = new Set([
  'Apple',
  'Sony',
  'Bose',
  'Samsung',
  'LG',
  'TCL',
  'Hisense',
  'Insignia',
  'HP',
  'Nintendo',
  'Sonos',
  'Dyson',
  'Shark',
  'GoPro',
  'Beats',
]);

// Two-letter monogram from the brand word, for the coloured tile on each card.
export function monogram(title) {
  const first = title.split(' ')[0].replace(/[^A-Za-z]/g, '');
  const word = BRAND_WORDS.has(first) ? first : first.slice(0, 2);
  return word.slice(0, 2).toUpperCase();
}

const CATEGORY_CLASS = {
  Audio: 'cat-audio',
  TVs: 'cat-tvs',
  Laptops: 'cat-laptops',
  Phones: 'cat-phones',
  Wearables: 'cat-wearables',
  Home: 'cat-home',
  Gaming: 'cat-gaming',
  Cameras: 'cat-cameras',
};

function verdictBadge(d) {
  return `<span class="verdict verdict-${d.verdict}">${escape(
    VERDICT_LABELS[d.verdict],
  )}</span>`;
}

export function card(d) {
  return `<article class="card ${CATEGORY_CLASS[d.category] || ''}">
  <a class="tile" href="#/deal/${encodeURIComponent(d.id)}" aria-label="${escape(
    d.title,
  )}">${escape(monogram(d.title))}</a>
  <div class="card-body">
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
    <p class="price-row"><span class="price">${usd(d.price)}</span>
      <s class="was">${usd(d.was)}</s>
      <span class="off">${percentOff(d)}% off</span></p>
    <p class="saved">You save ${usd(saved(d))}</p>
    <p class="verdict-line">${verdictBadge(d)}
      <span class="verdict-note">${escape(d.note)}</span></p>
    <p class="card-links"><a class="btn" href="#/deal/${encodeURIComponent(
      d.id,
    )}">View deal</a>
      <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">Check at ${escape(
        d.store,
      )} &nearr;</a></p>
  </div>
</article>`;
}

export function rows(shown) {
  if (shown.length === 0) {
    return `<li class="empty">No deal matches those filters. Try clearing the search or picking another category.</li>`;
  }
  return shown.map((d) => `<li>${card(d)}</li>`).join('');
}

export function listPage(state, shown, total) {
  const chips = ['All', ...CATEGORIES]
    .map(
      (c) =>
        `<button type="button" class="chip${
          state.category === c ? ' active' : ''
        }" data-category="${escape(c)}">${escape(c)}</button>`,
    )
    .join('');
  const storeOptions = ['All', ...STORES]
    .map(
      (s) =>
        `<option value="${escape(s)}"${
          state.store === s ? ' selected' : ''
        }>${escape(s)}</option>`,
    )
    .join('');
  const lows = ALL_DEALS.filter((d) => d.verdict === 'low').length;
  return `<section class="hero">
  <h1>Black Friday deals worth your money</h1>
  <p class="lede">21 real deals, each checked at the store on Black Friday, 27 Nov 2026 — with an honest verdict on whether the discount is real.</p>
  <p class="stats"><strong>${total} deals</strong> &middot; <strong>${lows} all-time lows</strong> &middot; 4 stores &middot; 8 categories &middot; checked 27 Nov 2026</p>
</section>
<section class="filters" aria-label="Find deals">
  <label class="search-label">Search
    <input type="search" id="q" value="${escape(
      state.q,
    )}" placeholder="Try “OLED”, “AirPods”, “vacuum”…"></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="filter-row">
    <label>Store
      <select id="store">${storeOptions}</select></label>
    <label>Minimum discount
      <select id="minoff">
        <option value="0"${state.minOff === 0 ? ' selected' : ''}>Any discount</option>
        <option value="25"${state.minOff === 25 ? ' selected' : ''}>25% off or more</option>
        <option value="40"${state.minOff === 40 ? ' selected' : ''}>40% off or more</option>
        <option value="50"${state.minOff === 50 ? ' selected' : ''}>50% off or more</option>
      </select></label>
    <label>Sort by
      <select id="sort">
        <option value="verdict"${state.sort === 'verdict' ? ' selected' : ''}>Best verdict first</option>
        <option value="pct"${state.sort === 'pct' ? ' selected' : ''}>Biggest % off</option>
        <option value="save"${state.sort === 'save' ? ' selected' : ''}>Biggest $ saving</option>
        <option value="low"${state.sort === 'low' ? ' selected' : ''}>Price: low to high</option>
        <option value="high"${state.sort === 'high' ? ' selected' : ''}>Price: high to low</option>
      </select></label>
    <label class="lows-only"><input type="checkbox" id="lows"${
      state.lowsOnly ? ' checked' : ''
    }> All-time lows only</label>
  </div>
</section>
<p class="count">Showing <strong>${shown.length}</strong> of ${total} deals</p>
<ul class="grid">${rows(shown)}</ul>
<p class="method">How the verdicts work: <strong>All-time low</strong> means no lower price has been seen for that product. <strong>Strong price</strong> means a real cut on a current model. <strong>Good value</strong> means the price is good but the compare-at price is doing some of the work. Prices were read from the store pages and listings named on each deal on 27 Nov 2026 and can change — always confirm at the store before buying.</p>`;
}

export function dealPage(d) {
  const related = ALL_DEALS.filter(
    (x) => x.category === d.category && x.id !== d.id,
  ).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="detail-head">
    <span class="${CATEGORY_CLASS[d.category] || ''}"><span class="tile tile-big">${escape(
      monogram(d.title),
    )}</span></span>
    <div>
      <h1>${escape(d.title)}</h1>
      <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
    </div>
  </div>
  <div class="detail-price">
    <p class="price-row"><span class="price price-big">${usd(d.price)}</span>
      <s class="was">${usd(d.was)}</s>
      <span class="off">${percentOff(d)}% off</span></p>
    <p class="saved">You save ${usd(saved(d))} off the usual ${usd(d.was)}</p>
  </div>
  <div class="verdict-box verdict-${d.verdict}">
    <p class="verdict-title">${escape(VERDICT_LABELS[d.verdict])} — really a deal?</p>
    <p>${escape(d.note)}</p>
  </div>
  <p class="blurb">${escape(d.blurb)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Price checked</dt><dd>27 Nov 2026 (Black Friday)</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn btn-big" href="${escape(d.url)}" target="_blank" rel="noopener">Check it at ${escape(
    d.store,
  )} &nearr;</a></p>
  <p class="method">Prices move during Black Friday — the store page is the final word.</p>
</article>
${
  related.length > 0
    ? `<section class="related"><h2>More ${escape(
        d.category,
      )} deals</h2><ul class="grid">${related
        .map((x) => `<li>${card(x)}</li>`)
        .join('')}</ul></section>`
    : ''
}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all 21 deals</a>.</p>`;
}
