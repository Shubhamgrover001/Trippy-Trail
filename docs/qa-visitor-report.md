# Trippy Trail: QA visitor report

- **Site tested:** https://trippytrail.in (live, service worker cache `trippy-trail-v19`)
- **Date:** 16 Dec 2026
- **Method:** A first-time visitor walkthrough in the built-in browser. Service workers and caches were cleared first. Every section was clicked through, and DOM, CSS and JS checks were run in the page. The live `index.html`, `site.css`, `app.js`, `config.js` and `sw.js` were also fetched and read.
- **Widths tested:** 320, 375, 768, 1024, 1440 (viewport reset to desktop at the end)
- **Themes tested:** light (default) and dark
- **Safety:** No WhatsApp, tel:, mailto: or Instagram link was opened. Hrefs and pre-filled text were read from the DOM, and `window.open` and link clicks were intercepted. No Google Form was opened or submitted. Both PDF downloads were intercepted with `HTMLAnchorElement.click` stubbed, so no file was saved. The only data entered was "Test Visitor". A test review was saved locally and then removed. Theme was set back to light and the shortlist was emptied.
- **Note on one test step:** For the receipt and estimate PDF (BUG C-01), test dates were injected into `window.TRIPPY_DEPARTURES` **in page memory only**. Without them the receipt cannot be reached at all. No project file was changed.

## Summary

| Severity | Count |
|---|---|
| Critical | 1 |
| High | 7 |
| Medium | 14 |
| Low | 27 |
| **Total** | **49** |

Things that were tested and **work correctly**:
- trip filter chips and their counts after a click;
- the shortlist heart, the Saved filter and the empty state;
- trip-details tabs and the day accordions;
- the itinerary PDF (`Trippy_Trail_kashmir_Itinerary.pdf`, about 22 KB, application/pdf);
- the "Ask price" WhatsApp text for Jibhi and Manali;
- the gallery filters and the lightbox (arrows, Esc, focus trap with `:modal`, focus return);
- the review dialog (validation, save, remove and undo);
- the plan/enquiry dialog (validation, message build, Esc, focus return);
- the FAQ accordions and the policy dialogs;
- the mobile menu (open, Esc, `aria-expanded`, links close the menu and land below the sticky header);
- the motion pause toggle (`aria-pressed`, remembered);
- the skip link;
- no horizontal page scroll at any width;
- the 404 page (real HTTP 404, themed);
- the privacy page;
- every same-origin image, CSS and JS file returned 200;
- every `#anchor` target exists.

---

## Critical

### C-01: The estimate and booking flow is a dead end for all four trips
- **Section:** Trip cards "Price & dates", trip details "Build my trip estimate" / "Explore sample pricing", the "Make it a plan" dialog
- **Width / theme:** All / both
- **Steps:**
  1. Click **Price & dates** on Shangarh (or on Kashmir).
  2. Choose Standard or Comfort and set 8 travellers.
  3. Click **See my estimate**.
- **Expected:** Step 02 "Your estimate" appears with the receipt, WhatsApp/Call and "Download my estimate (PDF)".
- **Actual:**
  - The Departure date select is disabled ("Dates announced soon"), but the field is still required. The form shows "No departures are scheduled for this trip yet. Message us on WhatsApp…" and never moves forward.
  - Jibhi and Manali are price-on-request, so `openBooking()` silently swaps them to Shangarh. `#booking-destination` only lists Shangarh and Kashmir.
  - So **no trip can reach the estimate, the receipt or the estimate PDF**. "How booking works" step 2 ("See your estimate") can never happen.
  - The error tells the visitor to "Message us on WhatsApp", but every WhatsApp/Call link in the dialog is hidden until the receipt step. The visitor has to close the dialog to find one.
- **Likely cause:**
  - `assets/js/config.js` → `TRIPPY_DEPARTURES = { shangarh: [], jibhi: ["2026-12-24"], manali: ["2026-12-24"], kashmir: [] }`.
  - `app.js` around line 1116 blocks submit whenever `#booking-date` is empty or disabled.
  - `openBooking()` around line 1045 forces price-on-request trips to Shangarh.
