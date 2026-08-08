---
name: Merchant & Muse
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#45474c'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#545f73'
  primary: '#091426'
  on-primary: '#ffffff'
  primary-container: '#1e293b'
  on-primary-container: '#8590a6'
  inverse-primary: '#bcc7de'
  secondary: '#605e58'
  on-secondary: '#ffffff'
  secondary-container: '#e3dfd7'
  on-secondary-container: '#65625c'
  tertiary: '#040057'
  on-tertiary: '#ffffff'
  tertiary-container: '#0d0093'
  on-tertiary-container: '#7f82ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e3fb'
  primary-fixed-dim: '#bcc7de'
  on-primary-fixed: '#111c2d'
  on-primary-fixed-variant: '#3c475a'
  secondary-fixed: '#e6e2da'
  secondary-fixed-dim: '#cac6be'
  on-secondary-fixed: '#1d1c17'
  on-secondary-fixed-variant: '#484741'
  tertiary-fixed: '#e1e0ff'
  tertiary-fixed-dim: '#c0c1ff'
  on-tertiary-fixed: '#07006c'
  on-tertiary-fixed-variant: '#2f2ebe'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Noto Serif
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-md:
    fontFamily: IBM Plex Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-max: 1440px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

The design system is a dual-natured architecture tailored for a high-end SaaS ecosystem. It balances the high-performance utility of a professional "command center" with the emotive, high-conversion atmosphere of a premium boutique.

### Merchant Dashboard: The Precision Engine
The dashboard follows a **Corporate / Modern** aesthetic with a lean toward **Minimalism**. It emphasizes structural clarity, density for data-heavy workflows, and a "submerged" UI where the interface stays out of the way of the merchant’s content. The emotional response is one of control, stability, and professional mastery.

### Storefront: The Curated Gallery
The storefront utilizes **Tonal Layers** and **Tactile** influences. It prioritizes white space, large imagery, and soft transitions to create a "boutique" feel. The design is product-forward, using warm neutrals to provide a sophisticated backdrop that complements diverse product categories without overwhelming them.

### Bi-directional Principles
The system is built for **Bilingual (LTR/RTL)** harmony. All layout logic uses logical properties (start/end) rather than physical directions (left/right). Components are designed to mirror gracefully, ensuring that visual weight and scanning patterns remain consistent across English and Arabic contexts.

## Colors

This system employs two distinct palettes to separate the "work" environment from the "shopping" environment.

### Dashboard Palette (Professional & Systematic)
- **Primary (Deep Indigo/Slate):** Used for navigation and primary actions to instill confidence.
- **Tertiary (Electric Indigo):** Used sparingly for highlighting active states or "Grow" features.
- **Neutrals:** A cool-toned gray scale (Slate) provides the foundation for data tables and sidebars.

### Storefront Palette (Warm & Human)
- **Backgrounds:** Soft beiges (`#FAF9F6`) and off-whites replace sterile dashboard grays to evoke a sense of physical space and texture.
- **Accents:** High-contrast "Ink" (`#1A1A1A`) for typography ensures readability and a premium editorial feel.
- **Flexible Brand System:** Merchants can inject a custom accent color, which is automatically tested against the "Ink" or "Warm BG" for AA accessibility.

### Semantic Colors
Success, error, and warning tokens are shared across both environments but adjusted in saturation: higher intensity in the dashboard for utility, and softer, more integrated tones in the storefront.

## Typography

The typographic strategy differentiates between the "Reader" (Storefront) and the "User" (Merchant).

### Dashboard Typography
Uses **IBM Plex Sans** for headings and **Inter** for body text. IBM Plex’s engineering-inspired terminals provide a technical, reliable feel for data entry, while Inter’s high x-height ensures legibility in dense tables.

### Storefront Typography
Introduces **Noto Serif** for display headlines to create a "boutique" editorial aesthetic. Body text remains in Inter or a refined sans-serif to ensure transaction flows (checkout, cart) are friction-free.

