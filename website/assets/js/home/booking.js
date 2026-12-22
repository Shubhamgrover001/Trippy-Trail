/*
 * Booking dialog (#booking-dialog). Three steps: details -> payment -> receipt.
 *
 * It works in two ways, set in config.js:
 *   - Estimate only (today): TRIPPY_PAYMENTS and TRIPPY_API are off. The payment step is skipped and the
 *     visitor gets an estimate to send on WhatsApp. Nothing is booked or paid.
 *   - Live booking (later): TRIPPY_API is on. Seats, prices and holds come from the server (live.js).
 */
(() => {
  'use strict';
  const { $, $$, plural, formatDate, clickedOutside, closeOtherDialogs, canRefocus } = window.Trippy;
  const { upcomingDates, noDatesLabel } = window.TrippyDates;
  const { formatMoney, quote, isBookable, askPrice } = window.TrippyBooking;
  const trips = window.TRIPPY_TRIPS;
  const policy = window.TRIPPY_BOOKING_POLICY;
  const STEPS = ['details', 'payment', 'receipt'];
  const PAYMENT_METHODS = { upi: 'UPI', card: 'Debit / credit card', bank: 'Net banking' };
  const paymentsOn = Boolean(window.TRIPPY_PAYMENTS?.enabled);
  const live = window.TrippyLive?.enabled ? window.TrippyLive : null;

  const dialog = $('#booking-dialog');
  const detailsForm = $('#booking-details-form');
  const tripField = $('#booking-destination');
  const dateField = $('#booking-date');
  const dateError = $('#booking-date-error');
  const peopleField = $('#booking-people');
  const continueButton = $('.booking-continue', detailsForm);

  let opener = null; // the button that opened the dialog
  let draft = null; // what the visitor chose, once the details step is complete
  let reference = ''; // estimate reference
  let liveTrips = null; // trips and seats from the server
  let liveFailed = false;
  let liveBooking = null; // the held booking; kept so a retry pays it instead of making a second hold
  let liveBusy = false;

  // ---- Step 1: details -------------------------------------------------------------

  const utcDate = dateText => new Date(`${dateText}T00:00:00Z`);
  const displayDate = dateText => formatDate(utcDate(dateText), 'UTC');
  function departureLabel(dateText) {
    const parts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
    return new Intl.DateTimeFormat('en-IN', parts).format(utcDate(dateText));
  }

  const liveDepartures = tripId => liveTrips?.trips[tripId]?.departures || [];
  const findDeparture = (tripId, date) => liveDepartures(tripId).find(departure => departure.startDate === date);

  function livePlaceholder(openCount) {
    if (liveFailed) return 'Booking unavailable right now';
    if (!liveTrips) return 'Loading departures…';
    return openCount ? 'Choose a departure' : 'No departures open yet';
  }
  /** Fills the date list for the chosen trip, keeping the current date when it is still offered. */
  function fillDepartures(keep = '') {
    const tripId = tripField.value;
    let placeholder;
    let options;
    if (live) {
      const open = liveDepartures(tripId).filter(departure => departure.seatsLeft > 0);
      placeholder = livePlaceholder(open.length);
      options = open.map(({ startDate, seatsLeft }) =>
        new Option(`${departureLabel(startDate)}, ${plural(seatsLeft, 'seat')} left`, startDate));
    } else {
      const dates = upcomingDates(tripId);
      placeholder = dates.length ? 'Choose a departure' : noDatesLabel(tripId);
      options = dates.map(date => new Option(departureLabel(date), date));
      dateField.disabled = !dates.length;
    }
    dateField.replaceChildren(new Option(placeholder, ''), ...options);
    dateField.value = options.some(option => option.value === keep) ? keep : '';
  }

  /** Whole numbers only: rejects text such as 1e1, 2.5 or -3. */
  function travellerCount() {
    const text = String(peopleField.value).trim();
    return /^\d{1,2}$/.test(text) ? Number(text) : NaN;
  }
  function currentQuote() {
    const packageKey = $('input[name="booking-package"]:checked', dialog)?.value || 'standard';
    return quote(tripField.value, packageKey, travellerCount());
  }

  function groupOfferText(price, people) {
    if (!price) return 'Your group saving will update once the traveller count is valid.';
    if (price.discountPercent > 0) {
      return `Group offer applied: ${price.discountPercent}% off. Your group saves ${formatMoney(price.discountPaise)}.`;
    }
    if (people === policy.minimumPeople - 1) return 'Add 1 more traveller to unlock the 5% group saving.';
    return 'Bring 8 or more travellers to unlock the 5% group saving.';
  }
  function showTripSummary(trip) {
    for (const packageKey of ['standard', 'comfort']) {
      $(`#package-${packageKey}-price`).textContent = formatMoney(trip.packages[packageKey].pricePaise);
      $(`#package-${packageKey}-stay`).textContent = trip.packages[packageKey].stay;
    }
    $('#booking-summary-image').src = trip.image;
    $('#booking-summary-image').alt = trip.imageAlt;
    $('#booking-summary-title').textContent = trip.title;
    $('#booking-summary-duration').textContent = trip.duration;
    $('#booking-summary-route').textContent = `${trip.start} → ${trip.end}`;
    $('#booking-summary-stay').textContent = trip.staySummary;
    $('#booking-summary-meals').textContent = trip.mealSummary;
  }
  function showPeopleError(message) {
    peopleField.setCustomValidity(message);
    peopleField.setAttribute('aria-invalid', String(Boolean(message)));
    $('#booking-people-error').textContent = message;
    $('#booking-people-error').hidden = !message;
  }
  /** Shows the price; without one (invalid traveller count) every amount is a dash. */
  function showPrice(price, people) {
    const hasOffer = Boolean(price && price.discountPercent > 0);
    $('#booking-unit-label').textContent = price ? `${formatMoney(price.unitPaise)} × ${plural(people, 'traveller')}` : 'Choose 1–30 travellers';
    $('#booking-subtotal').textContent = price ? formatMoney(price.subtotalPaise) : '—';
    $('#booking-discount-label').textContent = price ? `${price.discountPercent}%` : '0%';
    $('#booking-discount').textContent = price?.discountPaise ? `−${formatMoney(price.discountPaise)}` : formatMoney(0);
    $('#booking-total').textContent = price ? formatMoney(price.totalPaise) : '—';
    $('#booking-per-person').textContent = price
      ? `${formatMoney(price.perPersonPaise)} per person`
      : 'Enter the number of travellers to see a total.';
    $('.booking-saving-line').classList.toggle('offer-applied', hasOffer);
    $('#booking-group-status').classList.toggle('unlocked', hasOffer);
    $('#booking-group-status p').textContent = groupOfferText(price, people);
  }
  function updateQuote() {
    const people = Number(peopleField.value);
    const price = currentQuote();
    showPeopleError(price ? '' : 'Enter a whole number from 1 to 30 travellers.');
    $('#booking-minus').disabled = Boolean(price) && people <= 1;
    $('#booking-plus').disabled = Boolean(price) && people >= policy.maximumPeople;
    showTripSummary(trips[tripField.value]);
    showPrice(price, people);
  }
  function changePeople(step) {
    const current = Number(peopleField.value);
    const next = Number.isInteger(current) ? current + step : 1;
    peopleField.value = String(Math.max(1, Math.min(policy.maximumPeople, next)));
    updateQuote();
  }

  function clearDateError() {
    dateError.hidden = true;
    dateField.removeAttribute('aria-invalid');
  }
  /** The browser's own message can be hidden inside embedded views, so it is written on the page too. */
  function showDateError() {
    if (dateField.disabled) {
      dateError.textContent = 'No departures are scheduled for this trip yet. Message us on WhatsApp and we will tell you the next dates.';
    } else {
      dateError.textContent = dateField.value ? dateField.validationMessage : 'Please choose one of the departure dates to continue.';
    }
    dateError.hidden = false;
    dateField.setAttribute('aria-invalid', 'true');
    dateField.scrollIntoView({ block: 'center', behavior: 'auto' });
    dateField.focus({ preventScroll: true });
  }

  function createDraft() {
    const price = currentQuote();
    if (!price) return null;
    return {
      tripId: price.tripId,
      tripTitle: trips[price.tripId].title,
      packageKey: price.packageKey,
      people: price.people,
      preferredArrival: dateField.value,
      leadName: $('#booking-name').value.trim(),
      quote: price
    };
  }

  tripField.addEventListener('change', () => {
    if (!isBookable(tripField.value)) {
      dialog.close();
      askPrice(tripField.value);
      return;
    }
    fillDepartures();
    updateQuote();
  });
  dateField.addEventListener('change', clearDateError);
  $$('input[name="booking-package"]', dialog).forEach(input => input.addEventListener('change', updateQuote));
  peopleField.addEventListener('input', updateQuote);
  $('#booking-minus').addEventListener('click', () => changePeople(-1));
  $('#booking-plus').addEventListener('click', () => changePeople(1));

  detailsForm.addEventListener('submit', event => {
    event.preventDefault();
    updateQuote();
    if (!dateField.value || !dateField.checkValidity()) { showDateError(); return; }
    clearDateError();
    if (!detailsForm.reportValidity()) return;
    draft = createDraft();
    if (!draft) return;
    if (live && !addLiveDetails()) { draft = null; return; }
    if (paymentsOn || live) setStep('payment');
    else showEstimate('');
  });

  // ---- Moving between steps ------------------------------------------------------------

  function setStep(step, moveFocus = true) {
    $$('[data-booking-step]', dialog).forEach(part => { part.hidden = part.dataset.bookingStep !== step; });
    $$('[data-booking-progress]', dialog).forEach(marker => {
      const markerStep = marker.dataset.bookingProgress;
      marker.classList.toggle('active', markerStep === step);
      marker.classList.toggle('complete', STEPS.indexOf(markerStep) < STEPS.indexOf(step));
      if (markerStep === step) marker.setAttribute('aria-current', 'step');
      else marker.removeAttribute('aria-current');
    });
    dialog.scrollTop = 0;
    if (!moveFocus) return;
    // On a phone the small estimate sits above the fields. Focus brings the active step into view.
    const focusTargets = { details: '#booking-destination', payment: '#payment-step-title', receipt: '#booking-receipt-title' };
    $(focusTargets[step]).focus();
  }
  $('#booking-back-details').addEventListener('click', () => { liveBooking = null; setStep('details'); });
  $('#booking-edit-estimate').addEventListener('click', () => { draft = null; setStep('details'); });

  // ---- Step 2: payment (skipped while payments are off) -----------------------------------

  $('#booking-payment-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!draft) { setStep('details'); return; }
    if (live) { submitLive(); return; }
    const method = $('input[name="payment-method"]:checked', dialog)?.value;
    if (PAYMENT_METHODS[method]) showEstimate(method);
  });

  // ---- Step 3: receipt -----------------------------------------------------------------------

  function createReference() {
    const today = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    const code = Math.random().toString(36).slice(2, 7).toUpperCase();
    return `TT-${today}-${code}`;
  }
  function fillReceipt({ date, method, bookingReference }) {
    const trip = trips[draft.tripId];
    $('#receipt-trip').textContent = `${draft.tripTitle}, ${trip.duration}`;
    $('#receipt-date').textContent = date;
    $('#receipt-people').textContent = `${plural(draft.people, 'traveller')}, ${trip.packages[draft.packageKey].label}`;
    $('#receipt-method').textContent = method;
    $('#receipt-reference').textContent = bookingReference;
    setStep('receipt');
  }
  function showEstimate(method) {
    draft.method = method;
    reference = createReference();
    fillReceipt({
      date: `${displayDate(draft.preferredArrival)}, preferred departure`,
      method: PAYMENT_METHODS[method] || '',
      bookingReference: reference
    });
  }

  $('#download-booking-estimate').addEventListener('click', async event => {
    const button = event.currentTarget;
    if (!draft || !reference || button.disabled) return;
    const label = $('span', button);
    const status = $('#booking-download-status');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = 'Preparing your PDF…';
    status.textContent = 'Creating your PDF estimate with the trip details and itinerary.';
    try {
      await window.TrippyPdf.downloadEstimate({
        draft: { ...draft },
        trip: trips[draft.tripId],
        reference,
        methodLabel: PAYMENT_METHODS[draft.method],
        departure: displayDate(draft.preferredArrival)
      });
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

  // ---- Live booking (only when TRIPPY_API is on in config.js) ----------------------------------

  function showLiveError(message) {
    $('#booking-live-error').textContent = message;
    $('#booking-live-error').hidden = !message;
  }
  function showPayError(message) {
    $('#booking-pay-error').textContent = message;
    $('#booking-pay-error').hidden = !message;
  }

  /** Swaps the estimate wording for real booking wording and shows the contact fields. */
  function showLiveWording() {
    $('#booking-contact-fields').hidden = false;
    $('.booking-travellers p', dialog).textContent = '1–30 travellers';
    $('#booking-date-note').textContent = 'Only dates when this trip is running. Seats left are shown.';
    continueButton.firstChild.textContent = 'Continue ';
    $('.booking-bottom-note', detailsForm).textContent = 'Your seats are held for 30 minutes once you continue to payment.';
    $('#download-booking-estimate').hidden = true;
    $('#booking-edit-estimate').hidden = true;
  }
  async function loadLiveTrips() {
    showLiveError('');
    continueButton.disabled = true;
    try {
      liveTrips = await live.load(true);
      liveFailed = false;
      // The server's prices are the real ones; show them in the estimate too.
      Object.entries(liveTrips.trips).forEach(([id, serverTrip]) => {
        if (!trips[id]) return;
        trips[id].packages.standard.pricePaise = serverTrip.standardPaise;
        trips[id].packages.comfort.pricePaise = serverTrip.comfortPaise;
      });
      continueButton.disabled = false;
    } catch (error) {
      liveFailed = true;
      showLiveError(error.message);
    }
    fillDepartures(dateField.value);
    updateQuote();
  }

  /** Checks the contact fields and seats, then prepares the payment step. Returns false when something is missing. */
  function addLiveDetails() {
    showLiveError('');
    const phone = $('#booking-phone').value.trim();
    if (!/^\+?[0-9][0-9 \-]{6,18}$/.test(phone)) {
      showLiveError('Please enter a valid phone number so the team can reach you.');
      $('#booking-phone').focus();
      return false;
    }
    if (draft.leadName.length < 2) {
      showLiveError('Please enter the lead traveller name.');
      $('#booking-name').focus();
      return false;
    }
    const seatsLeft = findDeparture(draft.tripId, draft.preferredArrival)?.seatsLeft ?? 0;
    if (draft.people > seatsLeft) {
      showLiveError(seatsLeft > 0 ? `Only ${plural(seatsLeft, 'seat')} left on that date.` : 'That departure is full.');
      return false;
    }
    draft.phone = phone;
    draft.email = $('#booking-email').value.trim();
    showPaymentWording();
    return true;
  }
  function showPaymentWording() {
    const payments = liveTrips?.payments;
    const testMode = payments?.mode === 'test';
    const total = formatMoney(draft.quote.totalPaise);
    if (payments?.enabled) {
      $('#pay-badge').textContent = testMode ? 'TEST PAYMENT' : 'SECURE PAYMENT';
      $('#payment-step-title').textContent = 'Pay securely.';
      $('#pay-lead').textContent = `You pay ${total} through Razorpay. UPI, cards and net banking are available in the payment window.`;
      $('#pay-submit').firstChild.textContent = `Pay ${total} `;
    } else {
      $('#pay-badge').textContent = 'RESERVE YOUR SEATS';
      $('#payment-step-title').textContent = 'Hold your seats.';
      $('#pay-lead').textContent = `Online payment is not switched on yet. Your seats are held for 30 minutes and the team will contact you on ${draft.phone} to confirm.`;
      $('#pay-submit').firstChild.textContent = 'Hold my seats ';
    }
    $('#pay-explainer').textContent = testMode
      ? 'Test mode: no real money is charged. Use Razorpay test details only.'
      : 'The price is calculated again by our server when you continue.';
    $('.payment-methods').hidden = true;
    showPayError('');
  }

  function holdSeats() {
    const departure = findDeparture(draft.tripId, draft.preferredArrival);
    if (!departure) throw new Error('That departure is no longer available. Please go back and choose another date.');
    return live.book({
      departureId: departure.id,
      package: draft.packageKey,
      travellers: draft.people,
      name: draft.leadName,
      phone: draft.phone,
      email: draft.email || undefined
    });
  }
  function showLiveReceipt(confirmed, note) {
    $('#receipt-badge').textContent = confirmed ? 'BOOKING CONFIRMED' : 'SEATS HELD';
    $('#booking-receipt-title').textContent = confirmed ? 'You are going!' : 'Seats held.';
    $('#receipt-lead').textContent = note;
    $('#receipt-date-label').textContent = 'Departure';
    $('#receipt-method-label').textContent = 'Total';
    $('#receipt-reference-label').textContent = 'Booking reference';
    fillReceipt({
      date: displayDate(draft.preferredArrival),
      method: formatMoney(liveBooking.quote.totalPaise),
      bookingReference: liveBooking.reference
    });
  }
  async function holdAndPay() {
    liveBooking ||= await holdSeats();
    if (!liveTrips?.payments?.enabled) {
      showLiveReceipt(false, 'Your seats are held for 30 minutes. The team will contact you to confirm and arrange payment. Please keep this reference.');
      return;
    }
    const result = await live.pay(liveBooking.reference, {
      description: `${draft.tripTitle}, ${plural(draft.people, 'traveller')}`,
      name: draft.leadName,
      phone: draft.phone,
      email: draft.email
    });
    if (result.cancelled) {
      showPayError('Payment was not completed. Your seats stay held until the timer ends; you can try again.');
      return;
    }
    showLiveReceipt(result.status === 'confirmed' && !result.needsReview, result.note);
  }
  async function submitLive() {
    if (liveBusy) return;
    liveBusy = true;
    showPayError('');
    $('#pay-submit').disabled = true;
    try {
      await holdAndPay();
    } catch (error) {
      // 404 / 409: the hold is gone or the trip is full, so a new attempt needs a new hold.
      if (error.status === 409 || error.status === 404) liveBooking = null;
      showPayError(error.message);
    } finally {
      liveBusy = false;
      $('#pay-submit').disabled = false;
    }
  }

  // ---- Opening and closing ---------------------------------------------------------------------

  function openBooking(tripId, trigger) {
    if (!isBookable(tripId)) { askPrice(tripId); return; }
    opener = trigger;
    closeOtherDialogs(dialog);
    draft = null;
    reference = '';
    liveBooking = null;
    tripField.value = tripId;
    $('#booking-download-status').textContent = '';
    fillDepartures();
    if (live) {
      showLiveWording();
      loadLiveTrips();
    }
    updateQuote();
    setStep('details', false);
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    $('#booking-title').tabIndex = -1;
    $('#booking-title').focus({ preventScroll: true });
  }

  /** Where the focus goes after closing: back to the button used, or the nearest visible one. */
  function focusAfterClose() {
    if (canRefocus(opener)) return opener;
    const menuButton = $('.menu-toggle');
    if (opener?.closest('#mobile-nav')) return menuButton;
    return $$('[data-book]').find(button => button.getClientRects().length) || menuButton;
  }
  $$('[data-booking-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => { if (clickedOutside(event, dialog)) dialog.close(); });
  dialog.addEventListener('close', () => {
    if ($('dialog[open]')) return;
    document.body.style.overflow = '';
    focusAfterClose()?.focus({ preventScroll: true });
  });

  // Any button with data-book="trip" or data-trip-details="trip" works, wherever it is on the page.
  // Without a trip name it uses the one the visitor looked at last.
  document.addEventListener('click', event => {
    const { selectedTrip, show } = window.TrippyTripDetails;
    const bookButton = event.target.closest('[data-book]');
    if (bookButton) {
      event.preventDefault();
      openBooking(bookButton.dataset.book || selectedTrip(), bookButton);
      return;
    }
    const detailsButton = event.target.closest('[data-trip-details]');
    if (detailsButton) {
      event.preventDefault();
      show(detailsButton.dataset.tripDetails || selectedTrip());
    }
  });

  if (!paymentsOn) {
    continueButton.firstChild.textContent = 'See my estimate ';
    $('#receipt-lead').innerHTML = '<strong>No charge. No reservation.</strong><br>To book, message the team on WhatsApp or call. They confirm your date and tell you how to pay.';
  }
  window.TrippyBooking.open = openBooking;
  updateQuote();
})();
