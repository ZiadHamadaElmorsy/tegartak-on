'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Store, Loader2, AlertCircle } from 'lucide-react';
import { supabase, persistSession } from '@/lib/auth';

/**
 * OAuth callback page.
 *
 * Supabase redirects the browser here (with a `code` query param) after a
 * successful Google sign-in. This page exchanges the code for a session,
 * persists it, and redirects to the dashboard.
 */
export default function CallbackPage() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const handleCallback = async () => {
      try {
        // Exchange the OAuth code for a session.
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        // If there's no session yet, try exchanging the code explicitly.
        let session = data.session;
        if (!session) {
          const code = new URLSearchParams(window.location.search).get('code');
          if (code) {
            const exchanged = await supabase.auth.exchangeCodeForSession(code);
            if (exchanged.error) throw exchanged.error;
            session = exchanged.data.session;
          }
        }

        if (!session) {
          throw new Error(t('authFailed'));
        }

        // Persist the session so the middleware and API calls can use it.
        persistSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_in: session.expires_in,
          expires_at: session.expires_at,
        });

        if (!cancelled) {
          router.replace(`/${locale}/dashboard`);
          router.refresh();
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : t('authFailed'),
          );
        }
      }
    };

    handleCallback();

    return () => {
      cancelled = true;
    };
  }, [locale, router, t]);

  return (
    <main className="merchant flex min-h-screen items-center justify-center bg-surface p-6">
      <div className="w-full max-w-sm text-center">
        <div className="flex flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary">
            <Store className="h-7 w-7" />
          </div>

          {error ? (
            <>
              <div className="mt-6 flex items-start gap-2 rounded-lg border border-error/30 bg-error-container p-3 text-left text-sm text-on-error-container">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => router.replace(`/${locale}/auth/login`)}
                className="btn-dashboard btn-dashboard--primary mt-6"
              >
                {t('backToLogin')}
              </button>
            </>
          ) : (
            <>
              <Loader2 className="mt-6 h-8 w-8 animate-spin text-tertiary" />
              <p className="mt-4 text-sm text-on-surface-variant">
                {t('completingSignIn')}
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