### Internationalization (Arabic)
For Arabic support, the system utilizes **IBM Plex Sans Arabic**. Font sizes are increased by 10-15% for Arabic scripts to maintain visual parity in legibility with English counterparts, as Arabic characters are often more intricate at small scales.

## Layout & Spacing

The layout philosophy shifts from a **Fixed Grid** (Dashboard) to a **Fluid, Content-Driven Grid** (Storefront).

### Dashboard Layout
- **Navigation:** A persistent 280px left sidebar (mirrored to the right for RTL).
- **Grid:** A strict 12-column system with 24px gutters. Content is housed in cards that align to the grid.
- **Density:** High density. Vertical spacing between form elements is kept at `stack-sm` (8px) to reduce scrolling during configuration tasks.

### Storefront Layout
- **Margins:** Generous 64px-80px side margins on desktop to center the eye on product photography.
- **Rhythm:** Uses an 8px base unit but prioritizes "whitespace as a luxury." Sections are separated by `stack-lg` (32px) or more to prevent a cluttered "discount store" appearance.
- **RTL Handling:** All horizontal spacing tokens (e.g., `padding-left`) are replaced with `padding-inline-start` to ensure seamless flipping without CSS overrides.

## Elevation & Depth

Visual hierarchy is managed through **Tonal Layers** in the dashboard and **Ambient Shadows** in the storefront.

### Dashboard Elevation
Depth is expressed through surface color rather than shadow. 
- **Level 0 (Background):** Neutral Slate-50.
- **Level 1 (Cards):** Pure White with a 1px Slate-200 border.
- **Level 2 (Modals/Popovers):** Pure White with a tight, 4px blur shadow to indicate focus.

### Storefront Elevation
Uses soft, tinted shadows to create a "tactile" feel. 
- Shadows are not pure black; they are tinted with the brand’s primary hue (e.g., a deep indigo tint) at 5-10% opacity.
- **Product Cards:** Feature a "lift on hover" effect where the shadow expands and softens, mimicking a physical object being picked up.
- **Glassmorphism:** Navigation bars on the storefront use a 12px backdrop blur with 80% opacity to maintain context of the vibrant product images scrolling beneath them.

## Shapes

The design system uses **Rounded (0.5rem / 8px)** as the base for a modern yet professional feel.

### Specific Shape Treatments
- **Dashboard Inputs:** Use the base 8px radius for a structured, "tool-like" appearance.
- **Storefront Product Images:** Utilize a larger `rounded-xl` (24px) treatment to soften the visual impact and create a high-end "editorial" look.
- **Unique Detail:** Buttons in the storefront use a "Squircle" approach—a slightly more organic rounding than a standard border-radius—to feel more bespoke and less like a standard SaaS template.
- **Status Pills:** Always use the `Pill-shaped` (3) radius to clearly distinguish them from interactive buttons.

## Components

### Buttons
- **Dashboard:** High-contrast, sharp labels, 40px height. Primary buttons use the Deep Indigo.
- **Storefront:** "Boutique" buttons with 48px-56px height, using the "Ink" color or brand accent. Hover states involve subtle letter-spacing shifts or background tint changes rather than aggressive color jumps.

### Product Cards (Storefront)
Designed as the "hero" of the storefront. They feature an aspect-ratio-locked image container, minimal metadata (title + price), and a "Quick Add" button that only appears on hover to reduce visual noise during browsing.

### Data Tables (Dashboard)
The core of the "Command Center." Features include:
- Fixed headers for long lists.
- Zebra striping using the `neutral` token at 50% opacity.
- Inline editing for inventory counts and prices.
- Logical "start" alignment for text and "end" alignment for numerical currency data.

### Form Fields
- **Labels:** Always persistent (never just placeholders) to aid memory during complex store setups.
- **States:** Focus states use a 2px offset ring in the `tertiary` (Electric Indigo) color to provide high visibility without distorting the field's footprint.

### RTL Considerations
- **Iconography:** Directional icons (arrows, chevrons) must flip. Progress bars fill from right to left.
- **Input Groups:** Add-ons (like currency symbols or search icons) swap sides relative to the text input.