# Trippy Trail website: developer guide

A short map of the code for anyone joining the project. The live site is https://trippytrail.in.

## 1. Stack

- **Plain static site.** HTML, CSS and JavaScript with no framework, no bundler and no build step. Open the files and edit them.
- **Hosting.** GitHub Pages publishes the `website/` folder on every push to `update-nov-2026` (see `.github/workflows/pages.yml`).
- **PWA.** `sw.js` caches the site for offline use.
- **Backend.** `backend-node/` is a separate booking API. It is **not deployed**, and the site runs without it (see section 5).

## 2. Folder map

```
website/
  index.html              Home page: every section of the site
  privacy.html            Privacy Policy page
  terms.html              Terms & Conditions page
  404.html                Not-found page (styles inline)
  sw.js                   Service worker: CACHE version + list of files to precache
  manifest.webmanifest    PWA manifest
  assets/
    css/home/             Home page styles, one file per section (see below)
    css/privacy.css       Policy pages, base styles
    css/terms.css         Policy pages, main-site look (loaded after privacy.css)
    js/config.js          OWNER SETTINGS: contact numbers, departure dates, feature switches
    js/helpers.js         Small shared helpers (window.Trippy), used by every file in js/home/
    js/home/              Home page behaviour, one file per feature (see below)
    js/theme-scene.js     The ink-spill animation when the theme changes
    js/trust.js           Business details and trust notes (live-booking parts only)
    js/live.js            Live booking client (only runs when TRIPPY_API.enabled is true)
    js/privacy.js         Policy pages: progress bar, theme toggle, print
    js/pdf-libs.js        Third-party PDF libraries, loaded only when someone downloads an itinerary
    fonts/                DM Sans + Manrope (woff2 for the page, ttf for the PDF export)
    img/                  Photos (each has a full size and an -800 version for phones)
    icons/                Favicons and PWA icons
```

### Home page files

Each section of `index.html` has a style file in `css/home/` and one or more scripts in `js/home/`. Every file starts with a comment saying what it covers.

| Part of the page | Styles (`css/home/`) | Scripts (`js/home/`) |
|---|---|---|
| Colours, fonts, shared values | `tokens.css` | |
| Buttons, headings, pop-up frame | `base.css` | `pointer-effects.js` |
| Sky behind the page | `background.css` | `sky.js` |
| Header, menu, theme button | `header.css` | `menu.js`, `theme.js`, `scroll-effects.js` |
| Top of the page | `hero.css` | `hero.js`, `walkers.js` |
| Trip cards, how booking works | `trips.css` | `trips.js` (the trip data), `trip-list.js`, `departures.js` |
| Itineraries and PDF | `trip-details.css` | `trip-details.js`, `pdf.js` |
| Quick compare | `quick-compare.css` | `quick-compare.js`, `compare-trail.js` |
| Gallery | `gallery.css` | `gallery.js` |
| Reviews | `reviews.css` | `review-store.js` (saving), `review-carousel.js`, `reviews.js` |
| Instagram, Work with us | `stories.css` | |
| Questions | `faq.css` | `faq.js`, `policies.js` |
| Meet Mukul, contact | `contact.css` | `founder.js`, `contact.js` |
| Footer | `footer.css` | |
| Trip preview, plan-a-trip form | `dialogs.css` | `trip-dialogs.js` |
| Price estimate | `booking.css` | `booking.js`, `pricing.js` |
| Christmas and New Year looks | `festive.css` | `festive.js` |

`autoplay.js` is the shared timer behind the auto-scrolling cards. The scripts are plain `<script>` tags, loaded in the order listed at the end of `index.html`. A file shares things with later files through a `window.Trippy…` object, so keep that order.

## 3. Where to change common things

