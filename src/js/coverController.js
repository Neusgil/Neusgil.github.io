const SESSION_SEEN_KEY = 'neusgil_cover_seen';

export function initCoverController({
  viewCover,
  viewHome,
  curtain,
  replayBtn,
  enterBtn,
  skipBtn,
  homeLogoBtn,
  watchAgainBtn,
  copyEmailBtn,
  copyEmailLabel,
  canvasEngine,
  i18n,
}) {
  let transitioning = false;
  const mainContent = document.getElementById('main-content');
  const skipLink = document.querySelector('.skip-link');

  canvasEngine.setOnSequenceComplete(() => {
    replayBtn.classList.add('cover__replay--visible');
  });

  function replayCover() {
    replayBtn.classList.remove('cover__replay--visible');
    viewCover.classList.remove('cover--playing');
    void viewCover.offsetWidth;
    canvasEngine.resetCoverSequence();
    viewCover.classList.add('cover--playing');
  }

  function showHomeImmediate({ focusMain = false } = {}) {
    viewCover.classList.add('is-hidden');
    viewHome.classList.remove('is-hidden');
    canvasEngine.resize();
    if (focusMain && mainContent) {
      mainContent.focus({ preventScroll: true });
    }
  }

  function transitionTo(target, { withBurst = false } = {}) {
    if (transitioning) return;
    transitioning = true;

    if (target === 'home') {
      sessionStorage.setItem(SESSION_SEEN_KEY, '1');
    }

    if (withBurst && !viewCover.classList.contains('is-hidden')) {
      canvasEngine.triggerStarExplosion();
    }

    const burstDelay = withBurst ? 240 : 0;

    setTimeout(() => {
      curtain.classList.add('curtain--active');
      requestAnimationFrame(() => curtain.classList.add('curtain--closed'));

      setTimeout(() => {
        viewCover.classList.toggle('is-hidden', target !== 'cover');
        viewHome.classList.toggle('is-hidden', target !== 'home');
        canvasEngine.resize();

        if (target === 'cover') {
          replayCover();
          viewCover.focus({ preventScroll: true });
        } else if (mainContent) {
          mainContent.focus({ preventScroll: true });
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
        curtain.classList.remove('curtain--closed');

        setTimeout(() => {
          curtain.classList.remove('curtain--active');
          transitioning = false;
        }, 600);
      }, 420);
    }, burstDelay);
  }

  // WCAG 2.4.1: Skip-link works reliably even when triggered while on the Cover
  if (skipLink) {
    skipLink.addEventListener('click', (e) => {
      if (!viewCover.classList.contains('is-hidden')) {
        e.preventDefault();
        sessionStorage.setItem(SESSION_SEEN_KEY, '1');
        showHomeImmediate({ focusMain: true });
        if (mainContent) mainContent.scrollIntoView({ behavior: 'instant' });
      }
    });
  }

  // Returning within the same session (or arriving via #home / #about / #work / #contact) goes straight to Home
  const hasHashTarget = ['#home', '#about', '#work', '#contact'].includes(window.location.hash);
  if (hasHashTarget || sessionStorage.getItem(SESSION_SEEN_KEY) === '1') {
    showHomeImmediate();
    if (hasHashTarget && window.location.hash !== '#home') {
      requestAnimationFrame(() => {
        const targetEl = document.querySelector(window.location.hash);
        if (targetEl) targetEl.scrollIntoView({ behavior: 'instant' });
      });
    }
  }

  enterBtn.addEventListener('click', () => transitionTo('home', { withBurst: true }));
  skipBtn.addEventListener('click', () => transitionTo('home', { withBurst: false }));
  replayBtn.addEventListener('click', replayCover);
  homeLogoBtn.addEventListener('click', () => transitionTo('cover'));
  watchAgainBtn.addEventListener('click', () => transitionTo('cover'));

  // Friction-free scroll-down or Enter key entry from Cover
  window.addEventListener(
    'wheel',
    (e) => {
      if (!viewCover.classList.contains('is-hidden') && e.deltaY > 45) {
        transitionTo('home', { withBurst: true });
      }
    },
    { passive: true }
  );

  window.addEventListener('keydown', (e) => {
    if (
      e.key === 'Enter' &&
      !viewCover.classList.contains('is-hidden') &&
      !['BUTTON', 'A'].includes(document.activeElement?.tagName)
    ) {
      transitionTo('home', { withBurst: true });
    }
  });

  // One-click copy email in Cover
  copyEmailBtn.addEventListener('click', () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('contact@neusgil.dev').catch(() => {});
    }
    copyEmailLabel.textContent = i18n.t('copied');
    setTimeout(() => {
      copyEmailLabel.textContent = 'contact@neusgil.dev';
    }, 1800);
  });

  return { transitionTo, replayCover };
}
