/*
 * Saves the visitor's own reviews in this browser (IndexedDB). Nothing is sent to a server.
 * When the browser refuses to store them, reviews are kept until the tab is closed ("session only").
 */
window.TrippyReviewStore = (() => {
  'use strict';
  const DATABASE = 'trippy-trail-reviews';
  const REVIEWS = 'reviews';
  const META = 'meta';
  const OLD_LIST_KEY = 'trippy-trail:reviews:v1'; // the first version kept one list in localStorage
  const OLD_LIST_MOVED = 'legacy-v1-imported';
  const CHANNEL = 'trippy-trail-reviews-v2';
  const MAX_REVIEWS = 20;
  const MAX_PHOTOS = 3;
  const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
  const TRIPS = ['shangarh', 'jibhi', 'manali', 'kashmir'];

  let db = null;
  let status = 'checking'; // 'checking', 'ready' or 'unavailable'
  let saved = [];
  let sessionOnly = [];
  let onChange = () => {};

  // ---- Checking what was stored ------------------------------------------------------------

  const isTextBetween = (value, min, max) =>
    typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;

  function goodPhotos(photos) {
    if (!Array.isArray(photos)) return [];
    const isGood = photo => photo instanceof Blob && /^image\/(jpeg|png|webp)$/.test(photo.type)
      && photo.size > 0 && photo.size <= MAX_PHOTO_BYTES;
    return photos.filter(isGood).slice(0, MAX_PHOTOS);
  }
  /** Stored data can be edited by hand or be damaged, so only complete reviews are shown. */
  function isValid(review) {
    return Boolean(review)
      && /^review-[a-z0-9-]{5,90}$/i.test(review.id)
      && TRIPS.includes(review.trip)
      && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5
      && isTextBetween(review.name, 2, 50)
      && isTextBetween(review.title, 5, 80)
      && isTextBetween(review.body, 20, 800)
      && Number.isSafeInteger(review.createdAt) && review.createdAt > 0;
  }
  /** Only these fields are stored. */
  function toRecord({ id, name, trip, rating, title, body, createdAt, photos }) {
    return { id, name, trip, rating, title, body, createdAt, photos: goodPhotos(photos) };
  }

  // ---- Database --------------------------------------------------------------------------------

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(REVIEWS, { keyPath: 'id' });
        request.result.createObjectStore(META, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      // Some private windows never answer.
      setTimeout(() => reject(new Error('Review storage did not become available.')), 5000);
    });
  }
  /** Runs work(transaction, setResult) and resolves with the result once everything is stored. */
  function run(mode, work) {
    return new Promise((resolve, reject) => {
      if (!db) throw new Error('Review storage is unavailable.');
      let result;
      const transaction = db.transaction([REVIEWS, META], mode);
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('Review storage was interrupted.'));
      work(transaction, value => { result = value; });
    });
  }

  function readOldList() {
    const list = JSON.parse(localStorage.getItem(OLD_LIST_KEY) || '[]');
    if (!Array.isArray(list)) throw new Error('Invalid saved review collection.');
    return list.filter(isValid).slice(0, MAX_REVIEWS);
  }
  /** Copies the old list once. The marker stops another tab from bringing back reviews removed since. */
  function moveOldList(oldReviews) {
    return run('readwrite', transaction => {
      const meta = transaction.objectStore(META);
      const marker = meta.get(OLD_LIST_MOVED);
      marker.onsuccess = () => {
        if (marker.result) return;
        oldReviews.forEach(review => transaction.objectStore(REVIEWS).put(toRecord(review)));
        meta.put({ id: OLD_LIST_MOVED, completedAt: Date.now() });
      };
    });
  }

  async function reload() {
    const records = await run('readonly', (transaction, setResult) => {
      const request = transaction.objectStore(REVIEWS).getAll();
      request.onsuccess = () => setResult(request.result);
    });
    saved = records.filter(isValid).map(record => ({ ...toRecord(record), saved: true }));
    status = 'ready';
  }

  // ---- Other tabs ---------------------------------------------------------------------------------

  const channel = 'BroadcastChannel' in window ? new BroadcastChannel(CHANNEL) : null;
  async function refresh() {
    if (!db) return;
    const before = JSON.stringify(saved);
    try {
      await reload();
    } catch {
      status = 'unavailable';
    }
    if (JSON.stringify(saved) !== before || status !== 'ready') onChange();
  }
  channel?.addEventListener('message', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

  // ---- Used by reviews.js ----------------------------------------------------------------------------

  /** Loads the saved reviews. Returns a message for the visitor when something went wrong, or ''. */
  async function start() {
    let message = '';
    let oldReviews = null;
    try {
      oldReviews = readOldList();
    } catch {
      message = 'Earlier saved reviews could not be read. New reviews can still be saved in this browser.';
    }
    try {
      db = await openDatabase();
      db.onversionchange = () => {
        db.close();
        db = null;
        status = 'unavailable';
        onChange();
      };
      if (oldReviews) await moveOldList(oldReviews);
      await reload();
    } catch {
      db = null;
      status = 'unavailable';
      message = 'Browser storage is unavailable. Saved reviews could not be loaded; new reviews stay in this tab for this visit.';
    }
    return message;
  }

  /** Newest first. */
  const list = () => [...saved, ...sessionOnly].sort((a, b) => b.createdAt - a.createdAt);
  const isFull = () => list().length >= MAX_REVIEWS;

  /** Returns 'saved', 'session' (kept for this tab only) or 'full'. */
  async function add(review) {
    if (isFull()) return 'full';
    try {
      // Counting and adding in one transaction keeps the limit right when two tabs save at once.
      const result = await run('readwrite', (transaction, setResult) => {
        const store = transaction.objectStore(REVIEWS);
        const count = store.count();
        count.onsuccess = () => {
          if (count.result + sessionOnly.length >= MAX_REVIEWS) { setResult('full'); return; }
          store.put(toRecord(review));
          setResult('saved');
        };
      });
      await reload();
      channel?.postMessage('changed');
      return result;
    } catch {
      status = 'unavailable';
      sessionOnly.push({ ...review, saved: false });
      return 'session';
    }
  }

  async function remove(review) {
    if (review.saved) {
      await run('readwrite', transaction => transaction.objectStore(REVIEWS).delete(review.id));
      await reload();
      channel?.postMessage('changed');
    }
    sessionOnly = sessionOnly.filter(item => item.id !== review.id);
  }

  return {
    MAX_PHOTOS, MAX_PHOTO_BYTES, isTextBetween,
    start, list, isFull, add, remove,
    status: () => status,
    whenChanged: callback => { onChange = callback; }
  };
})();
