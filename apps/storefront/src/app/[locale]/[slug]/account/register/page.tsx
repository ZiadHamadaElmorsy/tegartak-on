'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { registerCustomer } from '@/lib/customer-auth';

interface RegisterPageProps {
  params: { slug: string; locale: string };
}

/**
 * Customer registration page (per store).
 *
 * Uses the storefront "boutique" theme (warm palette, squircle buttons) rather
 * than the merchant-dashboard theme. The form collects name + email/phone +
 * password (matching the Customer model fields). The actual Supabase call
 * (`supabase.auth.signUp`) happens in the session route handler, invoked via
 * `registerCustomer` in `customer-auth.ts`. The session is stored in an
 * httpOnly cookie scoped per store (`sf_session_${slug}`).
 */

export default function RegisterPage({ params }: RegisterPageProps) {
  const { slug, locale } = params;
  const t = useTranslations('Storefront');
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Client-side validation (mirrors the merchant-dashboard pattern).
    if (!name.trim()) {
      setError(t('nameRequired'));
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError(t('emailOrPhoneRequired'));
      return;
    }
    if (password.length < 6) {
      setError(t('passwordTooShort'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      // storeId is scoped per store — the session is isolated to this store.
      await registerCustomer(slug, {
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        password,
      });
      router.push(`/${locale}/${slug}/account/orders`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('registerFailed'));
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
            href={`/${locale}/${slug}/account/login`}
            className="label-sm hover:opacity-60"
          >
            {t('signIn')}
          </Link>
          <button type="button" className="label-sm hover:opacity-60">
            {t('cart')}
          </button>
        </div>
      </nav>

      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center">
            <h1 className="headline-md">{t('registerTitle')}</h1>
            <p className="mt-2 text-sm text-[#5a5a55]">{t('registerSubtitle')}</p>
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
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                >
                  {t('name')}
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('namePlaceholder')}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                >
                  {t('email')}
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                >
                  {t('phone')}
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+20 100 000 0000"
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
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-[#5a5a55]">{t('passwordHint')}</p>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                >
                  {t('confirmPassword')}
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-storefront btn-storefront--accent w-full"
              >
                {loading ? t('loading') : t('createAccount')}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-[#5a5a55]">
            {t('haveAccount')}{' '}
            <Link
              href={`/${locale}/${slug}/account/login`}
              className="font-medium text-[#2456e6] hover:underline"
            >
              {t('signIn')}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
