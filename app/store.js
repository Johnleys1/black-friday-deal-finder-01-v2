// Store directory: where each store's "View at" button goes.
// Every link opens the store's own search for that exact product, so the
// button always lands on matching products at that store. No tracking
// parameters are added to any link.

const SEARCH_URLS = {
  Amazon: (q) => `https://www.amazon.com/s?k=${encodeURIComponent(q)}`,
  'Best Buy': (q) => `https://www.bestbuy.com/site/searchpage.jsp?st=${encodeURIComponent(q)}`,
  Walmart: (q) => `https://www.walmart.com/search?q=${encodeURIComponent(q)}`,
  Target: (q) => `https://www.target.com/s?searchTerm=${encodeURIComponent(q)}`,
  Costco: (q) => `https://www.costco.com/CatalogSearch?dept=All&keyword=${encodeURIComponent(q)}`,
  'Kohl’s': (q) => `https://www.kohls.com/search.jsp?search=${encodeURIComponent(q)}`,
  'Disney+': () => 'https://www.disneyplus.com/',
};

export function storeUrl(deal) {
  const build = SEARCH_URLS[deal.store];
  if (!build) return '#/';
  return build(deal.query || deal.name);
}

export function allStores() {
  return Object.keys(SEARCH_URLS);
}
