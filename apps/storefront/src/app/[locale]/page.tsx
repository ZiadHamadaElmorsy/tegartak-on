import { notFound } from 'next/navigation';

/**
 * Locale root (`/en`, `/ar`) — no store slug.
 *
 * This is a multi-tenant platform: every store must have a clear slug in the
 * URL (`/[locale]/[slug]/...`). There is no generic "home" page without a slug,
 * and there is no platform landing page yet, so any request to `/en` or `/ar`
 * (without a store slug) is not a valid store link → 404.
 */
export default function LocaleRootPage() {
  notFound();
}
