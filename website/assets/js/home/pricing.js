/*
 * Prices and "can this trip be booked online?". Shared by the trip details pop-up and the booking dialog.
 * Money is counted in paise (1 rupee = 100 paise) to avoid rounding errors.
 */
(() => {
  'use strict';
  const trips = window.TRIPPY_TRIPS;
  const policy = window.TRIPPY_BOOKING_POLICY;
  const { upcomingDates, nextBatchLabel } = window.TrippyDates;

  const roundToRupee = paise => Math.round(paise / 100) * 100;

  /** "₹14,999", or "₹14,999.50" when there are paise. */
  function formatMoney(paise) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    }).format(paise / 100);
  }

  /** Price estimate for a group, or null when it cannot be worked out. The server uses the same rounding. */
  function quote(tripId, packageKey, people) {
    const trip = trips[tripId];
    if (!trip?.packages[packageKey] || trip.priceOnRequest) return null;
    if (!Number.isInteger(people) || people < 1 || people > policy.maximumPeople) return null;
    const unitPaise = trip.packages[packageKey].pricePaise;
    const subtotalPaise = unitPaise * people;
    const discountPercent = people >= policy.minimumPeople ? policy.discountPercent : 0;
    const discountPaise = roundToRupee(subtotalPaise * discountPercent / 100);
    const totalPaise = subtotalPaise - discountPaise;
    return {
      tripId, packageKey, people,
      unitPaise, subtotalPaise, discountPercent, discountPaise, totalPaise,
      perPersonPaise: roundToRupee(totalPaise / people)
    };
  }

  /** Online estimates need a public price and at least one real date. Other trips go to WhatsApp. */
  function isBookable(tripId) {
    const trip = trips[tripId];
    return Boolean(trip) && !trip.priceOnRequest && upcomingDates(tripId).length > 0;
  }

  function priceQuestion(tripId) {
    const trip = trips[tripId];
    if (!trip.priceOnRequest) {
      return `Hi Trippy Trail! I'm interested in the ${trip.title} trip. Please share the next dates and the price. We are __ people.`;
    }
    const batch = nextBatchLabel(tripId);
    const details = batch ? ` (${batch} batch, from ${trip.startCity})` : ' and the next dates';
    return `Hi Trippy Trail, please share the price for the ${trip.title} trip${details}. We are __ people.`;
  }

  /** Opens WhatsApp with a question about the trip already written. */
  function askPrice(tripId) {
    const number = String(window.TRIPPY_CONTACT?.whatsapp || '').replace(/\D/g, '');
    if (!/^\d{10,15}$/.test(number)) { window.TrippyTripDetails.show(tripId); return; }
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(priceQuestion(tripId))}`, '_blank', 'noopener');
  }

  // booking.js adds open().
  window.TrippyBooking = { formatMoney, quote, isBookable, askPrice };
})();
