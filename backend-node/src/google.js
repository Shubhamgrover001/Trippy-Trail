'use strict';
// Google sign-in for reviews. Off until GOOGLE_CLIENT_ID is set.
// When it is on, every review must carry "googleCredential": the ID token Google gives the browser after
// the reviewer signs in. The server checks the token itself, with no extra package:
//   - the RS256 signature, against Google's public keys (fetched from Google and cached);
//   - issuer is Google, audience is OUR client id, not expired, and the email is verified by Google.
// Anything that cannot be checked is refused (fail closed).
const crypto = require('node:crypto');

const CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);
const SKEW_S = 60; // allowed clock difference with Google, in seconds
const MAX_TOKEN = 4096;

const refused = (message = 'Please sign in with Google to post a review.') => Object.assign(new Error(message), { status: 400 });

function decodePart(part) {
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
}

/** Google's signing keys, cached for as long as Google's Cache-Control allows (1 hour if not given). */
function googleKeyFetcher() {
  let keys = null;
  let until = 0;
  return async (force = false) => {
    if (!force && keys && Date.now() < until) return keys;
    const res = await fetch(CERTS_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('Google keys unavailable');
    const json = await res.json();
    const maxAge = Number((/max-age=(\d+)/.exec(res.headers.get('cache-control') || '') || [])[1]) || 3600;
    keys = Array.isArray(json.keys) ? json.keys : [];
    until = Date.now() + Math.min(maxAge, 86400) * 1000;
    return keys;
  };
}

/**
 * @param {object} opts
 * @param {string} opts.clientId   OAuth client id from Google Cloud (empty = sign-in not required)
 * @param {Function} [opts.fetchKeys]  tests inject their own keys: async (force) => [jwk, ...]
 * @param {Function} [opts.now]        tests inject the clock: () => milliseconds
 */
function createGoogleCheck({ clientId = '', fetchKeys, now = Date.now } = {}) {
  const enabled = !!clientId;
  const getKeys = fetchKeys || googleKeyFetcher();

  async function keyFor(kid) {
    let jwk = (await getKeys(false)).find((k) => k.kid === kid);
    if (!jwk) jwk = (await getKeys(true)).find((k) => k.kid === kid); // Google rotates keys: refresh once
    return jwk || null;
  }

  /** Returns { sub, email, name } for a valid token, otherwise throws a 400 error. */
  async function verify(token) {
    if (typeof token !== 'string' || !token || token.length > MAX_TOKEN) throw refused();
    const parts = token.split('.');
    if (parts.length !== 3) throw refused();
    let header, payload;
    try { header = decodePart(parts[0]); payload = decodePart(parts[1]); } catch { throw refused(); }
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') throw refused();

    let jwk;
    try { jwk = await keyFor(header.kid); } catch { throw refused('Google sign-in could not be checked right now. Please try again in a minute.'); }
    if (!jwk) throw refused();
    let ok = false;
    try {
      const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
      ok = crypto.verify('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`), key, Buffer.from(parts[2], 'base64url'));
    } catch { ok = false; }
    if (!ok) throw refused();

    const t = Math.floor(now() / 1000);
    if (!ISSUERS.has(payload.iss)) throw refused();
    if (payload.aud !== clientId) throw refused();
    if (typeof payload.exp !== 'number' || payload.exp + SKEW_S < t) throw refused('Your Google sign-in has expired. Please sign in again.');
    if (typeof payload.iat === 'number' && payload.iat - SKEW_S > t) throw refused();
    if (typeof payload.sub !== 'string' || !/^[0-9A-Za-z_-]{1,255}$/.test(payload.sub)) throw refused();
    if (payload.email_verified !== true || typeof payload.email !== 'string') throw refused('Please use a Google account with a verified email address.');
    return {
      sub: payload.sub,
      email: payload.email.slice(0, 254).toLowerCase(),
      name: typeof payload.name === 'string' ? payload.name.slice(0, 60) : '',
    };
  }

  return {
    enabled,
    verify,
    /** Null when sign-in is off; otherwise the checked Google account, or a 400 error. */
    async require(body) {
      if (!enabled) return null;
      return verify(typeof body?.googleCredential === 'string' ? body.googleCredential : '');
    },
  };
}

module.exports = { createGoogleCheck };
