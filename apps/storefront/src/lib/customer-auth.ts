/**
 * Customer authentication helpers for the storefront.
 *
 * This is the END-CUSTOMER auth (per store), completely separate from the
 * merchant auth used in the merchant-dashboard. Sessions are isolated per
 * store (multi-tenancy): a customer of store A cannot use their session on
 * store B. Every operation is scoped by `storeId`.
 *
 * Auth is handled entirely by Supabase Auth (same approach as the
 * merchant-dashboard). The session is persisted in an httpOnly cookie via the
 * `/api/auth/session` route handler — NOT in localStorage. The cookie name is
 * scoped per store (`sf_session_${storeId}`) so sessions never leak across
 * stores even when multiple stores are open on the same domain.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Customer {
  id: string;
  storeId: string;
  name: string;
  email?: string | null;
  phone?: string | null;
}

export interface CustomerSession {
  customer: Customer;
  accessToken: string;
  expiresAt: number;
}

// ---------------------------------------------------------------------------
// Session persistence (httpOnly cookie, isolated per store)
// ---------------------------------------------------------------------------

/** Cookie name is scoped by storeId so sessions never leak across stores. */
export function sessionCookieName(storeId: string): string {
  return `sf_session_${storeId}`;
}

/**
 * Register a new customer for a specific store.
 *
 * Calls Supabase Auth via the `/api/auth/session` route handler (POST), which
 * signs the user up, creates the `Customer` row scoped by `storeId`, and sets
 * the httpOnly session cookie.
 */
export async function registerCustomer(
  storeId: string,
  input: { name: string; email?: string; phone?: string; password: string },
): Promise<CustomerSession> {
  const res = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storeId, mode: 'register', ...input }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return data.session as CustomerSession;
}

/**
 * Log in an existing customer for a specific store.
 *
 * Calls Supabase Auth via the `/api/auth/session` route handler (POST), which
 * signs the user in, loads the `Customer` row scoped by `storeId`, and sets
 * the httpOnly session cookie.
 */
export async function loginCustomer(
  storeId: string,
  input: { email?: string; phone?: string; password: string },
): Promise<CustomerSession> {
  const res = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storeId, mode: 'login', ...input }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Login failed');
  }

  return data.session as CustomerSession;
}

/**
 * Log out the current customer for a specific store.
 *
 * Calls the `/api/auth/session` route handler (DELETE), which clears the
 * httpOnly session cookie.
 */
export async function logoutCustomer(storeId: string): Promise<void> {
  await fetch('/api/auth/session', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storeId }),
  });
}
