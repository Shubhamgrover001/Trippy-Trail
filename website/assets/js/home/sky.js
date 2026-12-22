/*
 * Page background: the sun moves from sunrise (top of the page) to sunset (bottom) as the visitor scrolls.
 * Runs only while scrolling. The meteors in the dark theme are done in CSS.
 */
(() => {
  'use strict';
  const root = document.documentElement;
  const layer = document.querySelector('#sky-layer');
  const sun = document.querySelector('#sky-sun');
  if (!layer || !sun) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialogs = Array.from(document.querySelectorAll('dialog'));
  let frame = 0;
  let needsMeasure = true;
  let pageHidden = false;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let distance = 1;
  let lastProgress = -1;
  const clamp = value => Math.max(0, Math.min(1, value));

  function state() {
    if (document.hidden || pageHidden) return 'hidden';
    if (dialogs.some(dialog => dialog.open)) return 'dialog';
    if (reducedMotion.matches) return 'reduced';
    if (root.dataset.motion === 'off') return 'paused';
    return 'playing';
  }
  let lastLight = '';
  function paintDay(force = false) {
    if (needsMeasure) {
      width = window.innerWidth;
      height = window.innerHeight;
      distance = Math.max(1, document.documentElement.scrollHeight - height);
      needsMeasure = false;
      force = true;
    }
    const progress = clamp(window.scrollY / distance);
    if (!force && Math.abs(progress - lastProgress) < .00035) return;
    lastProgress = progress;
    // The sun crosses the sky, then descends to a slightly lower evening horizon.
    const x = width * (.04 + .92 * progress);
    const y = height * (.77 + .09 * progress - .64 * Math.sin(Math.PI * progress));
    const dawn = clamp(1 - progress / .42);
    const dusk = clamp((progress - .5) / .5);
    const noon = Math.max(0, 1 - dawn - dusk);
    sun.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    // The sky colours change slowly, so only touch them (and restyle the sky) when they visibly change.
    const light = `${dawn.toFixed(2)} ${noon.toFixed(2)} ${dusk.toFixed(2)}`;
    if (force || light !== lastLight) {
      lastLight = light;
      layer.style.setProperty('--sky-dawn', dawn.toFixed(2));
      layer.style.setProperty('--sky-noon', noon.toFixed(2));
      layer.style.setProperty('--sky-dusk', dusk.toFixed(2));
    }
    let phase = 'daylight';
    if (progress < .28) phase = 'sunrise';
    if (progress > .72) phase = 'sunset';
    if (layer.dataset.skyPhase !== phase) layer.dataset.skyPhase = phase;
  }
  function cancelFrame() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  function queueDay() {
    if (root.dataset.theme === 'dark' || state() !== 'playing' || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (root.dataset.theme !== 'dark' && state() === 'playing') paintDay();
    });
  }
  function sync() {
    const next = state();
    layer.dataset.skyState = next;
    if (next !== 'playing' || root.dataset.theme === 'dark') cancelFrame();
    else measureAgain();
  }
  function measureAgain() {
    needsMeasure = true;
    queueDay();
  }

  // A stable initial scene remains available with motion disabled.
  paintDay(true);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  const modalObserver = new MutationObserver(sync);
  dialogs.forEach(dialog => modalObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  window.addEventListener('scroll', queueDay, { passive: true });
  window.addEventListener('resize', measureAgain, { passive: true });
  new ResizeObserver(measureAgain).observe(document.body);
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => {
    pageHidden = true;
    sync();
  });
  window.addEventListener('pageshow', () => {
    pageHidden = false;
    sync();
  });
  sync();
})();
