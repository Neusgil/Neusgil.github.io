import { PROJECTS } from '../data/projects.js';

export function createProjectsGallery({ gridEl, detailEl, i18n }) {
  let activeIndex = 0;

  const visualEl = detailEl.querySelector('#detail-visual');
  const tagsEl = detailEl.querySelector('#detail-tags');
  const kickerEl = detailEl.querySelector('#detail-kicker');
  const titleEl = detailEl.querySelector('#detail-title');
  const challengeEl = detailEl.querySelector('#case-challenge');
  const decisionsEl = detailEl.querySelector('#case-decisions');
  const outcomeEl = detailEl.querySelector('#case-outcome');
  const liveEl = detailEl.querySelector('#detail-live');
  const codeEl = detailEl.querySelector('#detail-code');

  function updateDetail() {
    const project = PROJECTS[activeIndex];
    const lang = i18n.getLang();
    const copy = project[lang];

    visualEl.innerHTML = `<img src="${project.image}" alt="${copy.alt}" width="${project.width}" height="${project.height}" loading="lazy" decoding="async" />`;
    kickerEl.textContent = `${project.num} · ${copy.kicker}`;
    titleEl.textContent = project.name;
    challengeEl.textContent = copy.challenge;
    decisionsEl.textContent = copy.decisions;
    outcomeEl.textContent = copy.outcome;
    liveEl.href = project.liveUrl;
    codeEl.href = project.codeUrl;

    tagsEl.innerHTML = project.tags
      .map((tag) => `<span class="case-study__tag">${tag}</span>`)
      .join('');
  }

  function updateMonolithAlts() {
    const lang = i18n.getLang();
    gridEl.querySelectorAll('.monolith__art img').forEach((img, idx) => {
      const project = PROJECTS[idx];
      if (project) img.alt = project[lang].alt;
    });
  }

  function selectProject(index, { scrollToDetail = false, focusTab = false } = {}) {
    activeIndex = index;
    const cards = gridEl.querySelectorAll('.monolith');
    cards.forEach((card, i) => {
      const isActive = i === index;
      card.classList.toggle('monolith--active', isActive);
      card.setAttribute('aria-selected', String(isActive));
      card.tabIndex = isActive ? 0 : -1;
    });

    if (focusTab && cards[index]) {
      cards[index].focus();
    }

    updateDetail();

    if (scrollToDetail) {
      detailEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function renderMonoliths() {
    gridEl.innerHTML = '';
    const lang = i18n.getLang();

    PROJECTS.forEach((project, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `monolith${idx === activeIndex ? ' monolith--active' : ''}`;
      card.setAttribute('role', 'tab');
      card.setAttribute('aria-selected', String(idx === activeIndex));
      card.setAttribute('aria-controls', 'project-detail');
      card.tabIndex = idx === activeIndex ? 0 : -1;

      card.innerHTML = `
        <div class="monolith__art">
          <img src="${project.image}" alt="${project[lang].alt}" width="${project.width}" height="${project.height}" loading="lazy" decoding="async" />
        </div>
        <div class="monolith__emblem">${project.emblem}</div>
        <div class="monolith__footer">
          <div class="monolith__name">${project.name}</div>
          <div class="monolith__num">${project.num}</div>
        </div>
      `;

      card.addEventListener('mouseenter', () => selectProject(idx));
      card.addEventListener('focus', () => selectProject(idx));
      card.addEventListener('click', () => selectProject(idx, { scrollToDetail: true }));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          selectProject((idx + 1) % PROJECTS.length, { focusTab: true });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          selectProject((idx - 1 + PROJECTS.length) % PROJECTS.length, { focusTab: true });
        } else if (e.key === 'Home') {
          e.preventDefault();
          selectProject(0, { focusTab: true });
        } else if (e.key === 'End') {
          e.preventDefault();
          selectProject(PROJECTS.length - 1, { focusTab: true });
        }
      });

      gridEl.appendChild(card);
    });

    updateDetail();
  }

  renderMonoliths();

  return {
    refreshLanguage() {
      updateMonolithAlts();
      updateDetail();
    },
  };
}
