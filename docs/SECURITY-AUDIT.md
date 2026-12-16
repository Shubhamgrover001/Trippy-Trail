# Trippy Trail: launch readiness audit (security and scale)

Date: 16 Dec 2026. Scope: the whole repository (`website/`, `backend-node/`, `deploy/`, `.github/`) and its full git history.

## How the system works today

- **Live site:** trippytrail.in is the static `website/` folder on GitHub Pages, behind GitHub's CDN.
- **Enquiries on the live site:** no server receives them. The enquiry and trip forms build a WhatsApp message in the visitor's browser, and nothing is stored or sent until the visitor presses Send in WhatsApp. Collaboration applications go to a Google Form.
- **Backend:** `backend-node/` (Express + SQLite) is ready but **not deployed**, and `TRIPPY_API.enabled` is `false`. It holds bookings, enquiries, reviews, an admin dashboard and Razorpay (switched off).
- **No hosted database service:** the project has no Supabase, Firebase or row-level-security database. Access control is in the API itself: public routes versus routes for a signed-in admin.

## Result

**Critical: none.** Nothing found would let an attacker read other people's data, take over the admin, or steal keys.

### What was already right

- No secrets in any tracked file or anywhere in the git history. Only `.env.example` with empty values, plus obvious test placeholders.
- `.gitignore` covers `.env`, `.env.*`, `*.pem`, `*.key`, `data/` and `*.db`, at both the root and in `backend-node/`.
- The browser bundle holds only public values: the WhatsApp number, phone, email and the Google Form link. The Razorpay secret never leaves the server; the browser only gets the public key id.
- Every SQL query uses `?` parameters.
- Server-side validation (`src/validate.js`) trims input, strips control characters, enforces lengths and checks types.
- Admin:
  - scrypt password hashes with timing-safe checks;
  - signed HttpOnly, SameSite=Strict session cookie;
  - CSRF token on every change;
  - per-IP and per-account login lockout;
  - sessions revoked on logout.
- XSS:
  - The admin dashboard writes all data as text nodes, under a strict CSP.
  - The public site only builds HTML from fixed text or escaped values.
- Public users cannot read enquiries, bookings, unapproved reviews or admin data: `requireAdmin` guards all of `/api/admin/*`. Public reads are limited to active trips, open departures and approved reviews.
- Images:
  - WebP with 800 px and full-size variants (`srcset`);
  - `width`/`height` set;
  - `loading="lazy"` below the fold;
  - the hero image preloaded with `fetchpriority="high"`.
- The service worker caches the app shell, so repeat visits barely touch the network.

## Findings and fixes

### Medium

| # | Issue | File(s) | Fix applied |
|---|---|---|---|
| M1 | **No bot protection on public writes.** `POST /api/bookings`, `/api/reviews` and `/api/enquiries` had only a per-IP rate limit (20 an hour), so a botnet across many IPs could flood them. | `backend-node/src/app.js` | New `src/botcheck.js`. (1) Honeypot: a hidden `company` field; if it is filled, the server answers "OK" and stores nothing. (2) Cloudflare Turnstile, verified server-side, switched on by `TURNSTILE_SECRET_KEY`, failing closed. The client side is in `website/assets/js/live.js` (`turnstileSiteKey` in `config.js`), and the booking form has the honeypot input. |
| M2 | **Seat-hold squatting.** Each booking holds seats for 30 minutes before payment, with no cap per person, so one number or script could hold every seat on a departure. | `backend-node/src/app.js` | At most 3 unpaid holds per phone number (matched on the last 10 digits), configurable as `limits.holdsPerPhone`. |
| M3 | **"Price on request" trips leaked their prices.** `/api/trips` returned stored prices for every trip, and those trips could be booked through the API, though the website hides the Jibhi and Manali prices. | `backend-node/src/app.js`, `src/db.js` | New `trips.price_on_request` column (migrated automatically). The public API returns `null` prices for those trips and refuses online bookings. Admins set it with `PATCH /api/admin/trips/:id {"priceOnRequest": true}`. |
| M4 | **Read path took the write lock.** Every `GET /api/trips` ran `releaseExpired()` inside `BEGIN IMMEDIATE`, so under heavy traffic all reads queued behind each other on SQLite's single writer. | `backend-node/src/app.js` | Reads now release expired holds at most once every 15 s. Bookings still release first, and the server also does it every minute. |
| M5 | **No Content Security Policy on the public site.** GitHub Pages cannot send custom headers. | `website/index.html`, `privacy.html`, `404.html` | A CSP `<meta>` tag on each page: `default-src 'self'`, inline scripts allowed only by SHA-256 hash, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`. Only Razorpay and Turnstile are allowed as outside sources. Tested: no violations; theme, PDFs and the service worker work. |

### Low

| # | Issue | File(s) | Fix applied |
|---|---|---|---|
| L1 | The enquiry `contact` field took any text. | `src/app.js`, `src/validate.js` | It must now be a phone number or an email (`v.contact`). |
| L2 | A malformed `%`-escape in a cookie made `decodeURIComponent` throw, giving a 500 error. | `src/auth.js` | Bad cookies are skipped. |
| L3 | Admin lists stopped at 300 rows, with no way to see older ones. | `src/app.js` | Cursor paging, `?before=<id>`, on bookings, reviews and enquiries, with indexes added. Departures stay date-sorted and small. |
| L4 | The Node server sent no cache policy for photos and fonts. | `src/app.js` | Photos, fonts and icons: `public, max-age=604800`. HTML, CSS and JS: `no-cache` (cheap 304 revalidation, because file names are not fingerprinted). |
| L5 | `deploy/_headers` marked photos `immutable` for a year, though their names are not fingerprinted. A replaced photo would have stayed stale for up to a year. | `deploy/_headers` | Changed to 7 days. |
| L6 | Rate limits and login lockouts are held in memory. They reset on restart and are not shared if more than one server runs. | `src/auth.js`, `src/app.js` | Not changed: correct for the intended single-server setup. Run one instance, or move the counters to a shared store before scaling out. |
| L7 | GitHub Pages: no custom headers (HSTS, CSP header, `frame-ancestors`), and HTTPS is not yet enforced, because the www certificate is still pending. | Hosting | Owner action: tick **Enforce HTTPS** in GitHub Pages settings once the www certificate is issued. For full header control, Cloudflare Pages or Netlify can use `deploy/_headers` (free tiers). |
| L8 | `share-card.png` is 534 KB. It is only fetched by link previews (WhatsApp, X), never by visitors. | `website/assets/img/share-card.png` | Not changed: no image tools on this machine. A compressed JPEG of about 150 KB would do. |

## Before switching the backend on

1. Set `SESSION_SECRET` (32+ random characters) and `NODE_ENV=production`. Set `TRUST_PROXY=1` only behind a real proxy.
2. Mark the price-on-request trips (`jibhi`, and `manali` once added) with `priceOnRequest: true`.
3. For Turnstile, create a free widget in the Cloudflare dashboard. Put the **site key** in `website/assets/js/config.js` (`TRIPPY_API.turnstileSiteKey`) and the **secret key** in the server's `.env` (`TURNSTILE_SECRET_KEY`). Set both, or neither.
4. If the API runs on a different address from the website, add that origin to `connect-src` in the CSP meta of `index.html`.
5. **If you edit an inline `<script>` in `index.html`, `privacy.html` or `404.html`, re-compute its SHA-256 hash in that page's CSP**, or the browser will block it.
6. Run `npm test` in `backend-node/` (Node 22.13+). The new `test/hardening.test.js` covers M1–M3, L1–L3 and admin-only access. **These tests have not been run yet: this machine has no Node.js.**
