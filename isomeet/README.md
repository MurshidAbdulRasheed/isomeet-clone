# ISO Meet — Clone

A high-fidelity static clone of [isomeet.com](https://www.isomeet.com), the all-in-one platform for creative professionals to connect, collaborate, and hire talent. This project serves the original Webflow-exported HTML with all assets hosted locally via a Vite dev server.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running Locally](#running-locally)
- [Project Structure](#project-structure)
- [Architecture Overview](#architecture-overview)
- [Asset Pipeline](#asset-pipeline)
- [Third-Party Dependencies](#third-party-dependencies)
- [Build & Deployment](#build--deployment)
- [Customisation Guide](#customisation-guide)
- [Known Limitations](#known-limitations)

---

## Quick Start

```bash
git clone https://github.com/MurshidAbdulRasheed/isomeet-clone.git
cd isomeet-clone/isomeet
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | ≥ 18.x | [nodejs.org](https://nodejs.org) |
| npm | ≥ 9.x | Bundled with Node.js |
| Git | any | For cloning the repo |

No database, backend server, or environment variables are required. This is a fully static project.

---

## Installation

```bash
# 1. Clone the repository
git clone https://github.com/MurshidAbdulRasheed/isomeet-clone.git

# 2. Navigate into the project directory
cd isomeet-clone/isomeet

# 3. Install dependencies (only Vite is needed)
npm install
```

---

## Running Locally

### Development server (with hot reload)

```bash
npm run dev
```

Starts Vite's dev server at `http://localhost:5173`. The server is bound to `0.0.0.0` so it is also accessible on your local network via your machine's IP address.

### Production preview

```bash
npm run build
npm run preview
```

`npm run build` copies all static assets into `dist/`. `npm run preview` serves the built output at `http://localhost:4173`.

### Changing the default port

Edit `vite.config.js`:

```js
server: {
  port: 3000, // change to any available port
  host: true,
}
```

Or pass a flag at runtime:

```bash
npm run dev -- --port 3000
```

---

## Project Structure

```
isomeet/
├── index.html              # Main HTML page (adapted from Webflow export)
├── vite.config.js          # Vite configuration
├── package.json
├── package-lock.json
└── public/                 # Static assets — served at the root URL path
    ├── css/
    │   ├── iso-meet.webflow.shared.a00d2d7bc.min.css           # Global Webflow base styles
    │   └── iso-meet.webflow.6900c655960f0d76825aecc1-...css    # Page-specific Webflow styles
    ├── js/
    │   └── webflow.253f771d.52430873dda4509b.js                # Webflow interactions runtime
    ├── fonts/
    │   ├── InstrumentSans-Regular.woff2
    │   ├── InstrumentSans-Medium.woff2
    │   ├── InstrumentSerif-Italic.woff2
    │   ├── InstrumentSerif-Italic.ttf
    │   └── InstrumentSerif-Regular.ttf
    └── images/
        ├── *_hero-slide-*.avif     # Hero section carousel images (5 slides × 2 images)
        ├── *_cta-img-*.avif        # Call-to-action section images
        ├── *_f-card-*.avif         # Feature card images
        ├── *.avif                  # Talent category images (models, photographers, etc.)
        ├── bg-gradient.avif        # Background gradient asset
        ├── BG.jpg                  # Background photo
        ├── menu-icon.svg           # Mobile nav hamburger icon
        ├── menu-close-icon.svg     # Mobile nav close icon
        ├── iso_meet_favicon.png    # Browser tab favicon
        ├── iso_meet_webclip.png    # Apple touch icon
        └── iso_meet_open_graph-min.png  # Social sharing OG image
```

---

## Architecture Overview

### Why Vite with no framework?

The original isomeet.com is a **Webflow** site. Webflow exports a self-contained HTML file that relies on:

- Its own CSS class system (not Tailwind, not BEM — Webflow's internal naming)
- The Webflow JS runtime for interactions (scroll triggers, nav toggles, animations)
- Swiper.js for carousels
- Lenis for smooth scrolling

Re-implementing all Webflow interactions in React would require reverse-engineering ~5,000 lines of minified JS. Instead, the original HTML is served directly and Vite is used purely as a **static file server with hot reload**.

### Request flow

```
Browser → Vite Dev Server (port 5173)
           ├── GET /           → serves index.html
           ├── GET /css/*.css  → serves from public/css/
           ├── GET /js/*.js    → serves from public/js/
           ├── GET /fonts/*    → serves from public/fonts/
           └── GET /images/*   → serves from public/images/

External CDN requests (from index.html):
  ├── https://cdn.jsdelivr.net/npm/swiper@11/    → Swiper carousel library
  ├── https://unpkg.com/lenis@1.2.3/             → Smooth scroll library
  ├── https://d3e54v103j8qbb.cloudfront.net/     → jQuery 3.5.1 (Webflow dependency)
  └── https://fonts.googleapis.com/              → Google Fonts fallback
```

### How asset paths were fixed

The site was scraped with a tool that saved external URLs as relative paths (e.g. `../cdn.prod.website-files.com/...`). A Python script rewrote all paths:

| Original scraped path | Replaced with |
|---|---|
| `../cdn.prod.website-files.com/.../css/` | `/css/` |
| `../cdn.prod.website-files.com/.../js/` | `/js/` |
| `../cdn.prod.website-files.com/.../` | `/images/` |
| `../cdn.jsdelivr.net/...` | `https://cdn.jsdelivr.net/...` |
| `../fonts.googleapis.com/...` | `https://fonts.googleapis.com/...` |

---

## Asset Pipeline

All assets under `public/` are served as-is by Vite at the root path. Vite does **not** process, hash, or bundle them — they are passed through verbatim.

### Image formats

Images are in **AVIF** format (next-gen, ~50% smaller than WebP). All modern browsers support AVIF. If you need wider compatibility, convert to WebP or JPEG using:

```bash
# Convert all avif to webp (requires libvips / sharp)
for f in public/images/*.avif; do
  npx sharp-cli --input "$f" --output "${f%.avif}.webp"
done
```

### Fonts

Two typefaces are self-hosted in `public/fonts/`:

| Family | Weights/Styles | Format |
|--------|---------------|--------|
| Instrument Sans | Regular, Medium | woff2 |
| Instrument Serif | Regular, Italic | woff2 + ttf |

These are referenced in the Webflow shared CSS (`/css/iso-meet.webflow.shared.*.min.css`) via `@font-face` declarations. No additional configuration is needed.

---

## Third-Party Dependencies

All runtime dependencies are loaded from CDN inside `index.html`. No npm packages are shipped to the browser.

| Library | Version | Purpose | CDN |
|---------|---------|---------|-----|
| Swiper | 11 | Hero carousel & other sliders | jsdelivr.net |
| Lenis | 1.2.3 | Smooth scroll behaviour | unpkg.com |
| jQuery | 3.5.1 | Webflow runtime dependency | Cloudfront (Webflow CDN) |
| Webflow JS | bundled | Interactions, nav, animations | self-hosted in `/js/` |

### Webflow runtime

`public/js/webflow.253f771d.52430873dda4509b.js` is the Webflow interactions engine. It handles:

- Responsive navbar collapse/expand
- Scroll-triggered animations
- Form submission states (success/error messages)
- Lenis smooth scroll integration

This file is minified and should not be edited directly. If you need to override a Webflow interaction, add a `<script>` tag at the bottom of `index.html` after the Webflow script loads.

---

## Build & Deployment

### Static build

```bash
npm run build
```

Output is written to `dist/`. The `dist/` folder is fully self-contained and can be deployed to any static host.

### Deployment targets

**Netlify**
```bash
# Drop the dist/ folder in Netlify's UI, or:
netlify deploy --dir=dist --prod
```

**Vercel**
```bash
vercel --prod
```
Set the output directory to `isomeet/dist` in Vercel project settings.

**GitHub Pages**
```bash
npm run build
# Push dist/ to gh-pages branch
npx gh-pages -d dist
```

**Nginx / any static server**
```nginx
server {
    listen 80;
    root /var/www/isomeet/dist;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## Customisation Guide

### Changing text content

All page copy is in `index.html`. Search for the text you want to change and edit in place. The file is minified (single line) — use your editor's find-and-replace or a formatter first:

```bash
# Pretty-print for easier editing
npx prettier --write index.html
```

### Replacing images

1. Add your image to `public/images/`
2. In `index.html`, find the `<img src="/images/old-filename.avif">` tag
3. Replace the `src` value with `/images/your-new-image.ext`

### Changing colours / typography

Styles live in the two CSS files under `public/css/`. They are minified — pretty-print before editing:

```bash
npx prettier --write "public/css/*.css"
```

Key CSS custom properties (search in the shared CSS file):

```css
/* Primary brand colour (black) */
color: #000000;

/* Accent / badge background */
background: #f5f5f5;
```

### Adding a new page section

1. Open `index.html`
2. Locate the section you want to insert after (search for its class, e.g. `class="hero-section"`)
3. Insert standard HTML. Webflow utility classes like `w-embed`, `container`, `w-nav` are defined in the CSS files and can be reused.

### Modifying the waitlist form

The form posts to Mailchimp:

```html
action="https://isomeet.us20.list-manage.com/subscribe/post?u=...&id=..."
```

To point it at your own Mailchimp list:
1. Log in to Mailchimp → Audience → Signup forms → Embedded forms
2. Copy your `action` URL
3. Replace the `action` attribute value in `index.html`

---

## Known Limitations

| Limitation | Detail |
|---|---|
| Mailchimp form | The form submits to the original ISO Meet Mailchimp account. Submissions will go to their list unless you swap the action URL. |
| Google Analytics | The GA4 tag (`G-DZTB4Y20T4`) belongs to ISO Meet. Remove or replace it in `index.html`. |
| Webflow JS is minified | Interactions cannot be easily customised without rewriting them from scratch. |
| No routing | This is a single-page static site. There are no additional routes. |
| AVIF support | AVIF images require a modern browser (Chrome 85+, Firefox 93+, Safari 16+). |
| CDN dependencies | Swiper, Lenis, and jQuery are loaded from external CDNs. Offline use requires downloading and self-hosting these. |

---

## License

This repository is a **reference clone** for educational and development purposes. All original design, content, and branding belong to [ISO Meet](https://www.isomeet.com) / 6 Superb Studios. Do not use this clone for commercial purposes or deploy it publicly as a replacement for the original site.
