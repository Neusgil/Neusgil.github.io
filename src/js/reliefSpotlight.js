export function initReliefSpotlight(aboutSection, reliefImg) {
  if (!aboutSection || !reliefImg) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  aboutSection.addEventListener('mousemove', (e) => {
    const rect = aboutSection.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    aboutSection.style.setProperty('--mx', `${px.toFixed(1)}%`);
    aboutSection.style.setProperty('--my', `${py.toFixed(1)}%`);

    if (!reducedMotion && window.innerWidth >= 768) {
      const tx = ((px - 50) * -0.16).toFixed(1);
      const ty = ((py - 50) * -0.12).toFixed(1);
      reliefImg.style.transform = `translate(${tx}px, ${ty}px)`;
    }
  });

  aboutSection.addEventListener('mouseleave', () => {
    reliefImg.style.transform = 'translate(0, 0)';
  });
}
