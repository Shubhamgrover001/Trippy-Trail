/* Trippy Trail live booking client. Talks to the Trippy Trail API and Razorpay Checkout.
   Switched on by window.TRIPPY_API.enabled in config.js; when off, the site stays the demo it was. */
(() => {
  'use strict';
  const cfg = window.TRIPPY_API || {};
  const base = String(cfg.base || '').replace(/\/+$/, '');
  const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
  let cache = null;
  let cacheAt = 0;
  let checkoutPromise = null;

  async function request(path, { method = 'GET', body } = {}) {
    let res;
    try {
      res = await fetch(`${base}/api${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw Object.assign(new Error('We could not reach the booking system. Please check your connection or WhatsApp us.'), { offline: true });
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(json.error || 'Something went wrong. Please try again.'), { status: res.status });
    return json;
  }

  /** Trips (prices, open departures with seats left) and the payment mode. Cached for a minute. */
  async function load(force = false) {
    if (!force && cache && Date.now() - cacheAt < 60000) return cache;
    const [t, p] = await Promise.all([request('/trips'), request('/payments/config').catch(() => ({ enabled: false, mode: 'off' }))]);
    // The owner switch in config.js wins: while payments are hidden, act as if the gateway is off.
    const paymentsAllowed = Boolean((window.TRIPPY_PAYMENTS || {}).enabled);
    cache = { trips: Object.fromEntries(t.trips.map(trip => [trip.id, trip])), payments: paymentsAllowed ? p : { enabled: false, mode: 'off' } };
    cacheAt = Date.now();
    return cache;
  }

  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve(window.Razorpay);
    checkoutPromise ||= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = CHECKOUT_SRC;
      s.async = true;
      s.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('checkout')));
      s.onerror = () => reject(new Error('checkout'));
      document.head.append(s);
    }).catch(() => { checkoutPromise = null; throw new Error('The secure payment window could not load. Please check your connection and try again.'); });
    return checkoutPromise;
  }

  // Optional Cloudflare Turnstile: set TRIPPY_API.turnstileSiteKey in config.js together with TURNSTILE_SECRET_KEY on the server.
  const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  let turnstilePromise = null;
  function turnstileToken() {
    const siteKey = String(cfg.turnstileSiteKey || '');
    if (!siteKey) return Promise.resolve('');
    turnstilePromise ||= new Promise((resolve, reject) => {
      if (window.turnstile) return resolve(window.turnstile);
      const s = document.createElement('script');
      s.src = TURNSTILE_SRC; s.async = true;
      s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
      s.onerror = () => reject(new Error('turnstile'));
      document.head.append(s);
    }).catch(() => { turnstilePromise = null; throw new Error('The security check could not load. Please check your connection or WhatsApp us.'); });
    return turnstilePromise.then(ts => new Promise((resolve, reject) => {
      const box = document.createElement('div');
      box.className = 'turnstile-box';
      (document.querySelector('dialog[open]') || document.body).append(box);
      const id = ts.render(box, {
        sitekey: siteKey, appearance: 'interaction-only',
        callback: token => { resolve(token); setTimeout(() => { try { ts.remove(id); } catch { /* gone */ } box.remove(); }, 0); },
        'error-callback': () => { box.remove(); reject(new Error('The security check failed. Please try again or WhatsApp us.')); },
      });
    }));
  }

  // "company" is a honeypot: hidden from people, so only bots fill it in. The server quietly drops those requests.
  const book = async input => request('/bookings', { method: 'POST', body: {
    ...input,
    company: document.getElementById('booking-company')?.value || '',
    turnstileToken: await turnstileToken(),
  } });

  /**
   * Open Razorpay Checkout for a held booking. Resolves { status, note } once the server has verified the payment,
   * or { cancelled: true } if the window is closed first. Rejects with a readable Error on real failures.
   */
  async function pay(reference, { description, name, phone, email }) {
    if (!(window.TRIPPY_PAYMENTS || {}).enabled) throw new Error('Online payment is not available. Please contact the team to pay.');
    const order = await request(`/bookings/${encodeURIComponent(reference)}/pay`, { method: 'POST' });
    const Razorpay = await loadCheckout();
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = fn => value => { if (!settled) { settled = true; fn(value); } };
      const ok = done(resolve);
      const fail = done(reject);
      const rzp = new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amountPaise,
        currency: order.currency,
        name: 'Trippy Trail',
        description,
        prefill: { name, contact: phone, email: email || undefined },
        notes: { reference },
        theme: { color: '#ff6500' },
        handler: response => {
          request('/payments/verify', { method: 'POST', body: {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          } }).then(ok, fail);
        },
        modal: { ondismiss: () => ok({ cancelled: true }) },
      });
      rzp.on('payment.failed', () => { /* Checkout lets the traveller retry inside its own window. */ });
      rzp.open();
    });
  }

  /** Approved reviews (each flagged verified or not) and review submission. */
  const reviews = () => request('/reviews').then(r => r.reviews || []);
  const postReview = input => request('/reviews', { method: 'POST', body: input });
  /** Whether the server wants a Google sign-in on reviews (set by GOOGLE_CLIENT_ID on the server). */
  const reviewConfig = () => request('/reviews/config').catch(() => ({ googleSignIn: false, googleClientId: '' }));

  // Google sign-in button (Google Identity Services). Loaded only when the server asks for it.
  const GOOGLE_SRC = 'https://accounts.google.com/gsi/client';
  let googlePromise = null;
  function loadGoogle() {
    if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
    googlePromise ||= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = GOOGLE_SRC; s.async = true;
      s.onload = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error('google')));
      s.onerror = () => reject(new Error('google'));
      document.head.append(s);
    }).catch(() => { googlePromise = null; throw new Error('Google sign-in could not load. Please check your connection or WhatsApp us your review.'); });
    return googlePromise;
  }
  /** Draws the Google button in `box`; onCredential gets the ID token each time someone signs in. */
  async function googleButton(box, clientId, onCredential) {
    const gid = await loadGoogle();
    gid.initialize({ client_id: clientId, callback: response => onCredential(response.credential), auto_select: false, cancel_on_tap_outside: true });
    gid.renderButton(box, { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left' });
  }

  /** Full address of a review photo the server listed; anything that isn't one of its photo paths is dropped. */
  const photoUrl = p => (/^\/api\/reviews\/photos\/[a-f0-9]{32}\.jpg$/.test(String(p)) ? `${base}${p}` : '');

  window.TrippyLive = Object.freeze({ enabled: cfg.enabled === true, load, book, pay, reviews, postReview, reviewConfig, googleButton, photoUrl });
})();
