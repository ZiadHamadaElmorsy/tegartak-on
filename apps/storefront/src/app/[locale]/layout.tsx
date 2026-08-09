import type { Metadata } from 'next';
import { Inter, IBM_Plex_Sans, Noto_Serif } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import CartProviderClient from '@/components/CartProviderClient';
import '../globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plexSans = IBM_Plex_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const notoSerif = Noto_Serif({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-noto-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TegartkON Storefront',
  description: 'TegartkON SaaS storefront — curated products, beautifully presented.',
};

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'ar' }];
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!['en', 'ar'].includes(locale)) {
    notFound();
  }

  // Enable static rendering (SSG/ISR) for i18n routing.
  setRequestLocale(locale);

  const messages = await getMessages();

  // Bilingual (LTR/RTL) — set dir based on locale
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body
        className={`${inter.variable} ${plexSans.variable} ${notoSerif.variable} storefront font-sans`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <CartProviderClient>
            <div className="mx-auto min-h-screen w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </CartProviderClient>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
