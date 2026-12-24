/*
 * Festive looks (Christmas, New Year). The dates and greetings live in config.js (TRIPPY_FESTIVE).
 * The right look is added by itself on its first day and taken off the page after its last day, in India time.
 * Styles: css/home/festive.css.
 */
(() => {
  'use strict';
  const { $, $$, element, todayInIndia } = window.Trippy;
  const root = document.documentElement;
  const hero = $('.hero');
  const sky = $('#sky-layer');
  const BULBS = 24;
  const FIREWORKS = 5;
  const RAYS = 12;

  function svg(tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    return node;
  }

  /** Every festive part carries data-festive, so removing the look is one line. */
  function add(parent, node, before = null) {
    node.dataset.festive = '';
    parent.insertBefore(node, before);
  }

  function decoration(className) {
    const node = element('div', className);
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  // ---- Shared by both looks -----------------------------------------------------------------------

  function addGreeting(text) {
    const eyebrow = $('.hero-eyebrow');
    add(eyebrow.parentElement, element('p', 'festive-greeting', text), eyebrow);
  }

  /** A string of bulbs hanging in three loops across the top of the page. */
  function addLights() {
    const lights = decoration('festive-lights');
    for (let index = 0; index < BULBS; index++) {
      const bulb = element('span');
      const position = (index + .5) / BULBS;
      bulb.style.setProperty('--x', position);
      bulb.style.setProperty('--drop', Math.abs(Math.sin(position * 3 * Math.PI)).toFixed(3));
      lights.append(bulb);
    }
    const wire = svg('svg', { viewBox: '0 0 300 100', preserveAspectRatio: 'none' });
    const loops = Array.from({ length: 61 }, (_, step) => {
      const position = step / 60;
      return `${(position * 300).toFixed(1)} ${(Math.abs(Math.sin(position * 3 * Math.PI)) * 100).toFixed(1)}`;
    });
    wire.append(svg('path', { d: `M${loops.join('L')}` }));
    lights.prepend(wire);
    add(hero, lights);
  }

  // ---- Christmas ----------------------------------------------------------------------------------

  function addSnow() {
    const snow = decoration('festive-snow');
    snow.append(element('span'), element('span'), element('span'));
    add(sky, snow);
  }

  /** A star and lights on the two tallest pines of the walking illustration. */
  function decorateTrees() {
    const trees = [
      { place: 'translate(44 68) scale(1.45)' },
      { place: 'translate(562 57) scale(1.65)' }
    ];
    const bulbs = [[-3, 11], [4, 15], [-7, 24], [2, 27], [9, 29], [-11, 40], [-2, 41], [8, 40]];
    trees.forEach(({ place }) => {
      const tree = svg('g', { class: 'festive-tree', transform: place });
      tree.append(svg('path', { class: 'festive-star', d: 'M0-7 1.8-2.4 6.7-2.2 2.9.9 4.1 5.7 0 3-4.1 5.7-2.9.9-6.7-2.2-1.8-2.4Z' }));
      bulbs.forEach(([cx, cy]) => tree.append(svg('circle', { cx, cy, r: 1.3 })));
      add($('.scenic-trail-art > g'), tree);
    });
  }

  // ---- New Year -----------------------------------------------------------------------------------

  function addFireworks() {
    const fireworks = decoration('festive-fireworks');
    for (let index = 0; index < FIREWORKS; index++) {
      const burst = svg('svg', { viewBox: '-50 -50 100 100' });
      for (let ray = 0; ray < RAYS; ray++) {
        const group = svg('g', { transform: `rotate(${ray * 360 / RAYS})` });
        group.append(svg('path', { d: 'M0-18V-38' }), svg('circle', { cy: -45, r: 1.8 }));
        burst.append(group);
      }
      fireworks.append(burst);
    }
    add(sky, fireworks);
  }

  // ---- Which look is on ---------------------------------------------------------------------------

  const looks = {
    'christmas': () => { addSnow(); decorateTrees(); },
    'new-year': () => { addFireworks(); }
  };

  function update() {
    const today = todayInIndia();
    const festival = (window.TRIPPY_FESTIVE || []).find(({ from, to }) => from <= today && today <= to);
    const look = festival && looks[festival.look] ? festival.look : '';
    if (look === (root.dataset.festive || '')) return;

    $$('[data-festive]', document.body).forEach(node => node.remove());
    delete root.dataset.festive;
    if (!look) return;
    root.dataset.festive = look;
    addGreeting(festival.greeting);
    addLights();
    looks[look]();
  }

  update();
  // A page left open past midnight changes too.
  setInterval(update, 60 * 1000);
  document.addEventListener('visibilitychange', update);
})();
