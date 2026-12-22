/*
 * Small helpers shared by every home page script. Loaded right after config.js.
 * Use them like this at the top of a module:  const { $, $$ } = window.Trippy;
 */
window.Trippy = (() => {
  'use strict';

  /** First element that matches a CSS selector. */
  const $ = (selector, scope = document) => scope.querySelector(selector);

  /** Every element that matches a CSS selector, as a normal array. */
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /** Creates an element, optionally with a class and text. */
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** "1 trip", "2 trips". */
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

  // ---- Motion ----------------------------------------------------------

  /** True when the visitor's device asks for reduced motion. */
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Value for scrollTo / scrollIntoView. */
  const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

  // ---- Dates (config.js stores dates as "YYYY-MM-DD") --------------------

  const isDateText = value => /^\d{4}-\d{2}-\d{2}$/.test(value);

  /** Today's date in India as "YYYY-MM-DD", wherever the visitor is. */
  function todayInIndia() {
    const parts = { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' };
    return new Intl.DateTimeFormat('en-CA', parts).format(new Date());
  }

  /** "24 Dec 2026". */
  function formatDate(date, timeZone = 'Asia/Kolkata') {
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone }).format(date);
  }

  // ---- Dialogs and messages ----------------------------------------------

  /** True when a click landed on the dark area around an open <dialog>. */
  function clickedOutside(event, dialog) {
    if (event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right
      || event.clientY < box.top || event.clientY > box.bottom;
  }

  /** Closes every open dialog except the one given. */
  function closeOtherDialogs(keepOpen) {
    $$('dialog[open]').forEach(dialog => { if (dialog !== keepOpen) dialog.close(); });
  }

  /** True when an element can take the focus back after a dialog closes. */
  function canRefocus(node) {
    if (!node?.isConnected || !node.getClientRects().length) return false;
    const parentDialog = node.closest('dialog');
    return !parentDialog || parentDialog.open;
  }

  let toastTimer;
  /** Short message at the bottom of the screen. It moves inside an open dialog so it stays visible. */
  function toast(message, milliseconds = 5000) {
    const box = $('#toast');
    if (!box) return;
    clearTimeout(toastTimer);
    ($('dialog[open]') || document.body).append(box);
    box.textContent = message;
    box.hidden = false;
    toastTimer = setTimeout(() => { box.hidden = true; }, milliseconds);
  }

  return {
    $, $$, element, plural,
    prefersReducedMotion, scrollBehavior,
    isDateText, todayInIndia, formatDate,
    clickedOutside, closeOtherDialogs, canRefocus, toast
  };
})();
