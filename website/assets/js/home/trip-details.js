/* Trip details pop-up (#itinerary-dialog): overview, day-by-day plan, what is included, PDF download. */
(() => {
  'use strict';
  const { $, $$, closeOtherDialogs } = window.Trippy;
  const { nextBatchLabel, datesOnRequest, noDatesLabel } = window.TrippyDates;
  const { formatMoney, isBookable } = window.TrippyBooking;
  const trips = window.TRIPPY_TRIPS;
  const dialog = $('#itinerary-dialog');
  const panel = $('#trip-detail-panel');
  const tabs = $$('[data-trip-select]');
  let selectedTrip = 'jibhi';
  let opener = null;

  // ---- HTML for the pop-up -------------------------------------------------------

  /** Makes text safe to place inside HTML. */
  function safe(value) {
    const codes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value).replace(/[&<>"']/g, character => codes[character]);
  }
  const listItems = items => items.map(item => `<li>${safe(item)}</li>`).join('');

  function rateHtml(key, trip) {
    if (trip.priceOnRequest) {
      return `
        <div class="trip-detail-rate">
          <span>Next batch, ${safe(trip.startCity)} to ${safe(trip.startCity)}</span>
          <strong>${safe(nextBatchLabel(key) || noDatesLabel(key))}</strong>
          <p>Price on request, ask on WhatsApp</p>
        </div>
        <button type="button" class="button button-orange" data-book="${safe(key)}">Ask for the price</button>`;
    }
    const { standard, comfort } = trip.packages;
    return `
      <div class="trip-detail-rate">
        <span>Sample range, per person</span>
        <strong>${formatMoney(standard.pricePaise)} <i>—</i> ${formatMoney(comfort.pricePaise)}</strong>
        <p>Standard to Comfort, before applicable taxes</p>
        ${datesOnRequest(key) ? '<p><b>Dates on request</b></p>' : ''}
      </div>
      <button type="button" class="button button-orange" data-book="${safe(key)}">
        ${isBookable(key) ? 'Build my trip estimate' : 'Ask dates &amp; price'}
      </button>`;
  }

  function overviewHtml(key, trip) {
    return `
      <div class="trip-overview">
        <figure class="trip-detail-photo">
          <img src="${safe(trip.image)}" alt="${safe(trip.imageAlt)}" width="900" height="650" loading="lazy" decoding="async">
          <div class="trip-photo-title"><h3>${safe(trip.title)}</h3><b>${safe(trip.duration)}</b></div>
          <figcaption>${safe(trip.imageCaption)}</figcaption>
        </figure>
        <div class="trip-detail-intro">
          <h3>${safe(trip.headline)}</h3>
          <p>${safe(trip.description)}</p>
          <ul class="trip-place-tags" aria-label="Proposed places to visit">${listItems(trip.places)}</ul>
          ${rateHtml(key, trip)}
        </div>
      </div>`;
  }

  function essentialHtml(icon, label, title, text) {
    return `
      <div>
        <span class="trip-essential-icon" aria-hidden="true">${icon}</span>
        <div><span>${label}</span><strong>${safe(title)}</strong><p>${safe(text)}</p></div>
      </div>`;
  }
  function essentialsHtml(trip) {
    const stays = `Standard: ${trip.packages.standard.stay}. Comfort: ${trip.packages.comfort.stay}.`;
    const meals = 'Meal days are listed below. Share any dietary needs with the team before confirming.';
    return `
      <div class="trip-essential-grid">
        ${essentialHtml('☾', 'THE STAY', trip.staySummary, stays)}
        ${essentialHtml('☀', 'AT THE TABLE', trip.mealSummary, meals)}
        ${essentialHtml('↗', 'START &amp; FINISH', trip.start, trip.transferNote)}
      </div>`;
  }

  function dayHtml(key, day, index) {
    return `
      <li id="trip-day-${safe(key)}-${index}">
        <details class="trip-itinerary-day"${index === 0 ? ' open' : ''}>
          <summary>
            <span class="trip-day-number">Day ${index + 1}</span>
            <span class="trip-day-summary"><strong>${safe(day.title)}</strong><small>${safe(day.places)}</small></span>
            <span class="trip-day-expand" aria-hidden="true">+</span>
          </summary>
          <div class="trip-day-content">
            <p>${safe(day.description)}</p>
            <div class="trip-day-meta">
              <span><b>Meals</b>${safe(day.meals)}</span>
              <span><b>Stay</b>${safe(day.stay)}</span>
            </div>
          </div>
        </details>
      </li>`;
  }
  function dayPlanHtml(key, trip) {
    const dayButtons = trip.itinerary.map((day, index) => `<button type="button" data-day-jump="${index}">Day ${index + 1}</button>`);
    return `
      <div class="trip-day-plan">
        <div class="trip-subheading"><h3>Day by day.</h3></div>
        <nav class="trip-day-jump" aria-label="Go to a day">${dayButtons.join('')}</nav>
        <ol class="trip-day-list">${trip.itinerary.map((day, index) => dayHtml(key, day, index)).join('')}</ol>
      </div>`;
  }

  function inclusionsHtml(trip) {
    return `
      <div class="trip-inclusion-column">
        <div class="trip-inclusion-box">
          <div class="trip-subheading"><h3>In the package.</h3></div>
          <ul class="trip-included-list">${listItems(trip.inclusions)}</ul>
        </div>
        <div class="trip-exclusion-box">
          <h4>Budget separately for</h4>
          <ul>${listItems(trip.exclusions)}</ul>
        </div>
        <div class="trip-good-note">
          <span>GOOD TO KNOW</span>
          <p>Dates, seats and the final price are confirmed by the team before you pay. Plans can change with weather and road conditions.</p>
        </div>
        <div class="side-tip">
          <span class="tip-icon" aria-hidden="true"><svg class="icon"><use href="#icon-snow"/></svg></span>
          <div class="tip-body">
            <span class="tip-label">Mountain weather</span>
            <strong>Plans move with the weather.</strong>
            <p>In December, snow can shut Jalori Pass or the road past the Atal Tunnel. When that happens we switch to a shorter walk or a nearer snow point and tell you on the day.</p>
          </div>
        </div>
      </div>`;
  }

  function goodToKnowHtml(trip) {
    return `
      <div class="trip-good-to-know">
        <div>
          <span class="trip-fire-mark trip-bonfire-mark" aria-hidden="true"><svg class="icon"><use href="#icon-bonfire"/></svg></span>
          <h4>About the bonfire</h4>
          <p>${safe(trip.bonfire)}</p>
        </div>
        <div>
          <span class="trip-fire-mark" aria-hidden="true">↗</span>
          <h4>Before you set off</h4>
          <p>${safe(trip.accessNote)}</p>
        </div>
      </div>`;
  }

  function actionsHtml(key, trip) {
    const bookLabel = isBookable(key) ? 'Explore sample pricing' : 'Ask dates on WhatsApp';
    const bookButton = `<button type="button" class="button button-dark" data-book="${safe(key)}">${bookLabel}</button>`;
    return `
      <div class="trip-details-bottom">
        <p>Like the sound of this one?<br><strong>See what it looks like for your group.</strong></p>
        <div class="trip-details-actions">
          <button type="button" class="button button-outline" data-itinerary-pdf="${safe(key)}"><span>Download itinerary PDF</span></button>
          ${trip.priceOnRequest ? '' : bookButton}
          <a class="button button-outline contact-btn" data-contact="whatsapp" data-source="trip" data-trip-title="${safe(trip.title)}" href="#" target="_blank" rel="noopener noreferrer" hidden>Ask on WhatsApp</a>
          <a class="button button-outline contact-btn" data-contact="call" href="#" hidden>Call us</a>
        </div>
      </div>
      <p class="trip-itinerary-status" id="trip-itinerary-status" role="status" aria-live="polite"></p>`;
  }

  function renderDetails(key) {
    selectedTrip = key;
    const trip = trips[key];
    tabs.forEach(tab => {
      const selected = tab.dataset.tripSelect === key;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', `details-tab-${key}`);
    const html = [
      overviewHtml(key, trip),
      essentialsHtml(trip),
      `<div class="trip-plan-grid">${dayPlanHtml(key, trip)}${inclusionsHtml(trip)}</div>`,
      goodToKnowHtml(trip),
      actionsHtml(key, trip)
    ].join('');
    // The line breaks between tags are only for us; without them they would show up as small gaps.
    panel.innerHTML = html.replace(/\s*\n\s*/g, '');
    document.dispatchEvent(new CustomEvent('trippy:trip-details', { detail: { key } }));
  }

  // ---- Opening, closing and moving between days ------------------------------------

  function showDay(index) {
    $$('[data-day-jump]', dialog).forEach((button, i) => {
      button.classList.toggle('is-active', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    });
    $$('.trip-day-list > li', dialog).forEach((item, i) => {
      item.hidden = i !== index;
      $('details', item).open = true;
    });
  }
  function openItinerary(key, trigger) {
    renderDetails(key);
    showDay(0);
    opener = trigger;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('.itinerary-close', dialog).focus({ preventScroll: true });
  }
  /** Opens a trip from anywhere on the page. */
  function show(key) {
    if (!Object.hasOwn(trips, key)) return;
    closeOtherDialogs(dialog);
    const focused = document.activeElement;
    openItinerary(key, focused && focused !== document.body ? focused : $(`#details-tab-${key}`));
  }

  $('.itinerary-close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) { dialog.close(); return; }
    const dayButton = event.target.closest('[data-day-jump]');
    if (dayButton) { showDay(Number(dayButton.dataset.dayJump)); return; }
    // The shown day stays open, so its heading must not fold it.
    if (event.target.closest('.trip-day-list summary')) event.preventDefault();
  });
  dialog.addEventListener('keydown', event => {
    const dayButton = event.target.closest('[data-day-jump]');
    if (!dayButton || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    const buttons = $$('[data-day-jump]', dialog);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = (buttons.indexOf(dayButton) + step + buttons.length) % buttons.length;
    showDay(next);
    buttons[next].focus();
  });

  /** Which tab a key press leads to, or -1 when the key means nothing here. */
  function tabForKey(key, current) {
    if (key === 'Home') return 0;
    if (key === 'End') return tabs.length - 1;
    if (key === 'ArrowRight') return (current + 1) % tabs.length;
    if (key === 'ArrowLeft') return (current - 1 + tabs.length) % tabs.length;
    return -1;
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => openItinerary(tab.dataset.tripSelect, tab));
    tab.addEventListener('keydown', event => {
      const next = tabForKey(event.key, index);
      if (next < 0) return;
      event.preventDefault();
      renderDetails(tabs[next].dataset.tripSelect);
      tabs[next].focus();
    });
  });

  // ---- Itinerary PDF -----------------------------------------------------------------

  // Look the status line up each time: opening another trip while the PDF is made replaces it.
  function setStatus(text) {
    const status = $('#trip-itinerary-status');
    if (status) status.textContent = text;
  }
  panel.addEventListener('click', async event => {
    const button = event.target.closest('[data-itinerary-pdf]');
    if (!button || button.disabled) return;
    const key = button.dataset.itineraryPdf;
    const label = $('span', button);
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = 'Preparing PDF…';
    setStatus('Creating the itinerary PDF…');
    try {
      await window.TrippyPdf.downloadItinerary(trips[key]);
      setStatus('Itinerary PDF download started. Message us to confirm dates and seats.');
    } catch (error) {
      console.error('Itinerary PDF could not be created:', error);
      setStatus('The itinerary PDF could not be created. Please try again, or reopen this page.');
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      label.textContent = 'Download itinerary PDF';
    }
  });

  window.TrippyTripDetails = { show, selectedTrip: () => selectedTrip };
  renderDetails(selectedTrip);
})();
