# Neus Gil — Personal Portfolio

Personal Frontend Developer portfolio of **Neus Gil** (`https://neusgil.dev/`), built with **Vite**, **Sass (7-1 architecture & BEM)**, and modular **ES6+ JavaScript**.

## Highlights

- **Open Minimalist Cover:** Recruiter-first instant identity & one-click contact links (`contact@neusgil.dev`, LinkedIn, GitHub), paired with a 60fps Canvas 3D torus and a 3.6 s architectural snowflake supernova finale. Uses `sessionStorage` so returning visitors enter straight into the Home.
- **Sculptural Bas-Relief About Section:** Monochrome petrol bas-relief portrait seamlessly blended into `#00242F` with responsive WebP `<picture>`, balanced hover awakening, interactive ambient spotlight, and WCAG 2.2 AA readability scrim.
- **Selected Work & Technical Case Studies:** 4 expanding monolith cards revealing real project screenshots and structured 3-step technical case studies (*Challenge · Technical Decisions · Outcome*).
- **Bilingual ES / EN (`i18n`):** Instant language toggle with `localStorage` persistence and browser language detection.
- **Accessibility & Technical SEO:** Semantic landmarks, skip-link, keyboard tablist navigation, `prefers-reduced-motion` support, Open Graph metadata, and JSON-LD `Person` schema.

## Project Architecture (Sass 7-1 & Modular ES6+)

```text
├── .github/workflows/deploy.yml   # Auto-deploy to GitHub Pages on push to main
├── public/
│   ├── CNAME                      # Custom domain (neusgil.dev)
│   ├── favicon.svg                # Version A Architectural Snowflake favicon
│   └── images/                    # Optimized WebP portrait & project previews
├── src/
│   ├── main.js
│   ├── data/
│   │   ├── i18n.js                # ES / EN dictionary
│   │   └── projects.js            # Curated projects + technical case studies
│   ├── js/
│   │   ├── canvasEngine.js        # 60fps 3D torus + star supernova explosion
│   │   ├── coverController.js     # Cover transitions, scroll/Enter & sessionStorage
│   │   ├── i18nManager.js         # Language switcher
│   │   ├── projectsGallery.js     # Expanding monoliths + case-study panel
│   │   └── reliefSpotlight.js     # About spotlight & subtle parallax
│   └── scss/                      # Sass 7-1 (abstracts, base, layout, components, sections)
├── index.html
├── package.json
└── vite.config.js
```

## Run Locally in Visual Studio Code

```bash
git clone https://github.com/Neusgil/Neusgil.github.io.git
cd Neusgil.github.io
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

Every `git push` to `main` automatically rebuilds and publishes to **https://neusgil.dev/** via GitHub Actions.
