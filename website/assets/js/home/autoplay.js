/*
 * Moves a set of slides on by itself. Used by the hero photos, the next-departure chip,
 * the quick-compare cards and the founder photos.
 *
 * It waits while the visitor points at or tabs into it, while it is off screen or the browser tab is hidden,
 * and it never runs for people who ask their device for reduced motion.
 *
 *   area       the element to watch
 *   next       function that shows the next slide
 *   every      milliseconds between slides
 *   hoverArea  smaller area that pauses on hover (optional)
 *   threshold  how much of the area must be on screen, 0 to 1 (optional)
 *
 * Returns a function that restarts the countdown, for example after the visitor picks a slide.
 */
window.Trippy.autoplay = ({ area, next, every, hoverArea = area, threshold = 0 }) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;
  let held = false;
  let onScreen = false;

  function restart() {
    clearInterval(timer);
    const canRun = !held && onScreen && !document.hidden && !reducedMotion.matches;
    if (canRun) timer = setInterval(next, every);
  }
  function setHeld(value) {
    held = value;
    restart();
  }

  hoverArea.addEventListener('pointerenter', () => setHeld(true));
  hoverArea.addEventListener('pointerleave', () => setHeld(false));
  area.addEventListener('focusin', () => setHeld(true));
  area.addEventListener('focusout', () => setHeld(false));
  document.addEventListener('visibilitychange', restart);
  reducedMotion.addEventListener('change', restart);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    restart(); // also runs once at the start, which begins the first countdown
  }, { threshold }).observe(area);
  return restart;
};
