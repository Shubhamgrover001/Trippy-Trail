/*
 * Trippy Trail: home page behaviour (index.html)
 * ------------------------------------------------
 * Plain JavaScript, no build step. Each feature is a self-contained IIFE (an "(() => { ... })();" block)
 * that finds its own section and returns early if the section is not on the page.
 *
 * MODULES (in file order)
 *   - Trip catalogue (window.TRIPPY_TRIPS): trips, day-by-day plans, packages and prices
 *   - Home page core: mobile menu, filters, saved trips, dialogs, toasts
 *   - PDF export (loads assets/js/pdf-libs.js only when a visitor downloads an itinerary)
 *   - Itineraries and booking (payments switched off by config.js, code kept)
 *   - Gallery (uploader hidden on the live site)
 *   - Reviews (section hidden on the live site, kept for the planned Google Form)
 *   - Hero slideshow, reveals and scroll effects
 *   - Walking group illustration
 *   - Theme (light / dark / system)
 *   - Quick compare card deck and its dotted trail (#next-memory)
 *   - Sky: sun, meteors and day/night light
 *   - FAQ (one answer open at a time)
 *   - Policy pop-ups, contact links, collaborate photo, next-departure chip
 *   - Pointer light and theme reveal, floating chat button, Meet Mukul photo stack
 *
 * SETTINGS live in assets/js/config.js (contact numbers, departures, payments and API switches).
 * Do not add inline <script> to index.html: its Content-Security-Policy only allows the hashed inline scripts.
 * After any change, bump CACHE in sw.js so visitors get the new file.
 */

/* Illustrative packages for the demo. Replace with operator-approved rates before taking bookings. */
(() => {
  'use strict';
  const groupOffer = Object.freeze({ minimumPeople: 8, discountPercent: 5, maximumPeople: 30, isSample: true });
  window.TRIPPY_BOOKING_POLICY = groupOffer;
  window.TRIPPY_TRIPS = {
    shangarh: {
      id: 'shangarh', title: 'Shangarh', region: 'Himachal Pradesh', duration: '3 days, 2 nights', days: 3, nights: 2,
      headline: 'Two nights by the Shangarh meadow',
      description: 'Meet at Aut bus stand, drive up into the Sainj valley and stay two nights in a homestay near the Shangarh meadow. The walking is easy and the evenings are quiet.',
      image: 'assets/img/shangarh-green-meadows.webp', imageAlt: 'Green Shangarh meadows beneath forested mountains',
      imageCaption: 'Shangarh meadow (destination photo)',
      places: ['Shangarh meadows', 'Shangchul Mahadev temple', 'Shangarh village', 'Sainj Valley'],
      start: 'Aut bus stand', end: 'Aut bus stand',
      transferNote: 'Proposed shared vehicle transfers from Aut and sightseeing along this route. Travel to and from Aut is extra.',
      mealSummary: '2 breakfasts + 2 dinners',
      staySummary: '2 nights in a local homestay',
      activitySummary: 'Meadow walks, village time, a possible bonfire',
      bonfire: 'One proposed bonfire evening at the stay, only if weather, property rules and local permissions allow. No bonfire is guaranteed.',
      accessNote: 'Easy walks can be adapted to the group. Final stops, local access and stay arrangements need confirmation.',
      packages: {
        standard: { label: 'Standard', pricePaise: 599900, stay: 'Shared homestay, twin/triple sharing', description: 'A simple local stay and all proposed package inclusions.' },
        comfort: { label: 'Comfort', pricePaise: 849900, stay: 'Upgraded homestay, twin sharing', description: 'The same route with an upgraded room category.' }
      },
      itinerary: [
        { title: 'Aut to Shangarh', places: 'Aut → Shangarh meadows', description: 'Meet the group at Aut bus stand and drive up to Shangarh. Check in at the homestay, say hello to everyone, and walk out to the meadow before it gets dark.', meals: 'Dinner', stay: 'Shangarh homestay' },
        { title: 'Shangarh village and the temple', places: 'Shangarh village, temple surroundings, Sainj Valley', description: 'After breakfast, walk through the village to the Shangchul Mahadev temple. The meadow belongs to the temple, so keep it quiet and carry your litter back. In the afternoon, an easy outing in the Sainj valley. Dinner at the stay, and a bonfire if the weather and the property allow it.', meals: 'Breakfast + dinner', stay: 'Shangarh homestay' },
        { title: 'Back to Aut', places: 'Shangarh → Aut', description: 'Breakfast, one more walk if you want it, then check out and drive back down to Aut for your onward travel.', meals: 'Breakfast', stay: 'Return journey, no overnight stay' }
      ],
      inclusions: ['2 nights in the selected stay category', '2 breakfasts and 2 dinners', 'Proposed shared Aut–Shangarh return transfers', 'Sightseeing transport on the described route', 'Group coordination during the trip'],
      exclusions: ['Travel to and from Aut', 'Lunches, snacks and drinks', 'Entry charges or activities not expressly included', 'Travel insurance and personal expenses', 'Applicable taxes, if any, to be confirmed in the final quote'],
      sources: ['https://greathimalayannationalpark.org/valleys/sainj-valley/']
    },
    jibhi: {
      id: 'jibhi', title: 'Jibhi, Shoja & Tirthan', region: 'Himachal Pradesh', duration: '5 days, 4 nights', days: 5, nights: 4,
      priceOnRequest: true, startCity: 'Delhi',
      headline: 'Delhi to Delhi, with a day at Jalori Pass',
      description: 'Overnight Volvo from Delhi into the Banjar valley: Jibhi waterfall, a day on the Jalori trail and a riverside afternoon in Tirthan.',
      image: 'assets/img/jibhi-mountain-views.webp', imageAlt: 'Snow-covered mountains framed by pine branches, photographed from Jibhi',
      imageCaption: 'Views from Jibhi (destination photo)',
      places: ['Jibhi waterfall', 'Jibhi village', 'Shoja', 'Jalori Pass', 'Serolsar Lake trail', 'Tirthan Valley'],
      start: 'Delhi (overnight Volvo)', end: 'Delhi',
      transferNote: 'Proposed Volvo from Delhi to Aut and back, plus shared local transfers between the listed stops. Pickup point and time to be confirmed with the team.',
      mealSummary: '2 breakfasts + 2 dinners',
      staySummary: '2 nights in Jibhi / Shoja + 2 nights on the Volvo',
      activitySummary: 'Waterfall visit, Jalori trail, Tirthan riverside',
      bonfire: 'One proposed bonfire evening at the stay, only if weather, property rules and local permissions allow. No bonfire is guaranteed.',
      accessNote: 'Late December can bring snow. Jalori Pass and the Serolsar Lake trail depend on weather and road access; a shorter local walk replaces them if needed. Nights in late December go close to or below freezing, so pack thermals, a proper jacket and shoes with grip.',
      packages: {
        standard: { label: 'Standard', pricePaise: null, stay: 'Shared homestay, triple/quad sharing', description: 'Cosy local stays and all proposed package inclusions.' },
        comfort: { label: 'Comfort', pricePaise: null, stay: 'Upgraded rooms, twin/triple sharing', description: 'The same route with an upgraded room category.' }
      },
      itinerary: [
        { title: 'Overnight Volvo from Delhi', places: 'Delhi → overnight Volvo', description: 'Meet the group at the Delhi pickup point in the evening and board the overnight Volvo towards Aut.', meals: 'None', stay: 'Overnight Volvo' },
        { title: 'Aut to Jibhi', places: 'Aut → Jibhi waterfall → Jibhi', description: 'Reach Aut in the morning and transfer to Jibhi. Check in, rest, then take an easy walk to Jibhi waterfall and the village. Dinner together, with a bonfire if conditions allow.', meals: 'Dinner', stay: 'Jibhi / Shoja homestay' },
        { title: 'Jalori Pass and Serolsar Lake', places: 'Shoja, Jalori Pass, Serolsar Lake trail', description: 'After breakfast, drive up through Shoja to Jalori Pass. If the road and trail are open, the group walks through the forest to Serolsar Lake and back. You need to be reasonably fit and wear shoes with grip. If there is too much snow or it isn’t safe, we do a shorter local walk instead.', meals: 'Breakfast + dinner', stay: 'Jibhi / Shoja homestay' },
        { title: 'Riverside in Tirthan', places: 'Jibhi → Tirthan Valley → Aut', description: 'Check out after breakfast and spend the day by the Tirthan river: village lanes, trout streams and time to sit still. In the evening, transfer to Aut for the Volvo back to Delhi.', meals: 'Breakfast', stay: 'Overnight Volvo' },
        { title: 'Back in Delhi', places: 'Arrive Delhi', description: 'Reach Delhi in the morning. Exact arrival time depends on the road; keep onward plans flexible.', meals: 'None', stay: 'Trip ends' }
      ],
      inclusions: ['Delhi–Aut–Delhi Volvo seats', '2 nights in the selected stay category', '2 breakfasts and 2 dinners', 'Local transfers for the described route', 'Trip captain and group coordination'],
      exclusions: ['Lunches, snacks and drinks', 'Any entry, permit or specialist guide charges', 'Snow gear and personal expenses', 'Travel insurance', 'Applicable taxes, if any, to be confirmed in the final quote'],
      sources: ['https://himachaltourism.gov.in/destination/kullu-2/']
    },
    manali: {
      id: 'manali', title: 'Manali & Sissu', region: 'Himachal Pradesh', duration: '5 days, 4 nights', days: 5, nights: 4,
      priceOnRequest: true, startCity: 'Delhi',
      headline: 'Delhi to Delhi, with a snow day in Sissu',
      description: 'Overnight Volvo from Delhi to Manali, a snow day in Sissu through the Atal Tunnel and an easy day around Solang and Old Manali.',
      image: 'assets/img/manali-sissu-snow.webp', imageAlt: 'Snow-covered mountains and pine trees around the road at Sissu, Lahaul',
      imageCaption: 'Sissu in winter (destination photo)',
      places: ['Old Manali', 'Hadimba Temple', 'Atal Tunnel', 'Sissu', 'Solang Valley', 'Vashisht'],
      start: 'Delhi (overnight Volvo)', end: 'Delhi',
      transferNote: 'Proposed Volvo from Delhi to Manali and back, plus shared local sightseeing transport. Pickup point and time to be confirmed with the team.',
      mealSummary: '2 breakfasts + 2 dinners',
      staySummary: '2 nights in Manali + 2 nights on the Volvo',
      activitySummary: 'Old Manali, Sissu snow day, Solang Valley',
      bonfire: 'One proposed bonfire evening at the stay, only if weather, property rules and local permissions allow. No bonfire is guaranteed.',
      accessNote: 'The Atal Tunnel road to Sissu can close in heavy snow, and local rules may require union taxis beyond certain points (extra). If Sissu is closed, the day moves to Solang or nearby snow points. December nights in Manali can drop below freezing, and Sissu is colder, so pack thermals, gloves and a proper jacket.',
      packages: {
        standard: { label: 'Standard', pricePaise: null, stay: 'Hotel, triple/quad sharing', description: 'A comfortable stay and all proposed package inclusions.' },
        comfort: { label: 'Comfort', pricePaise: null, stay: 'Upgraded hotel, twin/triple sharing', description: 'The same route with an upgraded room category.' }
      },
      itinerary: [
        { title: 'Overnight Volvo from Delhi', places: 'Delhi → overnight Volvo', description: 'Meet the group at the Delhi pickup point in the evening and board the overnight Volvo towards Manali.', meals: 'None', stay: 'Overnight Volvo' },
        { title: 'Hadimba Temple and Old Manali', places: 'Manali, Hadimba Temple, Old Manali, Mall Road', description: 'Reach Manali in the morning, check in and rest. In the afternoon, visit Hadimba Temple and wander Old Manali’s cafés and Mall Road. Dinner together.', meals: 'Dinner', stay: 'Manali hotel' },
        { title: 'Snow day in Sissu', places: 'Manali → Atal Tunnel → Sissu → Manali', description: 'An early start through the Atal Tunnel to Sissu on the Lahaul side. In winter the Sissu waterfall is usually frozen and there is snow to play in. Back to Manali in the evening, with a bonfire if conditions allow.', meals: 'Breakfast + dinner', stay: 'Manali hotel' },
        { title: 'Solang Valley and the Volvo back', places: 'Solang Valley, Vashisht → Volvo', description: 'Check out after breakfast and head to Solang Valley (activities extra), then the Vashisht hot springs on the way back. Board the evening Volvo to Delhi.', meals: 'Breakfast', stay: 'Overnight Volvo' },
        { title: 'Back in Delhi', places: 'Arrive Delhi', description: 'Reach Delhi in the morning. Exact arrival time depends on the road; keep onward plans flexible.', meals: 'None', stay: 'Trip ends' }
      ],
      inclusions: ['Delhi–Manali–Delhi Volvo seats', '2 nights in the selected stay category', '2 breakfasts and 2 dinners', 'Shared sightseeing transport for the described route', 'Trip captain and group coordination'],
      exclusions: ['Lunches, snacks and drinks', 'Union taxis where local rules require them', 'Snow gear, Solang activities and entry tickets', 'Travel insurance and personal expenses', 'Applicable taxes, if any, to be confirmed in the final quote'],
      sources: ['https://himachaltourism.gov.in/destination/manali/']
    },
    kashmir: {
      id: 'kashmir', title: 'Kashmir', region: 'Srinagar, Gulmarg, Pahalgam', duration: '6 days, 5 nights', days: 6, nights: 5,
      headline: 'Srinagar, Gulmarg and Pahalgam in six days',
      description: 'Three nights in Srinagar with a day trip to Gulmarg, then two nights in Pahalgam on the Lidder river. Flights to and from Srinagar are not included.',
      image: 'assets/img/kashmir-gadsar-lake.webp', imageAlt: 'Turquoise Gadsar Lake beneath rocky peaks in Kashmir',
      imageCaption: 'Gadsar Lake, which is not on this route',
      places: ['Dal Lake', 'Srinagar gardens', 'Gulmarg', 'Pahalgam', 'Lidder riverside'],
      start: 'Srinagar airport', end: 'Srinagar airport',
      transferNote: 'Proposed shared airport and route transfers. Flights, Gondola tickets and local union-taxi excursions are extra.',
      mealSummary: '5 breakfasts + 5 dinners',
      staySummary: '3 nights Srinagar + 2 nights Pahalgam',
      activitySummary: 'Dal Lake, Mughal gardens, Gulmarg, Pahalgam',
      bonfire: 'An optional bonfire can be requested at the Pahalgam stay. Availability, permission and any extra charge must be confirmed; it is not included in this price.',
      accessNote: 'Route access and activities depend on season and local conditions. Gondola rides and extra valley excursions are optional and subject to separate tickets and availability.',
      packages: {
        standard: { label: 'Standard', pricePaise: 1899900, stay: 'Local hotels, twin/triple sharing', description: 'Comfortable local stays and all proposed package inclusions.' },
        comfort: { label: 'Comfort', pricePaise: 2699900, stay: 'Upgraded hotels, twin sharing', description: 'The same route with upgraded room categories.' }
      },
      itinerary: [
        { title: 'Arrive in Srinagar', places: 'Srinagar airport → Dal Lake', description: 'Land at Srinagar airport and transfer to the hotel. The evening is free around Dal Lake, and a short shared shikara ride is planned if local conditions allow.', meals: 'Dinner', stay: 'Srinagar hotel' },
        { title: 'Srinagar gardens and the lake', places: 'Srinagar, Mughal garden stops', description: 'A few of the Mughal gardens in Srinagar, then free time by the lake or in the old lanes. Which gardens you visit, and their entry fees, are confirmed before the trip.', meals: 'Breakfast + dinner', stay: 'Srinagar hotel' },
        { title: 'A day in Gulmarg', places: 'Srinagar → Gulmarg → Srinagar', description: 'Day trip to Gulmarg and back to Srinagar for the night. The Gondola is optional and paid separately, and it depends on tickets, the weather and whether it is running that day.', meals: 'Breakfast + dinner', stay: 'Srinagar hotel' },
        { title: 'Srinagar to Pahalgam', places: 'Srinagar → Pahalgam', description: 'Drive to Pahalgam and check in. In the afternoon, an easy walk along the Lidder river. The rest of the day is yours.', meals: 'Breakfast + dinner', stay: 'Pahalgam hotel' },
        { title: 'A free day in Pahalgam', places: 'Pahalgam, Lidder riverside', description: 'A slow day around Pahalgam. You can ask for a side trip to Aru or Betaab Valley; local transport and entry fees are extra. The hotel may set up a bonfire for a charge, so ask them.', meals: 'Breakfast + dinner', stay: 'Pahalgam hotel' },
        { title: 'Back to Srinagar airport', places: 'Pahalgam → Srinagar airport', description: 'Breakfast, check out and drive back to Srinagar airport. Check a sensible flight time with us before you book your tickets.', meals: 'Breakfast', stay: 'Departure day, no overnight stay' }
      ],
      inclusions: ['5 nights in the selected hotel category', '5 breakfasts and 5 dinners', 'Proposed shared Srinagar airport transfers', 'Shared transport for the described main route', 'One proposed short shared shikara ride, subject to conditions'],
      exclusions: ['Flights or travel to and from Srinagar', 'Lunches, snacks and drinks', 'Gondola, garden entry and activity tickets', 'Local union taxis, optional valley tours and bonfire charges', 'Insurance, personal expenses and applicable taxes, if any'],
      sources: ['https://divcomkashmir.jk.gov.in/tourist-place/dal-lake/', 'https://www.jktdc.co.in/info.aspx?id=7', 'https://jktdc.co.in/info.aspx?id=10']
    }
  };
})();

