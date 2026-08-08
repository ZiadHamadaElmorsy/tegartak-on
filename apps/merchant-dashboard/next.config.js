const createNextIntlPlugin = require('next-intl/plugin');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Transpile the workspace database package (it ships TypeScript source).
  transpilePackages: ['@tegartkon/database'],
}

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');
module.exports = withNextIntl(nextConfig)
