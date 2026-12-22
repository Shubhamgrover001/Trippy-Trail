/*
 * Departure dates. The dates themselves live in config.js (TRIPPY_DEPARTURES).
 * A date counts as "upcoming" from tomorrow on, in India time.
 */
(() => {
  'use strict';
  const { isDateText, todayInIndia } = window.Trippy;
  const trips = window.TRIPPY_TRIPS;
  const DAY = 24 * 60 * 60 * 1000;

  /** Upcoming dates of one trip, earliest first. */
  function upcomingDates(tripId) {
    const today = todayInIndia();
    const dates = (window.TRIPPY_DEPARTURES || {})[tripId] || [];
    return dates.filter(date => isDateText(date) && date > today).sort();
  }

  /** Last day of a departure: the date set in config.js, or worked out from the trip length. */
  function endDate(start, date, days, tripId) {
    const fixedEnd = ((window.TRIPPY_DEPARTURE_ENDS || {})[tripId] || {})[date] || '';
    if (isDateText(fixedEnd) && fixedEnd > date) return new Date(`${fixedEnd}T00:00:00Z`);
    const end = new Date(start);
    end.setUTCDate(start.getUTCDate() + days - 1);
    return end;
  }

  /** ("2026-12-24", 5) -> "24–28 Dec". */
  function batchRange(date, days, tripId) {
    const start = new Date(`${date}T00:00:00Z`);
    const end = endDate(start, date, days, tripId);
    const month = value => new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' }).format(value);
    if (start.getUTCMonth() === end.getUTCMonth()) {
      return `${start.getUTCDate()}–${end.getUTCDate()} ${month(end)}`;
    }
    return `${start.getUTCDate()} ${month(start)} – ${end.getUTCDate()} ${month(end)}`;
  }

  /** Label of a trip's next departure, or '' when it has none. */
  function nextBatchLabel(tripId) {
    const trip = trips[tripId];
    const next = trip && upcomingDates(tripId)[0];
    return next ? batchRange(next, trip.days, tripId) : '';
  }

  /** True for trips listed in TRIPPY_DATES_ON_REQUEST while they have no upcoming date. */
  function datesOnRequest(tripId) {
    return (window.TRIPPY_DATES_ON_REQUEST || []).includes(tripId) && !nextBatchLabel(tripId);
  }

  const noDatesLabel = tripId => (datesOnRequest(tripId) ? 'Dates on request' : 'Dates announced soon');

  /** Every upcoming departure of every trip, earliest first. */
  function allUpcoming() {
    const today = todayInIndia();
    const withoutBrackets = text => String(text || '').replace(/\s*\([^)]*\)/g, '').trim();
    const list = [];
    Object.entries(trips).forEach(([id, trip]) => {
      upcomingDates(id).forEach(date => list.push({
        id,
        date,
        label: batchRange(date, trip.days, id),
        trip: trip.title,
        route: `${withoutBrackets(trip.start)} to ${withoutBrackets(trip.end)}`,
        days: Math.round((Date.parse(date) - Date.parse(today)) / DAY)
      }));
    });
    // Sorting keeps trips that leave on the same day in catalogue order.
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }

  window.TrippyDates = { upcomingDates, nextBatchLabel, datesOnRequest, noDatesLabel, allUpcoming };
})();
