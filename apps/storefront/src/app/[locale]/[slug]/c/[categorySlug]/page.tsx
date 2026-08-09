import { cookies } from 'next/headers';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import StoreNav from '@/components/StoreNav';
import CategoryFilter from '@/components/CategoryFilter';
import ProductGrid from '@/components/ProductGrid';
import {
  getCategories,
  getProducts,
  getCategoryBySlug,
} from '@/lib/catalog';
import { sessionCookieName } from '@/lib/customer-auth';


// While the storefront is not yet connected to the backend/data layer, we
// treat the URL slug as a store handle. In production this should be resolved
// via the catalog/data API with SSG (generateStaticParams) + ISR (revalidate).
const KNOWN_STORE_NAMES: Record<string, string> = {
  'my-store': 'Store Name',
  demo: 'Store Name',
};

// SSG: prerender these store/category slugs at build time (across supported locales)
export function generateStaticParams() {
  return (
    ['en', 'ar'] as const
  ).flatMap((locale) =>
    Object.keys(KNOWN_STORE_NAMES).flatMap((slug) =>
      ['apparel', 'home-living', 'accessories', 'scarves', 'knitwear', 'tableware', 'decor'].map(
        (categorySlug) => ({ slug, categorySlug, locale }),
      ),
    ),
  );
}

// ISR: revalidate dynamically generated category pages
export const revalidate = 60;

interface CategoryPageProps {
  params: { slug: string; categorySlug: string; locale: string };
}

export default async function CategoryPage({
  params,
}: CategoryPageProps) {
  const { slug, categorySlug, locale } = params;

  setRequestLocale(locale);

  const t = await getTranslations('Storefront');
  const storeName = KNOWN_STORE_NAMES[slug];

  if (!storeName) {
    notFound();
  }

  // Check the httpOnly session cookie (scoped per store) server-side.
  const isLoggedIn = Boolean(cookies().get(sessionCookieName(slug))?.value);

  // Resolve placeholder data (later: real API/data-layer calls).

  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const category = await getCategoryBySlug(categorySlug);
  if (!category) {
    notFound();
  }

  // Include products in the category and its direct children (single-level).
  const childIds = new Set(
    categories.filter((c) => c.parentId === category.id).map((c) => c.id),
  );
  const products = allProducts.filter(
    (p) => p.categoryId === category.id || childIds.has(p.categoryId ?? ''),
  );

  return (
    <main>
      <StoreNav storeName={storeName} slug={slug} isLoggedIn={isLoggedIn} />


      {/* Page header */}
      <section className="flex flex-col gap-6 py-10 lg:py-14">
        <div className="flex flex-col gap-2">
          <span className="label-sm text-[#2456e6]">{t('catalog')}</span>
          <h1 className="headline-md">{category.name}</h1>
          <p className="max-w-xl text-sm text-[#5a5a55]">
            {t('catalogSubtitle')}
          </p>
        </div>

        {/* Category filter chips */}
        <CategoryFilter
          categories={categories}
          slug={slug}
          activeSlug={category.slug}
        />
      </section>

      {/* Product grid */}
      <section className="pb-16">
        <ProductGrid products={products} slug={slug} />
      </section>
    </main>
  );
}
