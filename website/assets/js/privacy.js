/* Policy pages (privacy.html, terms.html): reading progress bar, theme toggle, print button and copy toast. */
(() => {
  const root = document.documentElement;
  const bar = document.querySelector('.progress');
  let q = false;
  const upd = () => { q = false; const m = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, scrollY / m) : 0) + ')'; };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  const secs = [...document.querySelectorAll('.p-section')];
  const links = [...document.querySelectorAll('.toc a')];
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { threshold: .08 });
    secs.forEach(s => reveal.observe(s));
    const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-25% 0px -65% 0px' });
    secs.forEach(s => spy.observe(s));
  } else { secs.forEach(s => s.classList.add('in')); }
  document.getElementById('print').addEventListener('click', () => { secs.forEach(s => s.classList.add('in')); print(); });
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const flip = () => { root.dataset.theme = next; };
    if (window.TrippyThemeScene) window.TrippyThemeScene(next, flip); else flip();
    try { localStorage.setItem('trippy-trail:theme:v1', next); } catch (e) { /* storage unavailable */ }
  });
  // mailto: does nothing without a desktop email app, so also copy the address and say so.
  const toast = document.getElementById('p-toast');
  let toastTimer;
  const say = msg => { if (!toast) return; toast.textContent = msg; toast.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.hidden = true; }, 7000); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    const email = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]);
    const copied = () => say('Email address copied: ' + email + '. If no email app opened, paste it into Gmail or any email app.');
    const notCopied = () => say('Our email: ' + email + '. If no email app opened, write to us from Gmail or any email app.');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(copied, notCopied); else notCopied();
  });
})();
