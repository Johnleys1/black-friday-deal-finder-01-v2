// Bargain Beacon wiring: hash routing (#/, #/deal/<id>, #/compare),
// the search box, the filter controls and the sort control.
// All filter state lives in one object; any change re-renders the view.

import { DEALS, META } from './data.js';
import { applyFilters, applySort, listCategories } from './filters.js';
import { listHtml, detailHtml, compareHtml } from './views.js';

const DEFAULT_FILTERS = { q: '', cat: 'All', store: 'All', minPct: 0, verdict: 'All', sort: 'verdict' };
const filters = { ...DEFAULT_FILTERS };

const el = (selector) => document.querySelector(selector);

function fillSelect(select, values, counts) {
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = counts ? `${value} (${counts[value]})` : value;
    select.appendChild(option);
  }
}

function buildFilterOptions() {
  const perCategory = {};
  for (const deal of DEALS) perCategory[deal.cat] = (perCategory[deal.cat] || 0) + 1;
  fillSelect(el('#cat'), listCategories(DEALS), perCategory);

  const stores = [...new Set(DEALS.map((deal) => deal.store))].sort();
  const perStore = {};
  for (const deal of DEALS) perStore[deal.store] = (perStore[deal.store] || 0) + 1;
  fillSelect(el('#store'), stores, perStore);
}

function showView() {
  const hash = location.hash || '#/';
  const view = el('#view');
  if (hash.startsWith('#/deal/')) {
    view.innerHTML = detailHtml(hash.slice(7));
    document.title = 'Deal detail · Bargain Beacon';
    return;
  }
  if (hash === '#/compare') {
    view.innerHTML = compareHtml();
    document.title = 'Compare stores · Bargain Beacon';
    return;
  }
  view.innerHTML = listHtml(applySort(applyFilters(DEALS, filters), filters.sort));
  document.title = 'Bargain Beacon — Black Friday Deal Finder';
}

function bindControl(id, event, update) {
  el(id).addEventListener(event, (e) => {
    update(e.target.value);
    showView();
  });
}

function wireControls() {
  bindControl('#q', 'input', (value) => { filters.q = value; });
  bindControl('#cat', 'change', (value) => { filters.cat = value; });
  bindControl('#store', 'change', (value) => { filters.store = value; });
  bindControl('#minPct', 'change', (value) => { filters.minPct = Number(value); });
  bindControl('#verdict', 'change', (value) => { filters.verdict = value; });
  bindControl('#sort', 'change', (value) => { filters.sort = value; });
  el('#clear').addEventListener('click', () => {
    Object.assign(filters, DEFAULT_FILTERS);
    el('#q').value = '';
    el('#cat').value = 'All';
    el('#store').value = 'All';
    el('#minPct').value = '0';
    el('#verdict').value = 'All';
    el('#sort').value = 'verdict';
    showView();
  });
  window.addEventListener('hashchange', showView);
}

function fillHeaderStats() {
  el('#stats').innerHTML = `<span><strong>${META.dealCount}</strong> deals</span>
    <span><strong>${META.storeCount}</strong> stores</span>
    <span><strong>${META.categoryCount}</strong> categories</span>
    <span><strong>${META.newLowCount}</strong> new lows</span>
    <span>biggest cut <strong>−${META.biggestCutPct}%</strong></span>`;
}

buildFilterOptions();
wireControls();
fillHeaderStats();
showView();
