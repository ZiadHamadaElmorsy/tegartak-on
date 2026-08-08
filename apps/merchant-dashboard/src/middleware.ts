import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';

const locales = ['en', 'ar'];
const defaultLocale = 'en';

// next-intl middleware handles locale detection/prefixing.
const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localeDetection: true,
  localePrefix: 'as-needed',
});

// Routes that require an authenticated merchant.
const PROTECTED_ROUTES = [
  '/dashboard',
  '/products',
  '/categories',
  '/builder',
  '/orders',
  '/store',
];


// Routes that should redirect authenticated users away (e.g. to dashboard).
const AUTH_ROUTES = ['/auth/login', '/auth/register'];

/**
 * Extract the locale from a pathname. Handles both `/en/...` and `/...`
 * (default locale without prefix).
 */
function getLocaleFromPath(pathname: string): string {
  const firstSegment = pathname.split('/')[1];
  return locales.includes(firstSegment) ? firstSegment : defaultLocale;
}

/**
 * Strip the locale prefix from a pathname so we can match against
 * PROTECTED_ROUTES / AUTH_ROUTES.
 */
function stripLocale(pathname: string): string {
  const firstSegment = pathname.split('/')[1];
  if (locales.includes(firstSegment)) {
    return pathname.slice(firstSegment.length + 1) || '/';
  }
  return pathname;
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const locale = getLocaleFromPath(pathname);
  const path = stripLocale(pathname);

  // Read the auth session cookie (set by the client after login).
  const sessionCookie = request.cookies.get('tegartkon_session')?.value;
  const isAuthenticated = Boolean(sessionCookie);

  // 1. Protect private routes — redirect unauthenticated users to login.
  if (
    PROTECTED_ROUTES.some(
      (route) => path === route || path.startsWith(`${route}/`),
    ) &&
    !isAuthenticated
  ) {
    const loginUrl = new URL(`/${locale}/auth/login`, request.url);
    loginUrl.searchParams.set('next', path);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Redirect authenticated users away from auth pages (login/register).
  if (
    AUTH_ROUTES.some(
      (route) => path === route || path.startsWith(`${route}/`),
    ) &&
    isAuthenticated
  ) {
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }

  // 3. Otherwise, let next-intl handle locale routing.
  return intlMiddleware(request);
}

export const config = {
  // Match all paths except API routes, static assets, and files with extensions.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
