import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import type { Category } from '@/lib/catalog';

interface CategoryFilterProps {
  categories: Category[];
  slug: string;
  /** The currently active category slug (or null for "All"). */
  activeSlug: string | null;
}

/**
 * A simple category filter bar rendered as chips/pills above the product grid.
 * "All" links back to the full products page; each category links to its
 * dedicated category page (`/[slug]/c/[categorySlug]`).
 */
export default function CategoryFilter({
  categories,
  slug,
  activeSlug,
}: CategoryFilterProps) {
  const t = useTranslations('Storefront');
  const locale = useLocale();

  const base = `/${locale}/${slug}`;

  const chipClass = (isActive: boolean) =>
    `inline-flex h-10 items-center rounded-full px-5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#1a1a1a] text-white'
        : 'border border-[#e5e0d8] bg-[#f1ede7] text-[#1a1a1a] hover:border-[#2456e6]'
    }`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`${base}/products`} className={chipClass(activeSlug === null)}>
        {t('allCategories')}
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`${base}/c/${category.slug}`}
          className={chipClass(activeSlug === category.slug)}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
