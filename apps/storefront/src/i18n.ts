import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ requestLocale }) => {
  // Backwards-compatible fallback while locale is still provided to the
  // request. See https://next-intl.dev/blog/next-intl-3-22
  const locale = (await requestLocale) ?? 'en';

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
