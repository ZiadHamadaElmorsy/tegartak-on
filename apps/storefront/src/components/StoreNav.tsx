'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';

import { logoutCustomer } from '@/lib/customer-auth';
import { useCart } from '@/lib/cart-context';
import CartDrawer from './CartDrawer';

interface StoreNavProps {
  storeName: string;
  slug: string;
  /** Whether the customer has a valid session cookie for this store. */
  isLoggedIn?: boolean;
}

/**
 * Storefront glassmorphism navigation.
 *
 * Includes a live search input (submits to the products page via `?q=`),
 * an account link, and the cart button. The search input is a real input
 * that navigates to `/products?q=...` on submit.
 *
 * The account link reflects the session state passed down from the server
 * component (which reads the httpOnly session cookie). When logged in it shows
 * "Account / Logout"; otherwise it shows "Sign In".
 */
export default function StoreNav({
  storeName,
  slug,
  isLoggedIn = false,
}: StoreNavProps) {
  const t = useTranslations('Storefront');
  const locale = useLocale();
  const router = useRouter();
  const { itemCount, openCart } = useCart();

  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    const base = `/${locale}/${slug}/products`;
    router.push(q ? `${base}?q=${encodeURIComponent(q)}` : base);
  };

  const handleLogout = async () => {
    await logoutCustomer(slug);
    router.push(`/${locale}/${slug}`);
    router.refresh();
  };

  return (
    <nav className="glass-nav z-10 flex items-center justify-between gap-4 py-4">
      <div className="flex items-center gap-2">
        <span className="inline-block h-8 w-8 rounded-xl bg-[#1a1a1a]" />
        <Link href={`/${locale}/${slug}`} className="label-sm hover:opacity-60">
          {storeName}
        </Link>
      </div>

      <div className="flex items-center gap-5">
        {/* Search input */}
        <form onSubmit={handleSearch} role="search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('search')}
            className="h-10 w-40 rounded-full border border-[#e5e0d8] bg-[#f1ede7] px-4 text-sm text-[#1a1a1a] outline-none transition-colors placeholder:text-[#8a857c] focus:border-[#2456e6] sm:w-56"
          />
        </form>

        {/* Account */}
        {isLoggedIn ? (
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/${slug}/account/orders`}
              className="label-sm hover:opacity-60"
            >
              {t('account')}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="label-sm hover:opacity-60"
            >
              {t('logout')}
            </button>
          </div>
        ) : (
          <Link
            href={`/${locale}/${slug}/account/login`}
            className="label-sm hover:opacity-60"
          >
            {t('signIn')}
          </Link>
        )}

        {/* Cart */}
        <button
          type="button"
          onClick={openCart}
          className="relative inline-flex items-center gap-2 label-sm hover:opacity-60"
          aria-label={t('cart')}
        >
          {t('cart')}
          {itemCount > 0 && (
            <span className="cart-badge">{itemCount}</span>
          )}
        </button>
      </div>

      {/* Cart drawer */}
      <CartDrawer slug={slug} />
    </nav>
  );
}
