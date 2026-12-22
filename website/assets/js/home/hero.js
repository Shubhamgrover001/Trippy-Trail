/* Hero: the photo slideshow with its round buttons, and the next-departure chip. */
(() => {
  'use strict';
  const { $, $$, prefersReducedMotion, autoplay } = window.Trippy;

  // ---- Photos ---------------------------------------------------------------------------

  // key: matches data-hero-scene on the round photo buttons.
  const scenes = {
    shangarh: {
      name: 'Shangarh',
      mood: 'Two nights by the meadow, from Aut',
      image: 'assets/img/shangarh-green-meadows.webp',
      thumb: 'assets/img/shangarh-village-sunset-800.webp',
      alt: 'Green Shangarh meadows beneath forested mountains'
    },
    jibhi: {
      name: 'Jibhi, Shoja & Tirthan',
      mood: 'Overnight Volvo from Delhi, Jalori Pass, Tirthan river',
      image: 'assets/img/jibhi-mist-hills-hero.webp',
      thumb: 'assets/img/jibhi-mountain-views-800.webp',
      alt: 'Mist over forested hills and snowy ridges in Jibhi, Himachal Pradesh'
    },
    manali: {
      name: 'Manali & Sissu',
      mood: 'Atal Tunnel, snow at Sissu, Old Manali',
      image: 'assets/img/manali-sissu-snow.webp',
      thumb: 'assets/img/manali-sissu-snow-800.webp',
      alt: 'Snow-covered mountains and pine trees around the road at Sissu, Lahaul'
    },
    kashmir: {
      name: 'Kashmir',
      mood: 'Six days in Srinagar, Gulmarg and Pahalgam',
      image: 'assets/img/kashmir-gadsar-lake.webp',
      thumb: 'assets/img/kashmir-gadsar-lake-800.webp',
      alt: 'Turquoise Gadsar Lake beneath rocky peaks in Kashmir'
    },
    // Photos from our own trips have no itinerary behind them, so the round button opens the gallery.
    waterfall: {
      ownPhoto: true,
      name: 'At the waterfall',
      mood: 'See more photos in the gallery',
      image: 'assets/img/trips/trip-04.jpg',
      thumb: 'assets/img/trips/trip-04.jpg',
      alt: 'A large group of travellers posing on rocks in front of a waterfall'
    },
    stonewall: {
      ownPhoto: true,
      name: 'A break at the top',
      mood: 'See more photos in the gallery',
      image: 'assets/img/trips/trip-03.jpg',
      thumb: 'assets/img/trips/trip-03.jpg',
      alt: 'Friends sitting on a stone wall with mountains and blue sky behind them'
    }
  };
  const order = Object.keys(scenes);
  const routeButton = $('#hero-route-button');
  let current = 'jibhi';

  /** Destination photos have a smaller "-800" copy for phones; our own photos come in one size. */
  const smallPhoto = scene => (scene.ownPhoto ? scene.image : scene.image.replace('.webp', '-800.webp'));

  function crossFade(image, scene) {
    // A copy of the old photo sits on top, the new one loads underneath, then the copy fades out.
    const oldPhoto = image.cloneNode();
    oldPhoto.className = 'hero-fade';
    oldPhoto.removeAttribute('fetchpriority');
    oldPhoto.alt = '';
    image.after(oldPhoto);

    // The browser prefers srcset over src, so both must change.
    if (scene.ownPhoto) image.removeAttribute('srcset');
    else image.srcset = `${smallPhoto(scene)} 800w, ${scene.image} 1800w`;
    image.src = scene.image;
    image.alt = scene.alt;

    const remove = () => oldPhoto.remove();
    const fadeOut = () => {
      if (prefersReducedMotion()) { remove(); return; }
      const fade = oldPhoto.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' });
      fade.finished.then(remove, remove);
    };
    image.decode().then(fadeOut, fadeOut);
  }

  function showScene(key) {
    current = key;
    const scene = scenes[key];
    const image = $('.hero-art > img');
    if (!image.src.endsWith(scene.image)) crossFade(image, scene);

    const thumb = $('#hero-ticket-thumb');
    if (thumb.getAttribute('src') !== scene.thumb) {
      if (!prefersReducedMotion()) thumb.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
      thumb.src = scene.thumb;
    }
    $('#hero-scene-name').textContent = scene.name;
    $('#hero-scene-label').textContent = scene.ownPhoto ? 'From our own trips' : 'Featured trip';
    $('#hero-scene-mood').textContent = scene.mood;
    routeButton.dataset.trip = key;
    routeButton.setAttribute('aria-label', scene.ownPhoto ? 'See our trip photos' : `See the ${scene.name} itinerary`);
    $$('[data-hero-scene]').forEach(button => {
      const active = button.dataset.heroScene === key;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  // Load the next photos early so the first change is smooth.
  Object.values(scenes).forEach(scene => { new Image().src = smallPhoto(scene); });

  const restart = autoplay({
    area: $('#hero-visual'),
    next: () => showScene(order[(order.indexOf(current) + 1) % order.length]),
    every: 5000
  });

  // Screen readers hear the photo name only when the visitor picks one.
  const announcement = document.createElement('p');
  announcement.className = 'sr-only';
  announcement.setAttribute('aria-live', 'polite');
  $('.scene-picker').after(announcement);
  $$('[data-hero-scene]').forEach(button => button.addEventListener('click', () => {
    showScene(button.dataset.heroScene);
    announcement.textContent = `${scenes[current].name} photo shown.`;
    restart();
  }));

  // Runs before the shared [data-trip] click handler (trip-dialogs.js), which expects a real trip.
  routeButton.addEventListener('click', event => {
    if (!scenes[current].ownPhoto) return;
    event.stopImmediatePropagation();
    $('#gallery').scrollIntoView();
  }, true);

  // ---- Next departure ---------------------------------------------------------------------
  // The chip shows each upcoming departure in turn; the header label always shows the first one.
  // Both are removed when there are no dates.

  const departures = window.TrippyDates.allUpcoming();
  const chip = $('#next-batch-chip');
  const headerLabel = $('#header-batch');
  if (!departures.length) {
    chip.remove();
    headerLabel.remove();
    return;
  }
  $('[data-next-batch]', headerLabel).textContent = departures[0].label;
  headerLabel.hidden = false;

  let shown = 0;
  function showDeparture() {
    const { label, trip, route, days } = departures[shown];
    $('[data-next-batch]', chip).textContent = label;
    $('[data-batch-trips]', chip).textContent = trip;
    $('[data-batch-route]', chip).textContent = route;
    $('[data-batch-countdown]', chip).textContent = days === 1 ? ', leaves tomorrow' : `, ${days} days to go`;
    // The WhatsApp message (contact.js) names the departure the visitor is looking at.
    chip.dataset.batchLabel = label;
    chip.dataset.batchTrip = trip;
  }
  showDeparture();
  if (departures.length < 2) return;

  autoplay({
    area: chip,
    every: 4000,
    next: () => {
      shown = (shown + 1) % departures.length;
      chip.classList.add('nb-fading');
      setTimeout(() => {
        showDeparture();
        chip.classList.remove('nb-fading');
      }, 280);
    }
  });
})();