- **Fix options:** Either allow "Flexible / dates to be confirmed" when no dates exist, or show WhatsApp/Call buttons inline with the error. Also add the real Shangarh/Kashmir dates.

---

## High

### H-01: The hero scene buttons change the text but never the photo
- **Section:** Hero, scene picker (01 Shangarh / 02 Jibhi / 03 Kashmir)
- **Width / theme:** All / both
- **Steps:** Click **01 Shangarh** or **03 Kashmir**.
- **Expected:** The hero photo changes to Shangarh meadows or Kashmir.
- **Actual:**
  - The ticket text, region, counter and alt text all change, but the Jibhi photo stays.
  - The `<img>` gets `src="shangarh-green-meadows.webp"`, but `srcset` still says `jibhi-mist-hills-hero-800.webp 800w, jibhi-mist-hills-hero.webp 1800w`, so the browser keeps showing the Jibhi image.
  - Screen readers now hear "Green Shangarh meadows…" over a Jibhi photo.
- **Likely cause:** `app.js` `setScene()` around lines 2440–2450 sets `image.src` only. It should also update or remove `srcset` (and `sizes`).

### H-02: Visitors can see "demo" and preview tooling
- **Section:** Estimate receipt, estimate PDF, footer, review dialog
- **Width / theme:** All / both
- **Steps:**
  1. Reach the receipt (see C-01). It shows **Estimate reference `DEMO-20261216-QE6HV`**.
  2. The PDF file name is `Trippy_Trail_shangarh_Estimate_DEMO-20261216-QE6HV.pdf`.
  3. In the footer, click **Try photos in the layout**. A dialog opens: "MAKE THE PREVIEW YOUR OWN… Add original photos from your device to see them in this design… Refreshing the page restores the web-sourced destination photos."
  4. The review dialog says "Try the review form."
- **Expected:** No demo, preview or "this design" wording on a live business site.
- **Actual:** As above. This is exactly the "made by an agent / unfinished" feel the owner wants to avoid.
- **Likely cause:**
  - `app.js` line 1208: `demoReference = \`DEMO-…\``.
  - The footer `Try photos in the layout` button and `#photo-dialog` in `index.html`.
  - The `#review-dialog` intro copy.

### H-03: The Policies block and policy dialogs are publicly marked as unapproved placeholders
- **Section:** FAQ → Policies, footer policy links
- **Width / theme:** All / both
- **Steps:** In the FAQ, read the Policies list, then click **Cancellation and refunds**.
- **Expected:** Real terms, or no link at all.
- **Actual:**
  - The list heading says "Not yet approved by the team. Each one lists what it will cover."
  - The dialog is badged "PENDING OWNER APPROVAL" and says "Placeholder only. The owner's approved wording will replace this page. No terms are being offered yet."
  - The FAQ answer "What is your cancellation and refund policy?" says "The team has not approved one yet, so none is published."
  - This damages trust right at the moment someone is deciding to pay.
- **Likely cause:** The policy dialog content in `app.js` (the policy module around line 2940) and the FAQ copy in `index.html`.

### H-04: The Reviews section is empty and "Coming soon", and a visitor's own local review becomes the site's "Traveller rating"
- **Section:** #reviews
- **Width / theme:** All / both
- **Steps:**
  1. Scroll to Reviews. It shows "COMING SOON", "— / 5", "Reviews open after our first trips" and "Our first batch leaves soon."
  2. Click **Write a review**, then save a 4-star review.
- **Expected:** Either real reviews, or the section is hidden until there are some.
- **Actual:**
  - The headline score changes to **"4.0 / 5 Traveller rating · 1 review in this browser"**. The visitor's own unsent review is shown as the brand's rating.
  - The section also tells visitors no trip has ever run, while asking "Travelled with us? Tell us how it went."
  - The `#live-reviews` section is `hidden`, so a large "coming soon" block is all there is.
- **Likely cause:** `index.html` around line 555 (`.reviews-demo-note`) and the review summary rendering in `app.js`.

