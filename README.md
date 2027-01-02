# iTestEye

[![Live site](https://img.shields.io/badge/live-itesteye.com-1B5EBD)](https://itesteye.com/)

iTestEye is a browser-based optometry toolkit featuring a spectacle-to-contact-lens vertex distance converter, optical calculators, South African clinical references (HPCSA approved medicines, tariff codes, driver's licence standards), and a printable clinical letter maker.

**Live site:** https://itesteye.com/

## Pages & Features

### Spectacle ⇄ Contact Lens Converter (`index.html`)
- Bidirectional conversion: spectacle Rx to contact lens Rx and back
- Separate right-eye (OD) and left-eye (OS) inputs with ± steppers and keyboard navigation
- Adjustable vertex distance
- Meridian-based power rounding to 0.25 D and axis rounding to the nearest 10°
- Astigmatism classification and low-cylinder warnings
- Copyable results and live time/prayer strip
- Light and dark themes with persisted preference (`localStorage`)

### Optical Calculators (`tools.html`)
- **Rx transposition** — convert between plus and minus cylinder forms
- **Spherical equivalent** — OD/OS spherical equivalent calculation
- **Prism (Prentice's rule)** — prism from decentration or decentration for prescribed prism
- **Reading add** — near add estimate by age and working distance
- **Computer glasses** — intermediate power from reading add and viewing distances
- **Lens thickness estimator** — center/edge thickness from Rx, frame dimensions (A, DBL, ED), and PD

### Optometry Reference (`more.html`)
- **Driver's** — visual standards table for driving licences
- **Vision Charts** — acuity conversion tables
- **Rx Terms** — common prescription abbreviations and copyable symbols
- **WHO** — visual impairment classification
- **HPCSA CL Rule** — contact lens prescribing rule reference

### Clinical & Practice Pages
- **Tariff Codes (`codes.html`)** — searchable South African optometry tariff codes
- **Therapeutics (`therapeutics.html`)** — HPCSA approved medicines for optometrists
- **Letter Maker (`letter.html`)** — printable clinical letter utility with prescription clearing and print-ready layout
- **2027 AI Outlook (`outlook.html`)** — optometry AI exposure, job score, pay, and demand outlook report
- **About (`about.html`)** — profile card, social links (with brand-colored hover states), and contact modal
- **CV (`cv.html`)** — standalone printable curriculum vitae page

## Navigation & Theme

All 8 active pages share a consistent compact top navigation bar (`header.js`) with active-page highlighting and a **Material 3 Expressive** theme (`m3-expressive.css` and `m3-expressive.js`):
- Cerulean tonal light and dark palettes (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`)
- Device-aware dark mode (`prefers-color-scheme: dark`) with a synced manual toggle button (`ite_theme` in `localStorage`) across all 8 active pages
- Sliding active-tab indicator pill on tabbed pages (`tools.html`, `more.html`)
- Calm, non-jumping button and tab hover corner rounding with steady press states (no ripple flash)
- Animated result value updates and theme-toggle icon transition
- `@media (prefers-reduced-motion: reduce)` and `@media print` support

> **Cache note:** Shared theme assets are loaded with a version query string (`?v=18`, `header.js?v=1`) and `sw.js` uses versioned caching (`VERSION = 'v21'`). On every change, bump the displayed version in `#siteVersion` (`index.html`), bump `VERSION` in `sw.js`, and bump the `?v=` query parameter when editing `m3-expressive.css` or `m3-expressive.js`.

## How the Conversion Works

For each principal meridian:

- **Spectacle to contact lens:** `F′ = F ÷ (1 − d·F)`
- **Contact lens to spectacle:** `F = F′ ÷ (1 + d·F′)`

Where `F` is the dioptric power and `d` is the vertex distance in metres.

The cylinder is computed as the difference between the two converted meridians.

> **Medical notice:** iTestEye is intended for quick educational and clinical workflow support, not as a replacement for professional judgment. Always verify calculations against clinical judgment and manufacturer-available lens parameters.

## Project Structure

```text
.
├── index.html          # Spectacle ⇄ Contact Lens Converter (v6.3)
├── tools.html          # Optical calculators suite
├── more.html           # Clinical reference & resources (tabs)
├── codes.html          # Optometry tariff codes
├── therapeutics.html   # HPCSA approved medicines
├── letter.html         # Printable clinical letter maker
├── outlook.html        # 2027 Optometrists AI & job outlook report
├── about.html          # Profile, social links, and contact modal
├── cv.html             # Printable CV page
├── header.js           # Shared top navigation bar across active pages
├── m3-expressive.css   # Shared Material 3 Expressive theme overrides
├── m3-expressive.js    # Shared motion/feedback helpers
├── load.js             # External footer loader & background positioning
├── footer.js           # Footer script
├── sw.js               # Service worker (versioned runtime/core cache)
├── manifest.webmanifest
├── CNAME               # Custom domain: itesteye.com
├── css/                # Additional stylesheets
├── img/                # Image assets
├── fav/                # Favicons and web manifest
├── public/             # Static public assets
├── src/                # React/Vite entry files
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── tsconfig.json
└── vite.config.ts      # Copies root HTML & static assets into dist/ on build
```

## Local Development

```bash
npm install
npm run dev       # Start Vite dev server on http://localhost:3000
npm run lint      # Type-check with tsc --noEmit
npm run build     # Build production output into dist/
npm run preview   # Preview the built dist/ folder locally
```