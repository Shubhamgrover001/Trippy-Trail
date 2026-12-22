/* FAQ: one answer open at a time, and the tapped question stays in place when an answer above it closes. */
(() => {
  'use strict';
  const { $$ } = window.Trippy;
  const questions = $$('.faq-list details');

  questions.forEach(question => question.querySelector('summary').addEventListener('click', event => {
    if (question.open) return; // this click closes it
    const summary = event.currentTarget;
    const before = summary.getBoundingClientRect().top;
    questions.forEach(other => { if (other !== question) other.open = false; });
    requestAnimationFrame(() => {
      const moved = summary.getBoundingClientRect().top - before;
      window.scrollBy({ top: moved, behavior: 'instant' });
    });
  }));
})();
