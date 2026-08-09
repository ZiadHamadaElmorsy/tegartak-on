/**
 * Placeholder catalog data for the storefront.
 *
 * This module mirrors the Prisma `Product`, `Variant`, and `Category` models
 * (see packages/database/prisma/schema.prisma). While the storefront is not yet
 * connected to the backend/data layer, we resolve products and categories from
 * this placeholder data. In production these functions should be replaced with
 * real API/data-layer calls (SSG + ISR), keeping the same signatures so the
 * pages don't need to change.
 */

import type { ProductDetail } from '@/app/[locale]/[slug]/[productId]/ProductDetails';

// ---------------------------------------------------------------------------
// Types (mirror Prisma models)
// ---------------------------------------------------------------------------

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

export interface CatalogProduct extends ProductDetail {
  categoryId: string | null;
}

// ---------------------------------------------------------------------------
// Placeholder categories (single-level hierarchy: parent → children)
// ---------------------------------------------------------------------------

const CATEGORIES: Category[] = [
  // Top-level categories
  { id: 'cat-apparel', name: 'Apparel', slug: 'apparel', parentId: null },
  { id: 'cat-home', name: 'Home & Living', slug: 'home-living', parentId: null },
  { id: 'cat-accessories', name: 'Accessories', slug: 'accessories', parentId: null },
  // Children of Apparel
  { id: 'cat-scarves', name: 'Scarves', slug: 'scarves', parentId: 'cat-apparel' },
  { id: 'cat-knitwear', name: 'Knitwear', slug: 'knitwear', parentId: 'cat-apparel' },
  // Children of Home & Living
  { id: 'cat-tableware', name: 'Tableware', slug: 'tableware', parentId: 'cat-home' },
  { id: 'cat-decor', name: 'Decor', slug: 'decor', parentId: 'cat-home' },
];

// ---------------------------------------------------------------------------
// Placeholder products
// ---------------------------------------------------------------------------

const PRODUCTS: CatalogProduct[] = [
  {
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
    ],
    availability: 'IN_STOCK',
    categoryId: 'cat-scarves',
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
    ],
  },
  {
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
    categoryId: 'cat-tableware',
    variants: null,
  },
  {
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
    categoryId: 'cat-accessories',
    variants: null,
  },
  {
    id: 'p-4',
    name: 'Merino Knit Beanie',
    description:
      'A cozy merino wool beanie with a ribbed finish. Warm, breathable, and effortlessly stylish.',
    price: 32.0,
    coverImage:
      'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=800&q=80',
    ],
    availability: 'IN_STOCK',
    categoryId: 'cat-knitwear',
    variants: null,
  },
  {
    id: 'p-5',
    name: 'Ceramic Serving Bowl',
    description:
      'A generous hand-glazed serving bowl, perfect for sharing. Each piece is unique with its own glaze variation.',
    price: 45.0,
    coverImage:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
    ],
    availability: 'IN_STOCK',
    categoryId: 'cat-tableware',
    variants: null,
  },
  {
    id: 'p-6',
    name: 'Linen Throw Pillow',
    description:
      'A soft linen throw pillow with a subtle woven texture. Adds warmth and character to any space.',
    price: 38.0,
    coverImage:
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80',
    ],
    availability: 'OUT_OF_STOCK',
    categoryId: 'cat-decor',
    variants: null,
  },
];

// ---------------------------------------------------------------------------
// Data access functions
// ---------------------------------------------------------------------------

/**
 * Return all categories for a store. In production this would be a
 * `prisma.category.findMany({ where: { storeId } })` call.
 */
export async function getCategories(): Promise<Category[]> {
  return CATEGORIES;
}

/**
 * Return all products for a store. In production this would be a
 * `prisma.product.findMany({ where: { storeId } })` call.
 */
export async function getProducts(): Promise<CatalogProduct[]> {
  return PRODUCTS;
}

/**
 * Return a single product by id. In production this would be a
 * `prisma.product.findUnique({ where: { id } })` call.
 */
export async function getProductById(
  id: string,
): Promise<CatalogProduct | null> {
  return PRODUCTS.find((p) => p.id === id) ?? null;
}

/**
 * Return a single category by slug. In production this would be a
 * `prisma.category.findUnique({ where: { storeId_slug: { storeId, slug } } })`.
 */
export async function getCategoryBySlug(
  slug: string,
): Promise<Category | null> {
  return CATEGORIES.find((c) => c.slug === slug) ?? null;
}

/**
 * Return the direct children of a category (single-level hierarchy).
 */
export async function getChildCategories(
  parentId: string,
): Promise<Category[]> {
  return CATEGORIES.filter((c) => c.parentId === parentId);
}
