import { I18N } from '../data/i18n.js';

const STORAGE_KEY = 'neusgil_lang';

export function createI18nManager(onLanguageChange) {
  const saved = localStorage.getItem(STORAGE_KEY);
  const browserLang = (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';
  let currentLang = saved === 'es' || saved === 'en' ? saved : browserLang;

  function apply(lang) {
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;

    const dict = I18N[lang];
    document.title = dict.pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict.metaDescription) {
      metaDesc.setAttribute('content', dict.metaDescription);
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (dict[key]) el.setAttribute('aria-label', dict[key]);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (dict[key]) el.setAttribute('title', dict[key]);
    });

    const footerMailLink = document.getElementById('footer-mail-link');
    if (footerMailLink && dict.footerMailSubject) {
      footerMailLink.href = `mailto:contact@neusgil.dev?subject=${encodeURIComponent(dict.footerMailSubject)}`;
    }

    document.querySelectorAll('.lang-toggle__btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('lang-toggle__btn--active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    if (typeof onLanguageChange === 'function') {
      onLanguageChange(lang);
    }
  }

  document.querySelectorAll('.lang-toggle__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-lang');
      if (next && next !== currentLang) apply(next);
    });
  });

  apply(currentLang);

  return {
    getLang: () => currentLang,
    t: (key) => I18N[currentLang][key] || key,
    apply,
  };
}