/* Home page core: mobile menu, trip filters, saved trips, trip/plan dialogs and toasts. */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  // One catalog powers prices, complete packages and quick route previews.
  const tripData = Object.fromEntries(Object.entries(window.TRIPPY_TRIPS).map(([key, trip]) => [key, {
    title: trip.title, region: trip.region, image: trip.image, imageAlt: trip.imageAlt,
    tagline: trip.headline, itinerary: trip.itinerary.map(day => [day.title, day.description])
  }]));
  const formatRupees = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount / 100);
  // A departure date and trip length as a short range, e.g. ("2026-12-24", 5) -> "24–28 Dec".
  // An end date set in config.js (TRIPPY_DEPARTURE_ENDS) wins over the trip length.
  window.TRIPPY_BATCH_RANGE = (date, days, tripId) => {
    const start = new Date(`${date}T00:00:00Z`);
    const fixedEnd = (((window.TRIPPY_DEPARTURE_ENDS || {})[tripId]) || {})[date];
    const end = /^\d{4}-\d{2}-\d{2}$/.test(fixedEnd || '') && fixedEnd >= date ? new Date(`${fixedEnd}T00:00:00Z`) : new Date(start);
    if (end.getTime() === start.getTime()) end.setUTCDate(start.getUTCDate() + days - 1);
    const day = d => d.getUTCDate();
    const mon = d => new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' }).format(d);
    return start.getUTCMonth() === end.getUTCMonth() ? `${day(start)}–${day(end)} ${mon(end)}` : `${day(start)} ${mon(start)} – ${day(end)} ${mon(end)}`;
  };
  // Next batch label from config.js departures, e.g. "24–28 Dec".
  window.TRIPPY_NEXT_BATCH = tripId => {
    const trip = window.TRIPPY_TRIPS[tripId];
    if (!trip) return '';
    // India date (not UTC), and only batches from tomorrow on: the same rule as the booking form.
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const next = ((window.TRIPPY_DEPARTURES || {})[tripId] || []).filter(v => /^\d{4}-\d{2}-\d{2}$/.test(v) && v > today).sort()[0];
    return next ? window.TRIPPY_BATCH_RANGE(next, trip.days, tripId) : '';
  };
  // Trips listed in config.js TRIPPY_DATES_ON_REQUEST, while they have no upcoming date.
  window.TRIPPY_ON_REQUEST = tripId => (window.TRIPPY_DATES_ON_REQUEST || []).includes(tripId) && !window.TRIPPY_NEXT_BATCH(tripId);
  window.TRIPPY_NO_DATES_LABEL = tripId => window.TRIPPY_ON_REQUEST(tripId) ? 'Dates on request' : 'Dates announced soon';
  $$('[data-next-batch]').forEach(node => { node.textContent = window.TRIPPY_NEXT_BATCH(node.dataset.nextBatch) || window.TRIPPY_NO_DATES_LABEL(node.dataset.nextBatch); });
  $$('[data-dates-on-request]').forEach(node => { node.hidden = !window.TRIPPY_ON_REQUEST(node.dataset.datesOnRequest); });
  $$('[data-price-range]').forEach(node => {
    if (window.TRIPPY_TRIPS[node.dataset.priceRange].priceOnRequest) { node.textContent = 'Price on request'; return; }
    const prices = Object.values(window.TRIPPY_TRIPS[node.dataset.priceRange].packages).map(item => item.pricePaise);
    node.textContent = `${formatRupees(Math.min(...prices))}–${formatRupees(Math.max(...prices))}`;
  });
  $$('[data-trip-duration]').forEach(node => { node.textContent = window.TRIPPY_TRIPS[node.dataset.tripDuration].duration; });


  const cards = $$('[data-trip-card]');
  const filterButtons = $$('[data-filter]');
  const tripDialog = $('#trip-dialog');
  const planDialog = $('#plan-dialog');
  const photoDialog = $('#photo-dialog');
  const dialogs = [tripDialog, planDialog, photoDialog];
  const openers = new WeakMap();
  let currentTrip = 'shangarh';
  let currentCategory = 'all';
  let currentDestination = null;
  const legacySavedKey = 'trippy-trail:saved:v1';
  const savedKeyPrefix = 'trippy-trail:saved:v2:';
  const unsavedTripChanges = new Map();
  let savedTrips = new Set();

  function refreshSavedTrips() {
    try {
      const storage = window.localStorage;
      const legacyValue = storage.getItem(legacySavedKey);
      let legacy = [];
      try { legacy = JSON.parse(legacyValue || '[]'); } catch { /* Ignore a malformed legacy list. */ }
      const next = new Set(Array.isArray(legacy) ? legacy.filter(key => Object.hasOwn(tripData, key)) : []);
      Object.keys(tripData).forEach(key => {
        const value = storage.getItem(savedKeyPrefix + key);
        // Migrate lazily on an explicit change. A stored 0 overrides old v1 saves.
        // Reading never writes a snapshot that could overwrite another tab's work.
        if (value !== null) {
          if (value === '1') next.add(key); else next.delete(key);
        }
      });
      savedTrips = next;
    } catch { /* A private or local-file browser can still use an in-memory shortlist. */ }
    unsavedTripChanges.forEach((saved, key) => {
      if (saved) savedTrips.add(key); else savedTrips.delete(key);
    });
  }
  refreshSavedTrips();

  let toastTimer;

  function toast(message) {
    const box = $('#toast');
    clearTimeout(toastTimer);
    (dialogs.find(dialog => dialog.open) || document.body).append(box);
    box.textContent = message;
    box.hidden = false;
    toastTimer = setTimeout(() => { box.hidden = true; }, 5000);
  }

  function closeMenu(restoreFocus = false) {
    const toggle = $('.menu-toggle');
    $('#mobile-nav').hidden = true;
    $$('#mobile-nav a.is-pressed').forEach(link => link.classList.remove('is-pressed'));
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) toggle.focus();
  }

  $('.menu-toggle').addEventListener('click', () => {
    const toggle = $('.menu-toggle');
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    $('#mobile-nav').hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menuOpenY = window.scrollY;
  });
  // The phone menu closes once the visitor scrolls the page (a small nudge of the finger is ignored).
  let menuOpenY = 0;
  window.addEventListener('scroll', () => {
    if ($('#mobile-nav a.is-pressed')) return; // a link was tapped: it closes the menu itself
    if (!$('#mobile-nav').hidden && Math.abs(window.scrollY - menuOpenY) > 40) closeMenu();
  }, { passive: true });
  // Phone menu links light up while pressed and stay lit for a moment after the tap,
  // so the visitor sees which one they chose before the menu closes.
  $$('#mobile-nav a').forEach(link => {
    link.addEventListener('pointerdown', () => link.classList.add('is-pressed'));
    link.addEventListener('pointercancel', () => link.classList.remove('is-pressed'));
    link.addEventListener('click', event => {
      // Show the tap for a moment, close the menu, then scroll: scrolling while the menu is
      // still open would aim too low, because the header shrinks when the menu closes.
      const target = document.querySelector(link.hash);
      if (!target) { closeMenu(); return; }
      event.preventDefault();
      link.classList.add('is-pressed');
      setTimeout(() => {
        closeMenu();
        history.pushState(null, '', link.hash);
        target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      }, 180);
    });
  });
  $$('#mobile-nav [data-book]').forEach(button => button.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !$('#mobile-nav').hidden) closeMenu(true);
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });

  $$('a[href="#top"]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    closeMenu();
    $('.site-header a[href="#top"]')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#top');
  }));

  $$('a[href="#photo-credits"]').forEach(link => link.addEventListener('click', () => {
    $('#photo-credits').open = true;
  }));

  function updateSavedUI() {
    $('#saved-count').textContent = String(savedTrips.size);
    $$('[data-save]').forEach(button => {
      const key = button.dataset.save;
      const saved = savedTrips.has(key);
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${tripData[key].title} ${saved ? 'from' : 'to'} your shortlist`);
    });
  }

  function applyFilter(category = 'all', destination = null) {
    currentCategory = category;
    currentDestination = destination;
    let count = 0;
    cards.forEach(card => {
      const categoryMatch = category === 'all' || (category === 'saved' ? savedTrips.has(card.dataset.tripCard) : card.dataset.category === category);
      const show = categoryMatch && (!destination || card.dataset.tripCard === destination);
      card.hidden = !show;
      if (show) count += 1;
    });
    filterButtons.forEach(button => {
      const active = button.dataset.filter === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const place = destination ? ` for ${tripData[destination].title}` : '';
    $('#results-count').textContent = `${count} ${count === 1 ? 'trip' : 'trips'}${place}${category === 'saved' ? ' in your shortlist' : ''}`;
    $('#empty-trails').hidden = count > 0;
    $('#empty-title').textContent = category === 'saved' ? 'Nothing saved yet.' : 'No trip matches that.';
    $('#empty-description').textContent = category === 'saved' ? 'Tap the heart on a trip to keep it here.' : 'Nothing fits both filters. Change one, or show all four trips.';
    document.dispatchEvent(new CustomEvent('trippy:filter'));
  }

  updateSavedUI();
  window.addEventListener('storage', event => {
    if (event.key !== null && event.key !== legacySavedKey && !event.key.startsWith(savedKeyPrefix)) return;
    try { if (event.storageArea && event.storageArea !== window.localStorage) return; } catch { return; }
    refreshSavedTrips();
    updateSavedUI();
    if (currentCategory === 'saved') {
      const focusedCard = document.activeElement?.closest('[data-trip-card]');
      applyFilter(currentCategory, currentDestination);
      if (focusedCard?.hidden) ($('[data-trip-card]:not([hidden]) [data-save]') || $('#show-all-trails')).focus({ preventScroll: true });
    }
  });
  $$('[data-save]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.save;
    const save = !savedTrips.has(key);
    refreshSavedTrips();
    let persisted = false;
    try {
      // One atomic key per destination: unrelated additions cannot overwrite each other.
      window.localStorage.setItem(savedKeyPrefix + key, save ? '1' : '0');
      unsavedTripChanges.delete(key);
      persisted = true;
    } catch { unsavedTripChanges.set(key, save); }
    if (save) savedTrips.add(key); else savedTrips.delete(key);
    updateSavedUI();
    if (currentCategory === 'saved') {
      applyFilter(currentCategory, currentDestination);
      if (!savedTrips.has(key)) ($('[data-trip-card]:not([hidden]) [data-save]') || $('#show-all-trails')).focus({ preventScroll: true });
    }
    toast(`${tripData[key].title} ${save ? 'added to' : 'removed from'} your shortlist.${persisted ? '' : ' For this tab only; browser storage is unavailable.'}`);
  }));
  filterButtons.forEach(button => button.addEventListener('click', () => {
    applyFilter(button.dataset.filter);
    $('#hero-destination').value = 'all';
    $('#hero-mood').value = ['slow', 'forest', 'views'].includes(button.dataset.filter) ? button.dataset.filter : 'all';
  }));
  $('#show-all-trails').addEventListener('click', () => {
    applyFilter('all');
    $('#hero-destination').value = 'all';
    $('#hero-mood').value = 'all';
    $('[data-filter="all"]').focus({ preventScroll: true });
  });
  $('#trail-finder').addEventListener('submit', event => {
    event.preventDefault();
    const destination = $('#hero-destination').value;
    applyFilter($('#hero-mood').value, tripData[destination] ? destination : null);
    $('#trails').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });

  function openDialog(dialog, trigger) {
    closeMenu();
    $$('dialog[open]').forEach(other => { if (other !== dialog) other.close(); });
    openers.set(dialog, trigger || document.activeElement);
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    $('[data-close]', dialog)?.focus({ preventScroll: true });
  }
  dialogs.forEach(dialog => {
    $$('[data-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if ($('#toast').parentElement === dialog) {
        $('#toast').hidden = true;
        document.body.append($('#toast'));
      }
      if (document.querySelector('dialog[open]')) return;
      document.body.style.overflow = '';
      const opener = openers.get(dialog);
      const parentDialog = opener?.closest?.('dialog');
      if (opener?.isConnected && opener.getClientRects().length && (!parentDialog || parentDialog.open)) opener.focus({ preventScroll: true });
      else ($('.menu-toggle').getClientRects().length ? $('.menu-toggle') : $('[data-plan]')).focus({ preventScroll: true });
    });
  });

  const photoSlots = $$('[data-photo-slot]');
  const initialPhotos = new Map(photoSlots.map(slot => [slot.dataset.photoSlot, {
    src: $('img', slot).getAttribute('src'), alt: $('img', slot).alt,
    status: $('.photo-status', slot).innerHTML
  }]));
  const previewPhotos = new Map();
  function updateDialogPhoto(key) {
    const photo = previewPhotos.get(key);
    const image = $('#trip-dialog-image');
    // The browser prefers srcset over src, so clear it or the pop-up keeps showing the first trip's photo.
    image.removeAttribute('srcset');
    image.src = photo?.url || tripData[key].image;
    image.alt = photo ? `Your selected ${tripData[key].title} photo preview` : tripData[key].imageAlt;
    $('.photo-status', tripDialog).innerHTML = `<span></span>${photo ? 'Your photo preview' : 'Destination photo'}`;
  }

  $$('[data-trip]').forEach(button => button.addEventListener('click', () => {
    currentTrip = button.dataset.trip;
    const trip = tripData[currentTrip];
    $('#trip-dialog-title').textContent = trip.title;
    $('#trip-dialog-tagline').textContent = trip.tagline;
    $('#itinerary').replaceChildren(...trip.itinerary.map(([title, text], index) => {
      const item = document.createElement('li');
      const number = document.createElement('span');
      number.className = 'day-number';
      number.textContent = String(index + 1).padStart(2, '0');
      const content = document.createElement('div');
      const heading = document.createElement('h4');
      heading.textContent = title;
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      content.append(heading, paragraph);
      item.append(number, content);
      return item;
    }));
    const por = Boolean(window.TRIPPY_TRIPS[currentTrip]?.priceOnRequest);
    $('#trip-dialog .dialog-note').textContent = por
      ? 'A day-by-day outline of this trip. Final timings are confirmed with your group.'
      : `${window.TRIPPY_NEXT_BATCH?.(currentTrip) ? `Next batch: ${window.TRIPPY_NEXT_BATCH(currentTrip)}.` : window.TRIPPY_ON_REQUEST(currentTrip) ? 'Dates for this trip are on request.' : 'Dates for this trip are announced soon.'} The itinerary can change with weather and road conditions.`;
    const canEstimate = !window.TrippyBooking?.isBookable || window.TrippyBooking.isBookable(currentTrip);
    $('#trip-dialog .details-enquiry p').textContent = por
      ? 'Prices for this trip are shared on request. Message us and the team will reply with the price for your dates and group.'
      : canEstimate
        ? 'See the price for your group, including 5% off for 8 or more. The team confirms dates, rates and availability before you pay.'
        : window.TRIPPY_ON_REQUEST(currentTrip)
          ? 'Dates for this trip are on request. Message us on WhatsApp and the team will share the dates and the price for your group (5% off for 8 or more).'
          : 'Dates for this trip are not fixed yet. Message us on WhatsApp and the team will share the next dates and the price for your group (5% off for 8 or more).';
    $('#trip-plan-button').firstChild.textContent = por ? 'Ask price on WhatsApp ' : canEstimate ? 'Check price & book ' : 'Ask dates on WhatsApp ';
    updateDialogPhoto(currentTrip);
    openDialog(tripDialog, button);
  }));

  function openPlan(key, trigger) {
    if (tripData[key]) $('#plan-destination').value = tripData[key].title;
    if (key === 'custom') $('#plan-destination').value = 'A different destination';
    $('#enquiry-form').hidden = false;
    $('#enquiry-result').hidden = true;
    openDialog(planDialog, trigger);
  }
  $$('[data-plan]').forEach(button => button.addEventListener('click', () => openPlan(button.dataset.plan, button)));
  $('#trip-plan-button').addEventListener('click', event => {
    if (window.TrippyBooking?.isBookable && !window.TrippyBooking.isBookable(currentTrip)) { window.TrippyBooking.askPrice(currentTrip); return; }
    else if (window.TrippyBooking) window.TrippyBooking.open(currentTrip, event.currentTarget);
    else openPlan(currentTrip, $('[data-plan]'));
  });

  const now = new Date();
  $('#plan-people').step = '1';
  const indiaParts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric' }).formatToParts(now);
  const currentYear = Number(indiaParts.find(part => part.type === 'year').value);
  const currentMonth = Number(indiaParts.find(part => part.type === 'month').value) - 1;
  for (let index = 0; index < 12; index += 1) {
    const date = new Date(Date.UTC(currentYear, currentMonth + index, 1));
    const label = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    $('#plan-month').add(new Option(label, label));
  }
  $('#enquiry-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const people = Number($('#plan-people').value);
    if (!Number.isInteger(people) || people < 1 || people > 30) {
      $('#plan-people').setCustomValidity('Enter a whole number from 1 to 30.');
      $('#plan-people').reportValidity();
      return;
    }
    const notes = $('#plan-notes').value.trim();
    const dates = $('#plan-dates').value.trim();
    const lines = [
      'Hi Trippy Trail, I want to plan a trip.', '',
      `Destination: ${$('#plan-destination').value}`,
      `When: ${$('#plan-month').value}`,
      ...(dates ? [`Preferred dates: ${dates}`] : []),
      `Travellers: ${people}`,
      `Budget per person: ${$('#plan-budget').value}`,
      `Travel style: ${$('#plan-style').value}`,
      ...(notes ? ['', `Notes: ${notes}`] : []), '',
      'Can you send me the dates, itinerary, starting point, what’s included and the price? Thanks.'
    ];
    $('#enquiry-message').value = lines.join('\n');
    form.hidden = true;
    $('#enquiry-result').hidden = false;
    $('#enquiry-message').focus({ preventScroll: false });
  });
  $('#plan-people').addEventListener('input', () => $('#plan-people').setCustomValidity(''));
  $('#edit-enquiry').addEventListener('click', () => {
    $('#enquiry-result').hidden = true;
    $('#enquiry-form').hidden = false;
    $('#plan-destination').focus();
  });
  $('#copy-enquiry').addEventListener('click', async () => {
    const message = $('#enquiry-message');
    if (!message.value.trim()) { toast('Add a message before copying.'); return; }
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable');
      await navigator.clipboard.writeText(message.value);
      toast('Message copied. Paste it into WhatsApp, email or Instagram and send it when you are ready.');
    } catch {
      message.focus();
      message.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Selection remains available for manual copying. */ }
      toast(copied ? 'Message copied. Nothing has been sent.' : 'Message selected. Use Ctrl+C or Command+C to copy it, then paste it into WhatsApp or Instagram.');
    }
  });

  $('#open-photo-tools').addEventListener('click', event => openDialog(photoDialog, event.currentTarget));
  const maxPhotoBytes = 15 * 1024 * 1024;
  let photoGeneration = 0;
  function resetPhotos(showFeedback = true) {
    photoGeneration += 1;
    photoSlots.forEach(slot => {
      const original = initialPhotos.get(slot.dataset.photoSlot);
      $('img', slot).src = original.src;
      $('img', slot).alt = original.alt;
      $('.photo-status', slot).innerHTML = original.status;
    });
    previewPhotos.forEach(photo => URL.revokeObjectURL(photo.url));
    previewPhotos.clear();
    $('#photo-input').value = '';
    updateDialogPhoto(currentTrip);
    if (showFeedback) $('#photo-feedback').textContent = 'Preview reset. The destination photographs are back.';
    document.dispatchEvent(new CustomEvent('trippy:photos-reset'));
  }
  $('#reset-photos').addEventListener('click', () => resetPhotos());
  $('#photo-input').addEventListener('change', async event => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    resetPhotos(false);
    const generation = photoGeneration;
    const messages = [];
    if (files.length > photoSlots.length) messages.push('Only the first seven files were considered.');
    let added = 0;
    for (const [index, file] of files.slice(0, photoSlots.length).entries()) {
      if (!file.type.startsWith('image/')) { messages.push(`File ${index + 1} is not a supported image.`); continue; }
      if (file.size > maxPhotoBytes) { messages.push(`File ${index + 1} exceeds the 15 MB limit.`); continue; }
      const url = URL.createObjectURL(file);
      const probe = new Image();
      probe.src = url;
      try { await probe.decode(); } catch { URL.revokeObjectURL(url); messages.push(`File ${index + 1} could not be read; try JPEG, PNG or WebP.`); continue; }
      if (generation !== photoGeneration) { URL.revokeObjectURL(url); return; }
      const slot = photoSlots[index];
      previewPhotos.set(slot.dataset.photoSlot, { url });
      $('img', slot).src = url;
      $('img', slot).alt = `Your selected photo preview for ${slot.dataset.photoSlot.replace(/journal(\d)/, 'travel journal $1')}`;
      $('.photo-status', slot).innerHTML = '<span></span>Your photo preview';
      added += 1;
    }
    if (generation !== photoGeneration) return;
    updateDialogPhoto(currentTrip);
    $('#photo-feedback').textContent = `${added} ${added === 1 ? 'photo' : 'photos'} added to this temporary preview. Nothing was uploaded. ${messages.join(' ')}`.trim();
  });

  // No booking, messaging, analytics or image-upload requests are made by this page.
  // The original profile is opened only by the visitor's explicit link action.
})();

/* Browser-only PDF export. Vendored libraries and embedded fonts also work in the portable HTML. */
(() => {
  'use strict';
  const FONT_URLS = ['assets/fonts/dm-sans-400.ttf', 'assets/fonts/dm-sans-600.ttf', 'assets/fonts/manrope-800.ttf'];
  let fontBytesPromise;
  let libsPromise;
  // The PDF tools are about 1 MB, so they download only when a visitor asks for a PDF.
  function loadLibs() {
    if (window.PDFLib && window.fontkit) return Promise.resolve();
    if (!libsPromise) {
      libsPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/js/pdf-libs.js';
        script.onload = resolve;
        script.onerror = () => { libsPromise = null; script.remove(); reject(new Error('The PDF tools could not be loaded.')); };
        document.head.append(script);
      });
    }
    return libsPromise;
  }

  function loadFonts() {
    if (!fontBytesPromise) {
      fontBytesPromise = Promise.all(FONT_URLS.map(async url => {
        const response = await fetch(url);
        if (!response.ok) throw new Error('The estimate fonts could not be loaded.');
        return response.arrayBuffer();
      })).catch(error => { fontBytesPromise = null; throw error; });
    }
    return fontBytesPromise;
  }

  // Retain the traveller's text; normalize only whitespace and typographic dashes.
  const clean = value => String(value ?? '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim();
  function wrap(value, width, measure) {
    const lines = [];
    let line = '';
    for (const word of clean(value).split(' ')) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate) <= width) { line = candidate; continue; }
      if (line) { lines.push(line); line = ''; }
      if (measure(word) <= width) { line = word; continue; }
      // Long names or unbroken text must not escape a column.
      const parts = typeof Intl.Segmenter === 'function'
        ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word), part => part.segment)
        : Array.from(word);
      for (const part of parts) {
        if (line && measure(line + part) > width) { lines.push(line); line = ''; }
        line += part;
      }
    }
    if (line || !lines.length) lines.push(line);
    return lines;
  }

  async function create({ draft, trip, reference, methodLabel, formatMoney, formatDate, itineraryOnly = false }) {
    await loadLibs();
    if (!window.PDFLib || !window.fontkit) throw new Error('The PDF exporter has not loaded. Please reopen the page.');
    const { PDFDocument, rgb } = window.PDFLib;
    const documentPdf = await PDFDocument.create();
    documentPdf.registerFontkit(window.fontkit);
    const bytes = await loadFonts();
    const [regular, semibold, heading] = await Promise.all(bytes.map(value => documentPdf.embedFont(value, { subset: true })));
    const created = new Date();
    documentPdf.setTitle(itineraryOnly ? `Trippy Trail - ${trip.title} - Itinerary` : `Trippy Trail - ${trip.title} - Estimate ${reference}`);
    documentPdf.setAuthor('Trippy Trail');
    documentPdf.setSubject(itineraryOnly ? 'Itinerary may change with weather and road conditions. Dates, prices and seats are confirmed by the team.' : 'Trip estimate. No payment taken and no reservation made.');
    documentPdf.setCreator('Trippy Trail estimate builder');
    documentPdf.setCreationDate(created);
    documentPdf.setModificationDate(created);
    documentPdf.setLanguage('en-IN');

    const W = 595.28, H = 841.89, M = 44, CW = W - M * 2, BOTTOM = 765;
    const color = hex => rgb(...hex.match(/\w\w/g).map(part => parseInt(part, 16) / 255));
    const C = { ink: color('143d32'), muted: color('5b6e62'), orange: color('ed632a'), lime: color('e4f18b'), pale: color('f1f4e8'), line: color('d9dfcf'), white: rgb(1, 1, 1) };
    let page, y;
    const lineHeight = 15;

    function text(value, x, top, { size = 10.5, font = regular, fill = C.ink } = {}) {
      page.drawText(clean(value), { x, y: H - top - size, size, font, color: fill });
    }
    function rect(x, top, width, height, fill) {
      page.drawRectangle({ x, y: H - top - height, width, height, color: fill });
    }
    function rule(top, x = M, width = CW) {
      page.drawLine({ start: { x, y: H - top }, end: { x: x + width, y: H - top }, color: C.line, thickness: 0.7 });
    }
    function linesFor(value, width = CW, size = 10.5, font = regular) {
      return wrap(value, width, line => font.widthOfTextAtSize(line, size));
    }
    function linesAt(lines, x, top, options = {}) {
      const leading = options.leading || lineHeight;
      lines.forEach((line, index) => text(line, x, top + index * leading, options));
      return top + lines.length * leading;
    }
    function paragraph(value, x, top, width, options = {}) {
      return linesAt(linesFor(value, width, options.size || 10.5, options.font || regular), x, top, options);
    }
    function right(value, top, size = 11, font = semibold, edge = W - M) {
      text(value, edge - font.widthOfTextAtSize(clean(value), size), top, { size, font });
    }
    function newPage(title, subtitle) {
      page = documentPdf.addPage([W, H]);
      page.drawCircle({ x: 59, y: H - 52, size: 15, color: C.orange });
      page.drawSvgPath('M13 14c2 0 2 22 11 22s10-22 11-22M8 15c3-4 8-4 11-3m10 0c4-1 8 0 11 3', { x: 44, y: H - 37, scale: 0.62, borderColor: C.white, borderWidth: 3 });
      text('TrippyTrail', 83, 36, { size: 21, font: heading });
      text('Good vibes. Great trails.', 83, 63, { size: 8.5, fill: C.muted });
      rect(W - M - 140, 41, 140, 25, C.pale);
      text(itineraryOnly ? 'TRIP ITINERARY' : 'TRIP ESTIMATE', W - M - 128, 48, { size: 8.1, font: semibold });
      rule(92);
      text(title, M, 112, { size: 29, font: heading });
      y = paragraph(subtitle, M, 154, CW, { size: 10, fill: C.muted }) + 20;
    }
    function section(label) {
      text(label, M, y, { size: 9, font: semibold, fill: C.muted });
      y += 25;
    }
    function pair(label, value, x, top, width, detail = '') {
      text(label, x, top, { size: 8.5, fill: C.muted });
      let end = paragraph(value, x, top + 15, width, { font: semibold, size: 11 });
      if (detail) end = paragraph(detail, x, end + 3, width, { size: 9, fill: C.muted, leading: 13 });
      return end;
    }

    // The on-screen quote is the authority for this demo: do not recalculate or drop paise here.
    const price = draft.quote;
    const stay = trip.packages[draft.packageKey];
    if (itineraryOnly) {
      newPage(trip.title, `${trip.region}  |  ${trip.duration}`);
      y = Math.max(y, 193);
      text(`Reference: ${reference}`, M, y, { size: 8.5, fill: C.muted });
      right(`Prepared ${new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(created)}`, y, 8.5, regular);
      y += 34;
      const half = (CW - 30) / 2, half2 = M + half + 30;
      y = paragraph(trip.description, M, y, CW, { size: 10.5 }) + 20;
      y = Math.max(
        pair('START / FINISH', trip.start, M, y, half, `Return to ${trip.end}`),
        pair('MEALS', trip.mealSummary, half2, y, half)
      ) + 20;
      y = Math.max(
        pair('STANDARD STAY', trip.packages.standard.stay, M, y, half),
        pair('COMFORT STAY', trip.packages.comfort.stay, half2, y, half)
      ) + 22;
      section('PLACES ON THE ROUTE');
      y = paragraph(trip.places.join('  |  '), M, y, CW, { size: 10 }) + 22;
      rect(M, y, CW, 52, C.pale);
      paragraph('Proposed plan only. Dates, prices, availability and arrangements are not confirmed. Please confirm everything with Trippy Trail before planning around this itinerary.', M + 16, y + 11, CW - 32, { size: 9, fill: C.muted, leading: 13 });
    } else {
    newPage(trip.title, `${trip.region}  |  ${trip.duration}`);
    y = Math.max(y, 193);
    text(`Reference: ${reference}`, M, y, { size: 8.5, fill: C.muted });
    right(`Prepared ${new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(created)}`, y, 8.5, regular);
    y += 34;
    const col = (CW - 30) / 2, col2 = M + col + 30;
    y = Math.max(
      pair('DEPARTURE DATE', formatDate(draft.preferredArrival), M, y, col, 'Departure - the team confirms seats'),
      pair('YOUR GROUP', `${draft.people} traveller${draft.people === 1 ? '' : 's'}`, col2, y, col, trip.mealSummary)
    ) + 20;
    y = Math.max(
      pair('STAY STYLE', stay.label, M, y, col, stay.stay),
      pair('START / FINISH', trip.start, col2, y, col, `Return to ${trip.end}`)
    ) + 18;

    const methodTop = y;
    const methodEnd = methodLabel ? pair('SIMULATED PAYMENT METHOD', methodLabel, col2, methodTop, col) : methodTop;
    let nameEnd = methodTop;
    if (draft.leadName) {
      text('LEAD TRAVELLER', M, methodTop, { size: 8.5, fill: C.muted });
      const name = clean(draft.leadName);
      const supported = new Set(semibold.getCharacterSet());
      if (Array.from(name).every(character => supported.has(character.codePointAt(0)))) {
        nameEnd = paragraph(name, M, methodTop + 15, col, { size: 11, font: semibold });
      } else {
        // Preserve scripts outside the Latin font (for example Hindi) using the browser's text shaping.
        // Only this optional field is an image; all estimate details and amounts stay selectable text.
        await document.fonts.ready;
        const scale = 3, size = 11, leading = 17, pad = 8;
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Unable to render the traveller name.');
        context.font = `600 ${size}px "DM Sans", sans-serif`;
        const nameLines = wrap(name, col - pad * 2, line => context.measureText(line).width);
        const height = nameLines.length * leading + pad * 2;
        canvas.width = Math.ceil(col * scale); canvas.height = Math.ceil(height * scale);
        context.scale(scale, scale);
        context.font = `600 ${size}px "DM Sans", sans-serif`;
        context.textBaseline = 'alphabetic'; context.fillStyle = '#143d32';
        nameLines.forEach((line, index) => context.fillText(line, pad, pad + size + index * leading));
        const nameImage = await documentPdf.embedPng(canvas.toDataURL('image/png'));
        page.drawImage(nameImage, { x: M - pad, y: H - (methodTop + 15 - pad) - height, width: col, height });
        nameEnd = methodTop + 15 + nameLines.length * leading;
      }
    }
    y = Math.max(nameEnd, methodEnd) + 24;
    const boxTop = y, edge = W - M - 20;
    const offerRow = 0;
    rect(M, boxTop, CW, 190 + offerRow, C.pale);
    text('YOUR ESTIMATED PRICE', M + 20, boxTop + 17, { size: 9, font: semibold, fill: C.muted });
    text(`${formatMoney(price.unitPaise)} × ${draft.people} traveller${draft.people === 1 ? '' : 's'}`, M + 20, boxTop + 43);
    right(formatMoney(price.subtotalPaise), boxTop + 43, 11, semibold, edge);
    text(`Group saving (${price.discountPercent}%)`, M + 20, boxTop + 69);
    right(`${price.discountPaise ? '-' : ''}${formatMoney(price.discountPaise)}`, boxTop + 69, 11, semibold, edge);
    if (offerRow) {
      text(`First trip offer (${price.offerPercent}%, code ${price.offerCode})`, M + 20, boxTop + 95);
      right(`-${formatMoney(price.offerPaise)}`, boxTop + 95, 11, semibold, edge);
    }
    rule(boxTop + 98 + offerRow, M + 20, CW - 40);
    text('Estimated total', M + 20, boxTop + 115 + offerRow, { size: 12, font: semibold });
    right(formatMoney(price.totalPaise), boxTop + 108 + offerRow, 26, heading, edge);
    text('Before applicable taxes. Extras excluded.', M + 20, boxTop + 151 + offerRow, { size: 8.7, fill: C.muted });
    right(`${formatMoney(price.perPersonPaise)} per person`, boxTop + 151 + offerRow, 9, regular, edge);
    y = boxTop + 210 + offerRow;
    text('No payment taken. No reservation made.', M, y, { font: semibold, size: 11 });
    y = paragraph('This is an estimate, not an invoice or booking confirmation. Final rates, taxes, availability and arrangements are confirmed with Trippy Trail.', M, y + 21, CW, { size: 9.5, fill: C.muted, leading: 14 }) + 15;
    paragraph(`Group offer: ${window.TRIPPY_BOOKING_POLICY?.discountPercent || 5}% off for ${window.TRIPPY_BOOKING_POLICY?.minimumPeople || 8}+ travellers. Your proposed itinerary and package details follow.`, M, y, CW, { size: 9, fill: C.muted, leading: 13 });

    }

    newPage('Day by day', `${trip.title}  |  ${trip.duration}  |  Stops and arrangements need confirmation.`);
    for (const [index, day] of trip.itinerary.entries()) {
      const bodyX = M + 55, bodyWidth = CW - 55;
      const title = linesFor(day.title, bodyWidth, 12, semibold);
      const places = linesFor(day.places, bodyWidth, 9.5);
      const description = linesFor(day.description, bodyWidth, 10);
      const meals = linesFor(`Meals: ${day.meals}`, bodyWidth, 9);
      const overnight = linesFor(`Stay: ${day.stay}`, bodyWidth, 9);
      const blockHeight = title.length * 16 + places.length * 14 + description.length * 14.5 + (meals.length + overnight.length) * 13 + 42;
      if (y + blockHeight > BOTTOM) newPage('Day by day (continued)', `${trip.title}  |  Proposed day-by-day itinerary`);
      rect(M, y, 37, 28, C.lime);
      text(String(index + 1).padStart(2, '0'), M + 10, y + 6, { size: 11, font: heading });
      let contentY = linesAt(title, bodyX, y, { size: 12, font: semibold, leading: 16 }) + 5;
      contentY = linesAt(places, bodyX, contentY, { size: 9.5, fill: C.muted, leading: 14 }) + 9;
      contentY = linesAt(description, bodyX, contentY, { size: 10, leading: 14.5 }) + 9;
      contentY = linesAt(meals, bodyX, contentY, { size: 9, font: regular, fill: C.muted, leading: 13 });
      contentY = linesAt(overnight, bodyX, contentY, { size: 9, font: regular, fill: C.muted, leading: 13 });
      rule(contentY + 16);
      y = contentY + 32;
    }

    newPage('Included and not included', `${trip.title}  |  ${itineraryOnly ? 'Standard and Comfort options' : stay.label + ' stay'}  |  Package scope`);
    function ensure(height) {
      if (y + height > BOTTOM) newPage('Included and not included (continued)', `${trip.title}  |  Package details continued`);
    }
    function list(label, items) {
      const wrapped = items.map(item => linesFor(item, CW - 18, 10));
      ensure(26 + wrapped.reduce((height, lines) => height + lines.length * 14 + 7, 0));
      section(label);
      for (const lines of wrapped) {
        page.drawCircle({ x: M + 3, y: H - y - 6, size: 2, color: C.orange });
        y = linesAt(lines, M + 18, y, { size: 10, leading: 14 }) + 7;
      }
      y += 14;
    }
    function note(label, value) {
      const lines = linesFor(value, CW, 9.5);
      ensure(26 + lines.length * 14 + 14);
      section(label);
      y = linesAt(lines, M, y, { size: 9.5, fill: C.muted, leading: 14 }) + 18;
    }
    list('IN THE PACKAGE', trip.inclusions);
    list('BUDGET SEPARATELY FOR', trip.exclusions);
    note('ABOUT THE BONFIRE', trip.bonfire);
    note('BEFORE YOU SET OFF', trip.accessNote);
    note('CONFIRM WITH THE TEAM', 'Confirm dates, prices, applicable taxes, availability, room sharing, inclusions and cancellation terms directly with Trippy Trail before a real booking. No enquiry or booking has been sent by this page.');
    ensure(35);
    text('WhatsApp or call +91 89209 33972, Trippytrail.in@gmail.com', M, y, { size: 10, font: semibold });

    const pages = documentPdf.getPages();
    pages.forEach((item, index) => {
      page = item;
      rule(787);
      text(`${reference}  |  Estimate`, M, 798, { size: 8, fill: C.muted });
      right(`${index + 1} / ${pages.length}`, 798, 8, regular);
    });
    return { bytes: await documentPdf.save(), filename: itineraryOnly ? `Trippy_Trail_${trip.id}_Itinerary.pdf` : `Trippy_Trail_${trip.id}_Estimate_${reference}.pdf` };
  }

  window.TrippyEstimatePDF = Object.freeze({ create });
})();

/* Itineraries and booking: day-by-day pop-up, departures from config.js, price estimate and the booking dialog
   (online payment is switched off in config.js; the code is kept for later). */
(() => {
  'use strict';
  const catalog = window.TRIPPY_TRIPS || {};
  const policy = window.TRIPPY_BOOKING_POLICY || { minimumPeople: 8, discountPercent: 5, maximumPeople: 30 };
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const money = paise => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: paise % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(paise / 100);
  const safe = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

  // Prices use integer paise throughout. This calculation is an illustration, not a server-authoritative quote.
  function quote(tripId, packageKey, people) {
    if (!Object.hasOwn(catalog, tripId) || !Object.hasOwn(catalog[tripId].packages, packageKey)) return null;
    if (!Number.isInteger(people) || people < 1 || people > policy.maximumPeople) return null;
    if (catalog[tripId].priceOnRequest) return null;
    const unitPaise = catalog[tripId].packages[packageKey].pricePaise;
    const subtotalPaise = unitPaise * people;
    const discountPercent = people >= policy.minimumPeople ? policy.discountPercent : 0;
    const discountPaise = Math.round(subtotalPaise * discountPercent / 100 / 100) * 100; // whole rupees, same as the server
    const totalPaise = subtotalPaise - discountPaise;
    return Object.freeze({ tripId, packageKey, people, unitPaise, subtotalPaise, discountPercent, discountPaise, totalPaise, perPersonPaise: Math.round(totalPaise / people / 100) * 100, currency: 'INR', isDemo: true });
  }

  window.TrippyBooking = { quote, formatMoney: money };
  const section = $('#trip-details');
  const dialog = $('#booking-dialog');
  if (!section || !dialog) return;
  let selectedTrip = 'jibhi';
  let bookingOpener = null;
  let draft = null;
  let demoReference = '';
  const methods = { upi: 'UPI', card: 'Debit / credit card', bank: 'Net banking' };
  // Live mode (config.js: TRIPPY_API.enabled). Real departures, seats and a real seat hold from the Trippy Trail API.
  const live = window.TrippyLive && window.TrippyLive.enabled ? window.TrippyLive : null;
  let liveData = null;
  let liveFailed = false;
  const departureIdFor = (tripId, date) => liveData?.trips[tripId]?.departures.find(d => d.startDate === date)?.id;
  const seatsLeftFor = (tripId, date) => liveData?.trips[tripId]?.departures.find(d => d.startDate === date)?.seatsLeft ?? 0;
  function liveError(message) {
    const box = $('#booking-live-error');
    box.textContent = message || '';
    box.hidden = !message;
  }

  function renderDetails(key) {
    if (!Object.hasOwn(catalog, key)) return;
    selectedTrip = key;
    const trip = catalog[key];
    const por = Boolean(trip.priceOnRequest);
    // Without real departure dates there is no online estimate, so these buttons ask on WhatsApp instead.
    const canBook = !window.TrippyBooking?.isBookable || window.TrippyBooking.isBookable(key);
    const batch = window.TRIPPY_NEXT_BATCH ? window.TRIPPY_NEXT_BATCH(key) : '';
    $$('[data-trip-select]').forEach(button => {
      const selected = button.dataset.tripSelect === key;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    const panel = $('#trip-detail-panel');
    panel.setAttribute('aria-labelledby', `details-tab-${key}`);
    panel.innerHTML = `
      <div class="trip-overview">
        <figure class="trip-detail-photo"><img src="${safe(trip.image)}" alt="${safe(trip.imageAlt)}" width="900" height="650" loading="lazy" decoding="async"><div class="trip-photo-title"><h3>${safe(trip.title)}</h3><b>${safe(trip.duration)}</b></div><figcaption>${safe(trip.imageCaption)}</figcaption></figure>
        <div class="trip-detail-intro"><h3>${safe(trip.headline)}</h3><p>${safe(trip.description)}</p><ul class="trip-place-tags" aria-label="Proposed places to visit">${trip.places.map(place => `<li>${safe(place)}</li>`).join('')}</ul>${por ? `<div class="trip-detail-rate"><span>Next batch, ${safe(trip.startCity)} to ${safe(trip.startCity)}</span><strong>${safe(batch || window.TRIPPY_NO_DATES_LABEL(key))}</strong><p>Price on request, ask on WhatsApp</p></div><button type="button" class="button button-orange" data-book="${safe(key)}">Ask for the price</button>` : `<div class="trip-detail-rate"><span>Sample range, per person</span><strong>${money(trip.packages.standard.pricePaise)} <i>—</i> ${money(trip.packages.comfort.pricePaise)}</strong><p>Standard to Comfort, before applicable taxes</p>${window.TRIPPY_ON_REQUEST(key) ? '<p><b>Dates on request</b></p>' : ''}</div><button type="button" class="button button-orange" data-book="${safe(key)}">${canBook ? 'Build my trip estimate' : 'Ask dates &amp; price'}</button>`}</div>
      </div>
      <div class="trip-essential-grid"><div><span class="trip-essential-icon" aria-hidden="true">☾</span><div><span>THE STAY</span><strong>${safe(trip.staySummary)}</strong><p>Standard: ${safe(trip.packages.standard.stay)}. Comfort: ${safe(trip.packages.comfort.stay)}.</p></div></div><div><span class="trip-essential-icon" aria-hidden="true">☀</span><div><span>AT THE TABLE</span><strong>${safe(trip.mealSummary)}</strong><p>Meal days are listed below. Share any dietary needs with the team before confirming.</p></div></div><div><span class="trip-essential-icon" aria-hidden="true">↗</span><div><span>START &amp; FINISH</span><strong>${safe(trip.start)}</strong><p>${safe(trip.transferNote)}</p></div></div></div>
      <div class="trip-plan-grid"><div class="trip-day-plan"><div class="trip-subheading"><h3>Day by day.</h3></div><nav class="trip-day-jump" aria-label="Go to a day">${trip.itinerary.map((day, index) => `<button type="button" data-day-jump="${index}">Day ${index + 1}</button>`).join('')}</nav><ol class="trip-day-list">${trip.itinerary.map((day, index) => `<li id="trip-day-${safe(key)}-${index}"><details class="trip-itinerary-day"${index === 0 ? ' open' : ''}><summary><span class="trip-day-number">Day ${index + 1}</span><span class="trip-day-summary"><strong>${safe(day.title)}</strong><small>${safe(day.places)}</small></span><span class="trip-day-expand" aria-hidden="true">+</span></summary><div class="trip-day-content"><p>${safe(day.description)}</p><div class="trip-day-meta"><span><b>Meals</b>${safe(day.meals)}</span><span><b>Stay</b>${safe(day.stay)}</span></div></div></details></li>`).join('')}</ol></div><div class="trip-inclusion-column"><div class="trip-inclusion-box"><div class="trip-subheading"><h3>In the package.</h3></div><ul class="trip-included-list">${trip.inclusions.map(item => `<li>${safe(item)}</li>`).join('')}</ul></div><div class="trip-exclusion-box"><h4>Budget separately for</h4><ul>${trip.exclusions.map(item => `<li>${safe(item)}</li>`).join('')}</ul></div><div class="trip-good-note"><span>GOOD TO KNOW</span><p>Dates, seats and the final price are confirmed by the team before you pay. Plans can change with weather and road conditions.</p></div><div class="side-tip"><span class="tip-icon" aria-hidden="true"><svg class="icon"><use href="#icon-snow"/></svg></span><div class="tip-body"><span class="tip-label">Mountain weather</span><strong>Plans move with the weather.</strong><p>In December, snow can shut Jalori Pass or the road past the Atal Tunnel. When that happens we switch to a shorter walk or a nearer snow point and tell you on the day.</p></div></div></div></div>
      <div class="trip-good-to-know"><div><span class="trip-fire-mark trip-bonfire-mark" aria-hidden="true"><svg class="icon"><use href="#icon-bonfire"/></svg></span><h4>About the bonfire</h4><p>${safe(trip.bonfire)}</p></div><div><span class="trip-fire-mark" aria-hidden="true">↗</span><h4>Before you set off</h4><p>${safe(trip.accessNote)}</p></div></div>
      <div class="trip-details-bottom"><p>Like the sound of this one?<br><strong>See what it looks like for your group.</strong></p><div class="trip-details-actions"><button type="button" class="button button-outline" data-itinerary-pdf="${safe(key)}"><span>Download itinerary PDF</span></button>${por ? '' : `<button type="button" class="button button-dark" data-book="${safe(key)}">${canBook ? 'Explore sample pricing' : 'Ask dates on WhatsApp'}</button>`}<a class="button button-outline contact-btn" data-contact="whatsapp" data-source="trip" data-trip-title="${safe(trip.title)}" href="#" target="_blank" rel="noopener noreferrer" hidden>Ask on WhatsApp</a><a class="button button-outline contact-btn" data-contact="call" href="#" hidden>Call us</a></div></div><p class="trip-itinerary-status" id="trip-itinerary-status" role="status" aria-live="polite"></p>`;
    document.dispatchEvent(new CustomEvent('trippy:trip-details', { detail: { key } }));
  }

  // Trip details open in a pop-up. The close button sits top right; Esc and a click outside also close it.
  const itineraryDialog = $('#itinerary-dialog');
  let itineraryOpener = null;
  function showDay(index) {
    $$('[data-day-jump]', itineraryDialog).forEach((button, i) => {
      button.classList.toggle('is-active', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    });
    $$('.trip-day-list > li', itineraryDialog).forEach((item, i) => {
      item.hidden = i !== index;
      const details = $('details', item);
      if (details) details.open = true;
    });
  }
  function openItinerary(key, opener) {
    if (!Object.hasOwn(catalog, key) || !itineraryDialog) return;
    renderDetails(key);
    showDay(0);
    itineraryOpener = opener || document.activeElement;
    if (!itineraryDialog.open) itineraryDialog.showModal();
    itineraryDialog.scrollTop = 0;
    $('.itinerary-close', itineraryDialog).focus({ preventScroll: true });
  }
  if (itineraryDialog) {
    $('.itinerary-close', itineraryDialog).addEventListener('click', () => itineraryDialog.close());
    itineraryDialog.addEventListener('click', event => { if (event.target === itineraryDialog) itineraryDialog.close(); });
    itineraryDialog.addEventListener('close', () => { if (itineraryOpener?.isConnected) itineraryOpener.focus({ preventScroll: true }); });
    // "Day 1 … Day 5" buttons work like tabs: only the chosen day's details show under them.
    itineraryDialog.addEventListener('click', event => {
      const jump = event.target.closest('[data-day-jump]');
      if (jump) { showDay(Number(jump.dataset.dayJump)); return; }
      // The shown day stays open; its heading is not a collapse toggle here.
      if (event.target.closest('.trip-day-list summary')) event.preventDefault();
    });
    itineraryDialog.addEventListener('keydown', event => {
      const jump = event.target.closest('[data-day-jump]');
      if (!jump || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      const all = $$('[data-day-jump]', itineraryDialog);
      const next = (all.indexOf(jump) + (event.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length;
      showDay(next);
      all[next].focus();
    });
  }

  $$('[data-trip-select]').forEach(button => {
    button.addEventListener('click', () => openItinerary(button.dataset.tripSelect, button));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const buttons = $$('[data-trip-select]');
      const current = buttons.indexOf(button);
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      renderDetails(buttons[index].dataset.tripSelect);
      buttons[index].focus();
    });
  });

  function showTripDetails(key, moveFocus = true) {
    if (!Object.hasOwn(catalog, key)) return;
    $$('dialog[open]').forEach(other => { if (other !== itineraryDialog) other.close(); });
    openItinerary(key, document.activeElement && document.activeElement !== document.body ? document.activeElement : $(`#details-tab-${key}`));
  }

  function minimumDate() {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const value = type => Number(parts.find(part => part.type === type).value);
    return new Date(Date.UTC(value('year'), value('month') - 1, value('day') + 1)).toISOString().slice(0, 10);
  }

  function departuresFor(tripId) {
    const tomorrow = minimumDate();
    const custom = ((window.TRIPPY_DEPARTURES || {})[tripId] || []).filter(v => /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= tomorrow).sort();
    // Only real dates from config.js. No list means no departures yet: never invent a schedule.
    return custom;
  }
  function fillDepartures(keep = '') {
    const select = $('#booking-date');
    const tripId = $('#booking-destination').value;
    const fmt = v => new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${v}T00:00:00Z`));
    if (live) {
      const open = (liveData?.trips[tripId]?.departures || []).filter(d => d.seatsLeft > 0);
      const list = open.map(d => d.startDate);
      select.replaceChildren(new Option(liveFailed ? 'Booking unavailable right now' : liveData ? (open.length ? 'Choose a departure' : 'No departures open yet') : 'Loading departures…', ''), ...open.map(d => new Option(`${fmt(d.startDate)}, ${d.seatsLeft} seat${d.seatsLeft === 1 ? '' : 's'} left`, d.startDate)));
      select.value = list.includes(keep) ? keep : '';
      return;
    }
    const list = departuresFor(tripId);
    select.replaceChildren(new Option(list.length ? 'Choose a departure' : window.TRIPPY_NO_DATES_LABEL(tripId), ''), ...list.map(v => new Option(fmt(v), v)));
    select.value = list.includes(keep) ? keep : '';
    select.disabled = !list.length;
  }
  function displayDate(value) {
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
  }

  function currentPackage() { return $('input[name="booking-package"]:checked', dialog)?.value || 'standard'; }
  function travellerCount() { const raw = String($('#booking-people').value).trim(); return /^\d{1,2}$/.test(raw) ? Number(raw) : NaN; } // digits only: rejects 1e1, 2.5, -3
  function currentQuote() { return quote($('#booking-destination').value, currentPackage(), travellerCount()); }

  function updateQuote() {
    const trip = catalog[$('#booking-destination').value];
    if (!trip) return;
    const peopleField = $('#booking-people');
    const people = Number(peopleField.value);
    const result = currentQuote();
    const valid = Boolean(result);
    const error = valid ? '' : 'Enter a whole number from 1 to 30 travellers.';
    peopleField.setCustomValidity(error);
    $('#booking-people-error').hidden = valid;
    $('#booking-people-error').textContent = error;
    peopleField.setAttribute('aria-invalid', String(!valid));
    $('#booking-minus').disabled = valid && people <= 1;
    $('#booking-plus').disabled = valid && people >= policy.maximumPeople;
    for (const packageKey of ['standard', 'comfort']) {
      $(`#package-${packageKey}-price`).textContent = money(trip.packages[packageKey].pricePaise);
      $(`#package-${packageKey}-stay`).textContent = trip.packages[packageKey].stay;
    }
    $('#booking-summary-image').src = trip.image;
    $('#booking-summary-image').alt = trip.imageAlt;
    $('#booking-summary-title').textContent = trip.title;
    $('#booking-summary-duration').textContent = trip.duration;
    $('#booking-summary-route').textContent = `${trip.start} → ${trip.end}`;
    $('#booking-summary-stay').textContent = trip.staySummary;
    $('#booking-summary-meals').textContent = trip.mealSummary;
    $('#booking-unit-label').textContent = valid ? `${money(result.unitPaise)} × ${people} traveller${people === 1 ? '' : 's'}` : 'Choose 1–30 travellers';
    $('#booking-subtotal').textContent = valid ? money(result.subtotalPaise) : '—';
    $('#booking-discount-label').textContent = valid ? `${result.discountPercent}%` : '0%';
    $('#booking-discount').textContent = valid && result.discountPaise ? `−${money(result.discountPaise)}` : money(0);
    $('#booking-total').textContent = valid ? money(result.totalPaise) : '—';
    $('#booking-per-person').textContent = valid ? `${money(result.perPersonPaise)} per person` : 'Enter the number of travellers to see a total.';
    $('.booking-saving-line').classList.toggle('offer-applied', valid && result.discountPercent > 0);
    const groupStatus = $('#booking-group-status');
    groupStatus.classList.toggle('unlocked', valid && result.discountPercent > 0);
    $('p', groupStatus).textContent = !valid ? 'Your group saving will update once the traveller count is valid.' : result.discountPercent > 0 ? `Group offer applied: ${result.discountPercent}% off. Your group saves ${money(result.discountPaise)}.` : people === policy.minimumPeople - 1 ? 'Add 1 more traveller to unlock the 5% group saving.' : 'Bring 8 or more travellers to unlock the 5% group saving.';
  }

  $('#booking-date').addEventListener('change', () => { $('#booking-date-error').hidden = true; $('#booking-date').removeAttribute('aria-invalid'); });

  const paymentsOn = Boolean((window.TRIPPY_PAYMENTS || {}).enabled);
  if (!paymentsOn) {
    $('#booking-details-form .booking-continue').firstChild.textContent = 'See my estimate ';
    $('#receipt-lead').innerHTML = '<strong>No charge. No reservation.</strong><br>To book, message the team on WhatsApp or call. They confirm your date and tell you how to pay.';
  }
  function setStep(step, focus = true) {
    $$('[data-booking-step]', dialog).forEach(element => { element.hidden = element.dataset.bookingStep !== step; });
    const steps = ['details', 'payment', 'receipt'];
    $$('[data-booking-progress]', dialog).forEach(element => {
      const isCurrent = element.dataset.bookingProgress === step;
      element.classList.toggle('active', isCurrent);
      element.classList.toggle('complete', steps.indexOf(element.dataset.bookingProgress) < steps.indexOf(step));
      if (isCurrent) element.setAttribute('aria-current', 'step'); else element.removeAttribute('aria-current');
    });
    dialog.scrollTop = 0;
    if (focus) {
      const focusElement = step === 'details' ? $('#booking-destination') : step === 'payment' ? $('#payment-step-title') : $('#booking-receipt-title');
      // On a phone the compact estimate sits above the fields. Let focus reveal the active step.
      focusElement.focus();
    }
  }

  function getDraft() {
    const result = currentQuote();
    if (!result) return null;
    return { mode: 'demo', tripId: result.tripId, tripTitle: catalog[result.tripId].title, packageKey: result.packageKey, people: result.people, preferredArrival: $('#booking-date').value, leadName: $('#booking-name').value.trim(), quote: { ...result } };
  }

  // Show the live wording and contact fields; swap demo copy for real copy.
  function applyLiveCopy() {
    if (!live) return;
    $('#booking-contact-fields').hidden = false;
    $('#booking-people').closest('.booking-travellers').querySelector('p').textContent = '1–30 travellers';
    $('#booking-date-note').textContent = 'Only dates when this trip is running. Seats left are shown.';
    $('#booking-details-form .booking-continue').firstChild.textContent = 'Continue ';
    $('#booking-details-form .booking-bottom-note').textContent = 'Your seats are held for 30 minutes once you continue to payment.';
    $('#download-booking-estimate').hidden = true;
    $('#booking-edit-estimate').hidden = true;
  }
  async function prepareLive() {
    if (!live) return;
    liveError('');
    const continueButton = $('#booking-details-form .booking-continue');
    continueButton.disabled = true;
    try {
      liveData = await live.load(true);
      liveFailed = false;
      // The server's prices are the real ones; show them in the estimate too.
      for (const [id, t] of Object.entries(liveData.trips)) {
        if (catalog[id]) { catalog[id].packages.standard.pricePaise = t.standardPaise; catalog[id].packages.comfort.pricePaise = t.comfortPaise; }
      }
      continueButton.disabled = false;
    } catch (error) {
      liveFailed = true;
      liveError(error.message);
    }
    fillDepartures($('#booking-date').value);
    updateQuote();
  }

  // Price-on-request trips skip the estimate and open WhatsApp with the batch in the message.
  function askPrice(key) {
    const trip = catalog[key];
    const number = String((window.TRIPPY_CONTACT || {}).whatsapp || '').replace(/\D/g, '');
    const batch = window.TRIPPY_NEXT_BATCH ? window.TRIPPY_NEXT_BATCH(key) : '';
    const noDates = !departuresFor(key).length;
    const text = trip.priceOnRequest
      ? `Hi Trippy Trail, please share the price for the ${trip.title} trip${batch ? ` (${batch} batch, from ${trip.startCity})` : noDates ? ' and the next dates' : ''}. We are __ people.`
      : `Hi Trippy Trail! I'm interested in the ${trip.title} trip. Please share the next dates and the price. We are __ people.`;
    if (!/^\d{10,15}$/.test(number)) { showTripDetails(key); return; }
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }

  // A trip can only be estimated online when it has a public price and at least one real departure date.
  // Everything else goes to WhatsApp so the visitor is never stuck on a form they cannot submit.
  const bookable = key => Object.hasOwn(catalog, key) && !catalog[key].priceOnRequest && departuresFor(key).length > 0;
  function openBooking(key = selectedTrip, trigger = document.activeElement) {
    if (!Object.hasOwn(catalog, key)) key = Object.keys(catalog).find(bookable) || selectedTrip;
    if (!bookable(key)) { askPrice(Object.hasOwn(catalog, key) ? key : Object.keys(catalog)[0]); return; }
    bookingOpener = trigger;
    $$('dialog[open]').forEach(other => { if (other !== dialog) other.close(); });
    $('#booking-destination').value = key;
    fillDepartures();
    $('#booking-date').setCustomValidity('');
    $('#booking-download-status').textContent = '';
    draft = null;
    demoReference = '';
    liveBooking = null;
    applyLiveCopy();
    prepareLive();
    updateQuote();
    setStep('details', false);
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    $('#booking-title').tabIndex = -1;
    $('#booking-title').focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const bookingButton = event.target.closest?.('[data-book]');
    if (bookingButton) {
      event.preventDefault();
      const wanted = bookingButton.dataset.book;
      if (wanted && Object.hasOwn(catalog, wanted) && !bookable(wanted)) { askPrice(wanted); return; }
      openBooking(bookingButton.dataset.book || selectedTrip, bookingButton);
      return;
    }
    const detailsButton = event.target.closest?.('[data-trip-details]');
    if (detailsButton) {
      event.preventDefault();
      showTripDetails(detailsButton.dataset.tripDetails || selectedTrip);
    }
  });
  $$('[data-booking-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if ($('dialog[open]')) return;
    document.body.style.overflow = '';
    const parentDialog = bookingOpener?.closest?.('dialog');
    if (bookingOpener?.isConnected && bookingOpener.getClientRects().length && (!parentDialog || parentDialog.open)) bookingOpener.focus({ preventScroll: true });
    else if (bookingOpener?.closest?.('#mobile-nav')) $('.menu-toggle')?.focus({ preventScroll: true });
    else ($$('[data-book]').find(button => button.getClientRects().length) || $('.menu-toggle'))?.focus({ preventScroll: true });
  });

  $('#booking-destination').addEventListener('change', () => {
    const key = $('#booking-destination').value;
    if (!bookable(key)) { dialog.close(); askPrice(key); return; }
    fillDepartures(); updateQuote();
  });
  $$('input[name="booking-package"]', dialog).forEach(input => input.addEventListener('change', updateQuote));
  $('#booking-people').addEventListener('input', updateQuote);
  $('#booking-minus').addEventListener('click', () => {
    const current = Number($('#booking-people').value);
    $('#booking-people').value = String(Math.max(1, Math.min(policy.maximumPeople, Number.isInteger(current) ? current - 1 : 1)));
    updateQuote();
  });
  $('#booking-plus').addEventListener('click', () => {
    const current = Number($('#booking-people').value);
    $('#booking-people').value = String(Math.max(1, Math.min(policy.maximumPeople, Number.isInteger(current) ? current + 1 : 1)));
    updateQuote();
  });
  $('#booking-date').addEventListener('input', () => $('#booking-date').setCustomValidity(''));
  $('#booking-details-form').addEventListener('submit', event => {
    event.preventDefault();
    updateQuote();
    const dateField = $('#booking-date');
    dateField.setCustomValidity('');
    const dateError = $('#booking-date-error');
    if (!dateField.value || !dateField.checkValidity()) {
      // Browser validation bubbles are hidden inside some embedded views, so show the message on the page too.
      dateError.textContent = dateField.disabled
        ? 'No departures are scheduled for this trip yet. Message us on WhatsApp and we will tell you the next dates.'
        : !dateField.value ? 'Please choose one of the departure dates to continue.' : dateField.validationMessage;
      dateError.hidden = false;
      dateField.setAttribute('aria-invalid', 'true');
      dateField.scrollIntoView({ block: 'center', behavior: 'auto' });
      dateField.focus({ preventScroll: true });
      return;
    }
    dateError.hidden = true;
    dateField.removeAttribute('aria-invalid');
    if (!event.currentTarget.reportValidity()) return;
    draft = getDraft();
    if (!draft) return;
    if (live) {
      liveError('');
      const phone = $('#booking-phone').value.trim();
      if (!/^\+?[0-9][0-9 \-]{6,18}$/.test(phone)) { liveError('Please enter a valid phone number so the team can reach you.'); $('#booking-phone').focus(); draft = null; return; }
      if (draft.leadName.length < 2) { liveError('Please enter the lead traveller name.'); $('#booking-name').focus(); draft = null; return; }
      const left = seatsLeftFor(draft.tripId, draft.preferredArrival);
      if (draft.people > left) { liveError(left > 0 ? `Only ${left} seat${left === 1 ? '' : 's'} left on that date.` : 'That departure is full.'); draft = null; return; }
      draft.phone = phone;
      draft.email = $('#booking-email').value.trim();
      $('#pay-badge').textContent = liveData?.payments?.enabled ? (liveData.payments.mode === 'test' ? 'TEST PAYMENT' : 'SECURE PAYMENT') : 'RESERVE YOUR SEATS';
      $('#payment-step-title').textContent = liveData?.payments?.enabled ? 'Pay securely.' : 'Hold your seats.';
      $('#pay-lead').textContent = liveData?.payments?.enabled ? `You pay ${money(draft.quote.totalPaise)} through Razorpay. UPI, cards and net banking are available in the payment window.` : `Online payment is not switched on yet. Your seats are held for 30 minutes and the team will contact you on ${phone} to confirm.`;
      $('#pay-explainer').textContent = liveData?.payments?.mode === 'test' ? 'Test mode: no real money is charged. Use Razorpay test details only.' : 'The price is calculated again by our server when you continue.';
      $('.payment-methods').hidden = true;
      $('#pay-submit').firstChild.textContent = liveData?.payments?.enabled ? `Pay ${money(draft.quote.totalPaise)} ` : 'Hold my seats ';
      $('#booking-pay-error').hidden = true;
    }
    // Payment gateway hidden by the owner switch in config.js: skip the payment step.
    if (!paymentsOn && !live) { showDemoReceipt(''); return; }
    setStep('payment');
  });
  $('#booking-back-details').addEventListener('click', () => { liveBooking = null; setStep('details'); });
  $('#booking-edit-estimate').addEventListener('click', () => { draft = null; setStep('details'); });
  let liveBooking = null; // the held booking for this attempt, kept so a retry pays it instead of making a second hold
  let liveBusy = false;
  function showLiveReceipt(kind, note) {
    const confirmed = kind === 'confirmed';
    $('#receipt-badge').textContent = confirmed ? 'BOOKING CONFIRMED' : 'SEATS HELD';
    $('#booking-receipt-title').innerHTML = confirmed ? 'You are going!' : 'Seats held.';
    $('#receipt-lead').textContent = note;
    $('#receipt-date-label').textContent = 'Departure';
    $('#receipt-method-label').textContent = 'Total';
    $('#receipt-reference-label').textContent = 'Booking reference';
    $('#receipt-trip').textContent = `${draft.tripTitle}, ${catalog[draft.tripId].duration}`;
    $('#receipt-date').textContent = displayDate(draft.preferredArrival);
    $('#receipt-people').textContent = `${draft.people} traveller${draft.people === 1 ? '' : 's'}, ${catalog[draft.tripId].packages[draft.packageKey].label}`;
    $('#receipt-method').textContent = money(liveBooking.quote.totalPaise);
    $('#receipt-reference').textContent = liveBooking.reference;
    setStep('receipt');
  }
  async function submitLive() {
    if (liveBusy) return;
    liveBusy = true;
    const button = $('#pay-submit');
    const error = $('#booking-pay-error');
    error.hidden = true;
    button.disabled = true;
    try {
      if (!liveBooking) {
        const departureId = departureIdFor(draft.tripId, draft.preferredArrival);
        if (!departureId) throw new Error('That departure is no longer available. Please go back and choose another date.');
        liveBooking = await live.book({ departureId, package: draft.packageKey, travellers: draft.people, name: draft.leadName, phone: draft.phone, email: draft.email || undefined });
      }
      if (!liveData?.payments?.enabled) { showLiveReceipt('held', 'Your seats are held for 30 minutes. The team will contact you to confirm and arrange payment. Please keep this reference.'); return; }
      const result = await live.pay(liveBooking.reference, { description: `${draft.tripTitle}, ${draft.people} traveller${draft.people === 1 ? '' : 's'}`, name: draft.leadName, phone: draft.phone, email: draft.email });
      if (result.cancelled) { error.textContent = 'Payment was not completed. Your seats stay held until the timer ends; you can try again.'; error.hidden = false; return; }
      showLiveReceipt(result.status === 'confirmed' && !result.needsReview ? 'confirmed' : 'held', result.note);
    } catch (e) {
      if (e.status === 409 || e.status === 404) liveBooking = null; // hold gone or full: a new attempt must start from the details step
      error.textContent = e.message;
      error.hidden = false;
    } finally {
      liveBusy = false;
      button.disabled = false;
    }
  }
  $('#booking-payment-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!draft) { setStep('details'); return; }
    if (live) { submitLive(); return; }
    const method = $('input[name="payment-method"]:checked', dialog)?.value;
    if (!Object.hasOwn(methods, method)) return;
    showDemoReceipt(method);
  });
  function showDemoReceipt(method) {
    draft.method = method;
    demoReference = `TT-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    $('#receipt-trip').textContent = `${draft.tripTitle}, ${catalog[draft.tripId].duration}`;
    $('#receipt-date').textContent = `${displayDate(draft.preferredArrival)}, preferred departure`;
    $('#receipt-people').textContent = `${draft.people} traveller${draft.people === 1 ? '' : 's'}, ${catalog[draft.tripId].packages[draft.packageKey].label}`;
    $('#receipt-method').textContent = method ? methods[method] : '';
    $('#receipt-reference').textContent = demoReference;
    setStep('receipt');
  }

  $('#download-booking-estimate').addEventListener('click', async event => {
    if (!draft || !demoReference) return;
    const button = event.currentTarget;
    if (button.disabled) return;
    const label = $('span', button);
    const status = $('#booking-download-status');
    const exportDraft = { ...draft, quote: { ...draft.quote } };
    const reference = demoReference;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = 'Preparing your PDF…';
    status.textContent = 'Creating your PDF estimate with the trip details and itinerary.';
    try {
      const result = await window.TrippyEstimatePDF.create({ draft: exportDraft, trip: catalog[exportDraft.tripId], reference, methodLabel: methods[exportDraft.method], formatMoney: money, formatDate: displayDate });
      const url = URL.createObjectURL(new Blob([result.bytes], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = 'PDF download started. Check your Downloads folder. No booking has been sent.';
    } catch (error) {
      console.error('Estimate PDF could not be created:', error);
      status.textContent = 'The PDF could not be created. Please try again, or reopen this page and rebuild your estimate.';
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      label.textContent = 'Download my estimate (PDF)';
    }
  });

  $('#trip-detail-panel').addEventListener('click', async event => {
    const button = event.target.closest('[data-itinerary-pdf]');
    if (!button || button.disabled) return;
    const key = button.dataset.itineraryPdf;
    if (!Object.hasOwn(catalog, key)) return;
    const label = $('span', button);
    const status = $('#trip-itinerary-status');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = 'Preparing PDF…';
    if (status) status.textContent = 'Creating the itinerary PDF…';
    try {
      const result = await window.TrippyEstimatePDF.create({ itineraryOnly: true, draft: { packageKey: 'standard', people: 1, quote: null }, trip: catalog[key], reference: `TT-ITIN-${key.toUpperCase()}`, methodLabel: '', formatMoney: money, formatDate: displayDate });
      const url = URL.createObjectURL(new Blob([result.bytes], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      const live = $('#trip-itinerary-status');
      if (live) live.textContent = 'Itinerary PDF download started. Message us to confirm dates and seats.';
    } catch (error) {
      console.error('Itinerary PDF could not be created:', error);
      const live = $('#trip-itinerary-status');
      if (live) live.textContent = 'The itinerary PDF could not be created. Please try again, or reopen this page.';
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      label.textContent = 'Download itinerary PDF';
    }
  });

  Object.assign(window.TrippyBooking, { open: openBooking, showDetails: showTripDetails, getDraft, askPrice, isBookable: bookable });
  renderDetails(selectedTrip);
  updateQuote();
})();

/* Gallery: photo grid, filters, lightbox, and the browser-only uploader (upload UI is hidden on the live site). */
(() => {
  'use strict';
  const section = document.querySelector('#gallery');
  if (!section) return;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const locations = { ours: 'From our trips', shangarh: 'Shangarh', jibhi: 'Jibhi, Shoja & Tirthan', manali: 'Manali & Sissu', kashmir: 'Kashmir', other: 'Another trail' };
  const MAX_PHOTOS = 12;
  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  const MAX_IMAGE_EDGE = 1800;
  const DATABASE = 'trippy-trail-gallery';
  const STORE = 'photos';
  const REVISION_KEY = 'trippy-trail:gallery:revision:v1';
  const seedPhotos = [
    // Photos from Trippy Trail's own trips (shared by the team).
    { id: 'trip-01', trip: 'ours', ours: true, caption: 'All of us, ready to go', src: 'assets/img/trips/trip-01.jpg', alt: 'A Trippy Trail group standing together outside a wooden house among green trees', width: 1280, height: 720 },
    { id: 'trip-02', trip: 'ours', ours: true, caption: 'Cheering on the meadow', src: 'assets/img/trips/trip-02.jpg', alt: 'Travellers cheering and posing on a green hillside meadow', width: 720, height: 1280 },
    { id: 'trip-03', trip: 'ours', ours: true, caption: 'A break at the top', src: 'assets/img/trips/trip-03.jpg', alt: 'Friends sitting on a stone wall with mountains and blue sky behind them', width: 960, height: 1280 },
    { id: 'trip-04', trip: 'ours', ours: true, caption: 'Group photo at the waterfall', src: 'assets/img/trips/trip-04.jpg', alt: 'A large group of travellers posing on rocks in front of a waterfall', width: 1280, height: 960 },
    { id: 'trip-05', trip: 'ours', ours: true, caption: 'A rainbow at the falls', src: 'assets/img/trips/trip-05.jpg', alt: 'Travellers standing on rocks below a waterfall with a small rainbow in the spray', width: 960, height: 1280 },
    { id: 'trip-06', trip: 'ours', ours: true, caption: 'Winter jackets on', src: 'assets/img/trips/trip-06.jpg', alt: 'A group in winter jackets standing in front of a tall waterfall', width: 1280, height: 720 },
    { id: 'trip-07', trip: 'ours', ours: true, caption: 'At the gate', src: 'assets/img/trips/trip-07.jpg', alt: 'Travellers standing in front of a stone gateway', width: 1280, height: 720 },
    { id: 'trip-08', trip: 'ours', ours: true, caption: 'Made it up', src: 'assets/img/trips/trip-08.jpg', alt: 'Travellers at a high point under a clear blue sky, one holding a yellow sign', width: 720, height: 1280 },
    { id: 'trip-09', trip: 'ours', ours: true, caption: 'Ready for the walk', src: 'assets/img/trips/trip-09.jpg', alt: 'A group of travellers standing on a mountain road below terraced hillsides', width: 960, height: 1280 },
    { id: 'trip-10', trip: 'ours', ours: true, caption: 'Group selfie', src: 'assets/img/trips/trip-10.jpg', alt: 'A close-up group selfie of smiling travellers among pine trees', width: 900, height: 1600 },
    { id: 'trip-11', trip: 'ours', ours: true, caption: 'Evenings together', src: 'assets/img/trips/trip-11.jpg', alt: 'Friends hugging and laughing at a dinner table indoors', width: 1280, height: 960 },
    { id: 'trip-12', trip: 'ours', ours: true, caption: 'Standing at the falls', src: 'assets/img/trips/trip-12.jpg', alt: 'A traveller standing on rocks beside a waterfall with a rainbow', width: 960, height: 1280 },
    { id: 'trip-13', trip: 'ours', ours: true, caption: 'Waterfall in the forest', src: 'assets/img/trips/trip-13.jpg', alt: 'A thin waterfall falling through green forest onto rocks', width: 720, height: 1280 },
    { id: 'trip-14', trip: 'ours', ours: true, caption: 'Open meadow, big sky', src: 'assets/img/trips/trip-14.jpg', alt: 'A wide meadow with a grazing cow, a village and mountains under clouds', width: 960, height: 1280 },
    { id: 'trip-15', trip: 'ours', ours: true, caption: 'Village above the meadow', src: 'assets/img/trips/trip-15.jpg', alt: 'A hillside village above a green meadow with clouds over the hills', width: 960, height: 1280 },
    { id: 'trip-16', trip: 'ours', ours: true, caption: 'Wooden temple on the meadow', src: 'assets/img/trips/trip-16.jpg', alt: 'A wooden temple standing on a green meadow below forest and clouds', width: 960, height: 1280 },
    { id: 'trip-17', trip: 'ours', ours: true, caption: 'Night sky', src: 'assets/img/trips/trip-17.jpg', alt: 'A sky full of stars above dark treetops', width: 960, height: 1280 },
    { id: 'trip-18', trip: 'ours', ours: true, caption: 'Stays among the pines', src: 'assets/img/trips/trip-18.jpg', alt: 'Wooden houses among pine trees with white clouds behind', width: 960, height: 1280 },
    { id: 'trip-19', trip: 'ours', ours: true, caption: 'Lights on at night', src: 'assets/img/trips/trip-19.jpg', alt: 'A glass-fronted cafe lit up at night', width: 960, height: 1280 },
    { id: 'trip-20', trip: 'ours', ours: true, caption: 'Sunset over the ridge', src: 'assets/img/trips/trip-20.jpg', alt: 'An orange sunset glow above a dark forested ridge', width: 720, height: 1280 },
    { id: 'trip-21', trip: 'ours', ours: true, caption: 'Layers of hills', src: 'assets/img/trips/trip-21.jpg', alt: 'Layers of blue hills fading into the haze', width: 960, height: 1280 },
    { id: 'web-jibhi-valley', trip: 'jibhi', caption: 'Mist over the hills, Jibhi', src: 'assets/img/jibhi-mist-hills-hero.webp', alt: 'Mist over forested hills and snowy ridges in Jibhi, Himachal Pradesh', author: 'Aryan Nikhil', source: 'https://unsplash.com/photos/green-trees-on-mountain-during-daytime-jSyzETbKch4', width: 1800, height: 830, ratio: 1.3, mobileRatio: .88 },
    { id: 'web-shangarh-meadow', trip: 'shangarh', caption: 'Shangarh meadow', src: 'assets/img/shangarh-green-meadows.webp', alt: 'Green Shangarh meadows beneath forested mountains', author: 'Gunjan Jha', source: 'https://unsplash.com/photos/brown-cow-on-green-grass-field-near-green-trees-and-mountains-under-blue-and-white-cloudy-MqnQzSj-mnE', width: 1800, height: 1200, ratio: 1.07, mobileRatio: .95 },
    { id: 'web-jibhi-canopy', trip: 'jibhi', caption: 'Forest canopy, Jibhi', src: 'assets/img/jibhi-forest-canopy.webp', alt: 'A view up through the forest canopy in Jibhi', author: 'Shubham Nikam', source: 'https://unsplash.com/photos/a-group-of-trees-that-are-standing-in-the-grass-Ur4TYPpT_Ok', width: 1350, height: 1800, ratio: .82, mobileRatio: .75 },
    { id: 'web-shangarh-sunset', trip: 'shangarh', caption: 'Evening light, Shangarh', src: 'assets/img/shangarh-village-sunset.webp', alt: 'A village path and sunset-lit mountains in Shangarh', author: 'Lakshit Somani', source: 'https://unsplash.com/photos/a-dirt-road-in-front-of-a-mountain-range-Xs9piDwbP5Q', width: 1800, height: 1013, ratio: 1.55, mobileRatio: 1.02 },
    { id: 'web-kashmir-gadsar', trip: 'kashmir', caption: 'Gadsar Lake, Kashmir (not on our route)', src: 'assets/img/kashmir-gadsar-lake.webp', alt: 'Turquoise Gadsar Lake beneath rocky peaks in Kashmir', author: 'Vivek', source: 'https://unsplash.com/photos/lake-in-the-middle-of-mountains-gUsAcu6Ba_A', width: 1800, height: 1200, ratio: 1.05, mobileRatio: .82 },
    { id: 'web-jibhi-mountains', trip: 'jibhi', caption: 'Snow peaks seen from Jibhi', src: 'assets/img/jibhi-mountain-views.webp', alt: 'Snow-covered mountains framed by pine branches, photographed from Jibhi', author: 'ASHISH RASTOGI', source: 'https://unsplash.com/photos/a-view-of-a-mountain-range-from-a-distance-mJqT31Hrndo', width: 1800, height: 1013, ratio: 1.33, mobileRatio: .96 }
  ];
  let uploads = [];
  let activeFilter = 'all';
  let db = null;
  let canSave = false;
  let processing = false;
  let removing = false;
  let storageInitialized = false;
  let refreshPending = false;
  let refreshing = false;
  let mutationVersion = 0;
  let syncChannel = null;
  let lightboxItems = [];
  let lightboxIndex = 0;
  let lightboxTrigger = null;
  let previousOverflow = '';
  const objectURLs = new Set();
  const grid = $('#gallery-grid');
  const uploader = $('#gallery-uploader');
  const form = $('#gallery-upload-form');
  const status = $('#gallery-upload-status');
  const lightbox = $('#gallery-lightbox');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#icon-${name}`);
    svg.append(use);
    return svg;
  }
  function newURL(blob) {
    const url = URL.createObjectURL(blob);
    objectURLs.add(url);
    return url;
  }
  function revokeURL(url) {
    if (objectURLs.delete(url)) URL.revokeObjectURL(url);
  }
  function sourceLink(photo) {
    const link = element('a', '', `${photo.author} / Unsplash`);
    link.href = photo.source;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }
  function shownPhotos() {
    const all = [...uploads, ...seedPhotos];
    if (activeFilter === 'all') return all;
    if (activeFilter === 'uploads') return uploads;
    return all.filter(photo => photo.trip === activeFilter);
  }
  function renderGallery(preserveFocus = false) {
    const focused = preserveFocus && grid.contains(document.activeElement) ? document.activeElement : null;
    const focusedPhoto = focused?.closest('.gallery-card')?.dataset.galleryId;
    const focusedControl = focused?.classList.contains('gallery-remove-photo') ? '.gallery-remove-photo' : focused?.tagName === 'A' ? 'a' : '.gallery-photo-button';
    const photos = shownPhotos();
    const cards = photos.map(photo => {
      const card = element('article', 'gallery-card');
      card.dataset.galleryId = photo.id;
      const open = element('button', 'gallery-photo-button');
      open.type = 'button';
      open.setAttribute('aria-label', `View photo: ${photo.caption}, ${locations[photo.trip]}`);
      open.style.setProperty('--gallery-ratio', String(photo.ratio || Math.max(.85, Math.min(1.5, photo.width / photo.height))));
      open.style.setProperty('--gallery-mobile-ratio', String(photo.mobileRatio || .9));
      const img = element('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      const sized = photo.src.match(/^assets\/img\/[a-z0-9\/-]+\.(webp|jpg)$/);
      if (sized) {
        img.sizes = '(max-width: 700px) 100vw, 33vw';
        img.srcset = `${photo.src.replace(`.${sized[1]}`, `-800.${sized[1]}`)} 800w, ${photo.src} ${photo.ours ? Math.max(photo.width, photo.height) : 1800}w`;
      }
      img.src = photo.src;
      img.alt = photo.alt;
      img.width = photo.width;
      img.height = photo.height;
      const caption = element('span', 'gallery-photo-caption');
      const arrow = element('span');
      arrow.append(icon('diagonal'));
      caption.append(element('strong', '', photo.caption), arrow);
      open.append(img, element('span', 'gallery-location', locations[photo.trip]), caption);
      open.addEventListener('click', () => openLightbox(photo.id, open));
      const meta = element('div', 'gallery-card-meta');
      const byline = element('span');
      byline.append(photo.uploaded ? document.createTextNode('Your trip photo') : photo.ours ? document.createTextNode('Trippy Trail') : sourceLink(photo));
      meta.append(byline, element('span', '', photo.uploaded ? (photo.saved ? 'Saved on this device' : 'This session only') : photo.ours ? 'From our trips' : 'Destination inspiration'));
      if (photo.ours) card.append(open); else card.append(open, meta);
      if (photo.uploaded) {
        const remove = element('button', 'gallery-remove-photo');
        remove.type = 'button';
        remove.setAttribute('aria-label', `Remove your photo: ${photo.caption}`);
        remove.title = 'Remove this photo from your gallery';
        remove.append(icon('close'));
        remove.addEventListener('click', () => removePhoto(photo, remove));
        card.append(remove);
      }
      return card;
    });
    grid.replaceChildren(...cards);
    grid.hidden = !photos.length;
    $('#gallery-empty').hidden = Boolean(photos.length);
    $('#gallery-result-count').textContent = `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}${activeFilter === 'uploads' ? ' from your trips' : ''}`;
    $('#gallery-upload-count').textContent = String(uploads.length);
    $$('[data-gallery-filter]').forEach(button => {
      const active = button.dataset.galleryFilter === activeFilter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    updateSelectionNote();
    if (focusedPhoto) {
      const card = Array.from(grid.children).find(item => item.dataset.galleryId === focusedPhoto);
      (card?.querySelector(focusedControl) || $('[data-gallery-filter="uploads"]')).focus({ preventScroll: true });
    }
  }
  function updateSelectionNote() {
    const count = $('#gallery-files').files.length;
    const spaces = Math.max(0, MAX_PHOTOS - uploads.length);
    $('#gallery-selection-note').textContent = uploads.length > MAX_PHOTOS
      ? `All ${uploads.length} photos are shown. Remove ${uploads.length - MAX_PHOTOS + 1} or more before adding another photo.`
      : count ? `${count} ${count === 1 ? 'photo selected' : 'photos selected'}, ${spaces} spaces left`
        : `${spaces} spaces left in your gallery.`;
  }
  function setFilter(value) {
    if (!['all', 'uploads', ...Object.keys(locations)].includes(value)) return;
    activeFilter = value;
    renderGallery();
  }
  $$('[data-gallery-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.galleryFilter)));

  function openUploader(focus = true) {
    uploader.open = true;
    if (focus) $('#gallery-files').focus({ preventScroll: true });
    uploader.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  }
  function scrollBehavior() {
    return document.documentElement.dataset.motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }
  $('#gallery-add-photos')?.addEventListener('click', () => openUploader());
  $('#gallery-empty-upload').addEventListener('click', () => openUploader());
  uploader.addEventListener('toggle', () => $('#gallery-add-photos')?.setAttribute('aria-expanded', String(uploader.open)));
  $('#gallery-view-uploads').addEventListener('click', () => {
    uploader.open = false;
    setFilter('uploads');
    $('.gallery-toolbar').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    $('[data-gallery-filter="uploads"]').focus({ preventScroll: true });
  });
  $('#gallery-files').addEventListener('change', () => {
    updateSelectionNote();
    $('#gallery-view-uploads').hidden = true;
    status.textContent = '';
    status.removeAttribute('data-error');
  });

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('Browser storage is unavailable.')); return; }
      let settled = false;
      let request;
      const timer = window.setTimeout(() => finish(null, new Error('Browser storage did not become available.')), 5000);
      function finish(database, error) {
        if (settled) { if (database) database.close(); return; }
        settled = true;
        window.clearTimeout(timer);
        if (error) reject(error); else resolve(database);
      }
      try { request = indexedDB.open(DATABASE, 1); }
      catch (error) { finish(null, error); return; }
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => finish(request.result);
      request.onerror = () => finish(null, request.error || new Error('Browser storage is unavailable.'));
      request.onblocked = () => finish(null, new Error('Browser storage is busy in another tab.'));
    });
  }
  function storageTransaction(mode, action) {
    return new Promise((resolve, reject) => {
      let transaction;
      try {
        transaction = db.transaction(STORE, mode);
        const request = action(transaction.objectStore(STORE));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error || request.error || new Error('Photo storage failed.'));
        transaction.onabort = () => reject(transaction.error || new Error('Photo storage was interrupted.'));
      } catch (error) { reject(error); }
    });
  }
  function savePhotoWithinLimit(record) {
    return new Promise((resolve, reject) => {
      let transaction;
      let accepted = false;
      try {
        // IndexedDB serializes read/write transactions for this store across tabs.
        // Keep the capacity check and insert together; do not await between them.
        transaction = db.transaction(STORE, 'readwrite');
        const store = transaction.objectStore(STORE);
        const count = store.count();
        count.onsuccess = () => {
          if (count.result + uploads.filter(photo => !photo.saved).length >= MAX_PHOTOS) return;
          try {
            const insert = store.add(record);
            insert.onsuccess = () => { accepted = true; };
          } catch (error) { transaction.abort(); reject(error); }
        };
        transaction.oncomplete = () => resolve(accepted);
        transaction.onerror = () => reject(transaction.error || new Error('Photo storage failed.'));
        transaction.onabort = () => reject(transaction.error || new Error('Photo storage was interrupted.'));
      } catch (error) { reject(error); }
    });
  }
  function showSessionStorageNote() {
    $('#gallery-storage-note').textContent = 'Browser storage is unavailable or full. New photos stay in this tab for this visit and are not published for other visitors.';
  }
  function validStoredPhoto(record) {
    return record && typeof record.id === 'string' && record.id.length < 100 && Object.hasOwn(locations, record.trip) && typeof record.caption === 'string' && record.caption.length <= 90 && record.blob instanceof Blob && ['image/webp', 'image/jpeg', 'image/png'].includes(record.blob.type) && record.blob.size <= 2 * 1024 * 1024 && Number.isFinite(record.width) && Number.isFinite(record.height) && record.width > 0 && record.height > 0 && record.width <= MAX_IMAGE_EDGE && record.height <= MAX_IMAGE_EDGE;
  }
  function uploadedPhoto(record, saved) {
    return { ...record, uploaded: true, saved, src: newURL(record.blob), alt: `${record.caption} — photo from your ${locations[record.trip]} trip` };
  }
  function applyStoredPhotos(records) {
    const previous = new Map(uploads.filter(photo => photo.saved).map(photo => [photo.id, photo]));
    const saved = records.filter(validStoredPhoto).map(record => {
      const old = previous.get(record.id);
      return old && ['trip', 'caption', 'width', 'height', 'createdAt'].every(key => old[key] === record[key]) && old.blob.type === record.blob.type && old.blob.size === record.blob.size
        ? old : uploadedPhoto(record, true);
    });
    const savedIds = new Set(saved.map(photo => photo.id));
    // Never trim legacy excess records: every saved photo must remain removable.
    const next = [...uploads.filter(photo => !photo.saved && !savedIds.has(photo.id)), ...saved]
      .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0) || a.id.localeCompare(b.id));
    if (next.length === uploads.length && next.every((photo, index) => photo === uploads[index])) return;
    const retained = new Set(next.map(photo => photo.src));
    const removed = uploads.filter(photo => !retained.has(photo.src));
    uploads = next;
    renderGallery(true);
    removed.forEach(photo => revokeURL(photo.src));
  }
  async function readStoredPhotos() {
    if (!db) return;
    try { applyStoredPhotos(await storageTransaction('readonly', store => store.getAll())); }
    catch { canSave = false; showSessionStorageNote(); }
  }
  async function requestStorageRefresh() {
    refreshPending = true;
    if (!storageInitialized || !db || processing || removing || lightbox.open || refreshing) return;
    refreshing = true;
    refreshPending = false;
    const version = mutationVersion;
    try {
      const records = await storageTransaction('readonly', store => store.getAll());
      if (version !== mutationVersion || processing || removing || lightbox.open) refreshPending = true;
      else applyStoredPhotos(records);
    } catch { canSave = false; showSessionStorageNote(); }
    finally {
      refreshing = false;
      if (refreshPending && db && !processing && !removing && !lightbox.open) requestStorageRefresh();
    }
  }
  function announceStorageChange() {
    try { syncChannel?.postMessage('photos-changed'); } catch { /* Activation refresh remains available. */ }
    try { localStorage.setItem(REVISION_KEY, `${Date.now()}-${Math.random().toString(36).slice(2)}`); } catch { /* The channel or activation refresh can still sync photos. */ }
  }
  try {
    if ('BroadcastChannel' in window) {
      syncChannel = new BroadcastChannel('trippy-trail-gallery');
      syncChannel.onmessage = event => { if (event.data === 'photos-changed') requestStorageRefresh(); };
    }
  } catch { /* Storage events and activation refresh support restricted browsers. */ }
  window.addEventListener('storage', event => { if (event.key === REVISION_KEY || event.key === null) requestStorageRefresh(); });
  window.addEventListener('focus', requestStorageRefresh);
  window.addEventListener('pageshow', requestStorageRefresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestStorageRefresh(); });
  const storageReady = (async () => {
    try {
      db = await openDatabase();
      db.onversionchange = () => { db.close(); db = null; canSave = false; showSessionStorageNote(); };
      const records = await storageTransaction('readonly', store => store.getAll());
      applyStoredPhotos(records);
      canSave = true;
    } catch { canSave = false; showSessionStorageNote(); }
    storageInitialized = true;
    renderGallery();
    if (refreshPending) requestStorageRefresh();
  })();

  async function signatureType(file) {
    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return 'image/jpeg';
    if (header.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => header[index] === byte)) return 'image/png';
    if (header.length >= 12 && String.fromCharCode(...header.slice(0, 4)) === 'RIFF' && String.fromCharCode(...header.slice(8, 12)) === 'WEBP') return 'image/webp';
    throw new Error('Choose a JPG, PNG or WebP photo.');
  }
  async function decodePhoto(file) {
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(file);
        return { image: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
      } catch { /* Older browsers may decode the same image through an img element. */ }
    }
    return new Promise((resolve, reject) => {
      const url = newURL(file);
      const img = new Image();
      img.onload = () => resolve({ image: img, width: img.naturalWidth, height: img.naturalHeight, release: () => revokeURL(url) });
      img.onerror = () => { revokeURL(url); reject(new Error('This photo could not be read. Try a different image.')); };
      img.src = url;
    });
  }
  function encodeCanvas(canvas, quality) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('This photo could not be prepared.')), 'image/webp', quality));
  }
  async function preparePhoto(file, trip, caption, index) {
    if (!file.size) throw new Error('This file is empty.');
    if (file.size > MAX_FILE_BYTES) throw new Error('Choose a photo smaller than 10 MB.');
    const type = await signatureType(file);
    if (file.type && file.type !== type) throw new Error('The file type does not match its image content.');
    const decoded = await decodePhoto(file);
    let canvas;
    try {
      if (!decoded.width || !decoded.height || decoded.width * decoded.height > 40000000) throw new Error('Choose a photo up to 40 megapixels.');
      const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(decoded.width, decoded.height));
      const width = Math.max(1, Math.round(decoded.width * scale));
      const height = Math.max(1, Math.round(decoded.height * scale));
      canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Photo processing is unavailable in this browser.');
      context.drawImage(decoded.image, 0, 0, width, height);
      let blob = await encodeCanvas(canvas, .83);
      if (blob.size > 2 * 1024 * 1024) blob = await encodeCanvas(canvas, .65);
      if (blob.size > 2 * 1024 * 1024) throw new Error('This image is still too large. Try a smaller photo.');
      const id = `upload-${typeof window.crypto?.randomUUID === 'function' ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
      return { id, trip, caption: caption || `${locations[trip]} memories`, blob, width, height, createdAt: Date.now() + index };
    } finally {
      decoded.release();
      if (canvas) { canvas.width = 1; canvas.height = 1; }
    }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (removing) { status.textContent = 'Wait for the photo removal to finish, then try again.'; return; }
    if (processing || !form.reportValidity()) return;
    processing = true;
    mutationVersion += 1;
    form.setAttribute('aria-busy', 'true');
    $('#gallery-upload-fields').disabled = true;
    $('#gallery-view-uploads').hidden = true;
    status.removeAttribute('data-error');
    status.textContent = 'Getting your gallery ready…';
    let added = 0;
    let saved = 0;
    const errors = [];
    try {
      await storageReady;
      await readStoredPhotos();
      const files = Array.from($('#gallery-files').files);
      const slots = Math.max(0, MAX_PHOTOS - uploads.length);
      if (!slots) { status.textContent = `Your gallery has ${uploads.length} uploaded photos. Remove ${uploads.length - MAX_PHOTOS + 1} or more to make room for a new moment.`; status.dataset.error = 'true'; return; }
      const chosen = files.slice(0, slots);
      if (files.length > slots) errors.push(`${files.length - slots} ${files.length - slots === 1 ? 'photo was' : 'photos were'} skipped because this gallery holds 12 uploads.`);
      const trip = Object.hasOwn(locations, $('#gallery-trip').value) ? $('#gallery-trip').value : 'other';
      const caption = $('#gallery-caption').value.trim().slice(0, 90);
      for (let index = 0; index < chosen.length; index += 1) {
        const file = chosen[index];
        status.textContent = `Preparing photo ${index + 1} of ${chosen.length}…`;
        try {
          const record = await preparePhoto(file, trip, caption, index);
          let stored = false;
          if (canSave) {
            try {
              stored = await savePhotoWithinLimit(record);
              if (!stored) {
                errors.push('The gallery reached its 12-photo limit, possibly in another tab. Remove a photo before adding more.');
                break;
              }
              saved += 1;
            }
            catch { canSave = false; showSessionStorageNote(); }
          }
          uploads.unshift(uploadedPhoto(record, stored));
          added += 1;
        } catch (error) { errors.push(`${file.name.slice(0, 80)}: ${error.message || 'This photo could not be added.'}`); }
      }
      if (added) {
        setFilter('uploads');
        form.reset();
        updateSelectionNote();
        $('#gallery-view-uploads').hidden = false;
      }
      await readStoredPhotos();
      const summary = added ? `${added} ${added === 1 ? 'photo added' : 'photos added'}. ${saved === added ? 'Saved in this browser on this device.' : `${saved ? `${saved} saved on this device; ` : ''}${added - saved} ${added - saved === 1 ? 'photo stays' : 'photos stay'} in this tab for this visit.`}` : 'No photos were added.';
      status.textContent = [summary, ...errors.slice(0, 4), errors.length > 4 ? `Plus ${errors.length - 4} more files that could not be added.` : ''].filter(Boolean).join('\n');
      if (errors.length || saved < added) status.dataset.error = 'true';
    } catch { status.textContent = 'The photos could not be added. Please try again with a smaller image.'; status.dataset.error = 'true'; }
    finally {
      processing = false;
      $('#gallery-upload-fields').disabled = false;
      form.removeAttribute('aria-busy');
      if (saved) announceStorageChange();
      if (refreshPending) requestStorageRefresh();
    }
  });

  async function removePhoto(photo, button) {
    if (processing || removing) { $('#gallery-action-status').textContent = 'Wait for the current photo change to finish, then remove a photo.'; return; }
    removing = true;
    mutationVersion += 1;
    button.disabled = true;
    try {
      if (photo.saved) {
        if (!db) throw new Error('Saved photo storage is unavailable.');
        await storageTransaction('readwrite', store => store.delete(photo.id));
        announceStorageChange();
      }
      const index = uploads.findIndex(item => item.id === photo.id);
      uploads = uploads.filter(item => item.id !== photo.id);
      revokeURL(photo.src);
      renderGallery();
      $('#gallery-action-status').textContent = `Removed ${photo.caption} from this gallery. Your original file has not been changed.`;
      const nextRemove = $$('.gallery-remove-photo')[Math.min(index, uploads.length - 1)];
      (nextRemove || $('[data-gallery-filter="uploads"]')).focus({ preventScroll: true });
    } catch {
      button.disabled = false;
      $('#gallery-action-status').textContent = 'This saved photo could not be removed. Please refresh the page and try again.';
    }
    finally { removing = false; requestStorageRefresh(); }
  }

  function openLightbox(id, trigger) {
    lightboxItems = shownPhotos();
    lightboxIndex = lightboxItems.findIndex(photo => photo.id === id);
    if (lightboxIndex < 0) return;
    const hadOtherDialog = $$('dialog[open]').some(dialog => dialog !== lightbox);
    $$('dialog[open]').forEach(dialog => { if (dialog !== lightbox) dialog.close(); });
    lightboxTrigger = trigger;
    previousOverflow = hadOtherDialog ? '' : document.body.style.overflow;
    paintLightbox();
    if (!lightbox.open) lightbox.showModal();
    document.body.style.overflow = 'hidden';
    $('#gallery-lightbox-close').focus({ preventScroll: true });
  }
  function paintLightbox() {
    const photo = lightboxItems[lightboxIndex];
    if (!photo) return;
    const image = $('#gallery-lightbox-image');
    image.src = photo.src;
    image.alt = photo.alt;
    image.width = photo.width;
    image.height = photo.height;
    $('#gallery-lightbox-title').textContent = photo.caption;
    $('#gallery-lightbox-location').textContent = locations[photo.trip];
    $('#gallery-lightbox-counter').textContent = `${lightboxIndex + 1} / ${lightboxItems.length}`;
    const credit = $('#gallery-lightbox-credit');
    credit.replaceChildren();
    if (photo.uploaded) credit.textContent = `Your trip photo. ${photo.saved ? 'Saved in this browser on this device' : 'This session only'}`;
    else if (photo.ours) credit.textContent = 'Photo from a Trippy Trail trip';
    else credit.append(document.createTextNode('Photo by '), sourceLink(photo), element('br'), document.createTextNode('Destination inspiration'));
    $('#gallery-lightbox-prev').disabled = lightboxItems.length < 2;
    $('#gallery-lightbox-next').disabled = lightboxItems.length < 2;
  }
  function moveLightbox(direction) {
    if (lightboxItems.length < 2) return;
    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    paintLightbox();
  }
  $('#gallery-lightbox-close').addEventListener('click', () => lightbox.close());
  $('#gallery-lightbox-prev').addEventListener('click', () => moveLightbox(-1));
  $('#gallery-lightbox-next').addEventListener('click', () => moveLightbox(1));
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); moveLightbox(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); moveLightbox(-1); }
  });
  lightbox.addEventListener('click', event => {
    const bounds = lightbox.getBoundingClientRect();
    if (event.target === lightbox && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    if (!$('dialog[open]')) {
      document.body.style.overflow = previousOverflow;
      if (lightboxTrigger?.isConnected && lightboxTrigger.getClientRects().length) lightboxTrigger.focus({ preventScroll: true });
      else $('#gallery-add-photos')?.focus({ preventScroll: true });
    }
    if (refreshPending) requestStorageRefresh();
  });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) { objectURLs.forEach(url => URL.revokeObjectURL(url)); objectURLs.clear(); if (db) db.close(); syncChannel?.close(); }
  });
  renderGallery();
})();

/* Browser-local reviews. No review is sent to a server. */
(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const section = $('#reviews');
  const dialog = $('#review-dialog');
  const form = $('#review-form');
  if (!section || !dialog || !form) return;

  const LEGACY_STORAGE_KEY = 'trippy-trail:reviews:v1';
  const CHANGE_KEY = 'trippy-trail:reviews:changed:v2';
  const DATABASE = 'trippy-trail-reviews';
  const RECORD_STORE = 'reviews';
  const META_STORE = 'meta';
  const MIGRATION_KEY = 'legacy-v1-imported';
  const MAX_REVIEWS = 20;
  // Optional photos are shrunk in the browser and saved with the review on this device only.
  const MAX_PHOTOS = 3;
  const MAX_PHOTO_SOURCE_BYTES = 25 * 1024 * 1024;
  const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
  const PHOTO_EDGE = 1280;
  const trips = Object.freeze({ shangarh: 'Shangarh', jibhi: 'Jibhi, Shoja & Tirthan', manali: 'Manali & Sissu', kashmir: 'Kashmir' });
  // No sample reviews: real traveller reviews will be added after the first trips.
  const samples = Object.freeze([]);
  let ownReviews = [];
  let source = 'mine';
  let db = null;
  let storageAvailable = false;
  let storageChecked = false;
  let mutationPending = false;
  let formGeneration = 0;
  let formStatus = 'default';
  let storedReviews = [];
  const sessionReviews = new Map();
  let actionQueue = Promise.resolve();
  let refreshQueued = false;
  let channel = null;
  let opener = null;
  let removedReview = null;
  const feedback = $('#reviews-feedback');
  const formNote = $('#review-form-note');
  const undoButton = $('#review-undo');
  const photoInput = $('#review-photos');
  const photoList = $('#review-photo-previews');
  let pendingPhotos = [];
  let photoJob = 0;
  let cardPhotoUrls = [];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function validText(value, min, max) {
    return typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;
  }
  function cleanRecord(value) {
    if (!value || typeof value !== 'object' || typeof value.id !== 'string' ||
      !/^review-[a-z0-9-]{5,90}$/i.test(value.id) ||
      !validText(value.name, 2, 50) || typeof value.trip !== 'string' || !Object.hasOwn(trips, value.trip) ||
      !Number.isInteger(value.rating) || value.rating < 1 || value.rating > 5 ||
      !validText(value.title, 5, 80) || !validText(value.body, 20, 800) ||
      !Number.isSafeInteger(value.createdAt) || value.createdAt < 1 ||
      value.createdAt > Date.now() + 86400000) return null;
    return {
      id: value.id, name: value.name.trim(), trip: value.trip, rating: value.rating,
      title: value.title.trim(), body: value.body.trim(), createdAt: value.createdAt,
      photos: cleanPhotos(value.photos), saved: true
    };
  }
  function cleanPhotos(photos) {
    if (!Array.isArray(photos)) return [];
    return photos.filter(photo => photo instanceof Blob && /^image\/(jpeg|png|webp)$/.test(photo.type) &&
      photo.size > 0 && photo.size <= MAX_PHOTO_BYTES).slice(0, MAX_PHOTOS);
  }
  function decodeStored(raw) {
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Invalid saved review collection.');
    const seen = new Set();
    return parsed.map(cleanRecord).filter(record => {
      if (!record || seen.has(record.id)) return false;
      seen.add(record.id);
      return true;
    }).slice(0, MAX_REVIEWS);
  }
  function storedRecord({ id, name, trip, rating, title, body, createdAt, photos }) {
    return { id, name, trip, rating, title, body, createdAt, photos: cleanPhotos(photos) };
  }
  function openDatabase() {
    return new Promise((resolve, reject) => {
      let settled = false;
      let request;
      const timer = window.setTimeout(() => finish(null, new Error('Review storage did not become available.')), 5000);
      function finish(database, error) {
        if (settled) { if (database) database.close(); return; }
        settled = true;
        window.clearTimeout(timer);
        if (error) reject(error); else resolve(database);
      }
      try { request = window.indexedDB.open(DATABASE, 1); }
      catch (error) { finish(null, error); return; }
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(RECORD_STORE)) database.createObjectStore(RECORD_STORE, { keyPath: 'id' });
        if (!database.objectStoreNames.contains(META_STORE)) database.createObjectStore(META_STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => finish(request.result);
      request.onerror = () => finish(null, request.error || new Error('Review storage is unavailable.'));
      request.onblocked = () => finish(null, new Error('Review storage is busy in another tab.'));
    });
  }
  function storageTransaction(mode, stores, action) {
    return new Promise((resolve, reject) => {
      let transaction;
      let result;
      try {
        if (!db) throw new Error('Review storage is unavailable.');
        transaction = db.transaction(stores, mode);
        transaction.oncomplete = () => resolve(result);
        transaction.onerror = () => reject(transaction.error || new Error('Review storage failed.'));
        transaction.onabort = () => reject(transaction.error || new Error('Review storage was interrupted.'));
        action(transaction, value => { result = value; });
      } catch (error) {
        if (transaction) { try { transaction.abort(); } catch { /* It may already have finished. */ } }
        reject(error);
      }
    });
  }
  function migrateLegacy(records) {
    // The marker and imported records commit together. Another tab cannot import
    // an old array again after a review has been removed from the new store.
    return storageTransaction('readwrite', [RECORD_STORE, META_STORE], (transaction, done) => {
      const meta = transaction.objectStore(META_STORE);
      const marker = meta.get(MIGRATION_KEY);
      marker.onsuccess = () => {
        if (marker.result) { done(false); return; }
        const store = transaction.objectStore(RECORD_STORE);
        const existing = store.getAll();
        existing.onsuccess = () => {
          const ids = new Set(existing.result.map(record => record.id));
          let count = ids.size;
          records.forEach(record => {
            if (count >= MAX_REVIEWS || ids.has(record.id)) return;
            store.add(storedRecord(record));
            ids.add(record.id);
            count += 1;
          });
          meta.put({ id: MIGRATION_KEY, completedAt: Date.now() });
          done(true);
        };
      };
    });
  }
  function readRecords() {
    return storageTransaction('readonly', [RECORD_STORE], (transaction, done) => {
      const request = transaction.objectStore(RECORD_STORE).getAll();
      request.onsuccess = () => done(request.result.map(cleanRecord).filter(Boolean));
    });
  }
  function addRecord(review) {
    // A readwrite transaction serializes this count and insert with other tabs.
    // Never rewrite a whole collection from an in-memory snapshot.
    return storageTransaction('readwrite', [RECORD_STORE], (transaction, done) => {
      const store = transaction.objectStore(RECORD_STORE);
      const existing = store.get(review.id);
      existing.onsuccess = () => {
        if (existing.result) { done('exists'); return; }
        const count = store.count();
        count.onsuccess = () => {
          // Session-only entries still occupy this tab's visible collection.
          // Include them here as another tab may add after our preceding refresh.
          if (count.result + sessionReviews.size >= MAX_REVIEWS) { done('full'); return; }
          store.add(storedRecord(review));
          done('saved');
        };
      };
    });
  }
  function deleteRecord(id) {
    return storageTransaction('readwrite', [RECORD_STORE], (transaction, done) => {
      transaction.objectStore(RECORD_STORE).delete(id);
      done(true);
    });
  }
  function enqueue(action) {
    const task = actionQueue.then(action, action);
    actionQueue = task.catch(() => {});
    return task;
  }
  function mergeReviews() {
    const savedIds = new Set(storedReviews.map(review => review.id));
    ownReviews = [...storedReviews, ...Array.from(sessionReviews.values()).filter(review => !savedIds.has(review.id))]
      .sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
  }
  async function refreshReviews() {
    if (!db) return;
    const records = await readRecords();
    const before = JSON.stringify(ownReviews);
    storedReviews = records;
    mergeReviews();
    if (before !== JSON.stringify(ownReviews)) render();
  }
  function notifyChange() {
    try { channel?.postMessage('changed'); } catch { /* Activation refresh is also available. */ }
    try { localStorage.setItem(CHANGE_KEY, Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)); }
    catch { /* IndexedDB may still work when localStorage is disabled. */ }
  }
  function requestRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    enqueue(async () => {
      // Clear at the start, so a change arriving during the read queues another read.
      refreshQueued = false;
      await storageReady;
      try { await refreshReviews(); }
      catch { storageAvailable = false; updateFormAvailability(); }
    });
  }
  try {
    channel = new BroadcastChannel('trippy-trail-reviews-v2');
    channel.addEventListener('message', event => { if (event.data === 'changed') requestRefresh(); });
  } catch { /* Storage events and activation refresh support older browsers. */ }
  window.addEventListener('storage', event => { if (event.key === CHANGE_KEY || event.key === null) requestRefresh(); });
  window.addEventListener('focus', requestRefresh);
  window.addEventListener('pageshow', event => { if (event.persisted) requestRefresh(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestRefresh(); });

  const storageReady = (async () => {
    let legacy = [];
    let legacyUnreadable = false;
    try { legacy = decodeStored(localStorage.getItem(LEGACY_STORAGE_KEY)); }
    catch { legacyUnreadable = true; }
    try {
      db = await openDatabase();
      db.onversionchange = () => {
        db.close();
        db = null;
        storageAvailable = false;
        updateFormAvailability();
      };
      // If the old key cannot be read, leave migration pending for a later visit.
      const migrated = legacyUnreadable ? false : await migrateLegacy(legacy);
      storedReviews = await readRecords();
      storageAvailable = true;
      if (migrated) notifyChange();
      if (legacyUnreadable) feedback.textContent = 'Earlier saved reviews could not be read. New reviews can still be saved in this browser.';
    } catch {
      if (db) { db.close(); db = null; }
      storageAvailable = false;
      feedback.textContent = 'Browser storage is unavailable. Saved reviews could not be loaded; new reviews stay in this tab for this visit.';
    }
    storageChecked = true;
    mergeReviews();
    render();
  })();

  function setFormNote(message, state = 'default') {
    formStatus = state;
    formNote.textContent = message;
  }
  function updateFormAvailability(showDefault = false) {
    const full = ownReviews.length >= MAX_REVIEWS;
    $('#review-submit').disabled = mutationPending || full;
    if (mutationPending) return;
    if (full) setFormNote('You have 20 reviews in this browser. Remove one from Your reviews before adding another.', 'capacity');
    else if (showDefault || formStatus === 'capacity' || formStatus === 'default' || formStatus === 'saving') {
      setFormNote(!storageChecked ? 'Checking browser storage. Your review will not be published or sent to the team.' : storageAvailable ? 'Your review stays in this browser. It is not published or sent to the team.' : 'Browser storage is unavailable. New reviews will stay in this tab for this visit.');
    }
  }
  async function saveReview(review) {
    // Keep unsaved entries separate: a refresh from another tab must not erase them.
    try { await refreshReviews(); } catch { storageAvailable = false; }
    if (ownReviews.some(item => item.id === review.id)) return 'exists';
    if (ownReviews.length >= MAX_REVIEWS) return 'full';
    if (db) {
      let result = null;
      try {
        result = await addRecord(review);
        storageAvailable = true;
      } catch { storageAvailable = false; }
      if (result === 'full' || result === 'exists') {
        try { await refreshReviews(); } catch { storageAvailable = false; }
        return result;
      }
      if (result === 'saved') {
        sessionReviews.delete(review.id);
        storedReviews = [...storedReviews.filter(item => item.id !== review.id), { ...review, saved: true }];
        mergeReviews();
        notifyChange();
        // A later read can fail without changing the fact that the insert committed.
        try { await refreshReviews(); } catch { storageAvailable = false; }
        return 'saved';
      }
    }
    sessionReviews.set(review.id, { ...review, saved: false });
    mergeReviews();
    return 'session';
  }

  function makeStars(rating, exact = false) {
    const row = element('span', 'review-stars');
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', rating === null ? 'No rating yet' : (exact ? rating.toFixed(1) : String(rating)) + ' out of 5 stars');
    for (let index = 0; index < 5; index += 1) {
      const star = element('span', 'review-star', '★');
      star.setAttribute('aria-hidden', 'true');
      const fill = rating === null ? 0 : Math.max(0, Math.min(100, (rating - index) * 100));
      star.style.setProperty('--star-fill', fill.toFixed(2) + '%');
      row.append(star);
    }
    return row;
  }
  function filteredReviews() {
    const destination = $('#reviews-destination').value;
    const sort = $('#reviews-sort').value;
    const items = (source === 'samples' ? samples : ownReviews).filter(review => destination === 'all' || review.trip === destination);
    return items.slice().sort((a, b) => {
      if (sort === 'highest' && a.rating !== b.rating) return b.rating - a.rating;
      if (sort === 'lowest' && a.rating !== b.rating) return a.rating - b.rating;
      if (source === 'samples') return a.order - b.order;
      return b.createdAt - a.createdAt || a.id.localeCompare(b.id);
    });
  }
  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase();
  }
  function renderCard(review) {
    const card = element('article', 'review-card');
    card.dataset.reviewId = review.id;
    const top = element('div', 'review-card-top');
    const avatar = element('span', 'review-avatar', review.sample ? String(review.order + 1).padStart(2, '0') : initials(review.name));
    avatar.setAttribute('aria-hidden', 'true');
    const person = element('div', 'review-person');
    person.append(element('strong', '', review.name), element('span', 'review-trip', trips[review.trip]));
    top.append(avatar, person);
    const badge = element('span', 'review-badge', review.sample ? 'Sample review' : review.saved ? 'Saved on this device' : 'This session only');
    badge.dataset.kind = review.sample ? 'sample' : 'mine';
    const rating = element('div', 'review-card-rating');
    const ratingText = element('span', '', review.rating + ' / 5');
    ratingText.setAttribute('aria-hidden', 'true');
    rating.append(makeStars(review.rating), ratingText);
    const bottom = element('div', 'review-card-bottom');
    if (review.sample) bottom.append(element('span', 'review-card-date', 'Illustrative example'));
    else {
      const date = new Date(review.createdAt);
      const time = element('time', 'review-card-date', 'Added ' + new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(date));
      time.dateTime = date.toISOString();
      const actions = element('div', 'review-card-actions');
      const remove = element('button', 'review-remove', 'Remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove your review: ' + review.title);
      remove.addEventListener('click', () => removeReview(review));
      actions.append(remove);
      bottom.append(time, actions);
    }
    card.append(top, badge, rating, element('h3', 'review-card-title', review.title), element('p', 'review-card-body', review.body));
    const photos = review.photos || [];
    if (photos.length) {
      const strip = element('div', 'review-card-photos');
      photos.forEach((photo, index) => {
        const url = URL.createObjectURL(photo);
        cardPhotoUrls.push(url);
        const link = element('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', 'Open photo ' + (index + 1) + ' of ' + photos.length + ' from ' + review.name + '’s review');
        const image = element('img');
        image.src = url;
        image.alt = '';
        image.loading = 'lazy';
        link.append(image);
        strip.append(link);
      });
      card.append(strip);
    }
    card.append(bottom);
    return card;
  }
  /* Reviews scroll sideways: arrow buttons, swipe or keyboard, newest first. */
  function capRows(container) {
    if (!container) return;
    container.classList.add('review-carousel');
    let nav = container.nextElementSibling;
    if (!nav || !nav.classList.contains('review-carousel-nav')) {
      nav = document.createElement('div');
      nav.className = 'review-carousel-nav';
      const status = document.createElement('p');
      status.className = 'review-carousel-status';
      status.setAttribute('aria-live', 'polite');
      const button = (dir, label, glyph) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'review-carousel-btn';
        b.dataset.dir = String(dir);
        b.setAttribute('aria-label', label);
        b.textContent = glyph;
        b.addEventListener('click', () => {
          const first = container.firstElementChild;
          const step = first ? first.offsetWidth + (parseFloat(getComputedStyle(container).columnGap) || 0) : container.clientWidth;
          const perView = Math.max(1, Math.round((container.clientWidth + 1) / step));
          container.scrollBy({ left: dir * step * perView });
        });
        return b;
      };
      nav.append(status, button(-1, 'Previous reviews', '\u2190'), button(1, 'Next reviews', '\u2192'));
      container.after(nav);
    }
    if (!container.dataset.carousel) {
      container.dataset.carousel = '1';
      container.tabIndex = 0;
      container.setAttribute('role', 'region');
      container.setAttribute('aria-label', 'Reviews, scroll sideways for more');
      let frame;
      container.addEventListener('scroll', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => updateCarousel(container)); }, { passive: true });
    }
    updateCarousel(container);
  }
  function updateCarousel(container) {
    const nav = container.nextElementSibling;
    if (!nav || !nav.classList.contains('review-carousel-nav')) return;
    const cards = container.children.length;
    const overflow = container.scrollWidth - container.clientWidth > 2;
    nav.hidden = container.hidden || cards === 0 || !overflow;
    if (nav.hidden) return;
    const first = container.firstElementChild;
    const step = first.offsetWidth + (parseFloat(getComputedStyle(container).columnGap) || 0);
    const perView = Math.max(1, Math.round((container.clientWidth + 1) / step));
    const start = Math.min(cards - 1, Math.round(container.scrollLeft / step));
    const end = Math.min(cards, start + perView);
    nav.querySelector('.review-carousel-status').textContent = (start + 1 === end ? String(end) : (start + 1) + '\u2013' + end) + ' of ' + cards + ' reviews';
    nav.querySelector('[data-dir="-1"]').disabled = container.scrollLeft <= 2;
    nav.querySelector('[data-dir="1"]').disabled = container.scrollLeft + container.clientWidth >= container.scrollWidth - 2;
  }
  window.TrippyCapRows = capRows;
  let capTimer;
  const recap = () => { capRows($('#review-cards')); capRows(document.getElementById('live-review-list')); };
  window.addEventListener('load', recap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(recap);
  window.addEventListener('resize', () => {
    clearTimeout(capTimer);
    capTimer = setTimeout(recap, 120);
  });
  function render() {
    const focusedCard = document.activeElement?.closest?.('#review-cards [data-review-id]');
    const focusedReviewId = focusedCard?.dataset.reviewId;
    const items = filteredReviews();
    const average = items.length ? items.reduce((sum, review) => sum + review.rating, 0) / items.length : null;
    const oldPhotoUrls = cardPhotoUrls;
    cardPhotoUrls = [];
    $('#review-cards').replaceChildren(...items.map(renderCard));
    oldPhotoUrls.forEach(url => URL.revokeObjectURL(url));
    $('#review-cards').hidden = items.length === 0;
    $('#review-cards').scrollTo({ left: 0, behavior: 'instant' });
    capRows($('#review-cards'));
    $('#reviews-empty').hidden = items.length > 0;
    $('#reviews-average').textContent = average === null ? '—' : average.toFixed(1);
    $('#reviews-stars').replaceChildren(makeStars(average, true));
    $('#reviews-summary-label').textContent = items.length ? 'Your rating (this browser only)' : 'Traveller rating';
    const reviewWord = items.length === 1 ? 'review' : 'reviews';
    $('#reviews-count').textContent = items.length ? items.length + ' ' + reviewWord + ' in this browser' : 'Reviews open after our first trips';
    $$('button[data-review-source]').forEach(button => {
      const active = button.dataset.reviewSource === source;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('active', active);
    });
    section.dataset.reviewSource = source;
    const optionalCount = $('[data-review-mine-count]');
    if (optionalCount) optionalCount.textContent = String(ownReviews.length);
    updateFormAvailability();
    if (focusedReviewId) {
      const replacement = $$('#review-cards [data-review-id]').find(card => card.dataset.reviewId === focusedReviewId);
      (replacement?.querySelector('.review-remove') || $('[data-review-source="mine"]'))?.focus({ preventScroll: true });
    }
  }
  function selectMine() {
    source = 'mine';
    $('#reviews-destination').value = 'all';
    $('#reviews-sort').value = 'newest';
  }
  async function removeReview(review) {
    if (mutationPending) return;
    mutationPending = true;
    updateFormAvailability();
    try {
      await enqueue(async () => {
        await storageReady;
        if (review.saved) {
          await deleteRecord(review.id);
          storageAvailable = true;
          storedReviews = storedReviews.filter(item => item.id !== review.id);
          notifyChange();
        }
        sessionReviews.delete(review.id);
        mergeReviews();
        removedReview = { review: { ...review } };
        if (undoButton) undoButton.hidden = false;
        try { await refreshReviews(); } catch { storageAvailable = false; }
        render();
        feedback.textContent = review.saved ? 'Your saved review was removed from this browser. Use Undo to bring it back.' : 'Your session review was removed from this tab. Use Undo to bring it back.';
        (undoButton || $('[data-review-source="mine"]')).focus({ preventScroll: true });
      });
    } catch {
      storageAvailable = false;
      feedback.textContent = 'This saved review could not be removed. Please try again when browser storage is available.';
    } finally {
      mutationPending = false;
      updateFormAvailability();
    }
  }
  if (undoButton) undoButton.addEventListener('click', async () => {
    if (!removedReview || mutationPending) return;
    mutationPending = true;
    undoButton.disabled = true;
    updateFormAvailability();
    try {
      await enqueue(async () => {
        await storageReady;
        const result = await saveReview({ ...removedReview.review, saved: false });
        if (result === 'full') {
          feedback.textContent = 'This browser already has 20 reviews. Remove another review before restoring this one.';
          return;
        }
        removedReview = null;
        undoButton.hidden = true;
        selectMine();
        render();
        feedback.textContent = result === 'session' ? 'Review restored for this tab only. Browser storage is unavailable.' : result === 'exists' ? 'This review is already present in this browser.' : 'Review restored and saved in this browser on this device.';
        $('[data-review-source="mine"]').focus({ preventScroll: true });
      });
    } finally {
      mutationPending = false;
      undoButton.disabled = false;
      updateFormAvailability();
    }
  });

  $$('button[data-review-source]').forEach(button => button.addEventListener('click', () => {
    if (!['samples', 'mine'].includes(button.dataset.reviewSource)) return;
    source = button.dataset.reviewSource;
    render();
  }));
  $('#reviews-destination').addEventListener('change', render);
  $('#reviews-sort').addEventListener('change', render);
  function updateCharacters() { $('#review-char-count').textContent = $('#review-body').value.length + ' / 800'; }
  function clearValidity() {
    $$('input, select, textarea', form).forEach(field => field.setCustomValidity(''));
  }
  function loadImage(file) {
    if (window.createImageBitmap) return createImageBitmap(file);
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Photo could not be read.')); };
      image.src = url;
    });
  }
  // Redrawing on a canvas makes the photo smaller and drops hidden data such as location.
  async function shrinkPhoto(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > MAX_PHOTO_SOURCE_BYTES) return null;
    const source = await loadImage(file);
    const scale = Math.min(1, PHOTO_EDGE / Math.max(source.width, source.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    source.close?.();
    for (const quality of [0.82, 0.68, 0.55]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob && blob.size <= MAX_PHOTO_BYTES) return blob;
    }
    return null;
  }
  function renderPhotoPicks() {
    const count = pendingPhotos.length;
    photoList.replaceChildren(...pendingPhotos.map((photo, index) => {
      const item = element('li');
      const image = element('img');
      image.src = photo.url;
      image.alt = 'Chosen photo ' + (index + 1);
      const remove = element('button', 'review-photo-remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove photo ' + (index + 1));
      remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-close"/></svg>';
      remove.addEventListener('click', () => {
        URL.revokeObjectURL(photo.url);
        pendingPhotos = pendingPhotos.filter(item => item !== photo);
        renderPhotoPicks();
        photoInput.focus({ preventScroll: true });
      });
      item.append(image, remove);
      return item;
    }));
    photoInput.disabled = count >= MAX_PHOTOS;
    $('#review-photo-pick-text').textContent = count === 0 ? 'Choose up to 3 photos' :
      count >= MAX_PHOTOS ? '3 of 3 photos added' : 'Add more photos (' + count + ' of 3)';
  }
  function clearPhotos() {
    photoJob += 1;
    pendingPhotos.forEach(photo => URL.revokeObjectURL(photo.url));
    pendingPhotos = [];
    photoInput.value = '';
    renderPhotoPicks();
  }
  photoInput.addEventListener('change', async () => {
    const files = Array.from(photoInput.files || []);
    photoInput.value = '';
    if (!files.length) return;
    const job = photoJob;
    const room = MAX_PHOTOS - pendingPhotos.length;
    const overLimit = Math.max(0, files.length - room);
    let unreadable = 0;
    photoInput.disabled = true;
    $('#review-photo-pick-text').textContent = 'Preparing photos…';
    for (const file of files.slice(0, room)) {
      let blob = null;
      try { blob = await shrinkPhoto(file); } catch { blob = null; }
      if (job !== photoJob) return;
      if (blob) pendingPhotos.push({ blob, url: URL.createObjectURL(blob) });
      else unreadable += 1;
    }
    renderPhotoPicks();
    const notes = [];
    if (overLimit) notes.push('A review can have up to 3 photos, so ' + (overLimit === 1 ? '1 photo was' : overLimit + ' photos were') + ' left out.');
    if (unreadable) notes.push((unreadable === 1 ? '1 file' : unreadable + ' files') + ' could not be added. Use JPG, PNG or WebP photos.');
    if (notes.length) setFormNote(notes.join(' '), 'validation');
  });
  // The title example changes every 5 seconds while the form is open.
  const titleExamples = Object.freeze([
    'e.g. Great stay, long bus ride',
    'e.g. Best bonfire night ever',
    'e.g. Cold mornings, warm people',
    'e.g. Tough trek, worth every step',
    'e.g. Good food, small rooms',
    'e.g. Strangers became friends'
  ]);
  let titleExampleIndex = 0;
  let titleExampleTimer = null;
  function stopTitleExamples() {
    window.clearInterval(titleExampleTimer);
    titleExampleTimer = null;
  }
  function startTitleExamples() {
    stopTitleExamples();
    titleExampleIndex = 0;
    $('#review-title').placeholder = titleExamples[0];
    titleExampleTimer = window.setInterval(() => {
      if (!dialog.open) { stopTitleExamples(); return; }
      titleExampleIndex = (titleExampleIndex + 1) % titleExamples.length;
      $('#review-title').placeholder = titleExamples[titleExampleIndex];
    }, 5000);
  }
  function openForm(trigger) {
    formGeneration += 1;
    opener = trigger || document.activeElement;
    $$('dialog[open]').forEach(other => { if (other !== dialog) other.close(); });
    form.reset();
    clearValidity();
    clearPhotos();
    updateCharacters();
    const destination = $('#reviews-destination').value;
    if (Object.hasOwn(trips, destination)) $('#review-trip').value = destination;
    $('#review-rating-group').dataset.rating = '';
    if (mutationPending) setFormNote('Finishing the current review change…', 'saving');
    updateFormAvailability(true);
    requestRefresh();
    if (!dialog.open) dialog.showModal();
    startTitleExamples();
    document.body.style.overflow = 'hidden';
    dialog.scrollTop = 0;
    $('#review-dialog-title').focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-write-review]');
    if (button) { event.preventDefault(); openForm(button); }
  });
  $$('[data-review-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    stopTitleExamples();
    if ($('dialog[open]')) return;
    document.body.style.overflow = '';
    const parentDialog = opener?.closest?.('dialog');
    if (opener?.isConnected && opener.getClientRects().length && (!parentDialog || parentDialog.open)) opener.focus({ preventScroll: true });
    else ($$('[data-write-review]').find(button => button.getClientRects().length) || $('.menu-toggle'))?.focus({ preventScroll: true });
  });
  form.addEventListener('input', () => { clearValidity(); updateCharacters(); });
  form.addEventListener('change', () => {
    clearValidity();
    $('#review-rating-group').dataset.rating = $('input[name="review-rating"]:checked', form)?.value || '';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (mutationPending) return;
    clearValidity();
    const name = $('#review-name').value.trim().replace(/\s+/g, ' ');
    const title = $('#review-title').value.trim();
    const body = $('#review-body').value.trim();
    const trip = $('#review-trip').value;
    const rating = Number($('input[name="review-rating"]:checked', form)?.value);
    if (!validText(name, 2, 50)) $('#review-name').setCustomValidity('Enter a display name of 2–50 characters.');
    if (!validText(title, 5, 80)) $('#review-title').setCustomValidity('Write a title of 5–80 characters.');
    if (!validText(body, 20, 800)) $('#review-body').setCustomValidity('Write a review of 20–800 characters.');
    if (!Object.hasOwn(trips, trip)) $('#review-trip').setCustomValidity('Choose a trip.');
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) $('input[name="review-rating"]', form).setCustomValidity('Choose a rating from 1 to 5 stars.');
    if (!form.reportValidity()) {
      setFormNote('Please complete the highlighted fields before saving your review.', 'validation');
      return;
    }
    const id = 'review-' + (window.crypto?.randomUUID ? window.crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
    const review = { id, name, trip, rating, title, body, createdAt: Date.now(), photos: pendingPhotos.map(photo => photo.blob), saved: false };
    const generation = formGeneration;
    mutationPending = true;
    form.setAttribute('aria-busy', 'true');
    setFormNote('Saving your review in this browser…', 'saving');
    updateFormAvailability();
    try {
      await enqueue(async () => {
        await storageReady;
        const result = await saveReview(review);
        if (result === 'full') {
          setFormNote('You have 20 reviews in this browser. Remove one before adding another.', 'capacity');
          return;
        }
        selectMine();
        render();
        feedback.textContent = result === 'session' ? 'Review added for this tab only. Browser storage is unavailable; it has not been published.' : 'Review saved in this browser on this device. It has not been published or sent to the team.';
        if (dialog.open && generation === formGeneration) { dialog.close(); clearPhotos(); }
      });
    } catch {
      setFormNote('The review could not be added. Please try again.', 'validation');
    } finally {
      mutationPending = false;
      form.removeAttribute('aria-busy');
      updateFormAvailability();
    }
  });
  render();
  updateCharacters();
})();

/* Hero slideshow, reduced-motion handling, staggered reveals and scroll effects. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let motionEnabled = !motionPreference.matches;

  // Decorative motion follows the device preference automatically.
  function setMotion(enabled) {
    motionEnabled = enabled;
    root.dataset.motion = enabled ? 'on' : 'off';
    if (!enabled) {
      $$('.trip-image-button').forEach(el => {
        el.style.removeProperty('--tilt-x');
        el.style.removeProperty('--tilt-y');
      });
      $('.hero-art').style.removeProperty('--hero-shift');
    }
  }
  setMotion(motionEnabled);
  motionPreference.addEventListener('change', event => setMotion(!event.matches));

  const scenes = {
    shangarh: { name: 'Shangarh', mood: 'Two nights by the meadow, from Aut', thumb: 'assets/img/shangarh-village-sunset-800.webp', image: 'assets/img/shangarh-green-meadows.webp', alt: 'Green Shangarh meadows beneath forested mountains' },
    jibhi: { name: 'Jibhi, Shoja & Tirthan', mood: 'Overnight Volvo from Delhi, Jalori Pass, Tirthan river', thumb: 'assets/img/jibhi-mountain-views-800.webp', image: 'assets/img/jibhi-mist-hills-hero.webp', alt: 'Mist over forested hills and snowy ridges in Jibhi, Himachal Pradesh' },
    manali: { name: 'Manali & Sissu', mood: 'Atal Tunnel, snow at Sissu, Old Manali', thumb: 'assets/img/manali-sissu-snow-800.webp', image: 'assets/img/manali-sissu-snow.webp', alt: 'Snow-covered mountains and pine trees around the road at Sissu, Lahaul' },
    kashmir: { name: 'Kashmir', mood: 'Six days in Srinagar, Gulmarg and Pahalgam', thumb: 'assets/img/kashmir-gadsar-lake-800.webp', image: 'assets/img/kashmir-gadsar-lake.webp', alt: 'Turquoise Gadsar Lake beneath rocky peaks in Kashmir' },
    // Photos from our own trips: no itinerary behind them, so the round button opens the gallery.
    waterfall: { own: true, name: 'At the waterfall', mood: 'See more photos in the gallery', thumb: 'assets/img/trips/trip-04.jpg', image: 'assets/img/trips/trip-04.jpg', alt: 'A large group of travellers posing on rocks in front of a waterfall' },
    stonewall: { own: true, name: 'A break at the top', mood: 'See more photos in the gallery', thumb: 'assets/img/trips/trip-03.jpg', image: 'assets/img/trips/trip-03.jpg', alt: 'Friends sitting on a stone wall with mountains and blue sky behind them' }
  };
  const smallPhoto = scene => scene.own ? scene.image : scene.image.replace('.webp', '-800.webp');
  let currentScene = 'jibhi';
  const sceneAnnouncement = document.createElement('p');
  sceneAnnouncement.className = 'sr-only';
  sceneAnnouncement.setAttribute('aria-live', 'polite');
  $('.scene-picker').after(sceneAnnouncement);
  function setScene(key, announce = true) {
    if (!Object.hasOwn(scenes, key)) return;
    currentScene = key;
    const scene = scenes[key];
    const image = $('.hero-art>img');
    // A locally selected original stays in place while the visitor explores destinations.
    if (!image.getAttribute('src').startsWith('blob:') && !image.src.endsWith(scene.image)) {
      // Cross-fade: a copy of the old photo sits on top, the new one loads underneath, then the copy fades out.
      const fade = image.cloneNode();
      fade.className = 'hero-fade';
      fade.removeAttribute('fetchpriority');
      fade.alt = '';
      image.after(fade);
      // srcset wins over src in the browser, so both must change or the photo never switches.
      // Our own trip photos come in one size, so they have no srcset.
      if (scene.own) image.removeAttribute('srcset');
      else image.srcset = `${smallPhoto(scene)} 800w, ${scene.image} 1800w`;
      image.src = scene.image;
      image.alt = scene.alt;
      const reveal = () => {
        if (!motionEnabled || typeof fade.animate !== 'function') { fade.remove(); return; }
        fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => fade.remove(), () => fade.remove());
      };
      (image.decode ? image.decode() : Promise.resolve()).then(reveal, reveal);
    }
    const thumb = $('#hero-ticket-thumb');
    if (thumb && thumb.getAttribute('src') !== scene.thumb) {
      if (motionEnabled && typeof thumb.animate === 'function') thumb.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
      thumb.src = scene.thumb;
    }
    $('#hero-scene-name').textContent = scene.name;
    $('#hero-scene-label').textContent = scene.own ? 'From our own trips' : 'Featured trip';
    $('#hero-scene-mood').textContent = scene.mood;
    $('#hero-route-button').dataset.trip = key;
    $('#hero-route-button').setAttribute('aria-label', scene.own ? 'See our trip photos' : `See the ${scene.name} itinerary`);
    $$('[data-hero-scene]').forEach(button => {
      const active = button.dataset.heroScene === key;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (announce) sceneAnnouncement.textContent = `${scene.name} photo shown.`;
  }
  // The hero moves through the trips by itself. It waits while the visitor points at or tabs into it,
  // while it is off screen, while the tab is hidden, and never runs for people who ask for reduced motion.
  const sceneOrder = Object.keys(scenes);
  const heroVisual = $('#hero-visual');
  let sceneTimer = 0;
  let heroHeld = false;
  let heroVisible = true;
  Object.values(scenes).forEach(scene => { const preload = new Image(); preload.src = smallPhoto(scene); });
  function scheduleScene() {
    clearTimeout(sceneTimer);
    if (!motionEnabled || heroHeld || !heroVisible || document.hidden) return;
    sceneTimer = setTimeout(() => {
      setScene(sceneOrder[(sceneOrder.indexOf(currentScene) + 1) % sceneOrder.length], false);
      scheduleScene();
    }, 5000);
  }
  if (heroVisual) {
    heroVisual.addEventListener('pointerenter', () => { heroHeld = true; scheduleScene(); });
    heroVisual.addEventListener('pointerleave', () => { heroHeld = false; scheduleScene(); });
    heroVisual.addEventListener('focusin', () => { heroHeld = true; scheduleScene(); });
    heroVisual.addEventListener('focusout', () => { heroHeld = false; scheduleScene(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; scheduleScene(); }).observe(heroVisual);
  }
  document.addEventListener('visibilitychange', scheduleScene);
  motionPreference.addEventListener('change', scheduleScene);
  // Runs before the shared [data-trip] handler, which expects a real trip.
  $('#hero-route-button').addEventListener('click', event => {
    if (!scenes[currentScene].own) return;
    event.stopImmediatePropagation();
    $('#gallery').scrollIntoView();
  }, true);
  $$('[data-hero-scene]').forEach(button => button.addEventListener('click', () => { setScene(button.dataset.heroScene); scheduleScene(); }));
  scheduleScene();
  document.addEventListener('trippy:photos-reset', () => setScene(currentScene, false));

  // Only photos fade in on scroll; text and panels are simply there.
  const revealElements = $$('.trip-card, .journal-tile, .memory-card');
  // Stagger siblings so cards and steps arrive one after another.
  revealElements.forEach(el => { const sibs = [...el.parentElement.children].filter(c => c.tagName === el.tagName); el.style.setProperty('--i', Math.min(sibs.indexOf(el), 6)); });
  revealElements.forEach(el => el.setAttribute('data-reveal', ''));
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -25px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        $$('.desktop-nav a, .mobile-nav a').forEach(link => {
          if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
        navPill.place();
      });
    }, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
    $$('#trails, #trip-details, #gallery, #reviews, #collaborate, #faq').forEach(section => sectionObserver.observe(section));
    document.body.classList.add('js-enhanced');
  } else revealElements.forEach(el => el.classList.add('is-visible'));
  document.addEventListener('trippy:filter', () => {
    $$('.trip-card:not([hidden])').forEach(card => card.classList.add('is-visible'));
  });

  // One white pill sits behind the current desktop nav link and slides softly to
  // the next link when the visitor scrolls into another section.
  const navPill = {
    nav: null, pill: null, link: null,
    init() {
      this.nav = $('.desktop-nav');
      if (!this.nav) return;
      this.pill = document.createElement('span');
      this.pill.className = 'nav-pill';
      this.pill.setAttribute('aria-hidden', 'true');
      this.nav.prepend(this.pill);
      this.nav.classList.add('has-pill');
      window.addEventListener('resize', () => this.place(true), { passive: true });
      if (document.fonts) document.fonts.ready.then(() => this.place(true));
    },
    place(force = false) {
      if (!this.pill) return;
      const link = this.nav.querySelector('a[aria-current=location]');
      if (link === this.link && !force) return;
      if (link) {
        // Coming back from hidden: jump into place, then fade in (no slide from the old spot).
        const jump = !this.link || force;
        if (jump) this.pill.classList.add('no-slide');
        this.pill.style.setProperty('--pill-x', `${link.offsetLeft}px`);
        this.pill.style.setProperty('--pill-w', `${link.offsetWidth}px`);
        if (jump) { void this.pill.offsetWidth; this.pill.classList.remove('no-slide'); }
      }
      this.pill.classList.toggle('is-shown', Boolean(link));
      this.link = link;
    }
  };
  navPill.init();

  let scrollFrame = 0;
  function paintScroll() {
    scrollFrame = 0;
    const distance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / distance));
    $('#reading-progress').style.transform = `scaleX(${progress})`;
    $('.site-header').classList.toggle('is-scrolled', window.scrollY > 30);
    // (The hero photo's scroll drift is done in CSS with a scroll timeline, so it costs nothing here.)
    if (window.scrollY < 100) $$('.desktop-nav a, .mobile-nav a').forEach(link => link.removeAttribute('aria-current'));
    navPill.place();
  }
  window.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll); }, { passive: true });
  window.addEventListener('resize', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll); }, { passive: true });
  paintScroll();

  $$('.trip-image-button').forEach(card => {
    let pointerFrame = 0;
    card.addEventListener('pointermove', event => {
      if (!motionEnabled || !finePointer.matches || event.pointerType === 'touch') return;
      const { clientX, clientY } = event;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = Math.max(-.5, Math.min(.5, (clientX - rect.left) / rect.width - .5));
        const y = Math.max(-.5, Math.min(.5, (clientY - rect.top) / rect.height - .5));
        card.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 5).toFixed(2)}deg`);
        pointerFrame = 0;
      });
    });
    card.addEventListener('pointerleave', () => {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  });
})();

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
  const duration = 18;
  const stride = 16;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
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

