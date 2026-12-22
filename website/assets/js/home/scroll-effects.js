/* What changes while scrolling: cards fading in, the current menu link, the reading progress bar. */
(() => {
  'use strict';
  const { $, $$ } = window.Trippy;

  // ---- Photos fade in ---------------------------------------------------------------------

  const photoCards = $$('.trip-card, .journal-tile, .memory-card');
  photoCards.forEach(card => {
    // --i delays each card a little more than the one before it (up to 6).
    const siblings = Array.from(card.parentElement.children).filter(other => other.tagName === card.tagName);
    card.style.setProperty('--i', Math.min(siblings.indexOf(card), 6));
    card.setAttribute('data-reveal', '');
  });
  const cardObserver = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add('is-visible');
      cardObserver.unobserve(entry.target);
    });
  }, { threshold: .08, rootMargin: '0px 0px -25px 0px' });
  photoCards.forEach(card => cardObserver.observe(card));
  document.body.classList.add('js-enhanced');

  // Cards brought back by a filter show at once.
  document.addEventListener('trippy:filter', () => {
    $$('.trip-card:not([hidden])').forEach(card => card.classList.add('is-visible'));
  });

  // ---- Current menu link --------------------------------------------------------------------
  // One white pill sits behind the current desktop link and slides to the next one.

  const menuLinks = $$('.desktop-nav a, .mobile-nav a');
  const desktopNav = $('.desktop-nav');
  const pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  desktopNav.prepend(pill);
  desktopNav.classList.add('has-pill');
  let pillLink = null;

  function movePill(force = false) {
    const link = $('a[aria-current=location]', desktopNav);
    if (link === pillLink && !force) return;
    if (link) {
      // When it was hidden it jumps into place and fades in, instead of sliding from the old spot.
      const jump = !pillLink || force;
      if (jump) pill.classList.add('no-slide');
      pill.style.setProperty('--pill-x', `${link.offsetLeft}px`);
      pill.style.setProperty('--pill-w', `${link.offsetWidth}px`);
      if (jump) {
        void pill.offsetWidth; // makes the browser apply the jump before sliding is allowed again
        pill.classList.remove('no-slide');
      }
    }
    pill.classList.toggle('is-shown', Boolean(link));
    pillLink = link;
  }
  function setCurrentSection(id) {
    menuLinks.forEach(link => {
      if (id && link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    movePill();
  }
  const sectionObserver = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => setCurrentSection(entry.target.id));
  }, { rootMargin: '-15% 0px -55% 0px' });
  $$('#trails, #trip-details, #gallery, #reviews, #collaborate, #faq').forEach(section => sectionObserver.observe(section));
  window.addEventListener('resize', () => movePill(true), { passive: true });
  document.fonts.ready.then(() => movePill(true));

  // ---- Progress bar and header ----------------------------------------------------------------

  let frame = 0;
  function onScroll() {
    frame = 0;
    const distance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / distance));
    $('#reading-progress').style.transform = `scaleX(${progress})`;
    $('.site-header').classList.toggle('is-scrolled', window.scrollY > 30);
    if (window.scrollY < 100) setCurrentSection(null);
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(onScroll);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  onScroll();

  // Hide the floating chat button while the hero, with its own buttons, is on screen.
  new IntersectionObserver(([entry]) => {
    document.documentElement.classList.toggle('hero-in-view', entry.isIntersecting);
  }, { threshold: .35 }).observe($('.hero'));

  // Load the collaborate photo only when it is about to be seen.
  const collaborate = $('.collaboration-visual');
  const collaborateObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    const photo = new URL('assets/img/jibhi-mountain-views.webp', document.baseURI).href;
    collaborate.style.setProperty('--collab-img', `url('${photo}')`);
    collaborateObserver.disconnect();
  }, { rootMargin: '600px 0px' });
  collaborateObserver.observe(collaborate);
})();
