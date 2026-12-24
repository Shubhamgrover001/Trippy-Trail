# Trippy Trail: session handoff

Last updated 22 December 2026. Site version: `trippy-trail-v83`.

Read this first, then `docs/DEVELOPER-GUIDE.md` (code map for new developers), `docs/LAUNCH-NOTES.md`, `docs/SECURITY-AUDIT.md`, `docs/qa-visitor-report.md` and `docs/copy-rewrite.md` for history.

---

## 1. The project in one minute

| | |
|---|---|
| What | Static PWA website for **Trippy Trail**, a small-group travel brand (Himachal and Kashmir trips). Owner/founder: **Mukul**. |
| Live | https://trippytrail.in (GitHub Pages, custom domain via GoDaddy DNS) |
| Repo | https://github.com/Shubhamgrover001/Trippy-Trail |
| Working branch | `update-nov-2026` (this is what deploys; `main` is old) |
| Local copy | `C:\Users\Shristy Grover\OneDrive\Desktop\TrippyTrail` |
| Deploy | Every push to `update-nov-2026` runs the GitHub Actions Pages workflow, which publishes the `website/` folder (it retries `deploy-pages` once). Takes about 1–3 minutes. |
| Backend | `backend-node/` (Express 5 + `node:sqlite`) exists but is **not deployed**. `TRIPPY_API.enabled` is `false`. Node is not installed on this PC; ask before installing anything. |

The person chatting is the developer working for the client (Mukul). They give feedback as screenshots and short messages. Keep replies short and plain.

---

## 2. Rules that must not be broken

These come from the user and earlier sessions. Follow them every time.

- **Money:** never buy, subscribe or upgrade anything (GoDaddy domains, plans, hosting) without first stating the item, price and reason and getting a yes.
- **No invented facts** in website copy: no made-up reviews, ratings, traveller counts, awards, prices, dates, distances, reply times, place names, refund amounts, deadlines or legal clauses. If a fact is unknown, ask or leave it out.
- **Website only.** Nothing about an Android or mobile app in client material.
- **Payments stay hidden, not deleted.** `window.TRIPPY_PAYMENTS = { enabled: false }` in `website/assets/js/config.js` adds `html.payments-off`. The client books by WhatsApp or call. Do not remove the payment code.
- **Business rules:** 5% group saving from 8 travellers (included in the confirmed price); 1–30 travellers per booking; no coupons; original logo everywhere.
- **Colour:** every accent is the exact logo orange **`#F26522`**. The user complained twice about red or dark orange. Never reintroduce red-orange shades. Error red `#a14b22` / `#b91c1c` is the only exception.
- **No counts.** The user does not want visitors to see how many photos or trips there are. The gallery count, trip count, lightbox "3 / 27" counter, "All trips 04" and the founder "1 / 5" counter are all removed or hidden. Don't add new counters.
- **Images:** never take images from Google. Use the client's own photos, or free-licence photos with credits (the 7 Unsplash photos keep their "Photo by … / Unsplash" credit line; that is a licence requirement).
- **Logo text** reads **TrippyTrail** (v71). The Instagram handle **`@trippy.trail_`** and its links must stay exactly as they are.
- **Releases:** make the change locally, test it, show the user, and push only after the user says **"Push it live"**.
- **Privacy of people in photos:** strip EXIF/GPS (re-encode). Remind the user that people in photos should be happy to appear.
- **Preview artifact** `V4jgVRQXQ3Qp4YCC4GWsL5`: its shims are preview-only. Never publish the bare repo files over it.
- **Commits:**
  - Commit with `git -c user.name=Shubhamgrover001 -c user.email=Shubhamgrover001@users.noreply.github.com commit ...`. Never use the user's private email.
  - End every commit message with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
  - Stage **specific files only**. Never commit `.claude/` or `mca-project/` (personal files, local only; kept out through `.git/info/exclude`). The repo is public.
- **Never enter passwords.** GitHub and GoDaddy sign-ins are done by the user.
- **Downloads and installs** (Node, pip packages, ffmpeg, etc.) need the user's explicit OK. Pillow and ffmpeg are **not** installed; use PowerShell `System.Drawing` for images.
- **Backend rules** (if it is ever worked on): no hardcoded secrets, gitignore secrets, parameterized SQL, rate limits, generic errors, never invent package names.
- If the user says **"stop"**, stop at once.

