import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

import { PrismaClient } from '@tegartkon/database';
import { sessionCookieName } from '@/lib/customer-auth';

/**
 * Checkout route handler (per store).
 *
 * - POST: verify the customer session, look up the store by slug, look up the
 *   Customer by `supabaseUserId + storeId`, then create an Order + its
 *   OrderItems atomically inside a single `prisma.$transaction`.
 *
 * IMPORTANT (same lesson as the session route): the `storeId` sent by the
 * client is the store's *slug*, not the real Prisma UUID. We look up the real
 * `Store` row by slug and use `store.id` (the UUID) everywhere a real foreign
 * key is required. The slug is only used for the session cookie name.
 *
 * Price snapshot: OrderItem.productPrice is taken from the values sent by the
 * client (the price captured in the cart at add-time). We intentionally do NOT
 * re-lookup the current price from the Product table — that would break the
 * price-snapshot requirement in the PRD.
 */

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

interface CheckoutItemInput {
  productId?: string | null;
  variantId?: string | null;
  productName: string;
  productPrice: number;
  quantity: number;
}

interface CheckoutBody {
  storeId: string; // the store *slug*
  name: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
  items: CheckoutItemInput[];
}

export async function POST(req: NextRequest) {
  try {
    const body: CheckoutBody = await req.json();
    const { storeId, name, phone, address, city, notes, items } = body;

    // --- Basic validation ---------------------------------------------------
    if (!storeId) {
      return NextResponse.json(
        { message: 'storeId is required' },
        { status: 400 },
      );
    }
    if (!name || !phone || !address || !city) {
      return NextResponse.json(
        { message: 'Name, phone, address and city are required' },
        { status: 400 },
      );
    }
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: 'Cart is empty' },
        { status: 400 },
      );
    }

    // --- Session verification ----------------------------------------------
    // The client sends the store *slug*. The session cookie is scoped per
    // store by slug (`sf_session_${slug}`), so we read it by slug.
    const storeSlug = storeId;
    const sessionToken = req.cookies.get(sessionCookieName(storeSlug))?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 },
      );
    }

    // Verify the token with Supabase to recover the authenticated user id.
    const supabase = createRequestScopedSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(sessionToken);

    if (userError || !user) {
      return NextResponse.json(
        { message: 'Invalid or expired session' },
        { status: 401 },
      );
    }
    const supabaseUserId = user.id;

    // --- Store lookup (by slug, never by slug-as-id) ------------------------
    const store = await prisma.store.findUnique({
      where: { slug: storeSlug },
    });
    if (!store) {
      return NextResponse.json(
        { message: 'Store not found' },
        { status: 404 },
      );
    }
    // Real Prisma UUID for this store — used as the FK in all Prisma queries.
    const storeUuid = store.id;

    // --- Customer lookup (scoped by storeUuid + supabaseUserId) -------------
    const customer = await prisma.customer.findFirst({
      where: { storeId: storeUuid, supabaseUserId },
    });
    if (!customer) {
      return NextResponse.json(
        { message: 'No account found for this store' },
        { status: 404 },
      );
    }

    // --- Compute totals from the client-sent price snapshots ----------------
    const total = items.reduce(
      (sum, item) => sum + item.productPrice * item.quantity,
      0,
    );

    const orderNumber = `ORD-${Date.now()}`;

    // --- Create Order + OrderItems atomically -------------------------------
    // Use a transaction so the Order and its OrderItems are created as one
    // unit — if any part fails, nothing is created.
    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          storeId: storeUuid,
          customerId: customer.id,
          orderNumber,
          status: 'NEW',
          total,
          shippingAddress: `${address}, ${city}`,
          notes: notes || null,
          items: {
            create: items.map((item) => ({
              productId: item.productId || null,
              variantId: item.variantId || null,
              productName: item.productName,
              productPrice: item.productPrice,
              quantity: item.quantity,
              total: item.productPrice * item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // Keep the customer's lastOrderAt fresh.
      await tx.customer.update({
        where: { id: customer.id },
        data: { lastOrderAt: new Date() },
      });

      return created;
    });

    return NextResponse.json({ orderNumber: order.orderNumber }, { status: 201 });
  } catch (err) {
    console.error('Checkout POST error:', err);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 },
    );
  }
}