### H-05: Photos and copy openly say the imagery is not real
- **Section:** Trip cards, hero, trip details, journal, FAQ
- **Width / theme:** All / both
- **Steps:** Look at the cards, trip details and FAQ.
- **Actual:**
  - Every image carries a "Destination photo" or "Illustration" badge.
  - The Manali & Sissu card is a flat vector illustration with an orange sun, not a photo.
  - The Kashmir card, hero scene and detail photo is Gadsar Lake, with the caption "Kashmir inspiration · Gadsar Lake is not on this route".
  - The FAQ says "Not yet. They are web photographs… Original Trippy Trail photos will replace them when they are supplied." That is an internal to-do note.
  - Journal tiles of Unsplash photos link to the brand Instagram, which implies they are the brand's own photos.
- **Expected:** Real or on-route photos, with no to-do wording.
- **Likely cause:** `.photo-status` badges, `TRIPPY_TRIPS.kashmir.imageCaption`, the FAQ copy in `index.html`, and `assets/img/manali-sissu-illustration.svg`.

### H-06: The floating "Chat with us" button covers the hero "03 Kashmir" button
- **Section:** Hero scene picker and floating WhatsApp button (`.wa-fab`)
- **Width / theme:** 1024×768 (desktop/tablet heights) / both
- **Steps:** Load the page at 1024×768 without scrolling.
- **Expected:** All scene buttons can be clicked.
- **Actual:** The FAB (848–996 × 694–748) sits completely on top of **03 Kashmir** (827–975 × 702–742). A click lands on WhatsApp instead.
- **Likely cause:** `.wa-fab{position:fixed;right:18px;bottom:20px;z-index:55}` with no bottom spacing reserved for the hero picker on short viewports.

### H-07: The hero ticket card covers "Find your outside." on tablet and phone
- **Section:** Hero visual
- **Width / theme:** 320, 375, 768 / both
- **Steps:** Scroll to the hero image on a phone or at 768 px.
- **Expected:** The caption "Find your / outside." is readable.
- **Actual:**
  - The "YOUR NEXT CHAPTER" ticket (11–284 × 365–498 at 375) overlaps the caption (209–330 × 428–497). Only "…your" and "…ide." show.
  - The ticket also covers the "Destination photo" label at 1024.
- **Likely cause:** `.hero-ticket` (`position:absolute; left:-…; bottom:118–125px`) overrides at the 980/700/360 breakpoints, against `.hero-image-caption`.

---

## Medium

### M-01: The results count says "3 places to start" while 4 trips are shown
- **Section:** #trails
- **Width / theme:** ≥701 px (visible); below that it is screen-reader only / both
- **Steps:** Load the page and look at the right side of the filter row.
- **Expected:** "4 escapes to explore".
- **Actual:** "3 places to start" until a filter is clicked. Then it becomes "4 escapes to explore".
- **Likely cause:** Static text in `index.html` line 414 (`#results-count`), and `applyFilter()` is not called on load.

### M-02: The WhatsApp message built from the receipt is garbled and incomplete
- **Section:** Estimate receipt → "WhatsApp us"
- **Width / theme:** All / both
- **Steps:** Reach the receipt (Shangarh, Comfort, 8, 10 Jan), then read the WhatsApp href.
- **Actual:** "…My estimate (Shangarh · 3 days · 2 nights, **arrival 10 Jan 2027 · preferred departure**, 8 travellers · Comfort): please confirm…"
  - "arrival … preferred departure" contradicts itself.
  - The estimated total (₹64,592), the reference and the lead name are all missing, so the team has to ask again.
- **Likely cause:** `app.js` `message()` around line 2990 joins `#receipt-date` text, which already contains "· preferred departure".

### M-03: The per-person price shows paise (₹5,699.03)
- **Section:** Estimate summary
- **Width / theme:** All / both
- **Steps:** Shangarh, Standard, 30 travellers.
- **Actual:** "₹1,70,971 · ₹5,699.03 per person". Everywhere else uses whole rupees. The saving is also rounded up (₹8,998.50 → ₹8,999).
- **Likely cause:** The per-person figure is total ÷ people with no rounding. The discount is rounded separately.

