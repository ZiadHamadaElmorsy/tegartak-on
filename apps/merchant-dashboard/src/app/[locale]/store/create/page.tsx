'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Store,
  Loader2,
  Globe,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { createStore } from '@/lib/api';

export default function CreateStorePage() {
  const t = useTranslations('StoreCreate');
  const locale = useLocale();
  const router = useRouter();

  const [name, setName] = useState('');
  const [language, setLanguage] = useState('en');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // Verify the user is authenticated before showing the form.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const user = await getCurrentUser();
      if (cancelled) return;
      if (!user) {
        router.replace(`/${locale}/auth/login`);
        return;
      }
      setChecking(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [locale, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await createStore({ name, defaultLanguage: language });
      router.push(`/${locale}/dashboard`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <main className="merchant flex min-h-screen items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-tertiary" />
      </main>
    );
  }

  return (
    <main className="merchant flex min-h-screen items-center justify-center bg-surface p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary">
            <Store className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-on-surface">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            {t('subtitle')}
          </p>
        </div>

        <div className="card-dashboard p-8">
          {/* Error banner */}
          {error && (
            <div className="mb-6 flex items-start gap-2 rounded-lg border border-error/30 bg-error-container p-3 text-sm text-on-error-container">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Store name */}
            <div>
              <label
                htmlFor="storeName"
                className="mb-1.5 block text-sm font-medium text-on-surface"
              >
                {t('storeName')}
              </label>
              <div className="relative">
                <Store className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                <input
                  id="storeName"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('storeNamePlaceholder')}
                  className="input-dashboard pl-10"
                />
              </div>
              <p className="mt-1 text-xs text-on-surface-variant">
                {t('storeNameHint')}
              </p>
            </div>

            {/* Default language */}
            <div>
              <label
                htmlFor="language"
                className="mb-1.5 block text-sm font-medium text-on-surface"
              >
                {t('language')}
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                <select
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="input-dashboard pl-10"
                >
                  <option value="en">{t('languageEn')}</option>
                  <option value="ar">{t('languageAr')}</option>
                </select>
              </div>
              <p className="mt-1 text-xs text-on-surface-variant">
                {t('languageHint')}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-dashboard btn-dashboard--primary w-full"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {t('createStore')}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Info note */}
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-surface-container-low p-4 text-sm text-on-surface-variant">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
          <p>{t('infoNote')}</p>
        </div>
      </div>
    </main>
  );
}
