'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { CatalogProduct } from '@/lib/catalog';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: CatalogProduct[];
  slug: string;
  /** Number of products to show per "page" before the Load More button. */
  pageSize?: number;
}

/**
 * Responsive product grid with a simple "Load More" pagination.
 * Renders the shared `.product-card` grid and an empty state when there are
 * no products to show (e.g. no search results).
 */
export default function ProductGrid({
  products,
  slug,
  pageSize = 6,
}: ProductGridProps) {
  const t = useTranslations('Storefront');
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const visibleProducts = products.slice(0, visibleCount);
  const hasMore = visibleCount < products.length;

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <span className="text-4xl">🔍</span>
        <h3 className="headline-md">{t('noResultsTitle')}</h3>
        <p className="max-w-md text-sm text-[#5a5a55]">{t('noResultsSubtitle')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} slug={slug} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + pageSize)}
            className="btn-storefront btn-storefront--ghost"
          >
            {t('loadMore')}
          </button>
        </div>
      )}
    </div>
  );
}