### M-04: "03 Kashmir" in the scene picker runs off-screen at 320 px
- **Section:** Hero scene picker
- **Width / theme:** 320 / both
- **Actual:** The Kashmir button's right edge is at 325 px in a 320 px viewport (the picker ends at 304), so the text is clipped to "Kashmi".
- **Likely cause:** `.scene-picker button{white-space:nowrap; flex:1}`, and the long "Jibhi, Shoja & Tirthan" label forces the overflow.

### M-05: Manali & Sissu is missing from the hero scenes and the gallery
- **Section:** Hero scene picker, gallery filters
- **Width / theme:** All / both
- **Actual:**
  - The hero has 3 scenes (counter "0x / 03") for 4 trips. Manali is left out, even though it is one of the two next departures.
  - The gallery has no Manali filter and no Manali photo, yet the gallery upload form and review form both list Manali.
- **Likely cause:** `scenes` object in `app.js` line 2430; the gallery data.

### M-06: The date error is not focused or announced when the date select is disabled
- **Section:** Estimate dialog
- **Width / theme:** All
- **Steps:** Shangarh → See my estimate.
- **Actual:** `dateField.focus()` on a disabled select does nothing. Focus stays on the dialog title (`#booking-title`), so keyboard and screen-reader users get no feedback.
- **Likely cause:** `app.js` around lines 1118–1124.

### M-07: "Small-group trips from Delhi" conflicts with the actual start points
- **Section:** Hero tagline, trip details, estimate
- **Width / theme:** All
- **Actual:** Shangarh is "Aut bus stand → Aut bus stand" and Kashmir starts at "Srinagar airport". Only Jibhi and Manali are Delhi to Delhi.
- **Fix:** Say "from Delhi / Aut / Srinagar", or explain the start point on each card.

### M-08: The FAQ refers to things that don't exist
- **Section:** FAQ
- **Actual:**
  - "Use **'Plan an escape'** and fill in the short form". No control has that label; the real ones are "Let's plan something" and "Plan your own trail".
  - "How hard are the walks? … the trip details describe the level". No trip shows a difficulty or fitness level, apart from one line inside the Jibhi day 3 copy.
  - "credits in the footer". The credits list lives in the gallery and footer `<details>`, which is acceptable, but the wording is inconsistent.
- **Likely cause:** FAQ copy in `index.html` around line 624.

### M-09: The privacy page contradicts how the site works
- **Section:** /privacy.html
- **Actual:**
  - "Reviews and photos you choose to share… any photos you upload" and "To publish reviews and photos you chose to share". Reviews and photos never leave the browser.
  - The trip list ("Shangarh, Jibhi & Shoja and Kashmir") leaves out Manali.
  - The "Safe payments" card is irrelevant while payments are off.
- **Likely cause:** `privacy.html` copy.

### M-10: The "Where's your head at?" finder is misaligned at 768 px
- **Section:** #trail-finder
- **Width / theme:** 768 / both
- **Actual:** The eyebrow "A CHANGE OF SCENE STARTS HERE" sits on the left and the heading "Where's your head at?" is pushed to the far right on the same row. They read as two unrelated labels.

### M-11: There is no "Contact" item in the desktop nav or the mobile menu
- **Section:** Header
- **Width / theme:** All
- **Actual:** The nav has Explore trips / Itineraries / Gallery / Reviews / Collaborate / FAQ, and the mobile menu adds WhatsApp. There is no way to jump to #contact (phone, email). The privacy page header does have a Contact link.

### M-12: The disabled date select looks enabled
- **Section:** Estimate dialog
- **Width / theme:** All / both (most obvious in dark)
- **Actual:** The "Dates announced soon" select has the same border, background and chevron as active fields. Visitors keep trying to open it.

### M-13: The plan dialog has no on-page error for an invalid traveller count
- **Section:** "Let's plan something" dialog
- **Steps:** Enter 0, 31, letters or leave it blank, then click **Create my enquiry**.
- **Actual:** Only the native browser bubble appears. Nothing is rendered on the page, and the booking dialog code itself notes those bubbles are hidden in some embedded views. The estimate dialog, by contrast, shows inline errors.

