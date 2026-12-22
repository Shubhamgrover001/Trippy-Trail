/* Quick compare trail: the dotted route is drawn in real pixels around the text and the card deck,
   so it keeps its shape on phones, tablets and laptops. Laptops show dashes with a
   glowing dot; phones and tablets show one solid line with a streak of light gliding along it. */
(() => {
  'use strict';
  const { $, $$ } = window.Trippy;
  const section = $('#next-memory');
  if (!section) return;
  const inner = $('.memory-bridge-inner', section);
  const button = $('.memory-gallery-link', section);
  const copy = $('.memory-copy', section);
  const deck = $('.memory-scenes', section);
  const cards = $$('.memory-card', section);
  const lines = $$('.memory-route path', section);
  const gradient = $('.memory-route linearGradient', section);
  const spark = $('.memory-spark', section);
  const goal = $('.memory-goal', section);
  const tablet = window.matchMedia('(max-width: 980px)');
  let frame = 0;
  let lastPath = '';

  /**
   * Every number the three routes need, in pixels from the top left of the section.
   * offsetLeft / offsetTop ignore the tilt of each card, so the trail stays still while the deck shuffles.
   */
  function measure() {
    const origin = inner.getBoundingClientRect();
    const left = origin.left + inner.clientLeft;
    const top = origin.top + inner.clientTop;
    const copyBox = copy.getBoundingClientRect();
    const deckBox = deck.getBoundingClientRect();
    const deckX = deckBox.left - left;
    const deckY = deckBox.top - top;
    return {
      width: inner.clientWidth,
      height: inner.clientHeight,
      copyRight: copyBox.right - left,
      copyBottom: copyBox.bottom - top,
      deckY,
      deckLeft: deckX + Math.min(...cards.map(card => card.offsetLeft)),
      deckRight: deckX + Math.max(...cards.map(card => card.offsetLeft + card.offsetWidth)) + 26,
      cardTop: deckY + Math.min(...cards.map(card => card.offsetTop)),
      cardBottom: deckY + Math.max(...cards.map(card => card.offsetTop + card.offsetHeight))
    };
  }

  // Each route returns its start point, its end point and the SVG path between them.

  /** Phones: a round arch into the top of the cards and a round curve out below them. */
  function phoneRoute({ width, copyBottom, deckLeft, deckRight, cardTop, cardBottom }) {
    // Both curves meet behind the cards with the line running straight down, so there are no corners.
    const band = cardTop - copyBottom;
    const peak = copyBottom - band * .1;
    const into = deckRight - 84;
    const out = deckLeft + 50;
    const halfway = (cardTop + cardBottom) / 2;
    const start = { x: 22, y: cardTop - band * .12 };
    const end = { x: Math.min(width - 22, deckRight + 60), y: cardBottom - 80 };
    const path = `M${start.x} ${start.y}`
      + `C${start.x + (into - start.x) * .4} ${peak} ${into} ${peak} ${into} ${cardTop + 60}`
      + `C${into} ${halfway} ${out} ${halfway} ${out} ${cardBottom - 60}`
      + `C${out} ${cardBottom + 70} ${end.x} ${cardBottom + 70} ${end.x} ${end.y}`;
    return { start, end, path };
  }

  /** Tablets: the laptop sweep, but tied to the cards so it stays clear of the caption below them. */
  function tabletRoute({ width, copyRight, deckLeft, deckRight, cardTop, cardBottom }) {
    const space = deckLeft - copyRight;
    const cardHeight = cardBottom - cardTop;
    const enter = cardTop + cardHeight * .22;
    const leave = cardTop + cardHeight * .82;
    const start = { x: copyRight + 12, y: cardBottom + 34 };
    const end = { x: width - 34, y: cardTop - 14 };
    const path = `M${start.x} ${start.y}`
      + `C${start.x + space * .85} ${start.y - 14} ${deckLeft - space * .8} ${enter + 8} ${deckLeft + 24} ${enter}`
      + `C${deckLeft + 110} ${enter - 12} ${deckRight - 110} ${leave + 8} ${deckRight - 24} ${leave}`
      + `C${deckRight + 34} ${leave - 6} ${end.x - 22} ${cardTop + cardHeight * .42} ${end.x} ${end.y}`;
    return { start, end, path };
  }

  /** Laptops: one long sweep from the text, behind the cards, to the top right. */
  function laptopRoute({ width, height, copyRight, deckLeft, deckRight }) {
    const space = deckLeft - copyRight;
    const start = { x: copyRight + 14, y: height - 34 };
    const end = { x: Math.min(width - 40, deckRight + 170), y: height * .13 };
    const path = `M${start.x} ${start.y}`
      + `C${start.x + space * .75} ${start.y - 8} ${deckLeft - space * .75} ${height * .22} ${deckLeft + 30} ${height * .22}`
      + `C${deckLeft + 150} ${height * .22} ${deckRight - 130} ${height * .84} ${deckRight - 10} ${height * .8}`
      + `C${deckRight + 80} ${height * .76} ${end.x - 60} ${height * .46} ${end.x} ${end.y}`;
    return { start, end, path };
  }

  function chooseRoute(sizes) {
    const cardsBelowText = sizes.deckY >= sizes.copyBottom - 4;
    if (cardsBelowText) return phoneRoute(sizes);
    return tablet.matches ? tabletRoute(sizes) : laptopRoute(sizes);
  }

  function draw() {
    frame = 0;
    const route = chooseRoute(measure());
    const { start, end } = route;
    const path = route.path.replace(/-?\d+\.\d+/g, value => Number(value).toFixed(1));
    if (path === lastPath) return;
    lastPath = path;
    lines.forEach(line => line.setAttribute('d', path));
    gradient.setAttribute('x1', start.x);
    gradient.setAttribute('y1', start.y);
    gradient.setAttribute('x2', end.x);
    gradient.setAttribute('y2', end.y);
    spark.style.offsetPath = `path("${path}")`;
    goal.style.left = `${end.x}px`;
    goal.style.top = `${end.y}px`;
    section.classList.add('has-trail');
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  // Draw again whenever something the line goes around changes size.
  const sizeObserver = new ResizeObserver(queue);
  [inner, copy, button, $('.memory-description', section), deck].forEach(node => sizeObserver.observe(node));
  queue();

  // Draw the line in when the section is first seen, and only move while it is on screen.
  new IntersectionObserver(entries => {
    const visible = entries[entries.length - 1].isIntersecting;
    section.classList.toggle('trail-playing', visible);
    if (visible) section.classList.add('trail-seen');
  }, { rootMargin: '-15% 0px' }).observe(inner);
})();
