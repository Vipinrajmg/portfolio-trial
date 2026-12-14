const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('[data-related-viewport]').forEach((viewport) => {
  const section = viewport.closest('.related-work');
  const cards = [...viewport.querySelectorAll('.related-card')];
  const previous = section.querySelector('[data-related-prev]');
  const next = section.querySelector('[data-related-next]');

  function updateControls() {
    const atStart = viewport.scrollLeft <= 2;
    const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2;
    previous.disabled = atStart;
    next.disabled = atEnd;
  }

  function move(direction) {
    const card = cards[0];
    if (!card) return;
    const gap = Number.parseFloat(getComputedStyle(viewport.querySelector('.related-track')).columnGap) || 0;
    viewport.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  viewport.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);
  updateControls();
});

const thisYear = String(new Date().getFullYear());
document.querySelectorAll('#current-year, .current-year').forEach((node) => { node.textContent = thisYear; });
