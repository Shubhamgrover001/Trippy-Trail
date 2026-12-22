/* Quick compare (#next-memory): a deck of four trip cards. The top card's caption and gallery link sit beside it. */
(() => {
  'use strict';
  const { $, $$, scrollBehavior, autoplay } = window.Trippy;
  const section = $('#next-memory');
  if (!section) return;
  const trips = {
    shangarh: {
      title: 'Shangarh',
      caption: 'Shangarh: three days, a homestay and easy walks. Starts and ends at Aut bus stand.'
    },
    jibhi: {
      title: 'Jibhi, Shoja & Tirthan',
      caption: 'Jibhi, Shoja and Tirthan: five days Delhi to Delhi, with one proper walking day at Jalori Pass.'
    },
    kashmir: {
      title: 'Kashmir',
      caption: 'Kashmir: six days from Srinagar airport, with Dal Lake, Gulmarg and Pahalgam.',
      photoNote: 'Gadsar Lake is shown for inspiration; it is not on this route.'
    },
    manali: {
      title: 'Manali & Sissu',
      caption: 'Manali and Sissu: five days Delhi to Delhi, with a snow day in Sissu through the Atal Tunnel.',
      photoNote: 'Sissu in winter. Photo by Danish Puri / Unsplash (credits at the bottom of the page).',
      noGalleryPhotos: true
    }
  };
  const cards = $$('[data-memory]', section);
  const order = cards.map(card => card.dataset.memory);
  let selected = 'shangarh';

  const nextTrip = () => order[(order.indexOf(selected) + 1) % order.length];

  function select(key) {
    selected = key;
    const trip = trips[key];
    cards.forEach((card, index) => {
      const depth = (index - order.indexOf(key) + cards.length) % cards.length; // 0 is the card on top
      const onTop = depth === 0;
      card.classList.toggle('is-active', onTop);
      card.setAttribute('aria-pressed', String(onTop));
      if (onTop) card.setAttribute('aria-describedby', 'memory-description');
      else card.removeAttribute('aria-describedby');
      card.style.setProperty('--depth', depth);
      card.style.zIndex = String(cards.length - depth);
    });
    $('#memory-description').textContent = trip.caption;
    $('#memory-gallery-label').textContent = trip.noGalleryPhotos ? 'See the gallery' : `See ${trip.title} photos`;
    $('#memory-photo-note').textContent = trip.photoNote || 'Destination photo. Credits in the gallery.';
  }

  const restart = autoplay({
    area: section,
    hoverArea: $('.memory-scenes', section),
    next: () => select(nextTrip()),
    every: 4000,
    threshold: .3
  });
  cards.forEach(card => card.addEventListener('click', () => {
    // Tapping the top card shows the next one; tapping a card behind brings it to the top.
    const key = card.dataset.memory;
    select(key === selected ? nextTrip() : key);
    $('#memory-selection-status').textContent = `${trips[selected].title} selected. ${trips[selected].caption}`;
    restart();
  }));

  // Follow the trip the visitor looks at in the trip details.
  document.addEventListener('trippy:trip-details', event => select(event.detail.key));
  select(window.TrippyTripDetails.selectedTrip());

  $('#memory-gallery-link').addEventListener('click', event => {
    const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    const filter = $(`[data-gallery-filter="${selected}"]`);
    if (opensNewTab || !filter) return;
    event.preventDefault();
    filter.click();
    $('#gallery').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    filter.focus({ preventScroll: true });
  });
})();
