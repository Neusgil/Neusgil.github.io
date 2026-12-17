import './scss/main.scss';
import { createCanvasEngine } from './js/canvasEngine.js';
import { createI18nManager } from './js/i18nManager.js';
import { initCoverController } from './js/coverController.js';
import { initReliefSpotlight } from './js/reliefSpotlight.js';
import { createProjectsGallery } from './js/projectsGallery.js';

const viewCover = document.getElementById('view-cover');
const viewHome = document.getElementById('view-home');

const canvasEngine = createCanvasEngine({
  coverCanvas: document.getElementById('cover-canvas'),
  heroCanvas: document.getElementById('hero-canvas'),
  starHub: document.getElementById('star-hub'),
  viewCover,
  viewHome,
});

let gallery = null;

const i18n = createI18nManager(() => {
  if (gallery) gallery.refreshLanguage();
});

gallery = createProjectsGallery({
  gridEl: document.getElementById('monolith-grid'),
  detailEl: document.getElementById('project-detail'),
  i18n,
});

initCoverController({
  viewCover,
  viewHome,
  curtain: document.getElementById('curtain'),
  replayBtn: document.getElementById('btn-replay-cover'),
  enterBtn: document.getElementById('btn-enter-portfolio'),
  skipBtn: document.getElementById('btn-skip-cover'),
  homeLogoBtn: document.getElementById('home-logo-btn'),
  watchAgainBtn: document.getElementById('btn-watch-cover-again'),
  copyEmailBtn: document.getElementById('btn-copy-email'),
  copyEmailLabel: document.getElementById('copy-email-label'),
  canvasEngine,
  i18n,
});

initReliefSpotlight(
  document.getElementById('about'),
  document.getElementById('relief-img')
);

const footerCopyBtn = document.getElementById('btn-footer-copy-email');
const footerCopyLabel = document.getElementById('footer-copy-email-label');
if (footerCopyBtn && footerCopyLabel) {
  footerCopyBtn.addEventListener('click', () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('neussandra@outlook.com').catch(() => {});
    }
    footerCopyLabel.textContent = i18n.t('copied');
    setTimeout(() => {
      footerCopyLabel.textContent = 'neussandra@outlook.com';
    }, 1800);
  });
}
