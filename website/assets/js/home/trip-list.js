/* Trip cards (#trails): dates and prices on the cards, filters, the "Saved" shortlist and the hero trip finder. */
(() => {
  'use strict';
  const { $, $$, plural, scrollBehavior, toast } = window.Trippy;
  const { nextBatchLabel, datesOnRequest, noDatesLabel } = window.TrippyDates;
  const trips = window.TRIPPY_TRIPS;

  // ---- Dates, prices and trip lengths -------------------------------------

  function formatRupees(paise) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100);
  }
  function priceRange(trip) {
    if (trip.priceOnRequest) return 'Price on request';
    const prices = Object.values(trip.packages).map(item => item.pricePaise);
    return `${formatRupees(Math.min(...prices))}–${formatRupees(Math.max(...prices))}`;
  }

  $$('[data-next-batch]').forEach(node => {
    const tripId = node.dataset.nextBatch;
    node.textContent = nextBatchLabel(tripId) || noDatesLabel(tripId);
  });
  $$('[data-dates-on-request]').forEach(node => { node.hidden = !datesOnRequest(node.dataset.datesOnRequest); });
  $$('[data-price-range]').forEach(node => { node.textContent = priceRange(trips[node.dataset.priceRange]); });
  $$('[data-trip-duration]').forEach(node => { node.textContent = trips[node.dataset.tripDuration].duration; });

  // ---- Saved trips -----------------------------------------------------------
  // Each trip has its own key ("1" saved, "0" not saved), so two open tabs cannot overwrite each other.
  // The older v1 key held one list; it is still read for returning visitors.

  const OLD_SAVED_KEY = 'trippy-trail:saved:v1';
  const SAVED_KEY = 'trippy-trail:saved:v2:';
  const unstoredChanges = new Map(); // changes the browser refused to store; kept for this visit
  let savedTrips = new Set();

  function readOldList() {
    try {
      const list = JSON.parse(localStorage.getItem(OLD_SAVED_KEY) || '[]');
      return Array.isArray(list) ? list.filter(key => Object.hasOwn(trips, key)) : [];
    } catch {
      return [];
    }
  }
  function setSaved(set, key, saved) {
    if (saved) set.add(key);
    else set.delete(key);
  }
  function readSavedTrips() {
    try {
      const saved = new Set(readOldList());
      Object.keys(trips).forEach(key => {
        const value = localStorage.getItem(SAVED_KEY + key);
        if (value !== null) setSaved(saved, key, value === '1');
      });
      savedTrips = saved;
    } catch { /* Storage is blocked: keep the list in memory. */ }
    unstoredChanges.forEach((saved, key) => setSaved(savedTrips, key, saved));
  }
  function updateHearts() {
    $('#saved-count').textContent = String(savedTrips.size);
    $$('[data-save]').forEach(button => {
      const key = button.dataset.save;
      const title = trips[key].title;
      const saved = savedTrips.has(key);
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', saved ? `Remove ${title} from your shortlist` : `Save ${title} to your shortlist`);
    });
  }
  function focusFirstVisibleTrip() {
    ($('[data-trip-card]:not([hidden]) [data-save]') || $('#show-all-trails')).focus({ preventScroll: true });
  }
  function toggleSaved(key) {
    const save = !savedTrips.has(key);
    readSavedTrips();
    let note = '';
    try {
      localStorage.setItem(SAVED_KEY + key, save ? '1' : '0');
      unstoredChanges.delete(key);
    } catch {
      unstoredChanges.set(key, save);
      note = ' For this tab only; browser storage is unavailable.';
    }
    setSaved(savedTrips, key, save);
    updateHearts();
    if (currentCategory === 'saved') {
      applyFilter(currentCategory, currentDestination);
      if (!save) focusFirstVisibleTrip();
    }
    toast(`${trips[key].title} ${save ? 'added to' : 'removed from'} your shortlist.${note}`);
  }

  // ---- Filters -----------------------------------------------------------------

  const cards = $$('[data-trip-card]');
  const filterButtons = $$('[data-filter]');
  let currentCategory = 'all';
  let currentDestination = null;

  function matchesCategory(card, category) {
    if (category === 'all') return true;
    if (category === 'saved') return savedTrips.has(card.dataset.tripCard);
    return card.dataset.category === category;
  }
  function applyFilter(category = 'all', destination = null) {
    currentCategory = category;
    currentDestination = destination;
    const showingSaved = category === 'saved';
    cards.forEach(card => {
      card.hidden = !matchesCategory(card, category) || Boolean(destination && card.dataset.tripCard !== destination);
    });
    filterButtons.forEach(button => {
      const active = button.dataset.filter === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    const count = cards.filter(card => !card.hidden).length;
    const place = destination ? ` for ${trips[destination].title}` : '';
    $('#results-count').textContent = plural(count, 'trip') + place + (showingSaved ? ' in your shortlist' : '');
    $('#empty-trails').hidden = count > 0;
    $('#empty-title').textContent = showingSaved ? 'Nothing saved yet.' : 'No trip matches that.';
    $('#empty-description').textContent = showingSaved
      ? 'Tap the heart on a trip to keep it here.'
      : 'Nothing fits both filters. Change one, or show all four trips.';
    document.dispatchEvent(new CustomEvent('trippy:filter'));
  }
  function setFinder(destination, mood) {
    $('#hero-destination').value = destination;
    $('#hero-mood').value = mood;
  }

  $$('[data-save]').forEach(button => button.addEventListener('click', () => toggleSaved(button.dataset.save)));
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.filter;
    applyFilter(category);
    setFinder('all', ['slow', 'forest', 'views'].includes(category) ? category : 'all');
  }));
  $('#show-all-trails').addEventListener('click', () => {
    applyFilter('all');
    setFinder('all', 'all');
    $('[data-filter="all"]').focus({ preventScroll: true });
  });
  $('#trail-finder').addEventListener('submit', event => {
    event.preventDefault();
    const destination = $('#hero-destination').value;
    applyFilter($('#hero-mood').value, trips[destination] ? destination : null);
    $('#trails').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  // Keep the hearts in step when the visitor saves a trip in another tab.
  window.addEventListener('storage', event => {
    const isOurs = event.key === null || event.key === OLD_SAVED_KEY || event.key.startsWith(SAVED_KEY);
    if (!isOurs) return;
    readSavedTrips();
    updateHearts();
    if (currentCategory !== 'saved') return;
    const focusedCard = document.activeElement?.closest('[data-trip-card]');
    applyFilter(currentCategory, currentDestination);
    if (focusedCard?.hidden) focusFirstVisibleTrip();
  });

  readSavedTrips();
  updateHearts();
})();
