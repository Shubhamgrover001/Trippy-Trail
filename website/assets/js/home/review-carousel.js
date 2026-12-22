/*
 * Sideways row of review cards with arrow buttons and a "1–3 of 8 reviews" line.
 * Used by reviews.js and, with live booking on, by trust.js:  window.TrippyReviewCarousel(container)
 */
window.TrippyReviewCarousel = (() => {
  'use strict';
  const { $, element } = window.Trippy;

  /** Width of one card with its gap, and how many cards fit at once. */
  function measure(container) {
    const card = container.firstElementChild;
    const gap = parseFloat(getComputedStyle(container).columnGap) || 0;
    const step = card ? card.offsetWidth + gap : container.clientWidth;
    return { step, perView: Math.max(1, Math.round((container.clientWidth + 1) / step)) };
  }

  function arrowButton(container, direction, label, arrow) {
    const button = element('button', 'review-carousel-btn', arrow);
    button.type = 'button';
    button.dataset.dir = String(direction);
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => {
      const { step, perView } = measure(container);
      container.scrollBy({ left: direction * step * perView });
    });
    return button;
  }
  function addControls(container) {
    const status = element('p', 'review-carousel-status');
    status.setAttribute('aria-live', 'polite');
    const controls = element('div', 'review-carousel-nav');
    controls.append(
      status,
      arrowButton(container, -1, 'Previous reviews', '←'),
      arrowButton(container, 1, 'Next reviews', '→')
    );
    container.after(controls);
    container.classList.add('review-carousel');
    container.tabIndex = 0;
    container.setAttribute('role', 'region');
    container.setAttribute('aria-label', 'Reviews, scroll sideways for more');
    let frame = 0;
    container.addEventListener('scroll', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => updateControls(container));
    }, { passive: true });
  }
  function updateControls(container) {
    const controls = container.nextElementSibling;
    const count = container.children.length;
    const hiddenWidth = container.scrollWidth - container.clientWidth;
    controls.hidden = container.hidden || count === 0 || hiddenWidth <= 2;
    if (controls.hidden) return;
    const { step, perView } = measure(container);
    const first = Math.min(count - 1, Math.round(container.scrollLeft / step)) + 1;
    const last = Math.min(count, first - 1 + perView);
    const range = first === last ? String(last) : `${first}–${last}`;
    $('.review-carousel-status', controls).textContent = `${range} of ${count} reviews`;
    $('[data-dir="-1"]', controls).disabled = container.scrollLeft <= 2;
    $('[data-dir="1"]', controls).disabled = container.scrollLeft >= hiddenWidth - 2;
  }

  /** Call this every time the cards inside change. */
  function carousel(container) {
    if (!container.nextElementSibling?.classList.contains('review-carousel-nav')) addControls(container);
    updateControls(container);
  }

  // Card widths change with the fonts and the window size.
  const updateAll = () => ['#review-cards', '#live-review-list'].forEach(selector => {
    const container = $(selector);
    if (container) carousel(container);
  });
  let timer = 0;
  window.addEventListener('load', updateAll);
  document.fonts.ready.then(updateAll);
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(updateAll, 120);
  });
  return carousel;
})();
