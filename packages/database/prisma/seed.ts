/**
 * Development seed script.
 *
 * Creates a single test Merchant + Store (slug: "my-store") plus a simple
 * Category and Product so you can exercise the storefront Auth and Cart flows
 * without manually registering a merchant and creating a store every time.
 *
 * This is a dev-only tool and is completely separate from any runtime code.
 * It is NOT part of the application build.
 *
 * Run it from the repo root with:
 *   pnpm --filter @tegartkon/database seed
 */
/// <reference types="node" />
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const merchantEmail = 'demo-merchant@tegartkon.local';
  const storeSlug = 'my-store';

  console.log('Seeding development data...');

  // Upsert the merchant (idempotent — safe to run multiple times).
  const merchant = await prisma.merchant.upsert({
    where: { email: merchantEmail },
    update: {},
    create: {
      email: merchantEmail,
      // No OAuth — placeholder password for a dev-only merchant.
      password: 'dev-password-placeholder',
      name: 'Demo Merchant',
    },
  });
  console.log(`Merchant ready: ${merchant.email} (${merchant.id})`);

  // Upsert the store linked to the merchant, keyed by its unique slug.
  const store = await prisma.store.upsert({
    where: { slug: storeSlug },
    update: {},
    create: {
      merchantId: merchant.id,
      name: 'My Store',
      slug: storeSlug,
      subdomain: storeSlug,
      defaultLanguage: 'en',
      brandColors: { primary: '#2563eb', secondary: '#0f172a' },
    },
  });
  console.log(`Store ready: ${store.slug} (${store.id})`);

  // Upsert a simple category scoped to this store.
  const category = await prisma.category.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'featured' } },
    update: {},
    create: {
      storeId: store.id,
      name: 'Featured',
      slug: 'featured',
    },
  });
  console.log(`Category ready: ${category.slug} (${category.id})`);

  // Upsert a single simple product scoped to this store.
  const product = await prisma.product.upsert({
    where: { id: 'seed-product-my-store' },
    update: {},
    create: {
      id: 'seed-product-my-store',
      storeId: store.id,
      name: 'Demo Product',
      description: 'A simple demo product for testing the storefront.',
      price: 99.99,
      categoryId: category.id,
      coverImage: 'https://placehold.co/600x400?text=Demo+Product',
      images: ['https://placehold.co/600x400?text=Demo+Product'],
      availability: 'IN_STOCK',
    },
  });
  console.log(`Product ready: ${product.name} (${product.id})`);

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