| I want to… | Edit |
|---|---|
| Change the phone, WhatsApp or email | `config.js` → `TRIPPY_CONTACT` |
| Add or change departure dates | `config.js` → `TRIPPY_DEPARTURES` (`"YYYY-MM-DD"`). An empty list means "ask for dates". |
| Change festive dates or greetings | `config.js` → `TRIPPY_FESTIVE`. Each look switches itself on and off by date. |
| Change trips, day-by-day plans or prices | `js/home/trips.js` |
| Change text on the home page | `index.html` |
| Change a colour | `css/home/tokens.css` (light theme first, dark theme below it) |
| Change styles | The file for that section in `css/home/` |
| Add a gallery photo | Add the image (full size + `-800`) to `assets/img/trips/`, then add it to `photos` in `js/home/gallery.js` |

## 4. Rules that keep the site working

1. **Bump the cache after every change.** In `website/sw.js`, raise `CACHE = 'trippy-trail-vNN'` by 1. Otherwise returning visitors keep the old files. If you add, rename or delete a page, stylesheet or script, update the `PRECACHE` list there too: one missing file stops offline use from installing.
2. **No new inline `<script>` in `index.html`.** The page has a Content-Security-Policy that only allows the existing inline scripts by hash. Put new code in a file in `js/home/`. If you must edit an inline script, recompute its SHA-256 hash in the CSP meta tag.
3. **Keep each section's styles together.** `tokens.css` and `base.css` load first, then the section files. Change the existing rule for a selector instead of adding a second one further down. Inside a file, normal rules come first, then the screen-size (`@media`) rules, then the animations.
4. **Brand colours.** Paper is off-white `#F6F7F3`, text is forest green `#1D4A35`, and every accent is the exact logo orange `#F26522`. Don't introduce other orange or red shades; error red `#A14B22` / `#B91C1C` is the only exception. Orange buttons use dark text `#0D2017` for contrast.
5. **Dark theme.** Use `html[data-theme="dark"] …` selectors. The theme is set before the page renders by the inline script in each page's `<head>`.
6. **Motion.** Every animation must stop for `prefers-reduced-motion`. Carousels pause on hover and focus, and when they are off-screen.
7. **No made-up facts** in site copy: no reviews, ratings, prices, dates or traveller counts that the owner hasn't confirmed.
8. **No counters.** The owner doesn't want visitors to see how many photos or trips there are.

## 5. Features that are switched off (kept on purpose, not dead code)

These are hidden on the live site but kept so they can come back without a rewrite:

| Feature | How it is switched off | Turn back on |
|---|---|---|
| Online payment (Razorpay) | `config.js` → `TRIPPY_PAYMENTS.enabled: false`, which adds `html.payments-off` | Set it to `true` |
| Live booking API (real seats, holds) | `config.js` → `TRIPPY_API.enabled: false` | Deploy `backend-node/`, then set it to `true` and fill in `base` |
| Reviews sent to the server, with Google sign-in | `#live-reviews` stays hidden while `TRIPPY_API.enabled` is `false`. Today's reviews are saved only in the visitor's own browser. | Deploy `backend-node/`, then follow "Google sign-in for reviews" in `HANDOFF.md` |
| Policy pop-ups (cancellation, refunds) | `.faq-policies` / `.footer-policies` are `hidden`; text says "Pending owner approval" | Add the owner's real terms in `js/home/policies.js` and un-hide them |

## 6. Run it locally

Any static file server works. From the repo root:

```
python -m http.server 8766 --directory website
```

Then open http://localhost:8766. Before testing changes, unregister the service worker and clear its caches (DevTools → Application), or you will see old files.

**Check before you push:**
- desktop (1280px), tablet (~820px) and phone (375px);
- light and dark theme;
- no horizontal scrolling;
- no console errors.

## 7. Deploy

Commit to `update-nov-2026` and push. GitHub Actions publishes `website/` in 1–3 minutes. To confirm the new version is live:

```
curl -s https://trippytrail.in/sw.js | grep trippy-trail-v
```