/* Light and dark theme button. The choice is saved in this browser only. */
(() => {
  'use strict';
  const root = document.documentElement;
  const toggles = Array.from(document.querySelectorAll('[data-theme-toggle]'));
  const key = 'trippy-trail:theme:v1';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  // "system" can no longer be picked, but visitors who saved it earlier still follow their device.
  const options = ['light', 'dark', 'system'];
  let preference = root.dataset.themePreference || 'light';

  function apply(value, save = false) {
    preference = options.includes(value) ? value : 'light';
    const theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    // Theme switch: the new theme spills out of the button like ink with a mountain-peak edge (theme-scene.js).
    const flip = () => { root.dataset.theme = theme; };
    if (save && root.dataset.theme !== theme && window.TrippyThemeScene) window.TrippyThemeScene(theme, flip);
    else flip();
    root.dataset.themePreference = preference;
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0f1f18' : '#f6f7f3');
    toggles.forEach(toggle => {
      toggle.setAttribute('aria-label', theme === 'dark' ? 'Dark theme on. Switch to light theme' : 'Light theme on. Switch to dark theme');
      toggle.setAttribute('title', theme === 'dark' ? 'Dark theme (click for light)' : 'Light theme (click for dark)');
    });
    if (save) {
      try { localStorage.setItem(key, preference); } catch { /* The theme still applies for this visit. */ }
    }
  }

  apply(preference);
  system.addEventListener('change', () => {
    if (preference === 'system') apply('system');
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue || 'light');
  });
  toggles.forEach(toggle => toggle.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true)));
})();

