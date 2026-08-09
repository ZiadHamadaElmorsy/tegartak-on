'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { loginCustomer } from '@/lib/customer-auth';

interface LoginPageProps {
  params: { slug: string; locale: string };
}

/**
 * Customer login page (per store).
 *
 * Uses the storefront "boutique" theme. The form accepts email OR phone +
 * password (matching the Customer model fields). The actual Supabase call
 * (`supabase.auth.signInWithPassword`) happens in the session route handler,
 * invoked via `loginCustomer` in `customer-auth.ts`. The session is stored in
 * an httpOnly cookie scoped per store (`sf_session_${slug}`).
 */

export default function LoginPage({ params }: LoginPageProps) {
  const { slug, locale } = params;
  const t = useTranslations('Storefront');
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError(t('emailOrPhoneRequired'));
      return;
    }
    if (!password) {
      setError(t('passwordRequired'));
      return;
    }

    setLoading(true);
    try {
      // storeId is scoped per store — the session is isolated to this store.
      const isEmail = identifier.includes('@');
      await loginCustomer(slug, {
        email: isEmail ? identifier.trim() : undefined,
        phone: isEmail ? undefined : identifier.trim(),
        password,
      });
      router.push(`/${locale}/${slug}/account/orders`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'h-12 w-full rounded-[16px] border border-[#e5e0d8] bg-[#f1ede7] px-4 text-sm text-[#1a1a1a] outline-none transition-colors placeholder:text-[#8a857c] focus:border-[#2456e6]';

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
            href={`/${locale}/${slug}/account/register`}
            className="label-sm hover:opacity-60"
          >
            {t('createAccount')}
          </Link>
          <button type="button" className="label-sm hover:opacity-60">
            {t('cart')}
          </button>
        </div>
      </nav>

      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center">
            <h1 className="headline-md">{t('loginTitle')}</h1>
            <p className="mt-2 text-sm text-[#5a5a55]">{t('loginSubtitle')}</p>
          </div>

          <div className="rounded-[1.5rem] bg-[#ffffff] p-8 shadow-[0_2px_8px_rgba(9,20,38,0.08)]">
            {error && (
              <div className="mb-6 rounded-lg border border-[#d64545]/30 bg-[#fdecec] p-3 text-sm text-[#b3261e]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="identifier"
                  className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                >
                  {t('emailOrPhone')}
                </label>
                <input
                  id="identifier"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com / +20 100 000 0000"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                >
                  {t('password')}
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-storefront btn-storefront--accent w-full"
              >
                {loading ? t('loading') : t('signIn')}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-[#5a5a55]">
            {t('noAccount')}{' '}
            <Link
              href={`/${locale}/${slug}/account/register`}
              className="font-medium text-[#2456e6] hover:underline"
            >
              {t('createAccount')}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