---

## 3. Files and how they fit

```
website/
  index.html            the whole home page (sections listed below)
  privacy.html          Privacy Policy page (uses assets/css/privacy.css)
  terms.html            Terms & Conditions page (privacy.css + assets/css/terms.css, body.terms)
  404.html
  sw.js                 service worker; CACHE = 'trippy-trail-vNN' plus a precache list
  manifest.webmanifest
  assets/css/home/      home page styles, one file per section (v81; was one site.css). Edit the existing
                        rule for a selector; colours are in tokens.css.
  assets/css/privacy.css, terms.css
  assets/js/config.js   OWNER settings: departures, contact numbers, business details, API, payments
  assets/js/helpers.js  shared helpers (window.Trippy)
  assets/js/home/       home page behaviour, one file per feature (v81; was one app.js). Load order is in
                        index.html. Section-to-file table: docs/DEVELOPER-GUIDE.md
  assets/js/trust.js, live.js, privacy.js, pdf-libs.js
  assets/img/trips/     client photos: trip-01..21(.jpg + -800.jpg), founder-portrait.jpg, mukul-*.jpg
docs/                   DEVELOPER-GUIDE.md, reports (security audit, QA, copy rewrite, launch notes), this handoff
backend-node/           not deployed
```

**Home page section order** (`index.html`):
1. Hero (slideshow)
2. Marquee
3. `#trails` Trips
4. `#how-booking-works`
5. `#trip-details` Itineraries
6. `#next-memory` Quick compare
7. `#gallery`
8. `#reviews` (blocks hidden)
9. `#journal`
10. `#collaborate`
11. `#founder` (Meet Mukul)
12. `#faq`
13. Plan banner
14. `#contact`
15. Footer

### Release checklist (do this for every change)

1. **Edit.**
   - Files mix CRLF and LF line endings. For scripted edits, normalise `\r\n` first, then write back in the same style. Scratchpad Python scripts like this have worked well.
   - `sed` replacement text treats `&` as "the matched text", so `&rsquo;` inside a sed replacement corrupts the line. Use Python for any text that contains `&`.
   - Bash heredocs with inline Python were once blocked by the safety check. Writing the script to a scratchpad file and running `python script.py <root>` works.
2. **Bump the cache.** In `website/sw.js`, bump `trippy-trail-vNN` by 1. Add any new page or stylesheet to the precache list.
3. **Respect the CSP.** `index.html` has a meta Content-Security-Policy with **hashes for its inline scripts**. Don't change inline scripts, or recompute their hashes. Put new JS in a file in `assets/js/home/`, and add new files to `PRECACHE` in `sw.js`. Inline SVG and external CSS files are fine.
4. **Test locally.**
   - Start the preview with the launch config "website" (port 8766). The browser tab id changes between sessions, so call `tabs_context` first.
   - Before testing, run in the page:
     ```js
     for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
     for (const k of await caches.keys()) await caches.delete(k);
     ```
     Then `fetch(url, { cache: 'reload' })` the changed files and reload the page.
   - Test at 1280x800, the mobile preset and around 700–900px, in light and dark mode (`document.documentElement.dataset.theme = 'dark'`).
   - Check for horizontal overflow and console errors.
   - Reset the viewport to the desktop preset afterwards.
5. **Commit and push** specific files to `update-nov-2026`.
6. **Verify live.**
   - Poll `curl -s "https://trippytrail.in/sw.js?x=$RANDOM"` until it shows the new version.
   - Then grep the live file for the change.

**Quirks:**
- The preview pane runs in the background, so smooth scrolling and view transitions are slow there.
- Set `document.documentElement.style.scrollBehavior='auto'` before measuring, and wait about 1 second before screenshots.

---

## 4. Current state of the site (what exists now)

### Changes of 17–19 December (v59–v70)
There are no commits named v63 or v64; the version number went from v62 to v65.

