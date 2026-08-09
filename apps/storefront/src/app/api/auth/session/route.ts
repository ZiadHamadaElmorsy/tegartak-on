import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase, PrismaClient } from '@tegartkon/database';

/**
 * Customer session route handler (per store).
 *
 * - POST: sign in / register a customer via Supabase Auth, create/load the
 *   `Customer` row scoped by `storeId`, and set an httpOnly session cookie.
 * - DELETE: sign out and clear the httpOnly session cookie.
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

    let supabaseUserId: string;
    let session = null;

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
      // customer can still authenticate with Supabase.
      const authEmail = email || `${phone!.replace(/\D/g, '')}@phone.local`;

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
    } else {
      // mode === 'login'
      if (!email && !phone) {
        return NextResponse.json(
          { message: 'Email or phone is required' },
          { status: 400 },
        );
      }

      const authEmail = email || `${phone!.replace(/\D/g, '')}@phone.local`;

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
        name,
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

    // Revoke the Supabase session if a token is present in the cookie.
    const cookieName = sessionCookieName(storeId);
    const token = cookies().get(cookieName)?.value;
    if (token) {
      await supabase.auth.signOut({ scope: 'global' });
    }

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
