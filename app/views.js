// Rendering: deal cards, the deal detail page and the cross-store
// comparison page. This module builds every bit of markup; app.js only
// wires events and decides which view to show.

import { DEALS, META, groupByProduct } from './data.js';
import { pctOff, dollarsSaved, usd } from './filters.js';
import { storeUrl } from './store.js';

const VERDICT_BLURB = {
  'NEW LOW': 'New low — cheapest we have seen',
  STRONG: 'Strong price — a real cut',
  ROUTINE: 'Routine sale — a modest cut',
  INFLATED: 'Inflated was-price — read the note',
};

export function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Extra badge class per verdict; NEW LOW needs none (it is the default green).
export function verdictSuffix(verdict) {
  if (verdict === 'STRONG') return ' strong';
  if (verdict === 'ROUTINE') return ' routine';
  if (verdict === 'INFLATED') return ' inflated';
  return '';
}

function priceLine(deal, big) {
  const unit = deal.unit ? ` ${esc(deal.unit)}` : '';
  const pct = pctOff(deal);
  if (big) {
    return `<p class="prices big"><span class="sale">${usd(deal.sale)}${unit}</span>
      <span class="usual">${usd(deal.usual)}${unit}</span>
      <span class="pct">−${pct}%</span>
      <span class="save">you save ${usd(dollarsSaved(deal))}</span></p>`;
  }
  return `<p class="prices"><span class="sale">${usd(deal.sale)}${unit}</span>
      <span class="usual">${usd(deal.usual)}${unit}</span>
      <span class="save">save ${usd(dollarsSaved(deal))}</span></p>`;
}

export function cardHtml(deal) {
  return `
  <article class="card verdict-${deal.verdict.toLowerCase().replace(' ', '-')}" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="badge${verdictSuffix(deal.verdict)}">${esc(deal.verdict)}</span>
      <span class="pct">−${pctOff(deal)}%</span>
    </div>
    <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.name)}</a></h3>
    <p class="meta-line">${esc(deal.brand)} · ${esc(deal.cat)} · ${esc(deal.store)}</p>
    ${priceLine(deal, false)}
    <p class="evidence">${esc(deal.evidence)}</p>
    <p class="source">Source: ${esc(deal.source)} · checked ${esc(META.checkedDay)}</p>
    <div class="card-actions">
      <a class="btn" href="${esc(storeUrl(deal))}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
      <a class="btn ghost" href="#/deal/${esc(deal.id)}">Details</a>
    </div>
  </article>`;
}

export function listHtml(deals) {
  if (!deals.length) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return `<p class="count">${deals.length} deal${deals.length === 1 ? '' : 's'} shown · sorted as chosen above</p>
  <div class="grid">${deals.map(cardHtml).join('')}</div>`;
}

export function detailHtml(id) {
  const deal = DEALS.find((entry) => entry.id === id);
  if (!deal) return `<p class="empty">That deal is not on the list. <a href="#/">Back to all deals</a>.</p>`;
  const siblings = DEALS.filter((entry) => entry.name === deal.name && entry.id !== deal.id);
  const sameCategory = DEALS.filter((entry) => entry.cat === deal.cat && entry.id !== deal.id).slice(0, 4);
  return `
  <p class="crumb"><a href="#/">← All deals</a> · ${esc(deal.cat)} · ${esc(deal.store)}</p>
  <article class="detail">
    <span class="badge big${verdictSuffix(deal.verdict)}">${esc(deal.verdict)}</span>
    <h2>${esc(deal.name)}</h2>
    <p class="meta-line">${esc(deal.brand)} · ${esc(deal.cat)}</p>
    ${priceLine(deal, true)}
    <p class="verdict-note"><strong>${esc(VERDICT_BLURB[deal.verdict])}.</strong> ${esc(deal.evidence)}</p>
    <p class="source">Price read from: ${esc(deal.source)} · checked ${esc(META.checkedDay)}.
      Prices move all day on Black Friday — confirm the live price at the store before you buy.</p>
    <a class="btn big" href="${esc(storeUrl(deal))}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
    ${siblings.length ? `<h3>Same product at other stores</h3>
    <div class="grid">${siblings.map(cardHtml).join('')}</div>` : ''}
    <h3>More in ${esc(deal.cat)}</h3>
    <div class="grid">${sameCategory.map(cardHtml).join('')}</div>
  </article>`;
}

function compareRow(deal, cheapestId) {
  const star = deal.id === cheapestId ? ' ★ cheapest' : '';
  return `<tr class="${deal.id === cheapestId ? 'best-row' : ''}">
              <td>${esc(deal.store)}${star}</td>
              <td>${usd(deal.sale)}</td><td>${usd(deal.usual)}</td>
              <td>−${pctOff(deal)}%</td><td>${esc(deal.verdict)}</td>
              <td><a href="${esc(storeUrl(deal))}" target="_blank" rel="noopener">View ↗</a></td>
            </tr>`;
}

export function compareHtml() {
  const sections = groupByProduct().map((group) => {
    const cheapest = [...group].sort((a, b) => a.sale - b.sale)[0];
    return `<section class="compare-group">
      <h3>${esc(group[0].name)}</h3>
      <table class="compare-table">
        <thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Off</th><th>Verdict</th><th></th></tr></thead>
        <tbody>${group.map((deal) => compareRow(deal, cheapest.id)).join('')}</tbody>
      </table>
      <p class="evidence">${esc(cheapest.evidence)}</p>
    </section>`;
  });
  return `<h2>Same product, different stores</h2>
  <p class="intro">Three products we found at two or more stores. The cheapest row is marked — a
  “deal” at one store is often the everyday price at another.</p>${sections.join('')}`;
}
