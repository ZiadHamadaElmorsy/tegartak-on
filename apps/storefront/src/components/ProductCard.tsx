import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import type { CatalogProduct } from '@/lib/catalog';

interface ProductCardProps {
  product: CatalogProduct;
  slug: string;
}

/**
 * A single product card in the storefront grid. Links to the product detail
 * page (`/[slug]/[productId]`). Uses the shared `.product-card` classes.
 */
export default function ProductCard({ product, slug }: ProductCardProps) {
  const t = useTranslations('Storefront');
  const locale = useLocale();

  const formatPrice = (price: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(price);

  return (
    <Link
      href={`/${locale}/${slug}/${product.id}`}
      className="product-card group block"
    >
      <div className="product-card__image flex items-center justify-center overflow-hidden text-[#c9c3b8]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.coverImage}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="product-card__body p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-base font-medium text-[#1a1a1a]">
            {product.name}
          </h3>
          <span className="shrink-0 text-sm font-semibold text-[#1a1a1a]">
            {formatPrice(product.price)}
          </span>
        </div>
        <span className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-[24px] bg-[#2456e6] text-sm font-medium text-white">
          {t('addToCart')}
        </span>
      </div>
    </Link>
  );
}