### M-14: The hero "Next departure" chip and the header pill are inconsistent and partly missing
- **Section:** Header / hero
- **Width / theme:** 981–1180 px and all mobile widths
- **Actual:**
  - The header "Next batch 24–28 Dec" pill is hidden at ≤1180 px (`@media(max-width:1190px){.demo-tag{display:none}}`). At 1024 there is no pill at all.
  - On desktop the pill is a plain `<span>`. It looks like a button but does nothing.
  - The chip says "Jibhi–Tirthan & Manali–Sissu" while every other place says "Jibhi, Shoja & Tirthan" / "Manali & Sissu".

---

## Low

| ID | Section | Width / theme | Issue (steps → actual) | Likely cause |
|---|---|---|---|---|
| L-01 | Estimate summary | All | Enter 0, 31 or blank travellers. The total shows "—" but the panel still shows "Group saving 0% · ₹0". | quote render in `app.js` |
| L-02 | Plan dialog → Copy message | All | When the clipboard API is unavailable, the toast says "…Use Ctrl+C… **then open Instagram**", even though the visitor pressed Copy, not Instagram. | `app.js` line 473 |
| L-03 | Hero next-departure chip | All | The WhatsApp prefill reads "…We are **__** people. Please share…". A raw blank placeholder gets sent. | `app.js` line 2995 |
| L-04 | Trip cards / details | All | The wording varies: card label "SNOW & VIEWS" vs filter "Wide-open views"; "From / person · indicative" vs "Sample range · per person"; buttons "Price & dates" vs "Ask price" vs "Explore sample pricing" vs "Build my trip estimate". "Sample" reads as demo. | copy |
| L-05 | Trip filter | All | After the hero finder (Shangarh + Forest), the count reads "0 escapes for Shangarh to explore". Awkward, and the active destination filter is not shown as a chip, so the visitor can't see why cards vanished. | `applyFilter()` |
| L-06 | Page top | All | Three progress bars are stacked: the static `.scroll-progress` (index.html line 253), a second `.scroll-progress` created by JS (`app.js` around line 3062), and `#reading-progress`. | duplicate code |
| L-07 | Marquee strip | All | The pause button sits on top of the scrolling words (e.g. "COME E ⏸"). | `.trail-strip #motion-toggle` |
| L-08 | Mobile contact bar | 320 | "WhatsApp us" wraps onto two lines ("WhatsApp / us"). | `.mobile-contact-bar` |
| L-09 | Decorative sun/glow | Light, all | The orange blurred sun drifts behind headings ("No surprises.", "starts with the details.", "Your kind of"), lowering contrast. | `#sky-layer` / pseudo-element |
| L-10 | Hero / reveal | All | On load the headline stays blurred and invisible for about 1–2 s. Jumping to a section via the nav briefly shows an empty area before `[data-reveal]` fades in. | intro and reveal animations |
| L-11 | Hero h1 | Screen reader | The accessible name is "GOOD VIBES.GREATTRAILS." with no space or `aria-label`. | `index.html` hero h1 |
| L-12 | Hero | All | "One step closer →" under the illustration has an arrow but is a plain `<span>`. It looks like a link. | hero markup |
| L-13 | Review dialog | All | On open, a heavy teal focus outline is drawn around the heading (`h2 tabindex=-1`), with an odd notch shape. The "stays in this browser" note is orange, so it looks like an error. | `#review-dialog-title:focus` |
| L-14 | Trip details | All | Unicode glyphs ☾ / ☀ / ↗ are used as icons for Stay / Table / Start. They look like placeholders and don't match the SVG icon set. | `app.js` trip detail template |
| L-15 | Tap targets | ≤768 | Photo-credit links are 14 px tall. Trip-detail tabs are 27 px tall at 768. Both are below the 44 px guidance. | CSS |
| L-16 | Receipt | All | "Discuss this trip with Trippy Trail ↗" opens Instagram. The label suggests WhatsApp or a chat. | receipt markup |
| L-17 | Gallery | Screen reader | The button label has double punctuation: "View photo: A little room to breathe., Jibhi…". | gallery `aria-label` builder |
| L-18 | Footer / contact | All | The email is shown as "Trippytrail.in@gmail.com" (capital T, Gmail domain). Business details show only "Trading name". No registered name, GST or tourism registration appears, and there is no © year. | `config.js` `TRIPPY_BUSINESS` empty |
| L-19 | PDFs | All | The file names use the lowercase internal key: `Trippy_Trail_shangarh_Estimate_…`, `Trippy_Trail_kashmir_Itinerary.pdf`. | PDF builder |
| L-20 | Copy | All | "Let's create" uses a straight apostrophe where the rest of the site uses curly ones. One credit is in caps ("ASHISH RASTOGI"). | copy |
| L-21 | Console | All | Every load logs `Failed to register a ServiceWorker… An unknown error occurred when fetching the script`. `sw.js` and every precache URL return 200, so this is probably the embedded test browser. **Verify in normal Chrome.** The error is swallowed by `.catch(()=>{})`. | `index.html` line 996 |
| L-22 | Plan dialog result | All | The textarea gets focus scrolled to the bottom, so the start of the message is hidden. "When: Flexible dates" plus "Preferred dates: 12-15 Jan" contradict each other. "Please share your… **actual** itinerary" implies the site itinerary isn't real. | enquiry builder |
| L-23 | 404 page | All | It has no WhatsApp or contact option. Buttons use weight 600, but only DM Sans 400 is loaded, so the bold is faked. | `404.html` |
| L-24 | Collaborate | All | "Creators & influencers / Photographers & filmmakers / Travel storytellers" look like buttons but are static. The only action opens Google Forms in a new tab; the wording does say so. | `.collaboration-section` |
| L-25 | Plan dialog actions | 1440 | The four buttons are cramped and wrap ("Send on / WhatsApp", "Copy / message"). | dialog action grid |
| L-26 | Estimate dialog | ≤700 | On phones the total ("₹11,998") is shown above the form before anything is chosen. The real inputs start below the fold. | booking layout |
| L-27 | Theme | All | The Theme button opens a full modal (Light / Dark / System + Done) for a simple toggle. In testing, the first "Done" click right after choosing a theme didn't close it (view transition in progress), and the second did. Footer "Appearance" repeats the control. | theme dialog |