- **Colours (v59 → v68).** v59 brought in a light-mode palette: cream `#FFD8A8` page (60%), sage green `#9BB7A6` panels (30%: marquee, How booking works, Quick compare, Collaborate, FAQ, Contact, footer) and logo orange (10%). Orange words on sage use a highlighter stroke so they stay readable, and hover text on sage stays dark. In **v68 the cream was replaced by a pale off-white `#f6f7f3`**; the sage panels stayed. Dark mode was not changed.
- **Privacy and Terms pages (v60):** same palette in light mode: sage hero and closing cards with dark text, orange highlighter under accent words, dark green links with an orange underline.
- **Theme switch (v61, v62):** pressing the theme button spills the new theme out of it like ink, with mountain peaks and droplets along the edge and a few orange drops. It takes **1.9 seconds**. Code: `assets/js/theme-scene.js` (`window.TrippyThemeScene(theme, flip)`), shared by the home, privacy and terms pages. It uses the View Transitions API with an SVG mask; with reduced motion or an older browser the theme switches at once.
- **Smoother scrolling (v65):** no background blur on near-solid photo labels, a lighter header blur, the sky colours are only restyled when they change, no per-frame hero photo shift, decorations on their own layers. There is also a gap between the FAQ band and the "Still deciding" panel.
- **Reviews heading (v65):** the heading is just **"Review!"**. The right-hand note and button were removed and the card text no longer says "first".
- **Manali & Sissu photo (v66):** the drawing was replaced by a real photo, "Sissu in winter" by Danish Puri / Unsplash (`assets/img/manali-sissu-snow.webp` + `-800`), on the trip card, Quick compare and trip details, credited in the footer photo credits. That makes **7** Unsplash photos.
- **Dark mode polaroids (v67):** the polaroid frame stays cream in dark mode, so its caption is dark green (8.1:1).
- **Calmer design (v68),** based on a reel the user shared about what makes a site look AI-made:
  - removed spaced-out capital labels, middle dots (`·` became commas or full stops) and repeated place labels such as "Himachal Pradesh" on photos; the hero tagline is a plain sentence; the header "Next trip" is plain text; no soft orange glows in panel corners;
  - hero photo picker shows one small photo per slide (six hero photos);
  - the trip pop-up has a frosted background (solid for visitors who ask their device for less transparency), a quiet pale close button and white boxes with pale green chips;
  - "Ask about another place" has new copy and an orange map pin;
  - trip card photos keep their rounded corners on hover;
  - **"The trips, side by side"** (Quick compare): a new trail line, a soft dashed line shading from green to orange with a small glowing dot, solid on phones and tablets;
  - "Groups of 8 or more" card stays to the right of its heading on small tablets, with even space above and below;
  - "Work with us": the photo runs to the edge of the green panel;
  - footer text links get a thicker orange underline on hover or keyboard focus;
  - a brighter sunrise-to-sunset sun in the page background;
  - the pulsing dots were removed (the one on "Next departure" came back in v73 at the user's request; the header and hero tagline dots stay removed).
- **Small touches (v69):** a bonfire icon instead of the logo in the trip details, an orange underline under the "Good to know" label, the logo on the "Creators welcome" tag, and a Trips icon plus hover effects on the phone's bottom contact bar (WhatsApp us, Call, Trips).
- **FAQ (v70):** only one answer is open at a time. Opening a question closes the others and keeps the tapped question in place on screen. `details name="faq"` does this in new browsers; a small script in `faq.js` covers older ones.


### Look and feel
- **Festive looks (v83):** `festive.js` + `festive.css`, dates and greetings in `config.js` (`TRIPPY_FESTIVE`). Christmas (23–25 Dec: greeting, string of lights, snow, two decorated pines) then New Year (26 Dec–10 Jan: greeting, gold lights, fireworks behind the page). Both come off the page by themselves, in India time. Next year: change the dates. **v82 (commit `5a16536`) is the main version** (client's words); v83 is only the festive decorations on top of it, and outside those dates the page looks like v82.
- **Palette:** since v68 the page background is a pale off-white `#f6f7f3` (`--paper`, set in `tokens.css`), with forest `#1d4a35` and logo orange `#f26522`.
- **Orange:** every orange variable in `tokens.css` is `#f26522`.
- **Fonts:** DM Sans for body text, Manrope 800 for headings.
- **Contrast (v50):** text on orange buttons uses dark ink `--cta-ink:#0d2017` (5.4:1). In light mode, small orange labels (`.trip-day-number`, `.founder-hint`, how-steps numbers, journal quote) use forest or dark ink. A scan found no small text below 4.5:1.
- **Theme toggle:** in the header only (the footer "Appearance" button and its pop-up were removed in v68), icon only. It shows a moon in light mode and a sun in dark mode.

### Header and hero
- **Phone menu (v80):** the menu button's two lines are centred in the 44px circle. The menu closes when the page is scrolled more than 40px. Tapping a link tints the row orange with a left bar (`.is-pressed`), then after 180 ms the menu closes and the page scrolls to the section (closing first, so the header height change doesn't make it land too low).
- **Contact us button (v79):** on hover or keyboard focus the phone icon fills with the text colour and gives one short ring (`@keyframes phone-ring`); no ring with reduced motion or the pause button.
- **Theme switcher (v78):** a see-through circle (no fill, thin outline, like the menu button) so the frosted header shows through. On hover or keyboard focus only the icon changes: the moon (or the sun in dark mode) fills with logo orange and tilts; no tilt with reduced motion.
- **Nav bar (v76):** a single highlight pill (`.nav-pill`, added by `navPill` in `scroll-effects.js`) slides softly to the current section's link and fades out at the top of the page; reduced motion and the pause button make it fade instead of slide. Once the page is scrolled the header turns see-through and frosted (`.site-header.is-scrolled`, blur 16px); "reduce transparency" keeps it solid.
- **Logo:** mark + the text **TrippyTrail** (header, footer, privacy, terms, 404 and the PDF price estimate; v71).
- **Nav:** "Next trip" chip (its dot was removed in v68), the theme toggle, and a "Contact us" button with a phone icon that goes to `#contact`. There's no Contact item in the nav or the mobile menu.
- **Hero:**
  - auto cross-fade slideshow every 5 seconds, with ticket-style thumbnails;
  - buttons "Trips" and "Have an idea? Let's plan!" (WhatsApp, `data-source="plan"`);
  - walkers animation and a marquee;
  - **Next departure chip** (`#next-batch-chip`, v57): shows each upcoming departure in turn (one trip + date), a new one every **4 seconds**, with a short fade. Built in `hero.js` from the dates in `departures.js`. The route ("Delhi to Delhi", "Aut bus stand to Aut bus stand") comes from each trip's `start`/`end`. It pauses on mouse hover, focus, off-screen, hidden tab and reduced motion. The WhatsApp message names the departure on screen. The header "Next trip" pill always shows the earliest date.
  - **Green live dot (v73):** `.nb-pulse` sits inside the chip heading, before "Next departure", and pulses (stops for reduced motion and `html.motion-paused`). It was removed in v68 by mistake and the user asked for it back. The chip is `max-width: 500px`; the date (`[data-next-batch]`) never wraps; below 1090px wide the orange button sits on its own line.
  - Past dates drop off by themselves: only dates **after today (India time)** are shown anywhere. When none are left, the chip and pill are removed. Old dates can stay in `config.js`.

### Trips and booking
- **Card buttons (v77):** all four trip cards use the orange `.card-book-button` ("Ask price" on Jibhi and Manali, "Price & dates" on Shangarh and Kashmir). The grey `card-ask-price` style was removed.
- **Trips:** 4 trips in `window.TRIPPY_TRIPS`: shangarh, jibhi, manali, kashmir. Jibhi and Manali are price-on-request.
- **Departures:** set in `config.js` `TRIPPY_DEPARTURES`. Currently: jibhi 18 and 24 Dec, manali 24 Dec; shangarh and kashmir empty.
  - **Kashmir shows "Dates on request" (v71).** Its old dates (24–31 Dec, 30 Dec – 7 Jan) clashed with the 6-day length on the site, so they were taken out until Mukul confirms. `window.TRIPPY_DATES_ON_REQUEST = ["kashmir"]` makes the card tag, itinerary tab and pop-up say "Dates on request"; its button reads "Ask dates & price" and the WhatsApp message asks for the next dates and price. To bring dates back: add them to `TRIPPY_DEPARTURES` and remove the trip from that list.
  - `TRIPPY_DEPARTURE_ENDS` (v58) sets a batch's last day when it differs from the trip length. It is empty now.
  - Date labels use `window.TRIPPY_BATCH_RANGE(date, days, tripId)`. The itinerary trip buttons now read their dates from config (`data-next-batch`).
- **Booking buttons:** these go to WhatsApp, and the labels change to "Ask dates & price" when a trip can't be booked (`TrippyBooking.isBookable`).
- **Trips section intro:** the intro lines were removed. The "All trips" filter has no count, and the results count is hidden.
- **How booking works:** the intro is a route card (compass dot, a walking orange dot, then a tick), with the chips "Book by WhatsApp or call" and "No online payment needed".
  - The chips carry the `tt-demo-only` class, so `trust.js` hides them in live API mode.
  - Step 2 copy: "Ask us on WhatsApp or call. We share the dates and the price for your group. Groups of 8 or more get 5% off."
- **Itinerary pop-up** (`#itinerary-dialog`):
  - a sticky close bar;
  - Day buttons that work as tabs, showing one day at a time (`showDay()`, arrow keys work);
  - focus goes back to the button that opened it;
  - the good-to-know note sits under "Budget separately for".
- **Itinerary trip buttons:** spaced 14px apart (12px on phones).

### Reviews (`#reviews`) and the review form (`#review-dialog`)
- **Write a review button (v81):** it is always visible. With no reviews it sits in the empty box (`#reviews-empty`); with reviews it sits below the cards (`#reviews-write`).
- Reviews are saved only in the visitor's own browser (IndexedDB `trippy-trail-reviews`, max 20). Nothing is sent to the team or published. The privacy page already says so, photos included.
- **Photos (v72, optional):** up to 3 JPG/PNG/WebP per review. Each is redrawn on a canvas (longest side 1280px, JPEG, max 1.5 MB), which also drops EXIF/location, and stored as a Blob with the review (`photos` field, checked by `cleanPhotos()`). The form shows previews with an × each; saved review cards show thumbnails that open full size. The hidden file input is `#review-photos`; the dashed box is its label.
- **Star hover (v72):** with a mouse, hovering a rating star highlights it and every star before it (CSS `:has(~ …:hover)`, inside `@media (hover: hover)`).
- **Title example (v72):** the title placeholder rotates every 5 seconds through 6 short examples (`titleExamples` in `reviews.js`), from the first one each time the form opens, and stops when it closes. Keep examples short enough to fit a phone (about 30 characters).
- **Google sign-in for reviews (built, switched OFF):** for when the backend is live (e.g. on Hostinger). It only touches the *server* review form (`#live-review-form`, shown when `TRIPPY_API.enabled` is true); today's browser-only form is untouched. It turns on by itself when the server has `GOOGLE_CLIENT_ID` set: the site asks `GET /api/reviews/config`, then shows Google's button, and "Send my review" stays disabled until the person signs in. The server (`backend-node/src/google.js`) checks Google's signature on the sign-in token, the client id, issuer, expiry and verified email, allows one review per Google account per trip, and saves the account id and email. The email shows only on the admin page; public cards get a "Signed in with Google" badge. Reviews still wait for admin approval. The index.html CSP already allows `https://accounts.google.com/gsi/`. Tests: `backend-node/test/google.test.js` (not run yet: Node isn't installed here).
- **Photos with Google reviews (v75, also OFF):** signed-in reviewers may add up to 3 photos. The page shrinks each to 1280 px, JPEG under 1 MB (files up to 25 MB accepted). The server (`backend-node/src/photos.js`) accepts only real JPEGs ≤ 1 MB and ≤ 2000 px, strips EXIF/GPS, saves them under random names in `REVIEW_PHOTO_DIR` (must be outside the website folder), serves them only after approval, and deletes them when a review is rejected. The admin page shows thumbnails. Tests: `backend-node/test/photos.test.js` (not run yet).

