import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import ProductDetails, {
  type ProductDetail,
} from './ProductDetails';

// While the storefront is not yet connected to the backend/data layer, we
// resolve products from placeholder data. In production this should be fetched
// via the catalog/data API with SSG (generateStaticParams) + ISR (revalidate).
const KNOWN_STORE_NAMES: Record<string, string> = {
  'my-store': 'Store Name',
  demo: 'Store Name',
};

// Placeholder product data mirroring the Prisma `Product` + `Variant` models.
const PRODUCTS: Record<string, ProductDetail> = {
  'p-1': {
    id: 'p-1',
    name: 'Artisan Wool Scarf',
    description:
      'Hand-woven from premium merino wool, this scarf is soft, warm, and made to last. A timeless piece for every season.',
    price: 49.0,
    coverImage:
      'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1601379327928-3b2f0e2e0b0a?auto=format&fit=crop&w=800&q=80',
    ],
    availability: 'IN_STOCK',
    variants: [
      {
        id: 'v-1',
        name: 'Charcoal',
        priceOverride: 49.0,
        availability: 'IN_STOCK',
        image:
          'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'v-2',
        name: 'Oatmeal',
        priceOverride: 54.0,
        availability: 'IN_STOCK',
        image:
          'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'v-3',
        name: 'Forest',
        priceOverride: null,
        availability: 'OUT_OF_STOCK',
        image: null,
      },
    ],
  },
  'p-2': {
    id: 'p-2',
    name: 'Hand-thrown Stoneware Mug',
    description:
      'A one-of-a-kind mug thrown on the wheel and finished with a matte glaze. Each piece carries its own subtle character.',
    price: 28.5,
    coverImage:
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80',
    ],
    availability: 'IN_STOCK',
    variants: null,
  },
  'p-3': {
    id: 'p-3',
    name: 'Minimal Leather Tote',
    description:
      'Crafted from full-grain leather with clean lines and a spacious interior. Designed to age beautifully.',
    price: 120.0,
    coverImage:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    ],
    availability: 'OUT_OF_STOCK',
    variants: null,
  },
};

// SSG: prerender these store/product slugs at build time (across supported locales)
export function generateStaticParams() {
  return (
    ['en', 'ar'] as const
  ).flatMap((locale) =>
    Object.keys(KNOWN_STORE_NAMES).flatMap((slug) =>
      Object.keys(PRODUCTS).map((productId) => ({ slug, productId, locale })),
    ),
  );
}

// ISR: revalidate dynamically generated product pages
export const revalidate = 60;

async function getProduct(productId: string): Promise<ProductDetail | null> {
  // Placeholder data resolution. Later, replace with a real fetch and return
  // `notFound()` for products that do not exist.
  return PRODUCTS[productId] ?? null;
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string; productId: string; locale: string };
}) {
  const { slug, productId, locale } = params;

  setRequestLocale(locale);

  const t = await getTranslations('Storefront');
  const storeName = KNOWN_STORE_NAMES[slug];
  const product = await getProduct(productId);

  if (!storeName || !product) {
    notFound();
  }

  return (
    <main>
      {/* Store-specific glassmorphism navigation */}
      <nav className="glass-nav z-10 flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <span className="inline-block h-8 w-8 rounded-xl bg-[#1a1a1a]" />
          <span className="label-sm">{storeName}</span>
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

      {/* Product detail */}
      <section className="py-10 lg:py-16">
        <ProductDetails
          product={product}
          locale={locale}
          t={{
            addToCart: t('addToCart'),
            outOfStock: t('outOfStock'),
            orderViaWhatsApp: t('orderViaWhatsApp'),
            description: t('description'),
            variants: t('variants'),
          }}
        />
      </section>
    </main>
  );
}