---

## Notes per width

- **320:**
  - no page overflow (`scrollWidth` 320);
  - issues M-04 (Kashmir clipped), H-07, L-07 and L-08.
- **375:**
  - no page overflow;
  - the bottom bar doesn't hide footer content (padding is correct);
  - issue H-07;
  - the mobile menu works.
- **768:**
  - no page overflow;
  - the FAB is shown and the bottom bar is hidden;
  - issues H-07 and M-10.
- **1024:**
  - desktop nav is shown and the batch pill is hidden;
  - issue H-06 (FAB covers Kashmir) at 768 px height.
- **1440:**
  - clean layout;
  - sticky header offsets are correct (sections land at 96 px, below the 90 px header).

## Contact link checks (hrefs read, never opened)

| Link | Href / prefilled text | OK? |
|---|---|---|
| Header / FAB / mobile bar WhatsApp | `wa.me/918920933972?text=Hi Trippy Trail! I would like to know more about your trips.` | Yes |
| Hero next-departure chip | `…I'm interested in the 24–28 Dec batch (Jibhi, Shoja & Tirthan or Manali & Sissu). We are __ people…` | L-03 |
| Card "Ask price" (Jibhi, Manali) | `…Please share the price for the Jibhi, Shoja & Tirthan trip (24–28 Dec batch, from Delhi).` | Yes |
| Trip details "Ask on WhatsApp" (Kashmir) | `…I would like to know more about the Kashmir trip.` | Yes |
| Receipt "WhatsApp us" | see M-02 | Garbled |
| Plan dialog "Send on WhatsApp" | uses the textarea text | Yes |
| Call | `tel:+918920933972` | Yes |
| Email | `mailto:Trippytrail.in@gmail.com` (+ copies to clipboard with a toast) and "Open in Gmail" | Yes |
| Instagram | `https://www.instagram.com/trippy.trail_/` | Yes |
| Collaborate | Google Forms `…/viewform`, `target=_blank rel=noopener noreferrer` | Yes (not submitted) |
