import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

// While the storefront is not yet connected to the backend/data layer, we
// treat the URL slug as a store handle. In production this should be resolved
// via the catalog/data API with SSG (generateStaticParams) + ISR (revalidate).
const KNOWN_STORE_NAMES: Record<string, string> = {
  'my-store': 'Store Name',
  demo: 'Store Name',
};

// SSG: prerender these store slugs at build time (across supported locales)
export function generateStaticParams() {
  return (
    ['en', 'ar'] as const
  ).flatMap((locale) =>
    Object.keys(KNOWN_STORE_NAMES).map((slug) => ({ slug, locale })),
  );
}

// ISR: revalidate dynamically generated store pages
export const revalidate = 60;

async function getStore(slug: string) {
  // Placeholder data resolution. Later, replace with a real fetch and return
  // `notFound()` for handles that do not exist.
  const name = KNOWN_STORE_NAMES[slug];
  if (!name) return null;
  return { name };
}

export default async function StorePage({
  params,
}: {
  params: { slug: string; locale: string };
}) {
  const { slug, locale } = params;

  setRequestLocale(locale);

  const t = await getTranslations('Storefront');
  const store = await getStore(slug);

  if (!store) {
    notFound();
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(price);

  const products = [
    { id: 1, title: `${t('storeName')} — 1`, price: 19.0 },
    { id: 2, title: `${t('storeName')} — 2`, price: 29.0 },
    { id: 3, title: `${t('storeName')} — 3`, price: 39.0 },
  ];

  return (
    <main>
      {/* Store-specific glassmorphism navigation */}
      <nav className="glass-nav z-10 flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <span className="inline-block h-8 w-8 rounded-xl bg-[#1a1a1a]" />
          <span className="label-sm">{store.name}</span>
        </div>
        <div className="flex items-center gap-5">
          <button type="button" className="label-sm hover:opacity-60">
            {t('search')}
          </button>
          <button type="button" className="label-sm hover:opacity-60">
            {t('cart')}
          </button>
        </div>
      </nav>

      {/* Store hero */}
      <section className="flex flex-col items-start gap-8 py-16 lg:py-20">
        <span className="label-sm text-[#2456e6]">{t('tagline')}</span>
        <h1 className="display-lg max-w-2xl">
          {t('hero_title')} — {store.name}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-[#5a5a55]">
          {t('hero_subtitle')}
        </p>
        <button type="button" className="btn-storefront btn-storefront--ink">
          {t('shop_now')}
        </button>
      </section>

      {/* Store catalog placeholder */}
      <section className="py-12">
        <div className="mb-8">
          <h2 className="headline-md">{t('featuredProducts')}</h2>
          <p className="mt-1 text-sm text-[#5a5a55]">{t('featuredSubtitle')}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="product-card group">
              <div className="product-card__image flex items-center justify-center text-[#c9c3b8]">
                <span className="label-sm">4:5</span>
              </div>
              <div className="product-card__body">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-base font-medium text-[#1a1a1a]">
                    {product.title}
                  </h3>
                  <span className="shrink-0 text-sm font-semibold text-[#1a1a1a]">
                    {formatPrice(product.price)}
                  </span>
                </div>
                <span className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-[24px] bg-[#2456e6] text-sm font-medium text-white">
                  {t('addToCart')}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
