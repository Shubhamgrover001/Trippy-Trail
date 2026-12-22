/* Policy pages (privacy.html, terms.html): reading progress bar, theme toggle, print button and copy toast. */
(() => {
  const root = document.documentElement;

  // Reading progress bar, redrawn at most once per frame.
  const bar = document.querySelector('.progress');
  let frameQueued = false;
  const drawProgress = () => {
    frameQueued = false;
    const scrollable = root.scrollHeight - innerHeight;
    const progress = scrollable > 0 ? Math.min(1, scrollY / scrollable) : 0;
    bar.style.transform = `scaleX(${progress})`;
  };
  addEventListener('scroll', () => {
    if (frameQueued) return;
    frameQueued = true;
    requestAnimationFrame(drawProgress);
  }, { passive: true });
  drawProgress();

  // Sections fade in as they are reached, and the contents list marks the one being read.
  const sections = [...document.querySelectorAll('.p-section')];
  const contentsLinks = [...document.querySelectorAll('.toc a')];
  const showAllSections = () => sections.forEach(section => section.classList.add('in'));
  const markCurrentLink = id => contentsLinks.forEach(link => {
    link.classList.toggle('on', link.getAttribute('href') === '#' + id);
  });
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(entry => {
        entry.target.classList.add('in');
        reveal.unobserve(entry.target);
      });
    }, { threshold: .08 });
    const spy = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(entry => markCurrentLink(entry.target.id));
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => { reveal.observe(section); spy.observe(section); });
  } else {
    showAllSections();
  }

  document.getElementById('print').addEventListener('click', () => {
    showAllSections();
    print();
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const flip = () => { root.dataset.theme = next; };
    if (window.TrippyThemeScene) window.TrippyThemeScene(next, flip);
    else flip();
    try { localStorage.setItem('trippy-trail:theme:v1', next); } catch (e) { /* storage unavailable */ }
  });

  // mailto: does nothing without a desktop email app, so also copy the address and say so.
  const toast = document.getElementById('p-toast');
  let toastTimer;
  const say = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 7000);
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="mailto:"]');
    if (!link) return;
    const email = decodeURIComponent(link.getAttribute('href').slice(7).split('?')[0]);
    const copied = () => say(`Email address copied: ${email}. If no email app opened, paste it into Gmail or any email app.`);
    const notCopied = () => say(`Our email: ${email}. If no email app opened, write to us from Gmail or any email app.`);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(copied, notCopied);
    else notCopied();
  });
})();