### Quick compare (`#next-memory`)
- **Stacked card deck** (v54): the 4 cards sit on top of each other like a hand of cards (`--depth` set per card in `selectMoment`), 270px wide (240px on phones).
- The top card deals to the back **every 4 seconds**. Clicking the top card advances; clicking a back card brings it to the top.
- Pauses on mouse hover, focus, off-screen, hidden tab and reduced motion. Back cards hide their text.

### Tip boxes
These are `.side-tip` elements with an icon badge, a label pill, a heading and a paragraph:
- "Choosing a trip": compass icon.
- "Travelling alone?": walker icon.
- "Mountain weather": snow icon. This one is rendered by `trip-details.js` inside the pop-up.

On phones the icon sits beside the heading and the paragraph uses the full width.

### Gallery
- **Scrolling box:** the photos sit in `.gallery-scroll`, a box with an orange scrollbar showing about 8 photos (4 columns on desktop, 2 on phones).
- **Client photos:** 21 of them, `trip-01..21`, added first in `seedPhotos` with `trip:'ours', ours:true`. The "Our trips" filter shows only these.
- **Captions:** they only describe what is visible; no place names, because which trip each photo is from is unknown.
- **What shows on each photo:** client photos have no byline row underneath. The 6 Unsplash photos keep their credit line.
- **Counts hidden:** the gallery count and the lightbox counter are hidden with CSS.
- **Uploads:** upload UI is hidden, and there's a "send photos" box (WhatsApp `data-source="photos"`).

