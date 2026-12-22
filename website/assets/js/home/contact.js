/*
 * Contact links. Phone, WhatsApp and email come from TRIPPY_CONTACT in config.js.
 *   data-contact="whatsapp | call | email"  makes an element a contact link (hidden when that contact is not set)
 *   data-source="..."                       picks the WhatsApp message (see "Messages" below)
 */
(() => {
  'use strict';
  const { $, $$, toast } = window.Trippy;
  const contact = readContact();

  /** Contact details that look valid; anything else becomes ''. */
  function readContact() {
    const settings = window.TRIPPY_CONTACT || {};
    const valid = (value, pattern) => {
      const text = String(value || '').trim();
      return pattern.test(text) ? text : '';
    };
    return {
      whatsapp: valid(settings.whatsapp, /^\d{10,15}$/),
      phone: valid(settings.phone, /^\+?\d{10,15}$/),
      email: valid(settings.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    };
  }

  // ---- Messages: what WhatsApp opens with -------------------------------------------------------

  const textOf = selector => ($(selector)?.textContent || '').trim();

  function bookingMessage() {
    const details = [
      ['Trip', textOf('#receipt-trip')],
      ['Departure', textOf('#receipt-date').replace(/,\s*preferred departure$/, '')],
      ['Travellers', textOf('#receipt-people')],
      ['Estimated total', textOf('#booking-total')],
      ['Reference', textOf('#receipt-reference')],
      ['Name', $('#booking-name').value.trim()]
    ];
    return [
      'Hi Trippy Trail! I would like to book this trip.',
      ...details.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`),
      'Please confirm seats and the final price.'
    ].join('\n');
  }

  /** The next-departure chip stores the departure it is showing in data-batch-label and data-batch-trip. */
  function batchMessage({ batchLabel, batchTrip }) {
    return `Hi Trippy Trail, I’m interested in the ${batchLabel} batch (${batchTrip}). We are __ people. Please share the price and how many seats are left.`;
  }

  function messageFor(link) {
    const general = 'Hi Trippy Trail, I’d like to know more about your trips.';
    switch (link.dataset.source) {
      case 'enquiry': return $('#enquiry-message').value.trim() || general;
      case 'booking': return bookingMessage();
      case 'batch': return batchMessage(link.dataset);
      case 'plan': return 'Hi Trippy Trail, I have a trip idea. Can we plan it together?';
      case 'photos': return 'Hi Trippy Trail, I travelled with you and would like to share my trip photos for the gallery.';
      case 'trip': return `Hi Trippy Trail, can you tell me more about the ${link.dataset.tripTitle} trip?`;
      default: return general;
    }
  }

  // ---- Links ---------------------------------------------------------------------------------------

  const phoneDigits = number => number.replace(/^\+/, '');
  /** "918920933972" -> "+91 89209 33972" */
  const readablePhone = number => `+91 ${number.replace(/^\+?91/, '').replace(/(\d{5})(\d{5})/, '$1 $2')}`;
  const addresses = {
    whatsapp: contact.whatsapp && `https://wa.me/${contact.whatsapp}`,
    email: contact.email && `mailto:${contact.email}`,
    call: contact.phone && `tel:+${phoneDigits(contact.phone)}`
  };

  function showEmail(node) {
    // <wbr> lets a long address wrap before the @ instead of in the middle of a word.
    const at = contact.email.indexOf('@');
    if (at > 0) node.replaceChildren(contact.email.slice(0, at), document.createElement('wbr'), contact.email.slice(at));
    else node.textContent = contact.email;
  }
  function wireLinks(area = document) {
    $$('[data-contact]', area).forEach(link => {
      const address = addresses[link.dataset.contact];
      link.hidden = !address;
      if (address) link.href = address;
    });
    $$('[data-contact-row]', area).forEach(row => { row.hidden = !$('[data-contact]:not([hidden])', row); });
    $$('[data-contact-label]', area).forEach(node => {
      if (node.dataset.contactLabel === 'email') showEmail(node);
      else node.textContent = readablePhone(contact.phone || contact.whatsapp);
    });
  }

  function fillFooter() {
    const box = $('#footer-support');
    if (!box) return;
    box.textContent = '';
    const add = (href, label, newTab = false) => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      if (newTab) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      box.append(link);
    };
    if (contact.phone) add(addresses.call, readablePhone(contact.phone));
    if (contact.whatsapp) add(addresses.whatsapp, 'WhatsApp', true);
    if (contact.email) {
      add(addresses.email, contact.email);
      add(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contact.email)}`, 'Open in Gmail', true);
    }
    const empty = !box.childNodes.length;
    box.classList.toggle('tbd', empty);
    if (empty) box.textContent = 'To be added';
  }

  // The message is added at the moment of the click, so it always matches what is on the page.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-contact="whatsapp"]');
    if (!link) return;
    if (!contact.whatsapp) { event.preventDefault(); return; }
    link.href = `${addresses.whatsapp}?text=${encodeURIComponent(messageFor(link))}`;
  }, true);

  // An email link does nothing on computers without an email app, so a click also copies the address.
  document.addEventListener('click', event => {
    if (!contact.email || !event.target.closest('a[href^="mailto:"]')) return;
    const SHOW_FOR = 7000;
    const copied = () => toast(`Email address copied: ${contact.email}. If no email app opened, paste it into Gmail or any email app.`, SHOW_FOR);
    const notCopied = () => toast(`Our email: ${contact.email}. If no email app opened, write to us from Gmail or any email app.`, SHOW_FOR);
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(contact.email).then(copied, notCopied);
    else notCopied();
  });

  wireLinks();
  fillFooter();
  // Buttons further down the page do not exist yet while it loads, so wire them once it has.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => wireLinks());
  // The trip details pop-up is rebuilt for every trip, so its links are wired each time.
  document.addEventListener('trippy:trip-details', () => wireLinks($('#trip-detail-panel')));
})();