/* Turn a short daydream into a destination-specific gallery view. */
(() => {
  'use strict';
  const section = document.querySelector('#next-memory');
  if (!section) return;
  const moments = {
    shangarh: { title: 'Shangarh', caption: 'Shangarh: three days, a homestay and easy walks. Starts and ends at Aut bus stand.' },
    jibhi: { title: 'Jibhi, Shoja & Tirthan', caption: 'Jibhi, Shoja and Tirthan: five days Delhi to Delhi, with one proper walking day at Jalori Pass.' },
    kashmir: { title: 'Kashmir', caption: 'Kashmir: six days from Srinagar airport, with Dal Lake, Gulmarg and Pahalgam.' },
    manali: { title: 'Manali & Sissu', caption: 'Manali and Sissu: five days Delhi to Delhi, with a snow day in Sissu through the Atal Tunnel.', noPhotos: true }
  };
  const cards = Array.from(section.querySelectorAll('[data-memory]'));
  let selected = 'shangarh';
  function selectMoment(key, announce = false) {
    if (!Object.hasOwn(moments, key)) return;
    selected = key;
    cards.forEach(card => {
      const active = card.dataset.memory === key;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', String(active));
      if (active) card.setAttribute('aria-describedby', 'memory-description');
      else card.removeAttribute('aria-describedby');
    });
    // Stack the cards like a deck: the chosen trip on top, the next ones peeking out behind it.
    const start = cards.findIndex(card => card.dataset.memory === key);
    cards.forEach((card, i) => {
      const depth = (i - start + cards.length) % cards.length;
      card.style.setProperty('--depth', depth);
      card.style.zIndex = String(cards.length - depth);
    });
    section.querySelector('#memory-description').textContent = moments[key].caption;
    section.querySelector('#memory-gallery-label').textContent = moments[key].noPhotos ? 'See the gallery' : `See ${moments[key].title} photos`;
    section.querySelector('#memory-photo-note').textContent = key === 'kashmir'
      ? 'Gadsar Lake is shown for inspiration; it is not on this route.'
      : key === 'manali' ? 'Sissu in winter. Photo by Danish Puri / Unsplash (credits at the bottom of the page).' : 'Destination photo. Credits in the gallery.';
    if (announce) section.querySelector('#memory-selection-status').textContent = `${moments[key].title} selected. ${moments[key].caption}`;
  }
  // The cards move on by themselves every few seconds; they wait while pointed at, focused, off screen or with reduced motion.
  const order = cards.map(card => card.dataset.memory);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let slideTimer = 0;
  let held = false;
  let visible = false;
  function scheduleSlide() {
    clearTimeout(slideTimer);
    if (reducedMotion.matches || held || !visible || document.hidden) return;
    slideTimer = setTimeout(() => { selectMoment(order[(order.indexOf(selected) + 1) % order.length]); scheduleSlide(); }, 4000);
  }
  (section.querySelector('.memory-scenes') || section).addEventListener('pointerenter', () => { held = true; scheduleSlide(); });
  (section.querySelector('.memory-scenes') || section).addEventListener('pointerleave', () => { held = false; scheduleSlide(); });
  section.addEventListener('focusin', () => { held = true; scheduleSlide(); });
  section.addEventListener('focusout', () => { held = false; scheduleSlide(); });
  document.addEventListener('visibilitychange', scheduleSlide);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; scheduleSlide(); }, { threshold: .3 }).observe(section);
  cards.forEach(card => card.addEventListener('click', () => {
    // Tapping the top card deals the next one; tapping a card behind brings it to the top.
    const key = card.dataset.memory === selected ? order[(order.indexOf(selected) + 1) % order.length] : card.dataset.memory;
    selectMoment(key, true);
    scheduleSlide();
  }));
  // Keep the initial story in step with whichever itinerary the visitor just viewed.
  document.addEventListener('trippy:trip-details', event => selectMoment(event.detail?.key));
  selectMoment(document.querySelector('[data-trip-select][aria-selected="true"]')?.dataset.tripSelect || selected);
  section.querySelector('#memory-gallery-link').addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const gallery = document.querySelector('#gallery');
    const filter = gallery?.querySelector(`[data-gallery-filter="${selected}"]`);
    if (!gallery || !filter) return;
    event.preventDefault();
    filter.click();
    const reduced = document.documentElement.dataset.motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gallery.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    filter.focus({ preventScroll: true });
  });
})();

