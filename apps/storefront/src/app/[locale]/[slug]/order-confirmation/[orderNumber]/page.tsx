import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { PrismaClient } from '@tegartkon/database';
import { sessionCookieName } from '@/lib/customer-auth';

interface OrderConfirmationPageProps {
  params: { slug: string; locale: string; orderNumber: string };
}

const prisma = new PrismaClient();

/**
 * Create a fresh Supabase client scoped to this single request (same rationale
 * as the session route — never share a singleton across concurrent requests).
 */
function createRequestScopedSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

/**
 * Order confirmation page (per store) — Server Component.
 *
 * Requires login (same session-cookie check as the checkout/orders pages). It
 * looks up the order by `orderNumber`, scoped to the current store + customer,
 * and shows a "thank you" message with the order number and a brief summary.
 * If the order isn't found for this customer, we 404.
 */
export default async function OrderConfirmationPage({
  params,
}: OrderConfirmationPageProps) {
  const { slug, locale, orderNumber } = params;

  setRequestLocale(locale);

  const t = await getTranslations('Storefront');

  // Verify the session server-side by reading the httpOnly cookie scoped to
  // this store. No localStorage involved.
  const sessionToken = cookies().get(sessionCookieName(slug))?.value;

  if (!sessionToken) {
    redirect(`/${locale}/${slug}/account/login?redirect=/checkout`);
  }

  // Resolve the customer id from the session so we can scope the order lookup.
  const supabase = createRequestScopedSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser(sessionToken);

  if (!user) {
    redirect(`/${locale}/${slug}/account/login?redirect=/checkout`);
  }

  // Look up the real Store row by slug (never slug-as-id) and use its UUID.
  const store = await prisma.store.findUnique({ where: { slug } });
  if (!store) {
    notFound();
  }

  const customer = await prisma.customer.findFirst({
    where: { storeId: store.id, supabaseUserId: user.id },
  });
  if (!customer) {
    notFound();
  }

  // Load the order scoped by store + customer + orderNumber.
  const order = await prisma.order.findFirst({
    where: {
      storeId: store.id,
      customerId: customer.id,
      orderNumber,
    },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(value);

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
            href={`/${locale}/${slug}/account/orders`}
            className="label-sm hover:opacity-60"
          >
            {t('myOrders')}
          </Link>
          <button type="button" className="label-sm hover:opacity-60">
            {t('cart')}
          </button>
        </div>
      </nav>

      <div className="mx-auto w-full max-w-2xl py-12 lg:py-16">
        <div className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-[#ffffff] p-10 text-center shadow-[0_2px_8px_rgba(9,20,38,0.08)]">
          <span className="text-5xl">✅</span>
          <h1 className="headline-md">{t('orderConfirmationTitle')}</h1>
          <p className="max-w-md text-sm text-[#5a5a55]">
            {t('orderConfirmationSubtitle')}
          </p>

          <div className="mt-2 rounded-full bg-[#f1ede7] px-4 py-1.5 text-sm font-semibold text-[#1a1a1a]">
            {order.orderNumber}
          </div>

          {/* Brief summary */}
          <div className="mt-4 w-full border-t border-[#e5e0d8] pt-4 text-left">
            <div className="flex flex-col gap-2">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-[#1a1a1a]">
                    {item.productName}{' '}
                    <span className="text-[#8a857c]">× {item.quantity}</span>
                  </span>
                  <span className="font-medium text-[#1a1a1a]">
                    {formatPrice(item.total)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#e5e0d8] pt-4">
              <span className="label-sm text-[#5a5a55]">{t('total')}</span>
              <span className="text-lg font-semibold text-[#1a1a1a]">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>

          <Link
            href={`/${locale}/${slug}/products`}
            className="btn-storefront btn-storefront--accent mt-4"
          >
            {t('continueShopping')}
          </Link>
        </div>
      </div>
    </main>
  );
}