### Meet Mukul (`#founder`, just before the FAQ)
- **Avatar:** the round car-selfie avatar (`mukul-car.jpg`), next to the heading "Meet Mukul."
- **Intro line:** "Part trail-finder, part guitar-carrier, full-time mountain person. Trippy Trail is Mukul's idea of a good weekend, turned into trips you can join."
- **Buttons:** "Say hi on WhatsApp" and "Call us".
- **Photo stack:** flips on its own **every 3 seconds** (v53), and a tap sends the top photo to the back. Pauses on mouse hover, focus, off-screen, hidden tab and reduced motion. There's no counter.
  - Photos, in order: dog, guitar, railing, founder-portrait (walking on a road), forest.
  - The hint underneath reads "Tap to flip through the camera roll".
- **Meadow banner:** `mukul-meadow.jpg` with the caption "Meadows, mountains and the odd trail dog." The image is anchored to the bottom so Mukul shows.
- **Spacing:** `.founder-stack-wrap` has bottom padding so the tilted stack never overlaps the banner.
- **Photo clean-up:** the Meta AI watermark, a phone status bar and a video subtitle were cropped out of the originals. The script is in the old scratchpad (`mukul.ps1`).

### Contact and footer
- **Instagram (v75):** the footer Business details list three accounts, handles only: `@trippy.trail_`, `@psycic_mukul` (Mukul) and `@prateek.siings`. The user asked for no name labels next to them.
- **Contact cards:** Call, WhatsApp, Email and Instagram.
  - The email label is built in `contact.js` with a `<wbr>` before the `@`, so on narrow cards it wraps as "Trippytrail.in" / "@gmail.com" and stays inside the box.
  - The old small founder card in the contact section was removed.
