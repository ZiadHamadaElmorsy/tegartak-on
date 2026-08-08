'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Store as StoreIcon,
  Loader2,
  AlertCircle,
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Palette,
  CheckCircle2,

} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getMyStore, updateStore } from '@/lib/api';



export default function StoreSettingsPage() {
  const t = useTranslations('StoreSettings');
  const locale = useLocale();
  const router = useRouter();

  const [name, setName] = useState('');

  const [logo, setLogo] = useState('');
  const [favicon, setFavicon] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#2456e6');
  const [secondaryColor, setSecondaryColor] = useState('#605e58');
  const [language, setLanguage] = useState('en');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const user = await getCurrentUser();
      if (cancelled) return;
      if (!user) {
        router.replace(`/${locale}/auth/login`);
        return;
      }

      try {
        const myStore = await getMyStore();
        if (cancelled) return;
        setName(myStore.name);

        setLogo(myStore.logo ?? '');
        setFavicon(myStore.favicon ?? '');
        setPrimaryColor(myStore.brandColors?.primary ?? '#2456e6');
        setSecondaryColor(myStore.brandColors?.secondary ?? '#605e58');
        setLanguage(myStore.defaultLanguage);
      } catch {
        // No store yet — redirect to create.
        if (!cancelled) router.replace(`/${locale}/store/create`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [locale, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);

    try {
      await updateStore({
        name,
        logo: logo || undefined,
        favicon: favicon || undefined,
        brandColors: { primary: primaryColor, secondary: secondaryColor },
        defaultLanguage: language,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="merchant flex min-h-screen items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-tertiary" />
      </main>
    );
  }

  return (
    <main className="merchant min-h-screen bg-surface">
      <div className="mx-auto max-w-3xl p-6">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link
            href={`/${locale}/dashboard`}
            className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-on-surface">
              {t('title')}
            </h1>
            <p className="text-sm text-on-surface-variant">{t('subtitle')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Success banner */}
          {success && (
            <div className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t('saved')}</span>
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-error/30 bg-error-container p-3 text-sm text-on-error-container">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* General */}
          <section className="card-dashboard p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-on-surface">
              <StoreIcon className="h-5 w-5 text-tertiary" />
              {t('general')}
            </h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="storeName"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('storeName')}
                </label>
                <input
                  id="storeName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-dashboard"
                />
              </div>
              <div>
                <label
                  htmlFor="language"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('language')}
                </label>
                <select
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="input-dashboard"
                >
                  <option value="en">{t('languageEn')}</option>
                  <option value="ar">{t('languageAr')}</option>
                </select>
              </div>
            </div>
          </section>

          {/* Branding */}
          <section className="card-dashboard p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-on-surface">
              <ImageIcon className="h-5 w-5 text-tertiary" />
              {t('branding')}
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="logo"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('logo')}
                </label>
                <input
                  id="logo"
                  type="url"
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                  placeholder="https://..."
                  className="input-dashboard"
                />
                <p className="mt-1 text-xs text-on-surface-variant">
                  {t('logoHint')}
                </p>
              </div>
              <div>
                <label
                  htmlFor="favicon"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('favicon')}
                </label>
                <input
                  id="favicon"
                  type="url"
                  value={favicon}
                  onChange={(e) => setFavicon(e.target.value)}
                  placeholder="https://..."
                  className="input-dashboard"
                />
              </div>
            </div>
          </section>

          {/* Colors */}
          <section className="card-dashboard p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-on-surface">
              <Palette className="h-5 w-5 text-tertiary" />
              {t('colors')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="primaryColor"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('primaryColor')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="primaryColor"
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-10 w-14 cursor-pointer rounded-lg border border-outline-variant bg-surface-container-lowest"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="input-dashboard"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="secondaryColor"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('secondaryColor')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="secondaryColor"
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="h-10 w-14 cursor-pointer rounded-lg border border-outline-variant bg-surface-container-lowest"
                  />
                  <input
                    type="text"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="input-dashboard"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-dashboard btn-dashboard--primary"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {t('save')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
