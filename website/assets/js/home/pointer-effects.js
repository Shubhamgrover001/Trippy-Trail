/* Mouse effects on cards: the trip photos tilt towards the pointer and a soft light follows it. */
(() => {
  'use strict';
  const { $$, prefersReducedMotion } = window.Trippy;
  const root = document.documentElement;
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
  const TILT = 5; // degrees from one edge of the photo to the other

  // The style sheet switches decorative motion off with html[data-motion="off"].
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function applyMotionPreference() {
    root.dataset.motion = motionPreference.matches ? 'off' : 'on';
    if (motionPreference.matches) $$('.trip-image-button').forEach(resetTilt);
  }
  function resetTilt(card) {
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
  }
  applyMotionPreference();
  motionPreference.addEventListener('change', applyMotionPreference);

  /** Pointer position inside a card, from 0 (left/top edge) to 1 (right/bottom edge). */
  function positionIn(card, event) {
    const box = card.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  }
  const centred = value => Math.max(-.5, Math.min(.5, value - .5));

  $$('.trip-image-button').forEach(card => {
    let frame = 0;
    card.addEventListener('pointermove', event => {
      if (prefersReducedMotion() || !mouse.matches || event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { x, y } = positionIn(card, event);
        card.style.setProperty('--tilt-x', `${(-centred(y) * TILT).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(centred(x) * TILT).toFixed(2)}deg`);
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      resetTilt(card);
    });
  });

  if (!mouse.matches || motionPreference.matches) return;
  let lightFrame = 0;
  document.addEventListener('pointermove', event => {
    const card = event.target.closest?.('.trip-card, .memory-card, .contact-card');
    if (!card || lightFrame) return;
    lightFrame = requestAnimationFrame(() => {
      lightFrame = 0;
      const { x, y } = positionIn(card, event);
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
  }, { passive: true });
})();
