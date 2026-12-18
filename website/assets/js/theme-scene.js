/* Theme switch: ink spill with mountain peaks. Shared by every page (index, privacy, terms).
   When the theme switcher is pressed, the new theme spills out of the button like ink and spreads
   over the page. The spill's edge is rough and splashy, with mountain peaks along it and droplets
   flying ahead, and a few orange drops splash out from the button. About 1.9 seconds.
     To dark:  the deep green theme spills over the light page.
     To light: the cream theme spills over the dark page.

   Usage: window.TrippyThemeScene(theme, flip)
     theme: 'light' or 'dark' (the theme being switched to)
     flip:  function that applies the theme.
   How it works: the View Transitions API keeps a still picture of the old page and shows the live
   new page through an SVG mask (the ink shapes), which grows out from the button.
   Without View Transitions, or with reduced motion, flip() runs at once. */
(() => {
  'use strict';

  const DURATION = 1900;
  const DROP_COLOUR = '#f26522';
  let busy = false;
  let styleReady = false;

  // Small seeded random generator, so the ink shapes are the same on every visit.
  function seeded(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  // An ink blob centred in a 200 x 200 box, with wobbly edges, splash lobes and mountain peaks.
  function blob(seed) {
    const rnd = seeded(seed);
    const a = rnd() * 6, b = rnd() * 6, c = rnd() * 6;
    const base = t => 60 + 6 * Math.sin(3 * t + a) + 4 * Math.sin(7 * t + b) + 2.5 * Math.sin(13 * t + c);
    // Where the mountain ranges and splash lobes sit around the edge.
    const ranges = Array.from({ length: 9 }, () => ({ at: rnd() * Math.PI * 2, w: 0.14 + rnd() * 0.12, h: 12 + rnd() * 12 }));
    const lobes = Array.from({ length: 6 }, () => ({ at: rnd() * Math.PI * 2, w: 0.05 + rnd() * 0.05, h: 10 + rnd() * 16 }));
    const wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
    const pts = [];
    const STEPS = 360;
    for (let i = 0; i < STEPS; i++) {
      const t = (i / STEPS) * Math.PI * 2;
      let r = base(t);
      for (const m of ranges) {
        // A small range: a tall peak, then a lower peak, with straight (sharp) sides.
        const d = wrap(t - m.at);
        if (Math.abs(d) < m.w) {
          const u = (d + m.w) / (2 * m.w); // 0..1 across the range
          const peak1 = Math.max(0, 1 - Math.abs(u - 0.35) / 0.3);
          const peak2 = Math.max(0, 1 - Math.abs(u - 0.75) / 0.22) * 0.65;
          r += m.h * Math.max(peak1, peak2);
        }
      }
      for (const l of lobes) {
        const d = wrap(t - l.at);
        if (Math.abs(d) < l.w) r += l.h * Math.cos((d / l.w) * Math.PI / 2) ** 2;
      }
      pts.push(`${(100 + r * Math.cos(t)).toFixed(2)} ${(100 + r * Math.sin(t)).toFixed(2)}`);
    }
    return `<path d="M${pts.join('L')}Z"/>`;
  }

  // Droplets and tiny peaks just outside the main blob, so they land ahead of the spreading edge.
  function droplets(seed) {
    const rnd = seeded(seed);
    let out = '';
    for (let i = 0; i < 46; i++) {
      const t = rnd() * Math.PI * 2, r = 70 + rnd() * 26;
      const x = 100 + r * Math.cos(t), y = 100 + r * Math.sin(t);
      if (i % 5 === 0) {
        const s = 2 + rnd() * 3; // a tiny mountain
        out += `<path d="M${(x - s).toFixed(1)} ${(y + s * 0.6).toFixed(1)}L${x.toFixed(1)} ${(y - s).toFixed(1)}L${(x + s).toFixed(1)} ${(y + s * 0.6).toFixed(1)}Z"/>`;
      } else {
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + rnd() * 2.6).toFixed(1)}"/>`;
      }
    }
    return out;
  }

  const svgUrl = body => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}</svg>`)}")`;

  function addStyle() {
    if (styleReady) return;
    const masks = [svgUrl(blob(7)), svgUrl(blob(23)), svgUrl(droplets(41))].join(',');
    const css =
      '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}' +
      `::view-transition-new(root){-webkit-mask-image:${masks};mask-image:${masks};` +
      '-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-size:0 0,0 0,0 0;mask-size:0 0,0 0,0 0}' +
      '::view-transition-group(tt-splash){animation:none}' +
      '::view-transition-old(tt-splash),::view-transition-new(tt-splash){animation:none}';
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    styleReady = true;
  }

  // The switcher that was pressed, or else the first one visible on screen
  // (the header has separate desktop and phone switchers; only one shows at a time).
  function origin() {
    const SELECTOR = '[data-theme-toggle], #theme-toggle';
    const visible = el => el && el.getBoundingClientRect().width > 0;
    const pressed = document.activeElement?.closest?.(SELECTOR);
    const button = visible(pressed) ? pressed : [...document.querySelectorAll(SELECTOR)].find(visible);
    const r = button?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth - 40, y: 40 };
  }

  // Gentle start, steady spread, soft finish (quadratic), so the spill is visible from early on.
  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const easeOut = t => 1 - (1 - t) ** 3;

  // Mask keyframes: each layer grows from nothing at the button to well past the far corner.
  function maskFrames(o) {
    const far = Math.hypot(Math.max(o.x, innerWidth - o.x), Math.max(o.y, innerHeight - o.y));
    const end = far * 4.2; // every blob reaches at least ~48 of its 100 radius, so this covers the page
    const layers = [
      { delay: 0, span: 1, ease: easeInOut },     // main spill
      { delay: 0.1, span: 0.9, ease: easeInOut }, // second spill, a little behind
      { delay: 0, span: 0.85, ease: easeOut }     // droplets, quick off the mark
    ];
    const frames = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const sizes = layers.map(l => end * l.ease(Math.min(1, Math.max(0, (t - l.delay) / l.span))));
      const size = sizes.map(s => `${s.toFixed(1)}px ${s.toFixed(1)}px`).join(',');
      const pos = sizes.map(s => `${(o.x - s / 2).toFixed(1)}px ${(o.y - s / 2).toFixed(1)}px`).join(',');
      frames.push({ offset: t, maskSize: size, maskPosition: pos, webkitMaskSize: size, webkitMaskPosition: pos });
    }
    return frames;
  }

  // Orange drops splashing out of the button, on their own layer above the spill.
  function splash(o) {
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;view-transition-name:tt-splash';
    const towardLeft = o.x > innerWidth / 2;
    for (let i = 0; i < 16; i++) {
      const size = 4 + Math.random() * 10;
      const drop = document.createElement('span');
      drop.style.cssText = `position:absolute;left:${o.x - size / 2}px;top:${o.y - size / 2}px;width:${size}px;height:${size}px;` +
        `border-radius:50%;background:${DROP_COLOUR}`;
      layer.append(drop);
      // Mostly into the page: down, and away from the nearer side edge.
      const angle = (towardLeft ? Math.PI / 2 : 0) + Math.random() * Math.PI / 2 + (Math.random() - 0.5) * 0.6;
      const dist = 90 + Math.random() * 320;
      const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
      drop.animate([
        { transform: 'translate(0,0) scale(.4)', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx * 1.08}px,${dy * 1.08 + 12}px) scale(.6)`, opacity: 0 }
      ], { duration: 1100 + Math.random() * 500, delay: Math.random() * 150, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
    }
    document.body.append(layer);
    return layer;
  }

  window.TrippyThemeScene = (theme, flip) => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (busy || reduce || !document.startViewTransition || typeof document.documentElement.animate !== 'function') { flip(); return; }
    try { addStyle(); } catch { flip(); return; }
    busy = true;
    let layer = null;
    const o = origin();
    const vt = document.startViewTransition(() => { flip(); layer = splash(o); });
    const done = () => { layer?.remove(); busy = false; };
    vt.ready.then(() => {
      document.documentElement.animate(maskFrames(o), {
        duration: DURATION,
        easing: 'linear',
        fill: 'forwards',
        pseudoElement: '::view-transition-new(root)'
      });
      // Keep the transition (and the orange drops) on screen until the spill has finished.
      document.documentElement.animate([{ opacity: 1 }, { opacity: 1 }], {
        duration: DURATION,
        pseudoElement: '::view-transition-new(tt-splash)'
      });
    }, done);
    vt.finished.then(done, done);
  };
})();
