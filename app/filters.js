// Deal arithmetic, filtering and sorting.
// Pure functions over the deal list — no DOM access here, so the rules can
// be checked on their own in a plain Node run.

// Best verdict first: a new low outranks a strong price, and so on.
export const VERDICT_ORDER = ['NEW LOW', 'STRONG', 'ROUTINE', 'INFLATED'];

export function pctOff(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function dollarsSaved(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

export function usd(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const haystack = [deal.name, deal.brand, deal.cat, deal.store, deal.verdict]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

export function applyFilters(deals, filters) {
  const query = (filters.q || '').trim().toLowerCase();
  return deals.filter((deal) => {
    if (filters.cat && filters.cat !== 'All' && deal.cat !== filters.cat) return false;
    if (filters.store && filters.store !== 'All' && deal.store !== filters.store) return false;
    if (filters.minPct && pctOff(deal) < filters.minPct) return false;
    if (filters.verdict && filters.verdict !== 'All' && deal.verdict !== filters.verdict) return false;
    return matchesQuery(deal, query);
  });
}

function byVerdictThenCut(a, b) {
  const rankDiff = VERDICT_ORDER.indexOf(a.verdict) - VERDICT_ORDER.indexOf(b.verdict);
  return rankDiff !== 0 ? rankDiff : pctOff(b) - pctOff(a);
}

export function applySort(deals, mode) {
  const sorted = [...deals];
  if (mode === 'discount') return sorted.sort((a, b) => pctOff(b) - pctOff(a) || b.sale - a.sale);
  if (mode === 'saving') return sorted.sort((a, b) => dollarsSaved(b) - dollarsSaved(a));
  if (mode === 'price-low') return sorted.sort((a, b) => a.sale - b.sale);
  if (mode === 'price-high') return sorted.sort((a, b) => b.sale - a.sale);
  return sorted.sort(byVerdictThenCut);
}

export function listCategories(deals) {
  return [...new Set(deals.map((deal) => deal.cat))].sort();
}
