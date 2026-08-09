import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { sessionCookieName } from '@/lib/customer-auth';

interface OrdersPageProps {
  params: { slug: string; locale: string };
}

/**
 * "My Orders" page (per store) — Server Component.
 *
 * Requires login. The session is verified server-side by reading the httpOnly
 * session cookie (`sf_session_${slug}`) directly via `cookies()` — NOT via
 * localStorage on the client. If the customer is not logged in for this store,
 * they are redirected to the login page. Orders are placeholder data for now —
 * to be replaced with a real fetch scoped by `storeId` + customer.
 */
export default async function OrdersPage({ params }: OrdersPageProps) {
  const { slug, locale } = params;

  setRequestLocale(locale);

  const t = await getTranslations('Storefront');

  // Verify the session server-side by reading the httpOnly cookie scoped to
  // this store. No localStorage involved.
  const sessionToken = cookies().get(sessionCookieName(slug))?.value;

  if (!sessionToken) {
    redirect(`/${locale}/${slug}/account/login`);
  }

  // Placeholder orders (to be replaced with a real fetch scoped by storeId).
  const orders = [
    {
      id: 'ORD-1001',
      date: '2026-07-28',
      total: 77.5,
      status: 'DELIVERED',
      items: 2,
    },
    {
      id: 'ORD-1002',
      date: '2026-08-02',
      total: 120.0,
      status: 'PROCESSING',
      items: 1,
    },
  ];

  const formatPrice = (price: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(price);

  return (
    <main className="flex min-h-screen flex-col">
      {/* Storefront glassmorphism navigation */}
      <nav className="glass-nav z-10 flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <span className="inline-block h-8 w-8 rounded-xl bg-[#1a1a1a]" />
          <Link href={`/${locale}/${slug}`} className="label-sm hover:opacity-60">
            {t('storeName')}
          </Link>
        </div>
        <div className="flex items-center gap-5">
          <Link
            href={`/${locale}/${slug}/account/login`}
            className="label-sm hover:opacity-60"
          >
            {t('logout')}
          </Link>
          <button type="button" className="label-sm hover:opacity-60">
            {t('cart')}
          </button>
        </div>
      </nav>

      <div className="mx-auto w-full max-w-3xl py-12 lg:py-16">
        <div className="mb-8">
          <span className="label-sm text-[#2456e6]">{t('account')}</span>
          <h1 className="headline-md">{t('myOrders')}</h1>
          <p className="mt-1 text-sm text-[#5a5a55]">
            {t('welcomeBack', { name: 'Customer' })}
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-[#ffffff] p-12 text-center shadow-[0_2px_8px_rgba(9,20,38,0.08)]">
            <span className="text-4xl">📦</span>
            <h3 className="headline-md">{t('noOrdersTitle')}</h3>
            <p className="max-w-md text-sm text-[#5a5a55]">
              {t('noOrdersSubtitle')}
            </p>
            <Link
              href={`/${locale}/${slug}/products`}
              className="btn-storefront btn-storefront--accent mt-2"
            >
              {t('shopNow')}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col gap-3 rounded-[1.5rem] bg-[#ffffff] p-6 shadow-[0_2px_8px_rgba(9,20,38,0.08)] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-semibold text-[#1a1a1a]">
                    {order.id}
                  </span>
                  <span className="text-xs text-[#5a5a55]">
                    {new Date(order.date).toLocaleDateString(locale)} ·{' '}
                    {order.items} {t('items')}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-[#f1ede7] px-3 py-1 text-xs font-medium text-[#5a5a55]">
                    {t(`orderStatus.${order.status}`)}
                  </span>
                  <span className="text-sm font-semibold text-[#1a1a1a]">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