/* Small CSS meteor trails at night; event-driven daylight, with no render loop. */
(() => {
  'use strict';
  const root = document.documentElement;
  const layer = document.querySelector('#sky-layer');
  const sun = document.querySelector('#sky-sun');
  if (!layer || !sun) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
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
    if (reduced.matches) return 'reduced';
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
    const phase = progress < .28 ? 'sunrise' : progress > .72 ? 'sunset' : 'daylight';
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
    else { needsMeasure = true; queueDay(); }
  }
  function resize() { needsMeasure = true; queueDay(); }

  // A stable initial scene remains available with motion disabled.
  paintDay(true);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  const modalObserver = new MutationObserver(sync);
  dialogs.forEach(dialog => modalObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  window.addEventListener('scroll', queueDay, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(document.body);
  else {
    document.addEventListener('trippy:trip-details', resize);
    document.addEventListener('toggle', resize, true);
    window.addEventListener('load', resize, { once: true });
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { pageHidden = true; sync(); });
  window.addEventListener('pageshow', () => { pageHidden = false; needsMeasure = true; sync(); });
  sync();
})();

/* Quick compare trail: the dotted route is drawn in real pixels around the text and the card deck,
   so it keeps its shape on phones, tablets and laptops. Laptops show dashes with a
   glowing dot; phones and tablets show one solid line with a streak of light gliding along it. */
(() => {
  const section = document.querySelector('#next-memory');
  const inner = section?.querySelector('.memory-bridge-inner');
  const route = section?.querySelector('.memory-route');
  if (!inner || !route) return;
  const button = section.querySelector('.memory-gallery-link');
  const copy = section.querySelector('.memory-copy');
  const deck = section.querySelector('.memory-scenes');
  const cards = Array.from(section.querySelectorAll('.memory-card'));
  const spark = section.querySelector('.memory-spark');
  const goal = section.querySelector('.memory-goal');
  const gradient = route.querySelector('linearGradient');
  let frame = 0;
  let lastPath = '';
  const tablet = window.matchMedia('(max-width: 980px)');

  function draw() {
    frame = 0;
    const origin = inner.getBoundingClientRect();
    const left = origin.left + inner.clientLeft;
    const top = origin.top + inner.clientTop;
    const box = node => {
      const r = node.getBoundingClientRect();
      return { left: r.left - left, right: r.right - left, top: r.top - top, bottom: r.bottom - top };
    };
    const width = inner.clientWidth;
    const b = box(button);
    const c = box(copy);
    const d = box(deck);
    const deckHeight = d.bottom - d.top;
    // offsetLeft ignores the tilt of each card, so the trail stays still while the deck shuffles.
    const base = deck.getBoundingClientRect().left - left;
    const deckLeft = base + Math.min(...cards.map(card => card.offsetLeft));
    const deckRight = base + Math.max(...cards.map(card => card.offsetLeft + card.offsetWidth)) + 26;
    const height = inner.clientHeight;
    const stacked = d.top >= c.bottom - 4;
    const cardTop = d.top + Math.min(...cards.map(card => card.offsetTop));
    const cardBottom = d.top + Math.max(...cards.map(card => card.offsetTop + card.offsetHeight));
    let start, end, path;
    if (stacked) {
      // Phones: one round arch into the top of the cards and one round curve out below them.
      // Both meet behind the cards with the line running straight down, so there are no corners.
      const band = cardTop - c.bottom;
      const peak = c.bottom - band * .1;
      const into = deckRight - 84;
      const out = deckLeft + 50;
      const halfway = (cardTop + cardBottom) / 2;
      start = { x: 22, y: cardTop - band * .12 };
      end = { x: Math.min(width - 22, deckRight + 60), y: cardBottom - 80 };
      path = `M${start.x} ${start.y}C${start.x + (into - start.x) * .4} ${peak} ${into} ${peak} ${into} ${cardTop + 60}`
        + `C${into} ${halfway} ${out} ${halfway} ${out} ${cardBottom - 60}`
        + `C${out} ${cardBottom + 70} ${end.x} ${cardBottom + 70} ${end.x} ${end.y}`;
    } else if (tablet.matches) {
      // Tablets: the laptop sweep, but tied to the cards so it stays clear of the caption below them.
      const space = deckLeft - c.right;
      const cardHeight = cardBottom - cardTop;
      const enter = cardTop + cardHeight * .22;
      const leave = cardTop + cardHeight * .82;
      start = { x: c.right + 12, y: cardBottom + 34 };
      end = { x: width - 34, y: cardTop - 14 };
      path = `M${start.x} ${start.y}C${start.x + space * .85} ${start.y - 14} ${deckLeft - space * .8} ${enter + 8} ${deckLeft + 24} ${enter}`
        + `C${deckLeft + 110} ${enter - 12} ${deckRight - 110} ${leave + 8} ${deckRight - 24} ${leave}`
        + `C${deckRight + 34} ${leave - 6} ${end.x - 22} ${cardTop + cardHeight * .42} ${end.x} ${end.y}`;
    } else {
      const space = deckLeft - c.right;
      start = { x: c.right + 14, y: height - 34 };
      end = { x: Math.min(width - 40, deckRight + 170), y: height * .13 };
      path = `M${start.x} ${start.y}C${start.x + space * .75} ${start.y - 8} ${deckLeft - space * .75} ${height * .22} ${deckLeft + 30} ${height * .22}`
        + `C${deckLeft + 150} ${height * .22} ${deckRight - 130} ${height * .84} ${deckRight - 10} ${height * .8}`
        + `C${deckRight + 80} ${height * .76} ${end.x - 60} ${height * .46} ${end.x} ${end.y}`;
    }
    path = path.replace(/-?\d+\.\d+/g, value => Number(value).toFixed(1));
    if (path === lastPath) return;
    lastPath = path;
    route.querySelectorAll('path').forEach(node => node.setAttribute('d', path));
    gradient.setAttribute('x1', start.x); gradient.setAttribute('y1', start.y);
    gradient.setAttribute('x2', end.x); gradient.setAttribute('y2', end.y);
    spark.style.offsetPath = `path("${path}")`;
    goal.style.left = `${end.x}px`;
    goal.style.top = `${end.y}px`;
    section.classList.add('has-trail');
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
  if ('ResizeObserver' in window) {
    const watcher = new ResizeObserver(queue);
    [inner, copy, button, section.querySelector('.memory-description'), deck].forEach(node => watcher.observe(node));
  } else window.addEventListener('resize', queue, { passive: true });
  queue();

  // Draw the line when the section is first seen, and only move while it is on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const visible = entries[entries.length - 1].isIntersecting;
      section.classList.toggle('trail-playing', visible);
      if (visible) section.classList.add('trail-seen');
    }, { rootMargin: '-15% 0px' }).observe(inner);
  } else section.classList.add('trail-seen', 'trail-playing');
})();

