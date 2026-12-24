export const PROJECTS = [
  {
    id: 'co-wecan-lab',
    num: '01',
    name: 'CO-WECAN.LAB',
    image: './images/project-co-wecan-lab.webp',
    width: 960,
    height: 540,
    liveUrl: 'https://neusgil.dev/CO-WECAN.LAB/',
    codeUrl: 'https://github.com/Neusgil/CO-WECAN.LAB',
    tags: ['HTML5', 'Sass 7-1', 'JS ES6+', 'Vite', 'WCAG 2.2 AA', 'SEO'],
    emblem: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M22 20L10 32l12 12M42 20l12 12-12 12M36 16l-8 32" stroke="#5eb2c7" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    es: {
      kicker: 'Proyecto Estrella · Diseño Propio · 17 Vistas',
      alt: 'Captura de pantalla del proyecto CO-WECAN.LAB, academia web multipágina diseñada y programada por Neus Gil',
      challenge:
        'Diseñar y construir desde cero (sin plantilla ni Figma externo) una academia web multipágina completa, escalable y accesible.',
      decisions:
        'Arquitectura Sass 7-1 modular, nomenclatura BEM, JavaScript ES6+ dividido por responsabilidades, navegación accesible por teclado (WCAG 2.2 AA) y metadatos de SEO técnico.',
      outcome:
        '17 vistas coherentes desplegadas en GitHub Pages con Vite, demostrando capacidad para conceptualizar y entregar un producto Frontend completo.',
    },
    en: {
      kicker: 'Flagship · Original Self-Design · 17 Views',
      alt: 'Screenshot of CO-WECAN.LAB, a multi-page web academy designed and built by Neus Gil',
      challenge:
        'Design and build a complete multi-page web academy from scratch without external templates or Figma mockups.',
      decisions:
        'Modular Sass 7-1 architecture, BEM naming, modular ES6+ JavaScript, WCAG 2.2 AA keyboard accessibility, and technical SEO metadata.',
      outcome:
        '17 cohesive views deployed live on GitHub Pages via Vite, proving end-to-end Frontend design and delivery.',
    },
  },
  {
    id: 'couple-game',
    num: '02',
    name: 'COUPLE GAME',
    image: './images/project-couple-game.webp',
    width: 910,
    height: 640,
    liveUrl: 'https://neusgil.dev/couple-game/',
    codeUrl: 'https://github.com/Neusgil/couple-game',
    tags: ['HTML5', 'Sass (BEM)', 'Vanilla JS', 'Drag & Drop', 'Vite'],
    emblem: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="12" y="12" width="16" height="16" rx="4" fill="#e08250"/><rect x="36" y="12" width="16" height="16" rx="4" stroke="#5eb2c7" stroke-width="2.5"/><rect x="12" y="36" width="16" height="16" rx="4" stroke="#d3bc96" stroke-width="2.5"/><rect x="36" y="36" width="16" height="16" rx="4" fill="#5eb2c7"/></svg>`,
    es: {
      kicker: 'Lógica Interactiva · Vanilla JavaScript · Drag & Drop',
      alt: 'Captura de pantalla del juego de memoria interactivo Couple Game con 30 fichas y temporizador',
      challenge:
        'Crear un juego de memoria de 30 fichas (15 parejas) con interacción fluida, temporizador y reinicio instantáneo sin librerías externas.',
      decisions:
        'Gestión de estado y barajado aleatorio en Vanilla JS, API nativa de Drag & Drop, eventos delegados del DOM y estilos modulares en Sass (BEM).',
      outcome:
        'Juego ligero y fluido con conteo en tiempo real y reinicio limpio sin recargar la página.',
    },
    en: {
      kicker: 'Interactive Logic · Vanilla JavaScript · Drag & Drop',
      alt: 'Screenshot of Couple Game interactive 30-tile memory game with live timer',
      challenge:
        'Build a 30-tile (15-pair) memory game with smooth interaction, live timer, and instant restart using zero external libraries.',
      decisions:
        'Vanilla JS state management & random shuffling, native Drag & Drop API, DOM event handling, and Sass (BEM) styling.',
      outcome:
        'Lightweight, responsive browser game with real-time pair tracking and zero-reload reset.',
    },
  },
  {
    id: 'skilled-elearning',
    num: '03',
    name: 'SKILLED E-LEARNING',
    image: './images/project-elearning.webp',
    width: 960,
    height: 570,
    liveUrl: 'https://neusgil.dev/elearning-landing-page-responsive/',
    codeUrl: 'https://github.com/Neusgil/elearning-landing-page-responsive',
    tags: ['HTML5', 'Sass (BEM)', 'CSS Grid', '320px–1680px+', 'Vite'],
    emblem: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="18" stroke="#e08250" stroke-width="2.5"/><path d="M24 34l6 6 12-14" stroke="#d3bc96" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    es: {
      kicker: 'Refactorización Responsive · 320px a 1680px+ · Figma',
      alt: 'Captura de pantalla de Skilled E-Learning Landing Page responsive',
      challenge:
        'Corregir desbordamientos y cortes en resoluciones intermedias (1024px–1440px) manteniendo fidelidad exacta al diseño Figma original.',
      decisions:
        'Contenedor fluido compartido (max-width: 1110px), breakpoint dedicado de portátil (1024px), tarjetas en CSS Grid e insignias flotantes ("Members 29k" / "Course hours 1,451") siempre visibles.',
      outcome:
        'Verificado visualmente en 6 resoluciones (375px a 1680px) con 0 scroll horizontal y rutas Vite relativas estables.',
    },
    en: {
      kicker: 'Responsive Refactor · 320px to 1680px+ · Figma',
      alt: 'Screenshot of responsive Skilled E-Learning Landing Page',
      challenge:
        'Eliminate layout overflows and cropped badges across intermediate laptop widths while preserving strict fidelity to the Figma spec.',
      decisions:
        'Shared fluid container (max-width: 1110px), dedicated 1024px laptop breakpoint, CSS Grid cards, and always-visible floating stat badges ("29k" / "1,451").',
      outcome:
        'Visually audited across 6 viewports (375px–1680px) with zero horizontal overflow and clean relative Vite assets.',
    },
  },
  {
    id: 'modern-art-gallery',
    num: '04',
    name: 'MODERN ART GALLERY',
    image: './images/project-modern-art-gallery.webp',
    width: 960,
    height: 595,
    liveUrl: 'https://neusgil.dev/modern-art-gallery-project-2page/',
    codeUrl: 'https://github.com/Neusgil/modern-art-gallery-project-2page',
    tags: ['HTML5', 'Sass', 'Mobile-First', '2 Pages', 'Vite'],
    emblem: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="12" y="14" width="18" height="36" fill="#d3bc96" fill-opacity="0.25" stroke="#d3bc96" stroke-width="2.5"/><rect x="34" y="14" width="18" height="22" stroke="#e08250" stroke-width="2.5"/><line x1="34" y1="46" x2="52" y2="46" stroke="#5eb2c7" stroke-width="3"/></svg>`,
    es: {
      kicker: 'Web Multipágina · Mobile-First · Figma Editorial',
      alt: 'Captura de pantalla de Modern Art Gallery, sitio web multipágina maquetado Mobile-First',
      challenge:
        'Trasladar una composición editorial asimétrica de museo (con página de ubicación) a móvil, tablet y escritorio sin perder proporción tipográfica.',
      decisions:
        'Enfoque Mobile-First con Sass, grids asimétricos en escritorio, botones compuestos con hover sincronizado y build multipágina configurado con Vite.',
      outcome:
        'Dos vistas navegables fieles al diseño original desplegadas en vivo con activos optimizados.',
    },
    en: {
      kicker: 'Multi-Page Website · Mobile-First · Editorial Figma',
      alt: 'Screenshot of Modern Art Gallery two-page Mobile-First website',
      challenge:
        'Translate an asymmetric editorial museum layout (plus dedicated location page) smoothly across mobile, tablet, and desktop.',
      decisions:
        'Mobile-First Sass architecture, asymmetric CSS Grid compositions on desktop, compound interactive CTA buttons, and multi-page Vite build.',
      outcome:
        'Two seamless navigable views faithful to the original art direction, live on GitHub Pages.',
    },
  },
];
