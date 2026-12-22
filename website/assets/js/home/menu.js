/* Phone menu, and the links that scroll back to the top. */
(() => {
  'use strict';
  const { $, $$, scrollBehavior } = window.Trippy;
  const menu = $('#mobile-nav');
  const toggle = $('.menu-toggle');
  const CLOSE_AFTER_SCROLL = 40; // pixels; a small nudge of the finger is ignored
  const SHOW_TAP_FOR = 180; // milliseconds
  let openedAt = 0; // scroll position when the menu was opened

  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  function closeMenu() {
    setMenu(false);
    $$('a.is-pressed', menu).forEach(link => link.classList.remove('is-pressed'));
  }
  window.Trippy.closeMenu = closeMenu;

  toggle.addEventListener('click', () => {
    setMenu(menu.hidden);
    openedAt = window.scrollY;
  });
  window.addEventListener('scroll', () => {
    if ($('a.is-pressed', menu)) return; // a link was tapped: it closes the menu itself
    if (!menu.hidden && Math.abs(window.scrollY - openedAt) > CLOSE_AFTER_SCROLL) closeMenu();
  }, { passive: true });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.hidden) return;
    closeMenu();
    toggle.focus();
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });
  $$('[data-book]', menu).forEach(button => button.addEventListener('click', closeMenu));

  // Menu links light up while pressed and stay lit for a moment, so the visitor sees which one they chose.
  $$('a', menu).forEach(link => {
    link.addEventListener('pointerdown', () => link.classList.add('is-pressed'));
    link.addEventListener('pointercancel', () => link.classList.remove('is-pressed'));
    link.addEventListener('click', event => {
      const target = $(link.hash);
      if (!target) { closeMenu(); return; }
      event.preventDefault();
      link.classList.add('is-pressed');
      setTimeout(() => {
        // Close first: the header shrinks with the menu, so scrolling before that would aim too low.
        closeMenu();
        history.pushState(null, '', link.hash);
        target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      }, SHOW_TAP_FOR);
    });
  });

  $$('a[href="#top"]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    closeMenu();
    $('.site-header a[href="#top"]')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    history.replaceState(null, '', '#top');
  }));
  $$('a[href="#photo-credits"]').forEach(link => link.addEventListener('click', () => {
    $('#photo-credits').open = true;
  }));
})();
