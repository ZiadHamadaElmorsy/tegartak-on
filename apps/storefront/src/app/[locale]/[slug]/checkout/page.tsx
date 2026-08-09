import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { setRequestLocale } from 'next-intl/server';

import { PrismaClient } from '@tegartkon/database';

import { sessionCookieName } from '@/lib/customer-auth';
import CheckoutForm from './CheckoutForm';

interface CheckoutPageProps {
  params: { slug: string; locale: string };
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
 * Checkout page (per store) — Server Component.
 *
 * Requires login. The session is verified server-side by reading the httpOnly
 * session cookie (`sf_session_${slug}`) directly via `cookies()` — the same
 * mechanism used by the account/orders page. If the customer is not logged in
 * for this store, they are redirected to the login page with a `redirect`
 * query param so they can return here after signing in.
 *
 * We also resolve the logged-in customer's name (from the session) so the form
 * can pre-fill it. The actual form + cart summary live in the client
 * `CheckoutForm` component (the cart is client-side localStorage, so it can
 * only be read on the client).
 */
export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { slug, locale } = params;

  setRequestLocale(locale);

  // Verify the session server-side by reading the httpOnly cookie scoped to
  // this store. No localStorage involved.

  const sessionToken = cookies().get(sessionCookieName(slug))?.value;

  if (!sessionToken) {
    redirect(`/${locale}/${slug}/account/login?redirect=/checkout`);
  }

  // Resolve the customer's name from the session so the form can pre-fill it.
  // The client sends the store *slug*; look up the real Store row by slug and
  // use its UUID as the FK (same lesson as the session/checkout routes).
  let customerName = '';
  try {
    const supabase = createRequestScopedSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser(sessionToken);

    if (user) {
      const store = await prisma.store.findUnique({ where: { slug } });
      if (store) {
        const customer = await prisma.customer.findFirst({
          where: { storeId: store.id, supabaseUserId: user.id },
          select: { name: true },
        });
        customerName = customer?.name ?? '';
      }
    }
  } catch (err) {
    // Non-fatal — the form just won't be pre-filled with the name.
    console.error('Checkout customer lookup error:', err);
  }

  return <CheckoutForm slug={slug} locale={locale} customerName={customerName} />;
}
