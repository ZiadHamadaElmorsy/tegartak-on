import { createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

import { PrismaClient } from '@tegartkon/database';


/**
 * Customer session route handler (per store).
 *
 * - POST: sign in / register a customer via Supabase Auth, create/load the
 *   `Customer` row scoped by `storeId`, and set an httpOnly session cookie.
 * - DELETE: clear the httpOnly session cookie (ends the current session on
 *   this browser only — no global sign-out).
 *
 * The cookie name is scoped per store (`sf_session_${storeId}`) so sessions
 * never leak across stores even when multiple stores are open on the same
 * domain locally.
 */

const prisma = new PrismaClient();

const SESSION_COOKIE_PREFIX = 'sf_session_';

function sessionCookieName(storeId: string): string {
  return `${SESSION_COOKIE_PREFIX}${storeId}`;
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}

/**
 * Create a fresh Supabase client scoped to this single request.
 *
 * We intentionally do NOT reuse the shared singleton from @tegartkon/database
 * here: the Supabase JS client keeps session state internally, and sharing one
 * instance across concurrent requests from different users could leak or
 * interleave sessions. `persistSession: false` ensures this client never tries
 * to read/write a session from a shared storage location.
 */
function createRequestScopedSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

/**
 * Build the email actually sent to Supabase Auth.
 *
 * Supabase Auth requires a globally-unique email across the whole project, not
 * scoped per store. To avoid collisions between stores (e.g. two customers in
 * different stores registering with the same phone number), we namespace the
 * email with the `storeId`.
 *
 * NOTE: We intentionally do NOT use a "+tag" in the local-part (e.g.
 * `phone+storeId@phone.local`). Live testing against Supabase Auth showed that
 * the "+" character in the local-part is rejected with `email_address_invalid`.
 * Instead we derive a deterministic SHA-256 hash of `(storeId, identifier)` and
 * use the hex digest as the local-part. Hex is alphanumeric, so it always
 * passes Supabase's email validation, and because the hash input includes the
 * `storeId`, the same phone/email in two different stores yields two distinct
 * (and thus non-colliding) Supabase auth emails.
 *
 * The customer's real email (as typed) is still stored unchanged in
 * `Customer.email` — only the email sent to Supabase is namespaced.
 */
function buildSupabaseAuthEmail(
  storeId: string,
  email?: string,
  phone?: string,
): string {
  const identifier = email || phone!.replace(/\D/g, '');
  const digest = createHash('sha256')
    .update(`${storeId}:${identifier}`)
    .digest('hex')
    .slice(0, 32);
  const domain = email ? email.split('@')[1] : 'phone.local';
  return `${digest}@${domain}`;
}


interface SessionPayload {
  customer: {
    id: string;
    storeId: string;
    name: string;
    email?: string | null;
    phone?: string | null;
  };
  accessToken: string;
  expiresAt: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { storeId, mode, name, email, phone, password } = body;

    if (!storeId) {
      return NextResponse.json(
        { message: 'storeId is required' },
        { status: 400 },
      );
    }
    if (!password) {
      return NextResponse.json(
        { message: 'Password is required' },
        { status: 400 },
      );
    }

    const supabase = createRequestScopedSupabaseClient();

    let supabaseUserId: string;
    let session = null;
    // The customer's name as stored in the database. For register it comes
    // from the request body; for login it is loaded from the Customer row so
    // we never trust a client-supplied name on sign-in.
    let customerName: string;

    if (mode === 'register') {

      if (!name) {
        return NextResponse.json(
          { message: 'Name is required' },
          { status: 400 },
        );
      }
      if (!email && !phone) {
        return NextResponse.json(
          { message: 'Email or phone is required' },
          { status: 400 },
        );
      }

      // Supabase Auth requires an email for signUp. If only a phone was
      // provided, use a placeholder email derived from the phone so the
      // customer can still authenticate with Supabase. Either way, the email
      // sent to Supabase is namespaced with the storeId to avoid cross-store
      // collisions.
      const authEmail = buildSupabaseAuthEmail(storeId, email, phone);

      const { data, error } = await supabase.auth.signUp({
        email: authEmail,
        password,
        options: {
          data: { storeId, name, role: 'customer' },
        },
      });

      if (error) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      supabaseUserId = data.user!.id;
      session = data.session;

      // Create the Customer row scoped by storeId + supabaseUserId.
      await prisma.customer.create({
        data: {
          storeId,
          name,
          email: email || null,
          phone: phone || null,
          supabaseUserId,
        },
      });

      customerName = name;
    } else {

      // mode === 'login'
      if (!email && !phone) {
        return NextResponse.json(
          { message: 'Email or phone is required' },
          { status: 400 },
        );
      }

      const authEmail = buildSupabaseAuthEmail(storeId, email, phone);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password,
      });

      if (error) {
        return NextResponse.json({ message: error.message }, { status: 401 });
      }

      supabaseUserId = data.user!.id;
      session = data.session;

      // Load the Customer row scoped by storeId + supabaseUserId.
      const customer = await prisma.customer.findFirst({
        where: { storeId, supabaseUserId },
      });

      if (!customer) {
        return NextResponse.json(
          { message: 'No account found for this store' },
          { status: 404 },
        );
      }

      // Use the name stored in the database, never a client-supplied value.
      customerName = customer.name;
    }


    if (!session) {
      // Email confirmation may be required. Return a message so the client
      // can inform the user to check their inbox.
      return NextResponse.json(
        { message: 'Please check your email to confirm your account.' },
        { status: 202 },
      );
    }

    const payload: SessionPayload = {
      customer: {
        id: supabaseUserId,
        storeId,
        name: customerName,
        email: email || null,
        phone: phone || null,
      },
      accessToken: session.access_token,
      expiresAt: Date.now() + session.expires_in * 1000,
    };


    const cookieName = sessionCookieName(storeId);
    const res = NextResponse.json({ session: payload });
    res.cookies.set(cookieName, session.access_token, cookieOptions(session.expires_in));
    return res;
  } catch (err) {
    console.error('Session POST error:', err);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { storeId } = body;

    if (!storeId) {
      return NextResponse.json(
        { message: 'storeId is required' },
        { status: 400 },
      );
    }

    // Clear the httpOnly session cookie. This is sufficient to end the current
    // session on this browser. We intentionally do NOT call
    // supabase.auth.signOut({ scope: 'global' }) here, because that would sign
    // the customer out of every device/session, not just the current one.
    const cookieName = sessionCookieName(storeId);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(cookieName, '', { ...cookieOptions(0), maxAge: 0 });
    return res;
  } catch (err) {
    console.error('Session DELETE error:', err);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 },
    );
  }
}