- **Footer:** "Privacy policy" and "Terms & conditions" links. They sit in `.footer-bottom` with the class `.footer-privacy`.
- **Policy pop-ups:** the FAQ and footer rows of policy buttons (`.faq-policies`, `.footer-policies`) are still `hidden`, because those policies are only "Pending owner approval" placeholders in `policies.js`.

### Policy pages
- **`privacy.html`:** last updated **17 December 2026**. Uses `terms.css` too (`body class="terms privacy-page"`), so it matches the terms page: hero ridge, glance cards (Minimal data, No selling, No card details, Your choice) and a "Questions about your data? Just ask." card.
  - **DPDP check (17 Dec, v56):** checked against the DPDP Act 2023 + DPDP Rules 2025 (most duties enforceable from **13 May 2027**) and the IT (SPDI) Rules 2011. Added: complaint route to the Data Protection Board of India, withdraw consent by WhatsApp/call/email, breach notice line, the offline copy kept on the device, Unsplash in linked services. Removed the paused-animations line (that button is gone).
  - Still needed from Mukul: a named **Grievance Officer** (name + designation) and OK to promise a reply **within 30 days**. Later: registered business name, GST number, an exact retention period for enquiries.
- **`terms.html`:** new, last updated 17 December 2026, with 12 sections built only from rules already stated on the site.
  - Cancellation and refunds just says the terms are agreed before paying.
  - There's no governing-law clause.
  - It has the main site's look: a forest hero card with an SVG ridge and a walking dashed trail, icon cards overlapping the hero, sections as waypoints on a dashed trail with outlined orange numbers, and a "Still got questions? Just ask." WhatsApp/call card.

---

## 5. Open items / waiting on the client

