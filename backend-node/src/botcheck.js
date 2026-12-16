'use strict';
// Bot protection for public write endpoints.
// 1. Honeypot: forms carry a hidden "company" field that people never fill in. If it has a value, the
//    request is from a bot: the route answers as if it worked and stores nothing.
// 2. Cloudflare Turnstile (optional): when TURNSTILE_SECRET_KEY is set, every public write must carry a
//    valid "turnstileToken", checked server-side with Cloudflare. Off when the secret is empty.
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const isBot = (body) => typeof body?.company === 'string' && body.company.trim() !== '';

function createBotCheck({ turnstileSecret, verify } = {}) {
  const enabled = !!turnstileSecret;
  // Tests inject their own verifier; the default one calls Cloudflare.
  const check = verify || (async (token, ip) => {
    const form = new URLSearchParams({ secret: turnstileSecret, response: token });
    if (ip) form.set('remoteip', ip);
    try {
      const res = await fetch(SITEVERIFY, { method: 'POST', body: form, signal: AbortSignal.timeout(8000) });
      const json = await res.json().catch(() => ({}));
      return json.success === true;
    } catch {
      return false; // fail closed: an unverifiable request is not accepted
    }
  });

  return {
    enabled,
    isBot,
    /** Throws a 400 error unless Turnstile is off or the token verifies. */
    async require(body, ip) {
      if (!enabled) return;
      const token = typeof body?.turnstileToken === 'string' ? body.turnstileToken.slice(0, 2048) : '';
      if (!token || !(await check(token, ip))) {
        throw Object.assign(new Error('Please complete the security check and try again.'), { status: 400 });
      }
    },
  };
}

module.exports = { createBotCheck, isBot };
