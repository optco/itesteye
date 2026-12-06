# iTestEye

[![Live site](https://img.shields.io/badge/live-itesteye.com-2b6cff)](https://itesteye.com/)

iTestEye is a browser-based optometry utility for converting spectacle prescriptions to contact lens prescriptions and back again using vertex-distance compensation.

**Live site:** https://itesteye.com/

## Features

- Spectacle-to-contact-lens conversion
- Contact-lens-to-spectacle conversion
- Right-eye (OD) and left-eye (OS) inputs
- Adjustable vertex distance
- Power rounding to 0.25 D
- Axis rounding to the nearest 10 degrees
- Astigmatism classification
- Warnings for very low cylinder powers
- Copyable results
- Responsive interface with light and dark themes
- Plus/minus steppers and keyboard navigation

## How the conversion works

For each principal meridian:

- **Spectacle to contact lens:** `F′ = F ÷ (1 − d·F)`
- **Contact lens to spectacle:** `F = F′ ÷ (1 + d·F′)`

Where `F` is the dioptric power and `d` is the vertex distance in metres.

The tool calculates the cylinder as the difference between the two converted meridians. It is intended for quick educational and clinical workflow support, not as a replacement for professional judgment.

> **Medical notice:** Always verify calculations against clinical judgment and the contact-lens manufacturer's available parameters.

## Project structure

```text
.
├── index.html          # Static calculator page and core JavaScript implementation
├── about.html          # About page
├── more.html           # Additional tools/navigation
├── calc.html           # Calculator page
├── cv.html             # CV/letter utility
├── invoice.html        # Invoice utility
├── letter.html         # Letter maker
├── poster.html         # Poster maker
├── src/                # React/Vite implementation
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── css/                # Shared styles
├── img/                # Images
├── fav/                # Favicons
├── apps/               # Downloadable assets and utilities
├── manifest.webmanifest
├── sw.js               # Service worker
├── package.json
├── vite.config.ts
└── CNAME               # Custom domain: itesteye.com