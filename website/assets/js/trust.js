/* Trippy Trail trust boosters: business details, secure-payment note, receipt note and verified reviews.
   Everything here is written as text (never HTML). Live parts only appear when live booking is switched on in config.js. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const live = window.TrippyLive;
  const isLive = !!(live && live.enabled);
  document.documentElement.classList.toggle('tt-live', isLive);

  /* 1. Business details: show GST / tourism registration only once the owner has supplied them. */
  (() => {
    const cfg = window.TRIPPY_BUSINESS || {};
    const trust = $('.footer-trust');
    if (!trust) return;
    const fill = (label, value) => {
      const clean = String(value || '').trim().slice(0, 60);
      if (!clean) return false;
      const dt = [...trust.querySelectorAll('dt')].find(node => node.textContent.trim() === label);
      const dd = dt && dt.nextElementSibling;
      if (!dd) return false;
      dd.textContent = clean;
      dd.classList.remove('tbd');
      return true;
    };
    const registered = fill('Registered business name', cfg.registeredName);
    const gst = fill('GST number', cfg.gstNumber);
    const tourism = fill('Tourism registration', cfg.tourismRegistration);
    const pill = $('.pending-pill', trust);
    if (pill && registered && gst && tourism) pill.remove();
    // Hide rows the owner has not filled in yet, so visitors don't see "To be added" placeholders.
    trust.querySelectorAll('dd.tbd:not(#footer-support)').forEach(dd => { dd.parentElement.hidden = true; });
    if (pill && trust.querySelector('dd.tbd:not(#footer-support)')) pill.hidden = true;
  })();

  if (!isLive) return;

  /* 2. Live mode: receipt note on, demo-only notes off. */
  const next = $('#receipt-next');
  if (next) next.hidden = false;
  document.querySelectorAll('.tt-demo-only').forEach(node => { node.hidden = true; });

  /* 3. Secure-payment note, only when the server says payments are on. */
  live.load().then(data => {
    const note = $('#pay-secure-note');
    if (note && data.payments && data.payments.enabled) note.hidden = false;
  }).catch(() => { /* The booking form already reports API problems itself. */ });

  /* 4. Verified reviews replace the sample and browser-only reviews. */
  const section = $('#live-reviews');
  const sampleSection = $('#reviews');
  if (!section) return;
  section.hidden = false;
  if (sampleSection) sampleSection.hidden = true;
  document.querySelectorAll('a[href="#reviews"]').forEach(link => { link.setAttribute('href', '#live-reviews'); });

  const TRIP_NAMES = { shangarh: 'Shangarh', jibhi: 'Jibhi, Shoja & Tirthan', manali: 'Manali & Sissu', kashmir: 'Kashmir' };
  const list = $('#live-review-list');
  const empty = $('#live-review-empty');
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function renderReviews(items) {
    list.replaceChildren();
    empty.hidden = items.length > 0;
    items = items.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    for (const review of items) {
      const card = el('article', 'lr-card');
      const head = el('div', 'lr-head');
      const rating = Math.max(1, Math.min(5, Number(review.rating) || 0));
      const stars = el('span', 'lr-stars', '★'.repeat(rating) + '☆'.repeat(5 - rating));
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', `${rating} out of 5 stars`);
      head.append(stars);
      if (review.verified) head.append(el('span', 'lr-badge', 'Verified traveller'));
      else if (review.googleSignedIn) head.append(el('span', 'lr-badge lr-badge-google', 'Signed in with Google'));
      card.append(head, el('h3', '', review.title), el('p', 'lr-body', review.body));
      const photoUrls = (Array.isArray(review.photos) ? review.photos : []).map(live.photoUrl).filter(Boolean).slice(0, 3);
      if (photoUrls.length) {
        const strip = el('div', 'review-card-photos');
        photoUrls.forEach((src, index) => {
          const link = el('a');
          link.href = src; link.target = '_blank'; link.rel = 'noopener';
          link.setAttribute('aria-label', `Open photo ${index + 1} of ${photoUrls.length} from ${review.name}’s review`);
          const image = el('img');
          image.src = src; image.alt = ''; image.loading = 'lazy';
          link.append(image);
          strip.append(link);
        });
        card.append(strip);
      }
      const date = String(review.createdAt || '').slice(0, 10);
      card.append(el('p', 'lr-meta', `${review.name}, ${TRIP_NAMES[review.tripId] || review.tripId}${date ? `, ${date}` : ''}`));
      list.append(card);
    }
    if (window.TrippyCapRows) window.TrippyCapRows(list);
  }

  live.reviews().then(renderReviews).catch(() => {
    empty.textContent = 'Reviews could not be loaded right now. Please try again later.';
    empty.hidden = false;
  });

  const form = $('#live-review-form');
  const note = $('#live-review-note');
  const submit = $('#live-review-submit');

  /* Google sign-in: only when the server asks for it (GOOGLE_CLIENT_ID on the server).
     The token is checked by the server; what is read here is only used to greet the person. */
  let googleRequired = false;
  let googleCredential = '';
  const googleBox = $('#live-review-google');
  const googleWho = $('#live-review-google-who');
  function readToken(token) {
    try {
      const binary = atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, ch => ch.charCodeAt(0))));
    } catch { return {}; }
  }
  function setGoogle(token) {
    googleCredential = token || '';
    submit.disabled = googleRequired && !googleCredential;
    if (!googleCredential) { googleWho.hidden = true; return; }
    const who = readToken(googleCredential);
    googleWho.textContent = `Signed in as ${String(who.name || '').slice(0, 60)}${who.email ? ` (${String(who.email).slice(0, 80)})` : ''}.`;
    googleWho.hidden = false;
    const nameField = form.elements.name;
    if (nameField && !nameField.value.trim() && who.given_name) nameField.value = String(who.given_name).slice(0, 60);
    note.classList.remove('lr-error');
    note.textContent = '';
  }
  /* Photos (up to 3), only with Google sign-in. Each is redrawn on a canvas: smaller, JPEG, no location data. */
  const photoField = $('#live-review-photo-field');
  const photoInput = $('#live-review-photos');
  const photoList = $('#live-review-photo-previews');
  const photoText = $('#live-review-photo-text');
  const PHOTO_EDGE = 1280;
  const MAX_SOURCE_BYTES = 25 * 1024 * 1024;
  let photoLimits = { max: 3, maxBytes: 1024 * 1024 };
  let picked = [];
  let photoJob = 0;

  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > MAX_SOURCE_BYTES) return null;
    const url = URL.createObjectURL(file);
    try {
      const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('unreadable'));
        img.src = url;
      });
      const scale = Math.min(1, PHOTO_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.82, 0.68, 0.55, 0.45]) {
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
        if (blob && blob.size <= photoLimits.maxBytes) return blob;
      }
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const toBase64 = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:image\/jpeg;base64,/, ''));
    reader.onerror = () => reject(new Error('The photos could not be read. Please choose them again.'));
    reader.readAsDataURL(blob);
  });
  function closeIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#icon-close');
    svg.append(use);
    return svg;
  }
  function renderPicked() {
    photoList.replaceChildren(...picked.map((photo, index) => {
      const item = el('li');
      const image = el('img');
      image.src = photo.url; image.alt = `Chosen photo ${index + 1}`;
      const remove = el('button', 'review-photo-remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove photo ${index + 1}`);
      remove.append(closeIcon());
      remove.addEventListener('click', () => {
        URL.revokeObjectURL(photo.url);
        picked = picked.filter(other => other !== photo);
        renderPicked();
        photoInput.focus({ preventScroll: true });
      });
      item.append(image, remove);
      return item;
    }));
    const max = photoLimits.max;
    photoInput.disabled = picked.length >= max;
    photoText.textContent = picked.length === 0 ? `Choose up to ${max} photos`
      : picked.length >= max ? `${max} of ${max} photos added` : `Add more photos (${picked.length} of ${max})`;
  }
  function clearPicked() {
    photoJob += 1;
    picked.forEach(photo => URL.revokeObjectURL(photo.url));
    picked = [];
    photoInput.value = '';
    renderPicked();
  }
  photoInput.addEventListener('change', async () => {
    const files = Array.from(photoInput.files || []);
    photoInput.value = '';
    if (!files.length) return;
    const job = photoJob;
    const room = photoLimits.max - picked.length;
    const left = Math.max(0, files.length - room);
    let failed = 0;
    photoInput.disabled = true;
    photoText.textContent = 'Preparing photos…';
    for (const file of files.slice(0, room)) {
      let blob = null;
      try { blob = await shrink(file); } catch { blob = null; }
      if (job !== photoJob) return;
      if (blob) picked.push({ blob, url: URL.createObjectURL(blob) });
      else failed += 1;
    }
    renderPicked();
    const notes = [];
    if (left) notes.push(`A review can have up to ${photoLimits.max} photos, so ${left === 1 ? '1 photo was' : `${left} photos were`} left out.`);
    if (failed) notes.push(`${failed === 1 ? '1 file' : `${failed} files`} could not be added. Use JPG, PNG or WebP photos up to 25 MB.`);
    note.classList.toggle('lr-error', notes.length > 0);
    note.textContent = notes.join(' ');
  });

  live.reviewConfig().then(async config => {
    if (!config.googleSignIn || !config.googleClientId) return;
    googleRequired = true;
    googleBox.hidden = false;
    setGoogle('');
    if (config.photos && config.photos.enabled) {
      photoLimits = {
        max: Math.max(1, Math.min(3, Number(config.photos.max) || 3)),
        maxBytes: Math.max(200 * 1024, Math.min(1024 * 1024, Number(config.photos.maxBytes) || 1024 * 1024)),
      };
      photoField.hidden = false;
      renderPicked();
    }
    try {
      await live.googleButton($('#live-review-google-button'), config.googleClientId, setGoogle);
    } catch (error) {
      note.textContent = error.message;
      note.classList.add('lr-error');
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    note.classList.remove('lr-error');
    if (googleRequired && !googleCredential) {
      note.textContent = 'Please sign in with Google first.';
      note.classList.add('lr-error');
      return;
    }
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = new FormData(form);
    const body = {
      name: data.get('name'), tripId: data.get('tripId'), rating: Number(data.get('rating')),
      title: data.get('title'), body: data.get('body'),
    };
    if (googleRequired) body.googleCredential = googleCredential;
    if (picked.length) {
      try { body.photos = await Promise.all(picked.map(photo => toBase64(photo.blob))); } catch (error) {
        note.textContent = error.message;
        note.classList.add('lr-error');
        return;
      }
    }
    const reference = String(data.get('bookingReference') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    if (reference || phone) {
      if (!reference || !phone) {
        note.textContent = 'To get the Verified traveller badge, enter both the booking reference and the phone number, or leave both empty.';
        note.classList.add('lr-error');
        return;
      }
      body.bookingReference = reference;
      body.phone = phone;
    }
    submit.disabled = true;
    note.textContent = 'Sending…';
    try {
      const result = await live.postReview(body);
      note.textContent = result.verified ? `${result.note} It will carry the Verified traveller badge.` : result.note;
      form.reset();
      clearPicked();
      if (googleRequired) setGoogle('');
    } catch (error) {
      note.textContent = error.message;
      note.classList.add('lr-error');
      // Google sign-ins last about an hour: ask for a fresh one when the server says it has run out.
      if (googleRequired && /sign in/i.test(error.message)) setGoogle('');
    } finally {
      submit.disabled = googleRequired && !googleCredential;
    }
  });
})();
