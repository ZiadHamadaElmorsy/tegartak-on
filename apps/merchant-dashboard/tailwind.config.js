/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Custom spacing based on 4px unit
      spacing: {
        px: '1px',
        0.5: '2px',
        1: '4px',
        1.5: '6px',
        2: '8px',
        2.5: '10px',
        3: '12px',
        3.5: '14px',
        4: '16px',
        5: '20px',
        6: '24px',
        7: '28px',
        8: '32px',
        9: '36px',
        10: '40px',
        11: '44px',
        12: '48px',
        13: '52px',
        14: '56px',
        16: '64px',
        18: '72px',
        20: '80px',
      },
      // Custom rounded values per DESIGN.md shapes
      borderRadius: {
        sm: '0.25rem',
        DEFAULT: '0.5rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
        '2xl': '2rem',
        full: '9999px',
      },
      // Dashboard Slate palette (Merchant mode) - from DESIGN.md colors block + Material tokens
      colors: {
        // Neutral surfaces (cool Slate scale)
        surface: '#f7f9fb',
        'surface-dim': '#d8dadc',
        'surface-bright': '#f7f9fb',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f2f4f6',
        'surface-container': '#eceef0',
        'surface-container-high': '#e6e8ea',
        'surface-container-highest': '#e0e3e5',
        'on-surface': '#191c1e',
        'on-surface-variant': '#45474c',
        'inverse-surface': '#2d3133',
        'inverse-on-surface': '#eff1f3',
        outline: '#75777d',
        'outline-variant': '#c5c6cd',
        'surface-tint': '#545f73',
        background: '#f7f9fb',
        'on-background': '#191c1e',
        'surface-variant': '#e0e3e5',
        // Default border color used by the `border-border` utility
        border: '#e0e3e5',
        input: '#c5c6cd',
        ring: '#040057',
        foreground: '#191c1e',
        card: '#ffffff',
        'card-foreground': '#191c1e',
        popover: '#ffffff',
        'popover-foreground': '#191c1e',
        muted: '#eceef0',
        'muted-foreground': '#45474c',
        accent: '#eceef0',
        'accent-foreground': '#191c1e',
        destructive: '#ba1a1a',
        'destructive-foreground': '#ffffff',
        'primary-foreground': '#ffffff',
        'secondary-foreground': '#ffffff',

        // Primary (Deep Indigo/Slate) - dashboard navigation & primary actions
        primary: '#091426',
        'on-primary': '#ffffff',
        'primary-container': '#1e293b',
        'on-primary-container': '#8590a6',
        'inverse-primary': '#bcc7de',
        'primary-fixed': '#d8e3fb',
        'primary-fixed-dim': '#bcc7de',
        'on-primary-fixed': '#111c2d',
        'on-primary-fixed-variant': '#3c475a',

        // Secondary (Warm Gray)
        secondary: '#605e58',
        'on-secondary': '#ffffff',
        'secondary-container': '#e3dfd7',
        'on-secondary-container': '#65625c',
        'secondary-fixed': '#e6e2da',
        'secondary-fixed-dim': '#cac6be',
        'on-secondary-fixed': '#1d1c17',
        'on-secondary-fixed-variant': '#484741',

        // Tertiary (Electric Indigo) - active states / Grow features
        tertiary: '#040057',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#0d0093',
        'on-tertiary-container': '#7f82ff',
        'tertiary-fixed': '#e1e0ff',
        'tertiary-fixed-dim': '#c0c1ff',
        'on-tertiary-fixed': '#07006c',
        'on-tertiary-fixed-variant': '#2f2ebe',

        // Error
        error: '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',

        // Storefront Warm palette (Storefront mode)
        storefront: {
          bg: '#FAF9F6',
          ink: '#1A1A1A',
          'warm-bg': '#FAF9F6',
          surface: '#FFFFFF',
          'surface-muted': '#F1EDE7',
          'primary': '#2456E6',
          'primary-soft': 'rgba(36, 86, 230, 0.08)',
          'tinted-shadow': 'rgba(9, 20, 38, 0.08)',
        },
      },
      // Custom font families per DESIGN.md typography
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'plex-sans': ['IBM Plex Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'plex-sans-arabic': ['IBM Plex Sans Arabic', 'IBM Plex Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Noto Serif', 'ui-serif', 'Georgia', 'serif'],
      },
      // Typography scale per DESIGN.md (Display, Headline, Body, Label)
      fontSize: {
        'display-lg': ['48px', { lineHeight: '56px', fontWeight: '600', letterSpacing: '-0.02em' }],
        'display-lg-mobile': ['32px', { lineHeight: '40px', fontWeight: '600' }],
        'headline-md': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '500', letterSpacing: '0.05em' }],
      },
      // Custom shadows per DESIGN.md elevation
      boxShadow: {
        // Dashboard level 2: tight 4px blur modal shadow
        'modal': '0 2px 8px rgba(9, 20, 38, 0.04)',
        // Storefront ambient tinted shadows
        'tinted-sm': '0 2px 8px rgba(9, 20, 38, 0.05)',
        'tinted': '0 4px 16px rgba(9, 20, 38, 0.08)',
        'tinted-lg': '0 8px 32px rgba(9, 20, 38, 0.10)',
      },
      // Backdrop blur for glassmorphism (storefront nav)
      backdropBlur: {
        'nav': '12px',
      },
      maxWidth: {
        container: '1440px',
      },
    },
  },
  plugins: [],
}