/* FAQ: one answer open at a time. Newer browsers do this from name="faq"; this covers older ones too
   and keeps the tapped question in place when a longer answer above it closes. */
(() => {
  const items = Array.from(document.querySelectorAll('.faq-list details'));
  items.forEach(item => item.querySelector('summary').addEventListener('click', event => {
    if (item.open) return;
    const summary = event.currentTarget;
    const before = summary.getBoundingClientRect().top;
    items.forEach(other => { if (other !== item) other.open = false; });
    requestAnimationFrame(() => {
      window.scrollBy({ top: summary.getBoundingClientRect().top - before, behavior: 'instant' });
    });
  }));
})();

/* Policy pop-ups (cancellation, refunds...). Text is 'Pending owner approval'; the buttons are hidden until the owner confirms. */
(() => {
  const dialog = document.querySelector('#policy-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const policies = {
    cancellation: { name: 'Cancellation and refunds', status: 'Pending owner approval',
      lead: 'No payment is taken on this website, so nothing can be cancelled or refunded here. Ask the team for the cancellation and refund terms before you pay.',
      topics: ['Who can cancel, and until when', 'How refunds are calculated', 'Refund timeline and method', 'What happens if Trippy Trail changes or cancels a departure', 'Weather and road-closure changes', 'Costs that cannot be refunded, if any'] },
    rescheduling: { name: 'Rescheduling', status: 'Pending owner approval',
      lead: 'Rules for changing a booking have not been approved yet. They will be published before real bookings open.',
      topics: ['Changing dates or the number of travellers', 'Deadlines and any change fees', 'Moving to another departure', 'Passing a booking to another person'] },
    payments: { name: 'Prices, taxes and payments', status: 'Pending owner approval',
      lead: 'Prices on this site are indicative. Estimates exclude taxes and extras, which are confirmed by the team.',
      topics: ['Whether prices include GST and other taxes', 'Deposit and balance due dates', 'Accepted payment methods', 'Optional costs paid during the trip', 'Invoice details'] },
    terms: { name: 'Booking terms', status: 'Pending owner approval',
      lead: 'An estimate is not a confirmed booking. The team confirms your booking terms before you pay.',
      topics: ['What a booking confirmation means', 'Group size and departure conditions', 'Stay, meals and transport as agreed', 'Safety, conduct and fitness expectations', 'Weather, permissions and local rules, including bonfires', 'Support contact during a trip'] },
    privacy: { name: 'Privacy', status: 'Summary',
      lead: 'We only ask for what we need to plan your trip: your name, how to reach you, travel dates and group size. Saved trips, reviews and photos you add on this site stay in your own browser. We never sell your details.',
      topics: ['What we collect: name, phone, email, dates, group size and notes you choose to send', 'Why: to answer you, plan and confirm your trip, and handle payments', ((window.TRIPPY_PAYMENTS || {}).enabled ? 'Payments are handled by the payment provider; we never see or store card details' : 'This website takes no payments; you pay the team directly and we never see or store card details'), 'Shared only with the stays, drivers and partners needed to run your trip', 'You can ask us to correct or delete your details at any time', 'Questions: Trippytrail.in@gmail.com or +91 89209 33972'] }
  };
  const $ = selector => dialog.querySelector(selector);
  const switcher = $('.policy-switch');
  Object.entries(policies).forEach(([key, policy]) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'policy-chip'; button.dataset.policy = key; button.textContent = policy.name;
    switcher.append(button);
  });
  let opener = null;
  function render(key) {
    const policy = policies[key];
    $('#policy-title').textContent = policy.name;
    $('#policy-status').textContent = policy.status;
    $('#policy-lead').textContent = policy.lead;
    const full = $('#policy-full');
    $('#policy-topics-title').textContent = key === 'privacy' ? 'At a glance' : 'This policy will cover';
    if (full) full.hidden = key !== 'privacy' || !full.dataset.live;
    $('#policy-note').textContent = key === 'privacy'
      ? 'This is a short summary. The full privacy policy has all the details.'
      : 'Placeholder only. The owner’s approved wording will replace this page. No terms are being offered yet.';
    const list = $('#policy-topics');
    list.replaceChildren(...policy.topics.map(topic => { const li = document.createElement('li'); li.textContent = topic; return li; }));
    switcher.querySelectorAll('button').forEach(button => { if (button.dataset.policy === key) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current'); });
  }
  function open(key, trigger) {
    if (!Object.hasOwn(policies, key)) return;
    render(key);
    if (!dialog.open) {
      opener = trigger || document.activeElement;
      document.querySelectorAll('dialog[open]').forEach(other => other.close());
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    }
    $('#policy-title').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-policy]');
    if (!trigger) return;
    event.preventDefault();
    open(trigger.dataset.policy, trigger);
  });
  $('[data-policy-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  });
})();

