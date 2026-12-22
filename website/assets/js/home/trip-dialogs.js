/* Two pop-ups: the quick trip preview (#trip-dialog) and the "plan my trip" enquiry (#plan-dialog). */
(() => {
  'use strict';
  const { $, $$, element, todayInIndia, clickedOutside, closeOtherDialogs, canRefocus, closeMenu, toast } = window.Trippy;
  const { nextBatchLabel, datesOnRequest } = window.TrippyDates;
  const trips = window.TRIPPY_TRIPS;
  const tripDialog = $('#trip-dialog');
  const planDialog = $('#plan-dialog');
  let currentTrip = 'shangarh';

  // ---- Opening and closing -----------------------------------------------------

  const openers = new WeakMap(); // the button that opened each dialog gets the focus back

  function openDialog(dialog, trigger) {
    closeMenu();
    closeOtherDialogs(dialog);
    openers.set(dialog, trigger || document.activeElement);
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    $('[data-close]', dialog)?.focus({ preventScroll: true });
  }
  function afterClose(dialog) {
    const toastBox = $('#toast');
    if (toastBox.parentElement === dialog) {
      toastBox.hidden = true;
      document.body.append(toastBox);
    }
    if ($('dialog[open]')) return;
    document.body.style.overflow = '';
    const menuButton = $('.menu-toggle');
    const fallback = menuButton.getClientRects().length ? menuButton : $('[data-plan]');
    const opener = openers.get(dialog);
    (canRefocus(opener) ? opener : fallback).focus({ preventScroll: true });
  }
  [tripDialog, planDialog].forEach(dialog => {
    $$('[data-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => { if (clickedOutside(event, dialog)) dialog.close(); });
    dialog.addEventListener('close', () => afterClose(dialog));
  });

  // ---- Trip preview --------------------------------------------------------------

  function dayItem(day, index) {
    const content = element('div');
    content.append(element('h4', '', day.title), element('p', '', day.description));
    const item = element('li');
    item.append(element('span', 'day-number', String(index + 1).padStart(2, '0')), content);
    return item;
  }

  /** The three texts that depend on whether the trip has a price and dates. */
  function tripTexts(tripId) {
    if (trips[tripId].priceOnRequest) {
      return {
        note: 'A day-by-day outline of this trip. Final timings are confirmed with your group.',
        enquiry: 'Prices for this trip are shared on request. Message us and the team will reply with the price for your dates and group.',
        button: 'Ask price on WhatsApp '
      };
    }
    const weather = 'The itinerary can change with weather and road conditions.';
    const onRequest = datesOnRequest(tripId);
    if (window.TrippyBooking.isBookable(tripId)) {
      return {
        note: `Next batch: ${nextBatchLabel(tripId)}. ${weather}`,
        enquiry: 'See the price for your group, including 5% off for 8 or more. The team confirms dates, rates and availability before you pay.',
        button: 'Check price & book '
      };
    }
    return {
      note: `${onRequest ? 'Dates for this trip are on request.' : 'Dates for this trip are announced soon.'} ${weather}`,
      enquiry: onRequest
        ? 'Dates for this trip are on request. Message us on WhatsApp and the team will share the dates and the price for your group (5% off for 8 or more).'
        : 'Dates for this trip are not fixed yet. Message us on WhatsApp and the team will share the next dates and the price for your group (5% off for 8 or more).',
      button: 'Ask dates on WhatsApp '
    };
  }

  function openTrip(tripId, trigger) {
    currentTrip = tripId;
    const trip = trips[tripId];
    const texts = tripTexts(tripId);
    $('#trip-dialog-title').textContent = trip.title;
    $('#trip-dialog-tagline').textContent = trip.headline;
    $('#itinerary').replaceChildren(...trip.itinerary.map(dayItem));
    $('.dialog-note', tripDialog).textContent = texts.note;
    $('.details-enquiry p', tripDialog).textContent = texts.enquiry;
    $('#trip-plan-button').firstChild.textContent = texts.button;

    const image = $('#trip-dialog-image');
    // The browser prefers srcset over src, so clear it or the pop-up keeps showing the first trip's photo.
    image.removeAttribute('srcset');
    image.src = trip.image;
    image.alt = trip.imageAlt;
    openDialog(tripDialog, trigger);
  }
  $$('[data-trip]').forEach(button => button.addEventListener('click', () => openTrip(button.dataset.trip, button)));
  $('#trip-plan-button').addEventListener('click', event => {
    const booking = window.TrippyBooking;
    if (booking.isBookable(currentTrip)) booking.open(currentTrip, event.currentTarget);
    else booking.askPrice(currentTrip);
  });

  // ---- Plan my trip: builds a message the visitor can copy or send on WhatsApp ----

  function openPlan(tripId, trigger) {
    if (trips[tripId]) $('#plan-destination').value = trips[tripId].title;
    if (tripId === 'custom') $('#plan-destination').value = 'A different destination';
    $('#enquiry-form').hidden = false;
    $('#enquiry-result').hidden = true;
    openDialog(planDialog, trigger);
  }
  $$('[data-plan]').forEach(button => button.addEventListener('click', () => openPlan(button.dataset.plan, button)));

  function fillMonths() {
    const [year, month] = todayInIndia().split('-').map(Number);
    for (let index = 0; index < 12; index += 1) {
      const date = new Date(Date.UTC(year, month - 1 + index, 1));
      const label = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
      $('#plan-month').add(new Option(label, label));
    }
  }
  function enquiryText(people) {
    const notes = $('#plan-notes').value.trim();
    const dates = $('#plan-dates').value.trim();
    const lines = [
      'Hi Trippy Trail, I want to plan a trip.',
      '',
      `Destination: ${$('#plan-destination').value}`,
      `When: ${$('#plan-month').value}`
    ];
    if (dates) lines.push(`Preferred dates: ${dates}`);
    lines.push(
      `Travellers: ${people}`,
      `Budget per person: ${$('#plan-budget').value}`,
      `Travel style: ${$('#plan-style').value}`
    );
    if (notes) lines.push('', `Notes: ${notes}`);
    lines.push('', 'Can you send me the dates, itinerary, starting point, what’s included and the price? Thanks.');
    return lines.join('\n');
  }

  fillMonths();
  $('#plan-people').step = '1';
  $('#plan-people').addEventListener('input', () => $('#plan-people').setCustomValidity(''));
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
    $('#enquiry-message').value = enquiryText(people);
    form.hidden = true;
    $('#enquiry-result').hidden = false;
    $('#enquiry-message').focus();
  });
  $('#edit-enquiry').addEventListener('click', () => {
    $('#enquiry-result').hidden = true;
    $('#enquiry-form').hidden = false;
    $('#plan-destination').focus();
  });

  /** Older browsers: select the text and use the old copy command. */
  function copyBySelecting(field) {
    field.focus();
    field.select();
    try { return document.execCommand('copy'); } catch { return false; }
  }
  $('#copy-enquiry').addEventListener('click', async () => {
    const message = $('#enquiry-message');
    if (!message.value.trim()) { toast('Add a message before copying.'); return; }
    try {
      await navigator.clipboard.writeText(message.value);
      toast('Message copied. Paste it into WhatsApp, email or Instagram and send it when you are ready.');
    } catch {
      toast(copyBySelecting(message)
        ? 'Message copied. Nothing has been sent.'
        : 'Message selected. Use Ctrl+C or Command+C to copy it, then paste it into WhatsApp or Instagram.');
    }
  });
})();
