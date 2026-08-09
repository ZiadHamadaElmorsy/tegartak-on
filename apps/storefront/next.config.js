const createNextIntlPlugin = require('next-intl/plugin');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@tegartkon/database'],
  images: {
    domains: ['localhost'],
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // ISR configuration
  experimental: {
    workerThreads: false,
  },
}

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');
module.exports = withNextIntl(nextConfig)