/* Contact links: builds every WhatsApp / call / email link from TRIPPY_CONTACT in config.js,
   with a pre-filled WhatsApp message based on where the visitor clicked (data-source). */
(() => {
  const clean = v => String(v || '').trim();
  function cfg() {
    const c = window.TRIPPY_CONTACT || {};
    const wa = clean(c.whatsapp), ph = clean(c.phone);
    const em = clean(c.email); return { whatsapp: /^\d{10,15}$/.test(wa) ? wa : '', phone: /^\+?\d{10,15}$/.test(ph) ? ph : '', email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? em : '' };
  }
  const text = sel => (document.querySelector(sel)?.textContent || '').trim();
  function message(el) {
    const src = el.dataset.source;
    if (src === 'enquiry') {
      const v = (document.getElementById('enquiry-message')?.value || '').trim();
      if (v) return v;
    }
    if (src === 'booking') {
      const name = (document.getElementById('booking-name')?.value || '').trim();
      const date = text('#receipt-date').replace(/,\s*preferred departure$/, '');
      const lines = [
        'Hi Trippy Trail! I would like to book this trip.',
        text('#receipt-trip') && 'Trip: ' + text('#receipt-trip'),
        date && 'Departure: ' + date,
        text('#receipt-people') && 'Travellers: ' + text('#receipt-people'),
        text('#booking-total') && 'Estimated total: ' + text('#booking-total'),
        text('#receipt-reference') && 'Reference: ' + text('#receipt-reference'),
        name && 'Name: ' + name,
        'Please confirm seats and the final price.'
      ].filter(Boolean);
      return lines.join('\n');
    }
    if (src === 'batch') {
      const b = el.dataset.batchLabel ? { label: el.dataset.batchLabel, trips: el.dataset.batchTrip } : nextBatch();
      return b ? `Hi Trippy Trail, I’m interested in the ${b.label} batch (${b.trips}). We are __ people. Please share the price and how many seats are left.` : 'Hi Trippy Trail, when are your next trips?';
    }
    if (src === 'plan') return 'Hi Trippy Trail, I have a trip idea. Can we plan it together?';
    if (src === 'photos') return 'Hi Trippy Trail, I travelled with you and would like to share my trip photos for the gallery.';
    if (src === 'trip' && el.dataset.tripTitle) return 'Hi Trippy Trail, can you tell me more about the ' + el.dataset.tripTitle + ' trip?';
    return 'Hi Trippy Trail, I’d like to know more about your trips.';
  }
  function apply(root = document) {
    const c = cfg();
    root.querySelectorAll('[data-contact]').forEach(el => {
      const kind = el.dataset.contact;
      const ok = kind === 'whatsapp' ? !!c.whatsapp : kind === 'email' ? !!c.email : !!c.phone;
      el.hidden = !ok;
      if (ok) el.href = kind === 'whatsapp' ? 'https://wa.me/' + c.whatsapp : kind === 'email' ? 'mailto:' + c.email : 'tel:' + c.phone.replace(/^\+?/, '+');
    });
    root.querySelectorAll('[data-contact-row]').forEach(row => { row.hidden = !row.querySelector('[data-contact]:not([hidden])'); });
    const nice = v => '+91 ' + String(v).replace(/^\+?91/, '').replace(/(\d{5})(\d{5})/, '$1 $2');
    root.querySelectorAll('[data-contact-label]').forEach(el => {
      if (el.dataset.contactLabel !== 'email') { el.textContent = nice(c.phone || c.whatsapp); return; }
      // Let a long address wrap neatly before the @ instead of mid-word.
      const at = String(c.email).indexOf('@');
      el.replaceChildren(...(at > 0 ? [c.email.slice(0, at), document.createElement('wbr'), c.email.slice(at)] : [c.email]));
    });
    const f = document.getElementById('footer-support');
    if (f) {
      f.textContent = '';
      const add = (href, label, ext) => { const a = document.createElement('a'); a.href = href; a.textContent = label; if (ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } f.appendChild(a); };
      if (c.phone) add('tel:+' + c.phone.replace(/^\+/, ''), '+91 ' + c.phone.replace(/^\+?91/, '').replace(/(\d{5})(\d{5})/, '$1 $2'));
      if (c.whatsapp) add('https://wa.me/' + c.whatsapp, 'WhatsApp', true);
      if (c.email) {
        add('mailto:' + c.email, c.email);
        add('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(c.email), 'Open in Gmail', true);
      }
      f.classList.toggle('tbd', !(c.phone || c.whatsapp || c.email));
      if (!f.childNodes.length) f.textContent = 'To be added';
    }
  }
  // A mailto: link does nothing on computers with no email app set up (common on Windows with web Gmail).
  // So every email click also copies the address and says so; the mail app still opens where there is one.
  let emailToastTimer;
  function emailToast(message) {
    const box = document.getElementById('toast');
    if (!box) return;
    (document.querySelector('dialog[open]') || document.body).append(box);
    box.textContent = message;
    box.hidden = false;
    clearTimeout(emailToastTimer);
    emailToastTimer = setTimeout(() => { box.hidden = true; }, 7000);
  }
  document.addEventListener('click', event => {
    const el = event.target.closest('a[href^="mailto:"]');
    const email = cfg().email;
    if (!el || !email) return;
    const copied = () => emailToast(`Email address copied: ${email}. If no email app opened, paste it into Gmail or any email app.`);
    const notCopied = () => emailToast(`Our email: ${email}. If no email app opened, write to us from Gmail or any email app.`);
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(email).then(copied, notCopied);
    else notCopied();
  });
  document.addEventListener('click', event => {
    const el = event.target.closest('a[data-contact="whatsapp"]');
    if (!el) return;
    const c = cfg();
    if (!c.whatsapp) { event.preventDefault(); return; }
    el.href = 'https://wa.me/' + c.whatsapp + '?text=' + encodeURIComponent(message(el));
  }, true);
  const panel = document.getElementById('trip-detail-panel');
  if (panel) new MutationObserver(() => apply(panel)).observe(panel, { childList: true, subtree: true });
  apply();
  // Some contact buttons (mobile bar, floating WhatsApp) sit after this script in the page: wire them once it has loaded.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply());
})();

/* Collaborate section: load its background photo only when it scrolls near the screen. */
(() => {
  const el = document.querySelector('.collaboration-visual');
  if (!el) return;
  const load = () => el.style.setProperty('--collab-img', "url('" + new URL('assets/img/jibhi-mountain-views.webp', document.baseURI).href + "')");
  if (!('IntersectionObserver' in window)) { load(); return; }
  const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { load(); observer.disconnect(); } }, { rootMargin: '600px 0px' });
  observer.observe(el);
})();