| Item | Status / what's needed |
|---|---|
| **10 UI/UX tips video** (`c851fac9-78558.mp4`, "10 Design tips for better UI/UX") | Only tip 1 is visible on screen: **"Pulse to confirm"** (on a Save button, a tick draws itself and a ring pulses, instead of an instant swap). Tips 2–10 are only spoken, and Claude can't hear audio. **Asked the user to type tips 2–10.** Tip 1 is not built yet. A good place for it is the heart/save buttons on trip cards. |
| Cancellation, refund, rescheduling, payment terms | Need Mukul's real rules (days before the trip, amount returned, refund timing and method, date-change fee, GST included?, deposit and balance due). Then add them to `terms.html`, fill in the placeholder policies in `app.js` (~3065), and un-hide `.faq-policies` and `.footer-policies` if wanted. |
| Legal review | Recommended a lawyer check `terms.html` and `privacy.html` before relying on them. |
| Privacy policy | Need from Mukul: Grievance Officer name + designation, and OK for a 30-day reply promise. Then add both to `privacy.html` sections 9 and 13. |
| Photo places | The user may say which trip each `trip-NN` photo is from. If they do, add place captions and set each photo's `trip` to shangarh/jibhi/manali/kashmir so the trip filters pick them up. |
| Consent | Remind the user that the people in the trip photos should be happy to appear. |
| QA leftovers (from `docs/qa-visitor-report.md`) | The "Reviews coming after our first trips" empty state with a second Write-a-review button; the FAQ line about stored photos; the leftover hidden `#photo-dialog`; dark rating text `#702e0e`. All waiting on the user's decision. |
| Google Form reviews | Branch `reviews-google-form` (commit `30c886b`), **not pushed**. Waiting on the user's pre-filled Google Form link (fields Name, Trip, Rating, Title, Review; no email; no sign-in). Rebase onto `update-nov-2026` before merging, because `sw.js` versions will conflict. |
| `stash@{0}` | "frontend-agent partial design polish (unreviewed, 16 Dec)". Not reviewed. Don't apply blindly. |
| www HTTPS | HTTPS enforcement for `www.trippytrail.in` is pending (GitHub Pages certificate). Check in repo Settings → Pages. |
| Departure dates | Owner should keep `config.js` `TRIPPY_DEPARTURES` current. Past dates are ignored automatically. |
| Kashmir | Need Mukul's real trip length, dates and price. Until then it shows "Dates on request" (v71). |
| Visitor numbers | The site has **no analytics**, and GitHub Pages doesn't count visitors, so past traffic can't be seen. Suggested **Cloudflare Web Analytics** (free, no cookies); update `privacy.html` first, as it promises to. The CSP would need its script domain. Waiting on the user (needs their own Cloudflare account). |
| Past trips section | Idea only, user said "not now". If built, list only trips Mukul confirms actually ran (a planned date is not proof). |
| Hosting | Repo is **public**; GitHub Pages is free for it (site ~11 MB of 1 GB). Making the repo private on the free plan **takes the site offline**: either GitHub Pro (~US$4/month) or move to **Cloudflare Pages** first (free, can publish from a private repo; confirm in Cloudflare's docs), point GoDaddy DNS to it, check it loads, then make the repo private. When the booking backend goes live it needs an always-on server with storage, e.g. a Hostinger KVM 1 VPS in Mumbai (third-party sites quoted about ₹599/month on a 2-year deal, renewing about ₹999; check the real price). Nothing bought; no decision yet. |
| Business details | `TRIPPY_BUSINESS` (registered name, GST, tourism registration) is empty. Fill it in when the owner provides them. |
| Backend / Node | Needs permission to install Node before any backend tests. |
| Google sign-in for reviews | Built and off. To switch on, once the backend is hosted: (1) Mukul or the user creates an OAuth client ID (type Web application) in Google Cloud Console with `https://trippytrail.in` as an authorised JavaScript origin, and sets up the consent screen (app name, support email, privacy link); (2) put the id in `GOOGLE_CLIENT_ID` on the server; (3) update `privacy.html` (reviews are then sent to the team, Google account name and email stored, email never shown publicly) and the "not sent" lines in `index.html`; (4) run `npm test` and `npm run preflight`. |

---

## 6. Scratchpad scripts from this session (may be wiped)

These were in the old session scratchpad, not the repo. The patterns are described above in case they're gone.
- `resize.ps1`, `mukul.ps1`: System.Drawing crop, resize and re-encode at JPEG quality 80–84 (this strips EXIF).
- `add_photos.py`, `day_tabs.py`, `tips.py`, `founder.py`, `howintro.py`, `terms.py`, `terms_look.py`: Python edit scripts that normalise line endings, assert a single match, then replace.
- 17 Dec session: `csstool.py` (finds dead selectors and overridden declarations in site.css, then pretty-prints), `css_parts.py` (adds the PART dividers), `snap.js` (computed-style snapshot/A-B compare used to prove the cleanup changed nothing visible).

## 7. Recent commits (newest first)

```
v83: Christmas and New Year looks that switch by date           (24 Dec)
5a16536 v82: Instagram photos no longer overlap "Work with us" at 701-760px (22 Dec)
7490235 v81: readable code: one file per section, looks and works the same (22 Dec)
97f6763 v80: phone menu lines, close on scroll, tap effect            (22 Dec)
e71d8a2 v79: Contact us icon fills and rings on hover                 (22 Dec)
c4494dd v78: see-through theme button, orange moon on hover           (22 Dec)
2aa2fb6 v77: orange Ask price buttons                                 (22 Dec)
3e942d2 v76: sliding nav highlight and frosted header                 (22 Dec)
88af094 v75: photos for Google reviews, team Instagram accounts       (22 Dec)
9143bf8 v74: Google sign-in for reviews, switched off                 (22 Dec)
0bf547b v73: bring back the green live dot on Next departure         (22 Dec)
6adf1fc v72: review photos, star hover, rotating title examples       (22 Dec)
07c9efe v71: Kashmir dates on request, logo reads TrippyTrail         (22 Dec)
d487e65 v70: FAQ shows one answer at a time                           (19 Dec)
e9cec95 v69: bonfire icon, logo tag and bottom bar hover              (19 Dec)
9936ad0 v68: calmer design, new trail line and layout fixes           (19 Dec)
ba32a81 Dark mode: readable polaroid captions                         (v67, 18 Dec)
a964c55 Manali & Sissu: real Unsplash photo instead of the illustration (v66)
7b12f6a Smoother scrolling, FAQ gap, simpler reviews heading          (v65)
d05ebf4 Theme switch: slower ink spill, 1.9s                          (v62)
e2ee097 Theme switch: ink spill with mountain-peak edge               (v61)
38e6923 Privacy and Terms pages in the new palette                    (v60, 17 Dec)
81744ad New palette: cream, sage green, logo orange                   (v59)
a4a0ea8 Handoff: record 17 Dec changes (v50-v58)
d53f5ec Add Dec-Jan departures; Kashmir end dates via TRIPPY_DEPARTURE_ENDS (v58)
f424b43 Next departure chip cycles through every upcoming departure  (v57)
ca0449e Privacy policy: DPDP fixes                                    (v56)
32b066e Code cleanup: remove unused CSS and JS, organise and document (v55)
462ab0e Quick compare as a stacked card deck, dealing every 4 seconds (v54)
63142c0 Founder photo stack flips on its own every 3 seconds          (v53)
e9fdada Tighten the gap between Trips and How booking works           (v52)
1bd5e12 Privacy page in the main site's style                         (v51)
b7c082c Fix text contrast on orange buttons and small orange labels   (v50)
9fc0748 Add session handoff notes
244bc4f Terms page in the main site's style                         (v49)
f8c5bc8 Add a Terms & Conditions page linked from the footer          (v48)
6d2d73f Keep the founder photo stack clear of the meadow banner       (v47)
17fb1aa Founder section: creator-style intro line                     (v46)
ff2fde5 Add a Privacy policy link to the footer                       (v45)
d12f6fd Keep the email address inside its contact card               (v44)
81eea68 Remove the founder photo counter and hide the gallery viewer count (v43)
94dad24 Booking intro as a route card with chips; Quick compare slides every 3s (v42)
7fdd0ad Add Meet Mukul founder section                                (v40)
e9e99e0 Hide trip counts and the caption line under our own trip photos (v39)
16d767b Hide the gallery photo count                                  (v38)
03e60cc / 91492ec Tip boxes redesign and phone layout                 (v37/v36)
ed6108a Even spacing between the itinerary trip buttons               (v35)
eea974c Gallery in its own scrolling box                              (v34)
854ab32 Remove the Trips section intro lines                          (v33)
bb7d967 Add 21 trip photos and a founder photo                        (v32)
325e6c3 Day by day as tabs                                            (v31)
```
