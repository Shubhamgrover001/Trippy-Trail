/* Walking group illustration (hero strip): walkers, birds and scenery animated with requestAnimationFrame. */
(() => {
  'use strict';
  const stage = document.getElementById('scenic-trail');
  if (!stage) return;
  const route = stage.querySelector('[data-walk-route]');
  // A small group walks together: each walker follows the one ahead a few steps behind, on its own stride.
  const walkers = Array.from(stage.querySelectorAll('[data-walker]')).map((el, index) => ({
    el,
    gap: index * 21,
    phase: [0, .31, .58, .83][index % 4],
    body: el.querySelector('[data-walk-body]'),
    legs: ['far', 'near'].map(side => ({
      leg: el.querySelector(`[data-walk-leg="${side}"]`),
      boot: el.querySelector(`[data-walk-boot="${side}"]`),
      arm: el.querySelector(`[data-walk-arm="${side}"]`)
    }))
  }));
  if (!route || !walkers.length) return;

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clouds = Array.from(stage.querySelectorAll('[data-walk-cloud]'));
  const birds = Array.from(stage.querySelectorAll('[data-flight-bird]')).map((bird, index) => ({
    bird,
    left: bird.querySelector('[data-bird-wing="left"]'),
    right: bird.querySelector('[data-bird-wing="right"]'),
    x: index ? 400 : 382,
    y: index ? 40 : 49,
    scale: index ? .8 : 1,
    period: index ? 4.1 : 4.6,
    flapPeriod: index ? .72 : .65,
    burst: index ? 2.1 : 2.4,
    offset: index ? 1.1 : 0
  }));
  const duration = 18; // seconds to cross the strip
  const stride = 16; // length of one step
  const clamp = value => Math.max(0, Math.min(1, value));
  /** Smooth start and stop between 0 and 1. */
  const ease = value => {
    const p = clamp(value);
    return p * p * (3 - 2 * p);
  };
  const fixed = value => value.toFixed(2);
  let length;
  try { length = route.getTotalLength(); } catch { return; }
  if (!Number.isFinite(length) || length < 1) return;
  const cycle = 2 * stride / (length / duration);
  let elapsed = duration * .35;
  let frame = 0;
  let previous = 0;
  let inView = !('IntersectionObserver' in window);

  function state() {
    if (reduced.matches) return 'reduced';
    if (root.dataset.motion === 'off') return 'paused';
    if (document.hidden) return 'hidden';
    if (!inView) return 'offscreen';
    return 'playing';
  }

  const pointAt = distance => route.getPointAtLength(Math.max(0, Math.min(length, distance)));

  function paintBirds(time, still = false) {
    const drift = still ? 0 : Math.sin(time * .28) * 3.5;
    birds.forEach((flight, index) => {
      const phase = (time + flight.offset) % flight.period;
      // A few wingbeats ease into a wings-out glide; the pair has different rhythms.
      const envelope = ease(phase / .18) * ease((flight.burst - phase) / .22);
      const flap = still ? 0 : Math.sin(phase / flight.flapPeriod * Math.PI * 2) * envelope;
      const tipY = -1.1 + flap * 5;
      const span = 9 - Math.abs(flap) * .7;
      const bendY = tipY * .55 - 1.6;
      flight.left?.setAttribute('d', `M0 0Q${fixed(-span * .5)} ${fixed(bendY)} ${fixed(-span)} ${fixed(tipY)}`);
      flight.right?.setAttribute('d', `M0 0Q${fixed(span * .5)} ${fixed(bendY)} ${fixed(span)} ${fixed(tipY)}`);
      const bob = still ? 0 : Math.sin(time * 1.3 + index * 1.4) * .7 - flap * .2;
      const bank = still ? 0 : Math.sin(time * .6 + index) * 2;
      flight.bird.setAttribute('transform', `translate(${fixed(flight.x + drift)} ${fixed(flight.y + bob)}) rotate(${fixed(bank)}) scale(${flight.scale})`);
    });
  }

  function paint(time) {
    const span = length + walkers[walkers.length - 1].gap;
    walkers.forEach(walker => paintWalker(walker, time, span));
    paintScenery(time);
  }

  function paintWalker({ el: walker, gap, phase: stepPhase, body, legs }, time, span) {
    const progress = (time % duration) / duration;
    const distance = progress * span - gap;
    const position = pointAt(distance);
    const local = Math.max(0, Math.min(1, distance / length));
    const gait = (time / cycle + stepPhase) % 1;
    const bob = Math.cos(gait * Math.PI * 4) * .65;
    walker.setAttribute('transform', `translate(${fixed(position.x)} ${fixed(position.y)})`);
    walker.setAttribute('opacity', distance < 0 || distance > length ? '0' : fixed(ease(local / .045) * ease((1 - local) / .045)));
    body?.setAttribute('transform', `translate(0 ${fixed(bob)})`);

    legs.forEach((limb, index) => {
      const phase = (gait + index * .5) % 1;
      const swinging = phase >= .5;
      const recovery = (phase - .5) * 2;
      // During stance, the foot moves back at the body's forward speed.
      // During recovery it lifts, then plants on the actual terrain curve.
      const offset = swinging ? stride * (ease(recovery) - .5) : stride * (.5 - 2 * phase);
      const ground = pointAt(distance + offset);
      const footX = ground.x - position.x;
      const footY = ground.y - position.y - (swinging ? Math.sin(recovery * Math.PI) * 4 : 0);
      const hipY = -17 + bob;
      const dx = footX;
      const dy = footY - hipY;
      const reach = Math.max(.1, Math.hypot(dx, dy));
      const bend = Math.sqrt(Math.max(0, 10.8 * 10.8 - reach * reach / 4));
      const kneeX = dx / 2 + dy / reach * bend;
      const kneeY = hipY + dy / 2 - dx / reach * bend;
      limb.leg?.setAttribute('d', `M0 ${fixed(hipY)}L${fixed(kneeX)} ${fixed(kneeY)}L${fixed(footX)} ${fixed(footY)}`);
      const ahead = pointAt(distance + offset + 1);
      const behind = pointAt(distance + offset - 1);
      const slope = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
      limb.boot?.setAttribute('transform', `translate(${fixed(footX)} ${fixed(footY)}) rotate(${fixed(slope)})`);
      const handX = -Math.cos(phase * Math.PI * 2) * 5.5;
      limb.arm?.setAttribute('d', `M0 -31Q${fixed(handX * .6 - 1)} -24 ${fixed(handX)} ${fixed(-18 - Math.abs(handX) * .15)}`);
    });
  }

  function paintScenery(time) {
    clouds.forEach((cloud, index) => {
      const drift = Math.sin(time / (index ? 13 : 18) + index) * (index ? 8 : 12);
      cloud.setAttribute('transform', `translate(${fixed(drift)} 0)`);
    });
    paintBirds(time, reduced.matches || root.dataset.motion === 'off');
  }

  function tick(now) {
    frame = 0;
    if (state() !== 'playing') { previous = 0; return; }
    const delta = previous ? Math.min((now - previous) / 1000, .064) : 0;
    previous = now;
    elapsed += delta;
    paint(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const next = state();
    stage.dataset.animationState = next;
    if (next === 'playing') {
      if (!frame) { previous = 0; frame = requestAnimationFrame(tick); }
    } else {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      if (next === 'reduced' || next === 'paused') paintBirds(elapsed, true);
    }
  }

  // The first pose is already partway along the trail, including with motion off.
  paint(elapsed);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  });
  window.addEventListener('pageshow', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.isIntersecting);
      sync();
    }, { threshold: 0 }).observe(stage);
  }
  sync();
})();
