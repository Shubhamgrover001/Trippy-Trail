/*
 * Reviews (#reviews): the review form and the visitor's own review cards.
 * Reviews stay in the visitor's browser (review-store.js) until live reviews are switched on (trust.js).
 */
(() => {
  'use strict';
  const { $, $$, element, formatDate, clickedOutside, closeOtherDialogs, canRefocus } = window.Trippy;
  const store = window.TrippyReviewStore;
  const TRIP_NAMES = {
    shangarh: 'Shangarh',
    jibhi: 'Jibhi, Shoja & Tirthan',
    manali: 'Manali & Sissu',
    kashmir: 'Kashmir'
  };
  const dialog = $('#review-dialog');
  const form = $('#review-form');
  const feedback = $('#reviews-feedback');
  const undoButton = $('#review-undo');
  let busy = false; // a review is being saved or removed

  // ---- Review cards --------------------------------------------------------------------------

  let photoUrls = []; // links to the photos on the cards, released when the cards are redrawn

  function makeStars(rating) {
    const row = element('span', 'review-stars');
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', `${rating} out of 5 stars`);
    for (let number = 1; number <= 5; number += 1) {
      const star = element('span', 'review-star', '★');
      star.setAttribute('aria-hidden', 'true');
      star.style.setProperty('--star-fill', number <= rating ? '100.00%' : '0.00%');
      row.append(star);
    }
    return row;
  }
  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  }
  function cardHeader(review) {
    const avatar = element('span', 'review-avatar', initials(review.name));
    avatar.setAttribute('aria-hidden', 'true');
    const person = element('div', 'review-person');
    person.append(element('strong', '', review.name), element('span', 'review-trip', TRIP_NAMES[review.trip]));
    const header = element('div', 'review-card-top');
    header.append(avatar, person);
    return header;
  }
  function cardRating(review) {
    const text = element('span', '', `${review.rating} / 5`);
    text.setAttribute('aria-hidden', 'true');
    const rating = element('div', 'review-card-rating');
    rating.append(makeStars(review.rating), text);
    return rating;
  }
  function cardPhotos(review) {
    const strip = element('div', 'review-card-photos');
    review.photos.forEach((photo, index) => {
      const url = URL.createObjectURL(photo);
      photoUrls.push(url);
      const image = element('img');
      image.src = url;
      image.alt = '';
      image.loading = 'lazy';
      const link = element('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', `Open photo ${index + 1} of ${review.photos.length} from ${review.name}’s review`);
      link.append(image);
      strip.append(link);
    });
    return strip;
  }
  function cardFooter(review) {
    const date = new Date(review.createdAt);
    const time = element('time', 'review-card-date', `Added ${formatDate(date)}`);
    time.dateTime = date.toISOString();
    const remove = element('button', 'review-remove', 'Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove your review: ${review.title}`);
    remove.addEventListener('click', () => removeReview(review));
    const actions = element('div', 'review-card-actions');
    actions.append(remove);
    const footer = element('div', 'review-card-bottom');
    footer.append(time, actions);
    return footer;
  }
  function reviewCard(review) {
    const badge = element('span', 'review-badge', review.saved ? 'Saved on this device' : 'This session only');
    badge.dataset.kind = 'mine';
    const card = element('article', 'review-card');
    card.dataset.reviewId = review.id;
    card.append(
      cardHeader(review),
      badge,
      cardRating(review),
      element('h3', 'review-card-title', review.title),
      element('p', 'review-card-body', review.body)
    );
    if (review.photos.length) card.append(cardPhotos(review));
    card.append(cardFooter(review));
    return card;
  }

  function render() {
    const reviews = store.list();
    const cards = $('#review-cards');
    const oldPhotoUrls = photoUrls;
    photoUrls = [];
    cards.replaceChildren(...reviews.map(reviewCard));
    oldPhotoUrls.forEach(url => URL.revokeObjectURL(url));
    cards.hidden = reviews.length === 0;
    cards.scrollTo({ left: 0, behavior: 'instant' });
    // The empty box has its own button; once there are reviews, the button below the cards takes over.
    $('#reviews-empty').hidden = reviews.length > 0;
    $('#reviews-write').hidden = reviews.length === 0;
    window.TrippyReviewCarousel(cards);
    updateForm();
  }

  // ---- Removing, with undo -----------------------------------------------------------------------

  let removedReview = null;

  async function removeReview(review) {
    if (busy) return;
    setBusy(true);
    try {
      await store.remove(review);
      removedReview = review;
      undoButton.hidden = false;
      render();
      feedback.textContent = review.saved
        ? 'Your saved review was removed from this browser. Use Undo to bring it back.'
        : 'Your session review was removed from this tab. Use Undo to bring it back.';
    } catch {
      feedback.textContent = 'This saved review could not be removed. Please try again when browser storage is available.';
    }
    setBusy(false);
    if (removedReview === review) undoButton.focus({ preventScroll: true });
  }
  undoButton.addEventListener('click', async () => {
    if (!removedReview || busy) return;
    setBusy(true);
    const result = await store.add(removedReview);
    if (result === 'full') {
      feedback.textContent = 'This browser already has 20 reviews. Remove another review before restoring this one.';
    } else {
      removedReview = null;
      undoButton.hidden = true;
      render();
      feedback.textContent = result === 'saved'
        ? 'Review restored and saved in this browser on this device.'
        : 'Review restored for this tab only. Browser storage is unavailable.';
    }
    setBusy(false);
  });

  // ---- The line under the form ----------------------------------------------------------------------

  let noteIsError = false; // an error stays until the form is opened again or sent

  function setNote(text, isError = false) {
    $('#review-form-note').textContent = text;
    noteIsError = isError;
  }
  function usualNote() {
    if (store.isFull()) return 'You have 20 reviews in this browser. Remove one from Your reviews before adding another.';
    const status = store.status();
    if (status === 'checking') return 'Checking browser storage. Your review will not be published or sent to the team.';
    if (status === 'ready') return 'Your review stays in this browser. It is not published or sent to the team.';
    return 'Browser storage is unavailable. New reviews will stay in this tab for this visit.';
  }
  function updateForm() {
    $('#review-submit').disabled = busy || store.isFull();
    if (!busy && (!noteIsError || store.isFull())) setNote(usualNote());
  }
  function setBusy(value) {
    busy = value;
    undoButton.disabled = value;
    updateForm();
  }

  // ---- Photos (optional, up to 3) ----------------------------------------------------------------------

  const { MAX_PHOTOS, MAX_PHOTO_BYTES } = store;
  const MAX_FILE_BYTES = 25 * 1024 * 1024;
  const PHOTO_EDGE = 1280; // longest side in pixels after shrinking
  const photoInput = $('#review-photos');
  let pickedPhotos = []; // { blob, url }
  let formVersion = 0; // goes up each time the form opens, so late work for an older form is ignored

  /** Redrawing makes the photo smaller and drops hidden data such as its location. Returns null if it cannot be used. */
  async function shrinkPhoto(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > MAX_FILE_BYTES) return null;
    const photo = await createImageBitmap(file);
    const scale = Math.min(1, PHOTO_EDGE / Math.max(photo.width, photo.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff'; // behind transparent photos
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(photo, 0, 0, canvas.width, canvas.height);
    photo.close();
    for (const quality of [.82, .68, .55]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob && blob.size <= MAX_PHOTO_BYTES) return blob;
    }
    return null;
  }

  function photoPreview(photo, index) {
    const image = element('img');
    image.src = photo.url;
    image.alt = `Chosen photo ${index + 1}`;
    const remove = element('button', 'review-photo-remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove photo ${index + 1}`);
    remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-close"/></svg>';
    remove.addEventListener('click', () => {
      URL.revokeObjectURL(photo.url);
      pickedPhotos = pickedPhotos.filter(item => item !== photo);
      showPickedPhotos();
      photoInput.focus({ preventScroll: true });
    });
    const item = element('li');
    item.append(image, remove);
    return item;
  }
  function photoButtonText(count) {
    if (count === 0) return 'Choose up to 3 photos';
    if (count >= MAX_PHOTOS) return '3 of 3 photos added';
    return `Add more photos (${count} of 3)`;
  }
  function showPickedPhotos() {
    $('#review-photo-previews').replaceChildren(...pickedPhotos.map(photoPreview));
    $('#review-photo-pick-text').textContent = photoButtonText(pickedPhotos.length);
    photoInput.disabled = pickedPhotos.length >= MAX_PHOTOS;
  }
  function clearPhotos() {
    pickedPhotos.forEach(photo => URL.revokeObjectURL(photo.url));
    pickedPhotos = [];
    photoInput.value = '';
    showPickedPhotos();
  }

  photoInput.addEventListener('change', async () => {
    const files = Array.from(photoInput.files);
    photoInput.value = '';
    if (!files.length) return;
    const version = formVersion;
    const room = MAX_PHOTOS - pickedPhotos.length;
    const leftOut = Math.max(0, files.length - room);
    let unusable = 0;
    photoInput.disabled = true;
    $('#review-photo-pick-text').textContent = 'Preparing photos…';
    for (const file of files.slice(0, room)) {
      const blob = await shrinkPhoto(file).catch(() => null);
      if (version !== formVersion) return;
      if (blob) pickedPhotos.push({ blob, url: URL.createObjectURL(blob) });
      else unusable += 1;
    }
    showPickedPhotos();
    const notes = [];
    if (leftOut) notes.push(`A review can have up to 3 photos, so ${leftOut === 1 ? '1 photo was' : `${leftOut} photos were`} left out.`);
    if (unusable) notes.push(`${unusable === 1 ? '1 file' : `${unusable} files`} could not be added. Use JPG, PNG or WebP photos.`);
    if (notes.length) setNote(notes.join(' '), true);
  });

  // ---- Title examples: a new one every 5 seconds while the form is open ----------------------------------

  const titleExamples = [
    'e.g. Great stay, long bus ride',
    'e.g. Best bonfire night ever',
    'e.g. Cold mornings, warm people',
    'e.g. Tough trek, worth every step',
    'e.g. Good food, small rooms',
    'e.g. Strangers became friends'
  ];
  let exampleTimer = 0;

  function startTitleExamples() {
    let index = 0;
    $('#review-title').placeholder = titleExamples[0];
    clearInterval(exampleTimer);
    exampleTimer = setInterval(() => {
      index = (index + 1) % titleExamples.length;
      $('#review-title').placeholder = titleExamples[index];
    }, 5000);
  }

  // ---- Form -------------------------------------------------------------------------------------------------

  let opener = null;
  const chosenRating = () => $('input[name="review-rating"]:checked', form)?.value || '';

  function clearErrors() {
    $$('input, select, textarea', form).forEach(field => field.setCustomValidity(''));
  }
  function updateCharacterCount() {
    $('#review-char-count').textContent = `${$('#review-body').value.length} / 800`;
  }
  function openForm(trigger) {
    formVersion += 1;
    opener = trigger;
    closeOtherDialogs(dialog);
    form.reset();
    clearErrors();
    clearPhotos();
    updateCharacterCount();
    $('#review-rating-group').dataset.rating = '';
    setNote(busy ? 'Finishing the current review change…' : usualNote());
    updateForm();
    startTitleExamples();
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    dialog.scrollTop = 0;
    $('#review-dialog-title').focus({ preventScroll: true });
  }

  /** Marks the fields that are not filled in properly. */
  function checkReview(review) {
    const check = (isGood, selector, message) => { if (!isGood) $(selector).setCustomValidity(message); };
    check(store.isTextBetween(review.name, 2, 50), '#review-name', 'Enter a display name of 2–50 characters.');
    check(store.isTextBetween(review.title, 5, 80), '#review-title', 'Write a title of 5–80 characters.');
    check(store.isTextBetween(review.body, 20, 800), '#review-body', 'Write a review of 20–800 characters.');
    check(TRIP_NAMES[review.trip], '#review-trip', 'Choose a trip.');
    check(review.rating >= 1 && review.rating <= 5, '#review-form input[name="review-rating"]', 'Choose a rating from 1 to 5 stars.');
  }
  function readForm() {
    const uniquePart = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    return {
      id: `review-${uniquePart}`,
      name: $('#review-name').value.trim().replace(/\s+/g, ' '),
      trip: $('#review-trip').value,
      rating: Number(chosenRating()),
      title: $('#review-title').value.trim(),
      body: $('#review-body').value.trim(),
      createdAt: Date.now(),
      photos: pickedPhotos.map(photo => photo.blob)
    };
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    clearErrors();
    const review = readForm();
    checkReview(review);
    if (!form.reportValidity()) {
      setNote('Please complete the highlighted fields before saving your review.', true);
      return;
    }
    const version = formVersion;
    setNote('Saving your review in this browser…');
    form.setAttribute('aria-busy', 'true');
    setBusy(true);
    await storeReady;
    const result = await store.add(review);
    form.removeAttribute('aria-busy');
    setBusy(false);
    if (result === 'full') return; // the note under the form already says so
    render();
    feedback.textContent = result === 'saved'
      ? 'Review saved in this browser on this device. It has not been published or sent to the team.'
      : 'Review added for this tab only. Browser storage is unavailable; it has not been published.';
    if (dialog.open && version === formVersion) {
      dialog.close();
      clearPhotos();
    }
  });
  form.addEventListener('input', () => {
    clearErrors();
    updateCharacterCount();
  });
  form.addEventListener('change', () => {
    clearErrors();
    $('#review-rating-group').dataset.rating = chosenRating();
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-write-review]');
    if (!button) return;
    event.preventDefault();
    openForm(button);
  });
  $$('[data-review-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => { if (clickedOutside(event, dialog)) dialog.close(); });
  dialog.addEventListener('close', () => {
    clearInterval(exampleTimer);
    if ($('dialog[open]')) return;
    document.body.style.overflow = '';
    const firstVisible = $$('[data-write-review]').find(button => button.getClientRects().length);
    (canRefocus(opener) ? opener : firstVisible || $('.menu-toggle')).focus({ preventScroll: true });
  });

  // ---- Start --------------------------------------------------------------------------------------------------

  updateCharacterCount();
  render();
  store.whenChanged(render);
  const storeReady = store.start().then(message => {
    if (message) feedback.textContent = message;
    render();
  });
})();
