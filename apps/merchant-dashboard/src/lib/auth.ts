import { supabase } from '@tegartkon/database';

/**
 * Shared auth helpers for the merchant dashboard.
 *
 * The dashboard talks to the Admin API for email/password auth and uses
 * the shared Supabase client (from @tegartkon/database) for OAuth (Google)
 * flows and session persistence.
 */

const apiUrl = process.env.NEXT_PUBLIC_API_URL!;

export { supabase };

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  user: AuthUser;
  session: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    expires_at?: number;
  } | null;
}

/**
 * Login with email + password via the Admin API.
 * Persists the Supabase session to localStorage for the middleware to read.
 */
export async function loginWithPassword(
  email: string,
  password: string,
): Promise<AuthResponse> {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Login failed');
  }

  persistSession(data.session);
  return data;
}

/**
 * Register a new merchant via the Admin API.
 * Persists the Supabase session if one is returned.
 */
export async function registerMerchant(
  name: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const res = await fetch(`${apiUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  persistSession(data.session);
  return data;
}

/**
 * Start the Google OAuth flow. Redirects the browser to Supabase's
 * hosted OAuth page, which returns to /auth/callback on success.
 */
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  if (error) throw error;
  return data;
}

/**
 * Fetch the currently authenticated merchant from the Admin API.
 * Returns null if the token is missing or invalid.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = getAccessToken();
  if (!token) return null;

  const res = await fetch(`${apiUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) return null;

  const data = await res.json();
  return data.user;
}

/**
 * Sign out: clear the local session and revoke the Supabase session.
 */
export async function signOut() {
  await supabase.auth.signOut();
  clearSession();
}

// --- Session persistence helpers (localStorage + cookie) ---

const SESSION_KEY = 'tegartkon_session';
const SESSION_COOKIE = 'tegartkon_session';

export function persistSession(session: AuthResponse['session']) {
  if (!session) return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  // Also set a cookie so the Next.js middleware can detect the session
  // and protect routes. The cookie is HttpOnly-free (readable by JS) and
  // short-lived; the access token itself is validated server-side.
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(
    session.access_token,
  )}; path=/; max-age=${session.expires_in}; samesite=lax`;
}

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw);
    return session.access_token ?? null;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
  // Expire the auth cookie immediately.
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
