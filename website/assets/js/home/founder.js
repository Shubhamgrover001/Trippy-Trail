/* Meet Mukul: the photo stack flips every 3 seconds; a tap sends the top photo to the back. */
(() => {
  'use strict';
  const { $, $$, autoplay } = window.Trippy;
  const stack = $('.founder-stack');
  if (!stack) return;
  const cards = $$('.mukul-polaroid', stack);
  let top = 0;

  function layout() {
    cards.forEach((card, index) => {
      const depth = (index - top + cards.length) % cards.length; // 0 is the photo on top
      card.style.setProperty('--depth', depth);
      card.style.zIndex = String(cards.length - depth);
      card.classList.toggle('is-top', depth === 0);
      card.setAttribute('aria-hidden', String(depth !== 0));
    });
  }
  function next() {
    const leaving = cards[top];
    leaving.classList.add('is-leaving');
    setTimeout(() => leaving.classList.remove('is-leaving'), 420);
    top = (top + 1) % cards.length;
    layout();
  }

  layout();
  const restart = autoplay({ area: stack, next, every: 3000, threshold: .3 });
  stack.addEventListener('click', () => {
    next();
    restart();
  });
})();
