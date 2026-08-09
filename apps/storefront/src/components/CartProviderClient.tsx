'use client';

import { usePathname } from 'next/navigation';
import { CartProvider } from '@/lib/cart-context';

/**
 * Client wrapper that derives the current store slug from the URL path and
 * renders the per-store `CartProvider`.
 *
 * The path format is `/{locale}/{slug}/...`, so the slug is the second segment.
 * This lets us keep the provider mounted in the `[locale]/layout.tsx` (as
 * required) while still isolating the cart per store — exactly mirroring the
 * per-store session cookie isolation. When no slug is present (e.g. a
 * non-store page), we fall back to a neutral key so the provider still works.
 */
export default function CartProviderClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // `/{locale}/{slug}/...` → slug is segment index 1.
  const segments = pathname.split('/').filter(Boolean);
  const storeId = segments.length >= 2 ? segments[1] : 'default';

  return <CartProvider storeId={storeId}>{children}</CartProvider>;
}