/* The pause button is gone: decorative motion always runs, except for people who ask their device for reduced motion.
   Clear a "paused" choice saved by the old button so the strip does not stay frozen for those visitors. */
(() => {
  try { localStorage.removeItem('trippy-trail:motion:v1'); } catch { /* storage unavailable */ }
  document.documentElement.classList.remove('motion-paused');
})();

/* Next departure: the earliest real date in config.js (India time, from tomorrow), shown in the hero chip and header. */
function nextBatch() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const deps = window.TRIPPY_DEPARTURES || {};
  let first = '';
  Object.values(deps).forEach(list => (list || []).forEach(d => { if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d > today && (!first || d < first)) first = d; }));
  if (!first) return null;
  const ids = Object.keys(deps).filter(id => (deps[id] || []).includes(first) && window.TRIPPY_TRIPS?.[id]);
  const label = window.TRIPPY_NEXT_BATCH ? window.TRIPPY_NEXT_BATCH(ids[0]) : first;
  const days = Math.round((Date.parse(first) - Date.parse(today)) / 86400000);
  return { date: first, label, days, trips: ids.map(id => window.TRIPPY_TRIPS[id].title).join(' or ') };
}
/* Every upcoming departure in config.js (India time, from tomorrow), earliest first: one entry per trip and date. */
function upcomingDepartures() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const deps = window.TRIPPY_DEPARTURES || {};
  const trips = window.TRIPPY_TRIPS || {};
  const order = Object.keys(trips);
  const place = text => String(text || '').replace(/\s*\([^)]*\)/g, '').trim();
  const list = [];
  Object.keys(deps).forEach(id => {
    if (!trips[id]) return;
    (deps[id] || []).forEach(date => { if (/^\d{4}-\d{2}-\d{2}$/.test(date) && date > today) list.push({ id, date }); });
  });
  list.sort((a, b) => a.date.localeCompare(b.date) || order.indexOf(a.id) - order.indexOf(b.id));
  return list.map(({ id, date }) => ({
    id,
    date,
    label: window.TRIPPY_BATCH_RANGE(date, trips[id].days, id),
    trip: trips[id].title,
    route: `${place(trips[id].start)} to ${place(trips[id].end)}`,
    days: Math.round((Date.parse(date) - Date.parse(today)) / 86400000)
  }));
}

/* Next departures: the hero chip shows each upcoming departure in turn, a new one every 4 seconds.
   It waits while pointed at or focused, off screen, in a hidden tab, or for people who prefer reduced motion.
   The header pill always shows the earliest date. Both are removed when there are no dates. */
(() => {
  const list = upcomingDepartures();
  const chip = document.getElementById('next-batch-chip');
  const pill = document.getElementById('header-batch');
  if (!list.length) { if (chip) chip.remove(); if (pill) pill.remove(); return; }
  if (pill) {
    const label = pill.querySelector('[data-next-batch]');
    if (label) label.textContent = list[0].label;
    pill.hidden = false;
  }
  if (!chip) return;
  // The chip is a WhatsApp link: the contact wiring unhides it when a number is set.
  const set = (selector, text) => { const node = chip.querySelector(selector); if (node) node.textContent = text; };
  let index = 0;
  function show(i) {
    const d = list[i];
    set('[data-next-batch]', d.label);
    set('[data-batch-trips]', d.trip);
    set('[data-batch-route]', d.route);
    set('[data-batch-countdown]', d.days === 1 ? ', leaves tomorrow' : `, ${d.days} days to go`);
    // The WhatsApp message names the departure the visitor is looking at.
    chip.dataset.batchLabel = d.label;
    chip.dataset.batchTrip = d.trip;
  }
  show(0);
  if (list.length < 2) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let held = false, onScreen = true, timer = 0;
  function next() {
    index = (index + 1) % list.length;
    if (reduce.matches) { show(index); return; }
    chip.classList.add('nb-fading');
    setTimeout(() => { show(index); chip.classList.remove('nb-fading'); }, 280);
  }
  function sync() {
    clearInterval(timer); timer = 0;
    if (!held && onScreen && !document.hidden && !reduce.matches) timer = setInterval(next, 4000);
  }
  chip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { held = true; sync(); } });
  chip.addEventListener('pointerleave', () => { held = false; sync(); });
  chip.addEventListener('focusin', () => { held = true; sync(); });
  chip.addEventListener('focusout', () => { held = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  if (reduce.addEventListener) reduce.addEventListener('change', sync);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(chip);
  sync();
})();

/* Expressive touches: a soft light that follows the pointer on cards. */
(() => {
  const root = document.documentElement;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let frame = 0;
  document.addEventListener('pointermove', e => {
    const card = e.target.closest && e.target.closest('.trip-card, .memory-card, .contact-card');
    if (!card || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }, { passive: true });
})();

/* Keep the floating chat button out of the way while the hero (and its scene buttons) is on screen. */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => document.documentElement.classList.toggle('hero-in-view', entry.isIntersecting), { threshold: 0.35 }).observe(hero);
})();

/* Meet Mukul: the photo stack flips every 3 seconds; a tap sends the top photo to the back. */
(() => {
  const stack = document.querySelector('.founder-stack');
  if (!stack) return;
  const cards = [...stack.querySelectorAll('.mukul-polaroid')];
  let top = 0;
  const layout = () => {
    cards.forEach((card, i) => {
      const depth = (i - top + cards.length) % cards.length;
      card.style.setProperty('--depth', depth);
      card.style.zIndex = String(cards.length - depth);
      card.classList.toggle('is-top', depth === 0);
      card.setAttribute('aria-hidden', String(depth !== 0));
    });
  };
  const next = () => {
    const leaving = cards[top];
    leaving.classList.add('is-leaving');
    window.setTimeout(() => leaving.classList.remove('is-leaving'), 420);
    top = (top + 1) % cards.length;
    layout();
  };
  /* Auto-flip every 3 seconds. Pauses while hovered or focused, off-screen,
     in a hidden tab, or when the visitor prefers reduced motion. */
  const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let hovered = false, focused = false, onScreen = true, timer = 0;
  const canRun = () => cards.length > 1 && !hovered && !focused && onScreen && !document.hidden && !(reduce && reduce.matches);
  const stop = () => { window.clearInterval(timer); timer = 0; };
  const sync = () => { stop(); if (canRun()) timer = window.setInterval(next, 3000); };
  stack.addEventListener('click', () => { next(); sync(); });
  stack.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = true; sync(); } });
  stack.addEventListener('pointerleave', () => { hovered = false; sync(); });
  stack.addEventListener('focusin', () => { focused = true; sync(); });
  stack.addEventListener('focusout', () => { focused = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }, { threshold: 0.3 }).observe(stack);
  }
  layout();
  sync();
})();
