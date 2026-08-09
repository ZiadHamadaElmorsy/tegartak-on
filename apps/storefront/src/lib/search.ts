/**
 * Product search logic (PRD §6.4 — "Simple search by product name").
 *
 * Currently searches the placeholder catalog data client-side. The logic is
 * isolated here so it can be swapped for a real API call later (e.g. a
 * `GET /api/stores/:slug/products?q=...` endpoint) without changing the pages
 * that consume it.
 */

import type { CatalogProduct } from './catalog';

/**
 * Normalize a search term for case-insensitive, accent-insensitive matching.
 * Works for both Latin (English) and Arabic text.
 */
function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Search products by name (and optionally description).
 *
 * @param products  The full product list to search within.
 * @param query     The raw search term (may be empty).
 * @returns         Products whose name/description matches the query.
 */
export function searchProducts(
  products: CatalogProduct[],
  query: string,
): CatalogProduct[] {
  const q = normalize(query);
  if (!q) return products;

  return products.filter((product) => {
    const name = normalize(product.name);
    const description = normalize(product.description ?? '');
    return name.includes(q) || description.includes(q);
  });
}
