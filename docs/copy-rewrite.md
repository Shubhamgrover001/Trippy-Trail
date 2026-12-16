# Trippy Trail: copy rewrite

Prepared for the frontend developer. Nothing in `website/` has been edited; apply these by find-and-replace.

## How to apply

- Each entry gives the file, how many times the Find string appears in that file ("Matches"), the exact current text and the new text.
- Matches 1: replace that one occurrence. Matches 2 or more: replace all of them. The text is identical in each place (usually the JSON-LD block, the `<noscript>` itineraries and the trip data in app.js) and should stay identical.
- Paths are relative to `website/`. The trip data (`window.TRIPPY_TRIPS`) is in `assets/js/app.js`, not `config.js`. The brief said config.js, but that file only holds contact numbers, dates and switches, and needs no copy changes.
- app.js strings are single-quoted. Every new app.js string uses the curly apostrophe (’), never a straight `'`, so nothing needs escaping.
- Only text changes. Every tag, class, id and `<br>` is left as it is. Where a heading has a `<br>`, the new text keeps it.
- I did not touch anything shown only when online payments are switched on (`data-payments="on"`, Razorpay wording, seat holds). Payments are off, so that copy never shows.

## What changed in tone

- Slogan stacks are gone ("Big views. Small detours.", "Forest roads. Fresh perspectives.", "Collect moments. Take the long way."). In their place: place names, nights, meals and what to pack.
- Headings say what the section is. A couple of light lines stay ("Your kind of out of office", "This trail doesn't go anywhere", "Pack thermals. Seriously.") so it doesn't read like a form.
- Words like "escape", "journey", "moments", "memory", "story" and "vibe" are cut almost everywhere. A trip is called a trip.
- Rhetorical questions ("Where's your head at?", "The best part of going somewhere?") are removed. The FAQ keeps real questions.
- No em dashes in new copy. The one in an aria-label is replaced with brackets.
- Day titles now say where you are that day ("Aut to Jibhi", "Jalori Pass and Serolsar Lake") instead of mood lines ("Hello, mountain air", "Leave room for a little wonder").
- The reviews and gallery copy now says plainly that the photos are credited web photos and that reviews come after the first batch. The site already admits this lower down, and saying it up front reads as more honest.

---

## 1. `<head>`: share and SEO text

### 1.1 Open Graph title
- File: `index.html` · Matches: 1
- Find:
```text
<meta property="og:title" content="Trippy Trail — Good vibes. Great trails.">
```
- Replace:
```text
<meta property="og:title" content="Trippy Trail | Small-group trips to Himachal and Kashmir">
```

### 1.2 Twitter title
- File: `index.html` · Matches: 1
- Find:
```text
<meta name="twitter:title" content="Trippy Trail — Good vibes. Great trails.">
```
- Replace:
```text
<meta name="twitter:title" content="Trippy Trail | Small-group trips to Himachal and Kashmir">
```

### 1.3 Open Graph description
- File: `index.html` · Matches: 1
- Find:
```text
Mountain mornings, village walks and shared dinners. Explore day-by-day trips to Shangarh, Jibhi, Shoja &amp; Tirthan, Manali &amp; Sissu and Kashmir.
```
- Replace:
```text
Small-group trips to Jibhi and Tirthan, Manali and Sissu, Shangarh and Kashmir. Day-by-day plans, what is included, and booking over WhatsApp or a call.
```

Leave the `slogan` field in JSON-LD, the page `<title>` and `og:image:alt` as they are. "Good vibes. Great trails." is the brand line on the share card and on Instagram, so it stays in the footer, the PDF header and the schema. It just shouldn't be the first thing on the page as well.

---

## 2. Header and hero

### 2.1 Hero headline (OPTIONAL, owner's call)
The H1 repeats the tagline as a three-beat slogan. The suggestion below is concrete and better for search. If the owner wants the tagline big on the page, skip this one.
- File: `index.html` · Matches: 1
- Find:
```text
<span>GOOD VIBES.</span><span class="heading-outline">GREAT</span><span class="heading-accent">TRAILS.<svg
```
- Replace:
```text
<span>DELHI TO</span><span class="heading-outline">THE</span><span class="heading-accent">HILLS.<svg
```

### 2.2 Hero intro paragraph
- File: `index.html` · Matches: 1
- Find:
```text
Big views. Small detours. The kind of trip your camera roll can’t quite explain.
```
- Replace:
```text
Small group trips to Jibhi, Tirthan, Manali, Shangarh and Kashmir. The Jibhi and Manali trips run Delhi to Delhi on an overnight Volvo. We book the stays, breakfast and dinner, and the local transfers, so all you have to do is pack warm.
```

### 2.3 Scenic strip caption (decorative, aria-hidden)
- File: `index.html` · Matches: 1
- Find:
```text
<figcaption><span>Take the scenic route</span><span>One step closer <svg
```
- Replace:
```text
<figcaption><span>Delhi</span><span>The hills <svg
```

### 2.4 Hero photo caption
- File: `index.html` · Matches: 1
- Find:
```text
<span>Find your<br><em>outside.</em></span>
```
- Replace:
```text
<span>Himachal<br><em>and Kashmir.</em></span>
```

### 2.5 Hero ticket label
- File: `index.html` · Matches: 1
- Find:
```text
<small>YOUR NEXT CHAPTER</small>
```
- Replace:
```text
<small>FEATURED TRIP</small>
```

### 2.6 Hero ticket line (initial HTML)
- File: `index.html` · Matches: 1
- Find:
```text
<span id="hero-scene-mood">Forest roads. Fresh perspectives.</span>
```
- Replace:
```text
<span id="hero-scene-mood">Overnight Volvo from Delhi, Jalori Pass, Tirthan river</span>
```

### 2.7 Hero ticket button aria-label (HTML)
- File: `index.html` · Matches: 1
- Find:
```text
aria-label="Explore the featured Jibhi, Shoja and Tirthan journey"
```
- Replace:
```text
aria-label="See the Jibhi, Shoja and Tirthan itinerary"
```

### 2.8 Hero scene lines (JS, Shangarh)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
mood: 'Slow days. Wide-open meadows.'
```
- Replace:
```text
mood: 'Two nights by the meadow, from Aut'
```

### 2.9 Hero scene lines (JS, Jibhi)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
mood: 'Forest roads. Fresh perspectives.'
```
- Replace:
```text
mood: 'Overnight Volvo from Delhi, Jalori Pass, Tirthan river'
```

### 2.10 Hero scene lines (JS, Kashmir)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
mood: 'Big views. A different perspective.'
```
- Replace:
```text
mood: 'Six days in Srinagar, Gulmarg and Pahalgam'
```

### 2.11 Hero ticket aria-label (JS)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
`Explore the featured ${scene.name} journey`
```
- Replace:
```text
`See the ${scene.name} itinerary`
```

### 2.12 Trip finder heading (removes the rhetorical question)
- File: `index.html` · Matches: 1
- Find:
```text
<span class="eyebrow">A change of scene starts here</span><strong>Where’s your head at?</strong>
```
- Replace:
```text
<span class="eyebrow">Quick filter</span><strong>Pick a place or a type of trip</strong>
```

### 2.13 Finder: destination default
- File: `index.html` · Matches: 1
- Find:
```text
<option value="all">Anywhere feels good</option>
```
- Replace:
```text
<option value="all">Any destination</option>
```

### 2.14 Finder: mood default
- File: `index.html` · Matches: 1
- Find:
```text
<option value="all">A little bit of everything</option>
```
- Replace:
```text
<option value="all">Any type of trip</option>
```

### 2.15 Finder submit aria-label
- File: `index.html` · Matches: 1
- Find:
```text
aria-label="Find my trail"
```
- Replace:
```text
aria-label="Show matching trips"
```

### 2.16 Category label "Slow escapes" (finder option, filter button, Shangarh card)
- File: `index.html` · Matches: 3 (replace all)
- Find:
```text
Slow escapes
```
- Replace:
```text
Easy pace
```

---

## 3. Scrolling strip (marquee, aria-hidden)

Each label appears twice because the strip is duplicated for the loop. **Cut candidate:** the strip is pure decoration. If it stays, use real place names instead of slogans.

### 3.1
- File: `index.html` · Matches: 2
- Find:
```text
<span>TAKE THE LONG WAY</span>
```
- Replace:
```text
<span>JALORI PASS</span>
```

### 3.2
- File: `index.html` · Matches: 2
- Find:
```text
<span>GOOD VIBES ONLY</span>
```
- Replace:
```text
<span>ATAL TUNNEL</span>
```

### 3.3
- File: `index.html` · Matches: 2
- Find:
```text
<span>GO SOMEWHERE NEW</span>
```
- Replace:
```text
<span>SHANGARH MEADOW</span>
```

### 3.4
- File: `index.html` · Matches: 2
- Find:
```text
<span>COME BACK DIFFERENT</span>
```
- Replace:
```text
<span>DAL LAKE</span>
```

---

## 4. Trips (`#trails`)

### 4.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
01 / Find your next story
```
- Replace:
```text
01 / Trips
```

(The H2 "Your kind of out of office." stays. It's the one heading that sounds like a person.)

### 4.2 Section intro (the current one says "see the full plan" twice)
- File: `index.html` · Matches: 1
- Find:
```text
Find your place, see the whole plan, and bring your people. See the full plan: stays, meals and the little moments in between.
```
- Replace:
```text
Four trips for now. Open any card for the day-by-day plan, where you sleep and which meals are covered.
```

### 4.3 Filter "All escapes"
- File: `index.html` · Matches: 1
- Find:
```text
All escapes <span>04</span>
```
- Replace:
```text
All trips <span>04</span>
```

### 4.4 Results count, initial HTML (says 3, but there are 4 cards)
- File: `index.html` · Matches: 1
- Find:
```text
aria-live="polite">3 places to start</p>
```
- Replace:
```text
aria-live="polite">4 trips</p>
```

### 4.5 Results count (JS)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
`${count} ${count === 1 ? 'escape' : 'escapes'}${place}${category === 'saved' ? ' in your shortlist' : ' to explore'}`
```
- Replace:
```text
`${count} ${count === 1 ? 'trip' : 'trips'}${place}${category === 'saved' ? ' in your shortlist' : ''}`
```

### 4.6 Jibhi card text
- File: `index.html` · Matches: 1
- Find:
```text
Waterfalls, the Jalori trail and a riverside day in Tirthan. Price on request.
```
- Replace:
```text
Jibhi waterfall, the walk from Jalori Pass to Serolsar Lake, and a day by the Tirthan river. Price on request.
```

### 4.7 Manali card text
- File: `index.html` · Matches: 1
- Find:
```text
Old Manali cafés, a snow day in Sissu and Solang Valley. Price on request.
```
- Replace:
```text
Through the Atal Tunnel to Sissu for the snow, with a day each for Old Manali and Solang. Price on request.
```

### 4.8 Shangarh card text
- File: `index.html` · Matches: 1
- Find:
```text
Meadows, mountain air and permission to do a little less.
```
- Replace:
```text
The short one. Two nights in a homestay in the Sainj valley, a walk from the Shangarh meadow and the Shangchul Mahadev temple.
```

### 4.9 Kashmir card text
- File: `index.html` · Matches: 1
- Find:
```text
Big landscapes. Slow mornings. A little more room to breathe.
```
- Replace:
```text
Srinagar and Dal Lake, a day out to Gulmarg, then two nights in Pahalgam by the Lidder river.
```

### 4.10 to 4.13 Card image aria-labels ("journey")
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `aria-label="Explore the Jibhi, Shoja and Tirthan journey"` | `aria-label="Open the Jibhi, Shoja and Tirthan itinerary"` |
| `aria-label="Explore the Manali and Sissu journey"` | `aria-label="Open the Manali and Sissu itinerary"` |
| `aria-label="Explore the Shangarh journey"` | `aria-label="Open the Shangarh itinerary"` |
| `aria-label="Explore the Kashmir journey"` | `aria-label="Open the Kashmir itinerary"` |

### 4.14 Empty shortlist title (HTML and JS)
- File: `index.html` · Matches: 1
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
A little space for your next adventure.
```
- Replace:
```text
Nothing saved yet.
```

### 4.15 Empty shortlist hint (HTML and JS)
- File: `index.html` · Matches: 1
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
Tap the heart on an escape to add it to your shortlist.
```
- Replace:
```text
Tap the heart on a trip to keep it here.
```

### 4.16 Empty state button
- File: `index.html` · Matches: 1
- Find:
```text
Explore all escapes <svg
```
- Replace:
```text
Show all trips <svg
```

### 4.17 No-match title (JS)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
'A different combination, perhaps?'
```
- Replace:
```text
'No trip matches that.'
```

### 4.18 No-match hint (JS)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
'No escape matches both choices. Try another mood or explore all four destinations.'
```
- Replace:
```text
'Nothing fits both filters. Change one, or show all four trips.'
```

### 4.19 "Somewhere else" strip
- File: `index.html` · Matches: 1
- Find:
```text
<strong>Got a different place in mind?</strong><p>Start with your idea. Let’s make it a conversation.</p>
```
- Replace:
```text
<strong>Somewhere that isn’t listed here</strong><p>Tell us where and when. If it’s a place we know, we’ll work out a plan with you. If not, we’ll say so.</p>
```

### 4.20 "Somewhere else" link
- File: `index.html` · Matches: 1
- Find:
```text
Plan your own trail <svg
```
- Replace:
```text
Ask about another place <svg
```

---

## 5. How booking works

### 5.1 Heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="how-title">Four steps.<br><em>No surprises.</em></h2>
```
- Replace:
```text
<h2 id="how-title">Four steps,<br><em>all on WhatsApp or a call.</em></h2>
```

### 5.2 Intro (the old text mentions a "booking reference", which only exists when payments are on)
- File: `index.html` · Matches: 1
- Find:
```text
Here is exactly what happens from choosing a trip to getting your booking reference.
```
- Replace:
```text
What happens between picking a trip and confirming your seats.
```

### 5.3 Step 2, payments off (Jibhi and Manali have no online estimate)
- File: `index.html` · Matches: 1
- Find:
```text
<h3>See your estimate</h3><p>Get the price for your group, with a 5% saving when 8 or more travel together.</p>
```
- Replace:
```text
<h3>Get a price</h3><p>Use the estimate for Shangarh or Kashmir, or ask us for the Jibhi and Manali price. Groups of 8 or more get 5% off.</p>
```

### 5.4 Step 4, payments off
- File: `index.html` · Matches: 1
- Find:
```text
<h3>Pay the team directly</h3><p>The team tells you how to pay and confirms your booking. No payment is taken on this website.</p>
```
- Replace:
```text
<h3>Pay us directly</h3><p>We tell you how to pay, and we confirm your booking once it’s done. Nothing is paid on this website.</p>
```

---

## 6. Itineraries (`#trip-details`)

### 6.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
02 / The plan behind the pictures
```
- Replace:
```text
02 / Itineraries
```

### 6.2 Heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="trip-details-title">Every good trip<br><em>starts with the details.</em></h2>
```
- Replace:
```text
<h2 id="trip-details-title">Day by day,<br><em>with the fine print.</em></h2>
```

### 6.3 Group offer card title
- File: `index.html` · Matches: 1
- Find:
```text
<strong>Bring your people.</strong>
```
- Replace:
```text
<strong>Groups of 8 or more</strong>
```

The day-by-day text inside this section comes from the trip data. See section 15, which also covers the matching JSON-LD and `<noscript>` copies.

---

## 7. "Daydream" band (`#next-memory`): CUT candidate

**Recommendation: cut the whole section.** It repeats the trip cards and the gallery with the same three photos, and it's the most AI-sounding block on the page. If it stays, use these.

### 7.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
 A LITTLE DAYDREAM BREAK</p>
```
- Replace:
```text
 QUICK COMPARE</p>
```

### 7.2 Heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="memory-title">Pick your next<br> <em>memory.</em></h2>
```
- Replace:
```text
<h2 id="memory-title">Three trips,<br> <em>side by side.</em></h2>
```

### 7.3 Description (initial HTML; the JS overwrites it, see 7.10)
- File: `index.html` · Matches: 1
- Find:
```text
id="memory-description">Swap the rush for a meadow walk and a slower kind of morning.</p>
```
- Replace:
```text
id="memory-description">Shangarh: three days, a homestay and easy walks. Starts and ends at Aut bus stand.</p>
```

### 7.4 Link label (HTML)
- File: `index.html` · Matches: 1
- Find:
```text
See Shangarh moments
```
- Replace:
```text
See Shangarh photos
```

### 7.5 Hint
- File: `index.html` · Matches: 1
- Find:
```text
Three moods. Tap the one that feels like you.
```
- Replace:
```text
Tap a card to switch.
```

### 7.6 Group aria-label
- File: `index.html` · Matches: 1
- Find:
```text
aria-label="Choose your next travel memory"
```
- Replace:
```text
aria-label="Choose a trip to compare"
```

### 7.7 Card aria-labels
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `aria-label="Meadow mornings in Shangarh"` | `aria-label="Shangarh, 3 days from Aut"` |
| `aria-label="Forest detours in Jibhi, Shoja and Tirthan"` | `aria-label="Jibhi, Shoja and Tirthan, 5 days from Delhi"` |
| `aria-label="Bigger horizons in Kashmir"` | `aria-label="Kashmir, 6 days from Srinagar"` |

### 7.8 Card text
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `<strong>Meadow<br>mornings.</strong>` | `<strong>3 days<br>from Aut.</strong>` |
| `<strong>Forest<br>detours.</strong>` | `<strong>5 days<br>from Delhi.</strong>` |
| `<strong>Bigger<br>horizons.</strong>` | `<strong>6 days<br>from Srinagar.</strong>` |

### 7.9 Link label (JS)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
`See ${moments[key].title} moments`
```
- Replace:
```text
`See ${moments[key].title} photos`
```

### 7.10 Captions (JS)
- File: `assets/js/app.js` · Matches: 1 each

| Find | Replace |
|---|---|
| `caption: 'Swap the rush for a meadow walk and a slower kind of morning.'` | `caption: 'Shangarh: three days, a homestay and easy walks. Starts and ends at Aut bus stand.'` |
| `caption: 'Trade the usual route for forest air, village lanes and a little curiosity.'` | `caption: 'Jibhi, Shoja and Tirthan: five days Delhi to Delhi, with one proper walking day at Jalori Pass.'` |
| `caption: 'Leave the everyday behind. Make room for mountain views and a different rhythm.'` | `caption: 'Kashmir: six days from Srinagar airport, with Dal Lake, Gulmarg and Pahalgam.'` |

---

## 8. Gallery

### 8.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
03 / The trip, in pictures
```
- Replace:
```text
03 / Photos
```

### 8.2 Heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="gallery-title">A camera roll<br><em>worth keeping.</em></h2>
```
- Replace:
```text
<h2 id="gallery-title">What these places<br><em>look like.</em></h2>
```

### 8.3 Intro
- File: `index.html` · Matches: 1
- Find:
```text
A little mountain air for your screen. Explore the places, then add the moments from your own trail.
```
- Replace:
```text
These are credited photos of the destinations, not from our own trips yet. If you have travelled with us, add yours below. They stay on your device.
```

### 8.4 Uploader title
- File: `index.html` · Matches: 1
- Find:
```text
<strong>Bring your own memories.</strong>
```
- Replace:
```text
<strong>Add your photos</strong>
```

### 8.5 Caption placeholder
- File: `index.html` · Matches: 1
- Find:
```text
placeholder="That first morning in the mountains…"
```
- Replace:
```text
placeholder="e.g. Sunrise at Jalori Pass"
```

### 8.6 "Another trail" option
- File: `index.html` · Matches: 1
- Find:
```text
<option value="other">Another trail</option>
```
- Replace:
```text
<option value="other">Somewhere else</option>
```

### 8.7 Filter "All moments"
- File: `index.html` · Matches: 1
- Find:
```text
aria-pressed="true">All moments</button>
```
- Replace:
```text
aria-pressed="true">All photos</button>
```

### 8.8 Empty gallery
- File: `index.html` · Matches: 1
- Find:
```text
<h3>Your next story starts here.</h3><p>Add a few photos from your trip and make this corner your own.</p>
```
- Replace:
```text
<h3>No photos here yet.</h3><p>Add a few from your trip. Only you can see them, on this device.</p>
```

### 8.9 Photo captions (JS)
- File: `assets/js/app.js` · Matches: 1 each

| Find | Replace |
|---|---|
| `caption: 'A little room to breathe.'` | `caption: 'Mist over the hills, Jibhi'` |
| `caption: 'Take the slow way.'` | `caption: 'Shangarh meadow'` |
| `caption: 'Look up. Stay a while.'` | `caption: 'Forest canopy, Jibhi'` |
| `caption: 'Chasing the last light.'` | `caption: 'Evening light, Shangarh'` |
| `caption: 'Meet your new perspective.'` | `caption: 'Gadsar Lake, Kashmir (not on our route)'` |
| `caption: 'This is your sign to go.'` | `caption: 'Snow peaks seen from Jibhi'` |

### 8.10 Lightbox label
- File: `index.html` · Matches: 1
- Find:
```text
<span>THE GREAT OUTSIDE</span><p id="gallery-lightbox-counter"
```
- Replace:
```text
<span>PHOTO</span><p id="gallery-lightbox-counter"
```

---

## 9. Reviews: CUT candidate until real reviews exist

**Recommendation:** hide the section, or keep only the heading and the "Coming soon" note. The browser-only review form is confusing: a visitor writes a review that nobody else will ever see. If it stays, use these.

### 9.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
04 / Stories from the trail
```
- Replace:
```text
04 / Reviews
```

### 9.2 Heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="reviews-title">Good trails.<br><em>Great stories.</em></h2>
```
- Replace:
```text
<h2 id="reviews-title">Reviews start<br><em>after our first batch.</em></h2>
```

### 9.3 Intro
- File: `index.html` · Matches: 1
- Find:
```text
The little details that make a trip worth talking about. A space for your experience, in your own words.
```
- Replace:
```text
Once people have travelled with us, their reviews go here. We won’t fill this space with made-up ones.
```

### 9.4 Toolbar line
- File: `index.html` · Matches: 1
- Find:
```text
<p>Every perspective has a place here.</p>
```
- Replace:
```text
<p>Sort and filter the reviews saved in this browser.</p>
```

### 9.5 Empty reviews text
- File: `index.html` · Matches: 1
- Find:
```text
<p>Our first batch leaves soon. Travelled with us? Tell us how it went.</p>
```
- Replace:
```text
<p>Our first batch hasn’t left yet. If you have been on a trip with us, tell us how it went.</p>
```

### 9.6 Review dialog eyebrow and heading
- File: `index.html` · Matches: 1
- Find:
```text
<p class="eyebrow">Your trail. Your take.</p><h2 id="review-dialog-title" tabindex="-1">How was<br><em>the journey?</em></h2>
```
- Replace:
```text
<p class="eyebrow">Write a review</p><h2 id="review-dialog-title" tabindex="-1">How did<br><em>the trip go?</em></h2>
```

### 9.7 Review title placeholder
- File: `index.html` · Matches: 1
- Find:
```text
placeholder="The part you’ll remember most…"
```
- Replace:
```text
placeholder="e.g. Great stay, long bus ride"
```

### 9.8 Review body placeholder (removes an em dash)
- File: `index.html` · Matches: 1
- Find:
```text
placeholder="The places, the stay, the people — and what could be better."
```
- Replace:
```text
placeholder="The stay, the food, the group, and anything we should fix."
```

### 9.9 Hidden live-reviews heading (only shows when live booking is on)
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="live-reviews-title">Real travellers.<br><em>Real words.</em></h2>
```
- Replace:
```text
<h2 id="live-reviews-title">From people<br><em>who went.</em></h2>
```

---

## 10. "Feeling" section (`#approach`): CUT candidate

**Recommendation: cut, or rewrite as a short "How we run trips" block.** As it stands it's three abstract lines and a pun heading. The rewrite below turns it into practical points. The intro paragraph needs the owner's own words, because I won't invent an origin story.

### 10.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
05 / Good stories start outside
```
- Replace:
```text
05 / How we run trips
```

### 10.2 Heading (same number of `<br>`)
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="feeling-title">Some trips end.<br><em>The feeling<br>doesn’t.</em></h2>
```
- Replace:
```text
<h2 id="feeling-title">A few routes,<br><em>done<br>properly.</em></h2>
```

### 10.3 Side note (removes the rhetorical question)
- File: `index.html` · Matches: 1
- Find:
```text
<p>The best part of going somewhere?<br>Coming back with something.</p>
```
- Replace:
```text
<p>Small groups, simple stays.<br>We would rather run four routes well.</p>
```

### 10.4 Intro paragraph
- File: `index.html` · Matches: 1
- Find:
```text
A long conversation. A road you’ve never taken. That moment when you finally put your phone away.
```
- Replace:
```text
[OWNER TO CONFIRM: two lines in your own words on who runs Trippy Trail and why you started it. For example, where you are based and how long you have been going to these places. Do not use a number you can’t back up.]
```

### 10.5 Point 01
- File: `index.html` · Matches: 1
- Find:
```text
<h3>Make space for the outside.</h3><p>Choose the mood before the map. A quieter escape, a forest trail, or a completely different view.</p>
```
- Replace:
```text
<h3>Pick by pace, not just place.</h3><p>Shangarh is easy walking and quiet evenings. The Jibhi trip has one proper day on foot at Jalori Pass. Manali is mostly about the snow at Sissu.</p>
```

### 10.6 Point 02 (removes the question)
- File: `index.html` · Matches: 1
- Find:
```text
<h3>Bring your kind of company.</h3><p>Going solo or bringing your favourite people? Tell the team what you have in mind.</p>
```
- Replace:
```text
<h3>Solo is fine.</h3><p>Book alone or as a group. Rooms are shared (each trip lists twin, triple or quad sharing), so tell us who you want to room with.</p>
```

### 10.7 Point 03
- File: `index.html` · Matches: 1
- Find:
```text
<h3>Leave a little room for wonder.</h3><p>Start with a plan. Keep some space for the moments that become the story.</p>
```
- Replace:
```text
<h3>Plans move with the weather.</h3><p>In December, snow can shut Jalori Pass or the road past the Atal Tunnel. When that happens we switch to a shorter walk or a nearer snow point and tell you on the day.</p>
```

### 10.8 Instagram link
- File: `index.html` · Matches: 1
- Find:
```text
Meet Trippy Trail on Instagram <svg
```
- Replace:
```text
See what we post on Instagram <svg
```

---

## 11. Journal / Instagram (`#journal`): CUT or merge candidate

**Recommendation:** merge it into the gallery or cut it. It reuses the same photos for the third time and adds only an Instagram link, which already sits in the header, the contact strip and the footer. If it stays, use these.

### 11.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
06 / A little destination inspiration
```
- Replace:
```text
06 / Instagram
```

### 11.2 Heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="journal-title">Less feed.<br><em>More feeling.</em></h2>
```
- Replace:
```text
<h2 id="journal-title">Follow along<br><em>on Instagram.</em></h2>
```

### 11.3 Intro
- File: `index.html` · Matches: 1
- Find:
```text
A few scenes to get you thinking about your next escape.
```
- Replace:
```text
We put up batch dates and trip updates on Instagram too. [OWNER TO CONFIRM: only keep this if it is true.]
```

### 11.4 Tile 1 caption
- File: `index.html` · Matches: 1
- Find:
```text
<small>THE GREAT OUTSIDE</small>Days worth<br>slowing down for.
```
- Replace:
```text
<small>SHANGARH</small>Evening on<br>the village path.
```

### 11.5 Tile 2 label
- File: `index.html` · Matches: 1
- Find:
```text
<small>INTO THE HILLS</small>
```
- Replace:
```text
<small>JIBHI</small>
```

### 11.6 Quote card
- File: `index.html` · Matches: 1
- Find:
```text
<p>Collect moments.<br><em>Take the long way.</em></p><span class="quote-foot">A NOTE TO YOUR FUTURE SELF</span>
```
- Replace:
```text
<p>Pack thermals.<br><em>Seriously.</em></p><span class="quote-foot">DECEMBER BATCH ADVICE</span>
```

### 11.7 Tile 3 caption
- File: `index.html` · Matches: 1
- Find:
```text
<small>ROOM TO WANDER</small>A different<br>point of view.
```
- Replace:
```text
<small>KASHMIR</small>Gadsar Lake,<br>not on our route.
```

### 11.8 Tile aria-labels
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `aria-label="Explore more with Trippy Trail on Instagram"` | `aria-label="Trippy Trail on Instagram: Shangarh"` |
| `aria-label="Explore Jibhi, Shoja and Tirthan with Trippy Trail on Instagram"` | `aria-label="Trippy Trail on Instagram: Jibhi, Shoja and Tirthan"` |

---

## 12. Collaborate

### 12.1 Eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
07 / Calling the story makers
```
- Replace:
```text
07 / For creators
```

### 12.2 Heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="collaboration-title">Your lens.<br><em>A new trail.</em></h2>
```
- Replace:
```text
<h2 id="collaboration-title">Work<br><em>with us.</em></h2>
```

### 12.3 Intro
- File: `index.html` · Matches: 1
- Find:
```text
For the ones who see a story in every detour.
```
- Replace:
```text
If you make travel content, we’d like to hear from you.
```

### 12.4 Description
- File: `index.html` · Matches: 1
- Find:
```text
Create, explore and share your perspective with Trippy Trail. Tell the team about your work and your ideas for content collaborations and upcoming campaigns.
```
- Replace:
```text
Send us links to your work and tell us which trip you would want to shoot or write about. The form is on Google Forms.
```

### 12.5 Apply button aria-label (em dash removed)
- File: `index.html` · Matches: 1
- Find:
```text
aria-label="Apply to collaborate with Trippy Trail — opens Google Forms in a new tab"
```
- Replace:
```text
aria-label="Apply to collaborate with Trippy Trail (opens Google Forms in a new tab)"
```

### 12.6 Sticker and art caption (aria-hidden)
- File: `index.html` · Matches: 1
- Find:
```text
Let's create<br>something good.</span><div class="collaboration-art-caption"><span>GOOD PLACES. FRESH PERSPECTIVES.</span><strong>Made for<br>the story makers.</strong>
```
- Replace:
```text
Creators<br>welcome.</span><div class="collaboration-art-caption"><span>COLLABORATIONS</span><strong>Photo, film<br>and writing.</strong>
```

---

## 13. FAQ

### 13.1 Wrong button name in the answer (no button is called "Plan an escape")
- File: `index.html` · Matches: 1
- Find:
```text
Use “Plan an escape” and fill in the short form.
```
- Replace:
```text
Use “Ask the team” and fill in the short form.
```

Everything else in the FAQ is already plain and accurate, so leave it.

Suggested new questions, not added because they need new HTML. The developer could copy an existing `<details>` block:
- "How cold is it in late December?" Answer: Nights in Jibhi and Manali go close to or below freezing, and Sissu and Jalori Pass are colder. Bring thermals, a proper jacket, gloves, a cap and shoes with grip.
- "Where is the Delhi pickup?" Answer: [OWNER TO CONFIRM: pickup point and reporting time, or "We share the pickup point and time on WhatsApp before the trip."]

---

## 14. Plan banner, contact strip, footer

### 14.1 Banner eyebrow
- File: `index.html` · Matches: 1
- Find:
```text
<p class="eyebrow">A little spontaneity looks good on you</p>
```
- Replace:
```text
<p class="eyebrow">Still deciding</p>
```

### 14.2 Banner heading
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="plan-title">YOUR NEXT<br><em>“REMEMBER WHEN?”</em></h2>
```
- Replace:
```text
<h2 id="plan-title">TELL US<br><em>WHERE AND WHEN.</em></h2>
```

### 14.3 Banner text (tricolon removed)
- File: `index.html` · Matches: 1
- Find:
```text
A place you’ve saved. A weekend you’re claiming back. A trip that finally makes it out of the group chat.
```
- Replace:
```text
If your group chat has been talking about a trip for months, send us the dates and how many of you there are. We’ll tell you what works.
```

### 14.4 Banner note
- File: `index.html` · Matches: 1
- Find:
```text
<span class="banner-note">A little idea. A good first step.</span>
```
- Replace:
```text
<span class="banner-note">Nothing is sent until you press send.</span>
```

### 14.5 Contact heading (removes the question)
- File: `index.html` · Matches: 1
- Find:
```text
<h2 id="contact-title">Questions before you pack?</h2>
```
- Replace:
```text
<h2 id="contact-title">Ask us before you book</h2>
```

### 14.6 Footer bottom line (stops the tagline appearing twice in the footer)
- File: `index.html` · Matches: 1
- Find:
```text
<p>Trippy Trail · Good vibes. Great trails.<br>
```
- Replace:
```text
<p>Trippy Trail · Small-group trips to Himachal and Kashmir<br>
```

Footer notes (no copy change):
- **Business details block:** "To be added", "Will be shared soon" and "Will be added later" next to GST and tourism registration look unfinished on a live site. Hide each row until it has a value. [OWNER TO CONFIRM: registered business name, GST number, tourism registration.]
- **"Try photos in the layout" button and its dialog:** **cut.** It's a developer preview tool, and visitors will find it odd.

---

## 15. Trip data (app.js), with the JSON-LD and `<noscript>` copies in index.html

The day titles and descriptions appear in three places: `assets/js/app.js` (trip data), the JSON-LD `<script>` in index.html, and the `<noscript>` block in index.html. In the `<noscript>` block, titles are wrapped as `<strong>Title.</strong>` and `&` is written `&amp;`. The Matches counts below include all three copies. Replace all of them so they stay in sync.

### 15.1 Headlines (shown under the trip name in the trip dialog)
- File: `assets/js/app.js` · Matches: 1 each

| Find | Replace |
|---|---|
| `headline: 'A little slower. A little greener.',` | `headline: 'Two nights by the Shangarh meadow',` |
| `headline: 'Forest roads. Fresh perspectives.',` | `headline: 'Delhi to Delhi, with a day at Jalori Pass',` |
| `headline: 'Through the tunnel. Into the snow.',` | `headline: 'Delhi to Delhi, with a snow day in Sissu',` |
| `headline: 'Big views. A whole new rhythm.',` | `headline: 'Srinagar, Gulmarg and Pahalgam in six days',` |

### 15.2 Shangarh description
- File: `assets/js/app.js` · Matches: 1
- File: `index.html` · Matches: 2 (JSON-LD and noscript)
- Find:
```text
A meadow escape with village walks, wide-open views and an easy evening with your people.
```
- Replace:
```text
Meet at Aut bus stand, drive up into the Sainj valley and stay two nights in a homestay near the Shangarh meadow. The walking is easy and the evenings are quiet.
```

### 15.3 Kashmir description
- File: `assets/js/app.js` · Matches: 1
- File: `index.html` · Matches: 2
- Find:
```text
A proposed journey through lakeside Srinagar, mountain views in Gulmarg and slower days beside the river in Pahalgam.
```
- Replace:
```text
Three nights in Srinagar with a day trip to Gulmarg, then two nights in Pahalgam on the Lidder river. Flights to and from Srinagar are not included.
```

The Jibhi and Manali descriptions are already specific. Keep them.

### 15.4 Kashmir activity summary
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
activitySummary: 'Lake time · gardens · mountain & valley outings',
```
- Replace:
```text
activitySummary: 'Dal Lake · Mughal gardens · Gulmarg · Pahalgam',
```

### 15.5 Jibhi cold-weather note
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
a shorter local walk replaces them if needed. Carry warm layers and proper shoes.',
```
- Replace:
```text
a shorter local walk replaces them if needed. Nights in late December go close to or below freezing, so pack thermals, a proper jacket and shoes with grip.',
```

### 15.6 Manali cold-weather note
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
the day moves to Solang or nearby snow points. Carry warm layers.',
```
- Replace:
```text
the day moves to Solang or nearby snow points. December nights in Manali are below freezing, and Sissu is colder, so pack thermals, gloves and a proper jacket.',
```

### 15.7 Day titles
Replace every occurrence of the plain text. "Leave the city behind" and "Back with a story" are shared by Jibhi and Manali, so they get the same new title.

| Find (plain text) | Matches in app.js | Matches in index.html | Replace |
|---|---|---|---|
| `Arrive, settle in, breathe out` | 1 | 2 | `Aut to Shangarh` |
| `Meadows, village lanes & valley views` | 1 | 1 (JSON-LD) | `Shangarh village and the temple` |
| `Meadows, village lanes &amp; valley views` | 0 | 1 (noscript) | `Shangarh village and the temple` |
| `One last slow morning` | 1 | 2 | `Back to Aut` |
| `Leave the city behind` | 2 | 4 | `Overnight Volvo from Delhi` |
| `Hello, mountain air` | 1 | 2 | `Aut to Jibhi` |
| `Make a day of the trail` | 1 | 2 | `Jalori Pass and Serolsar Lake` |
| `Back with a story` | 2 | 4 | `Back in Delhi` |
| `Old Manali, slowly` | 1 | 2 | `Hadimba Temple and Old Manali` |
| `Solang & the road home` | 1 | 1 (JSON-LD) | `Solang Valley and the Volvo back` |
| `Solang &amp; the road home` | 0 | 1 (noscript) | `Solang Valley and the Volvo back` |
| `Srinagar, at your own pace` | 1 | 2 | `Arrive in Srinagar` |
| `Gardens, lanes & lakeside time` | 1 | 1 (JSON-LD) | `Srinagar gardens and the lake` |
| `Gardens, lanes &amp; lakeside time` | 0 | 1 (noscript) | `Srinagar gardens and the lake` |
| `Follow the valley` | 1 | 2 | `Srinagar to Pahalgam` |
| `Leave room for a little wonder` | 1 | 2 | `A free day in Pahalgam` |
| `One more view for the road` | 1 | 2 | `Back to Srinagar airport` |

Unchanged on purpose: "Riverside in Tirthan", "Snow day in Sissu", "A day in Gulmarg".

### 15.8 Day descriptions
Same rule: replace every occurrence in app.js (Matches 1) and index.html (Matches 2: JSON-LD and noscript).

**Shangarh day 1**
```text
Meet at Aut bus stand and take the proposed transfer to Shangarh. Check in, get together over introductions and head out for an unhurried meadow walk.
```
becomes
```text
Meet the group at Aut bus stand and drive up to Shangarh. Check in at the homestay, say hello to everyone, and walk out to the meadow before it gets dark.
```

**Shangarh day 2**
```text
After breakfast, explore the village and the Shangchul Mahadev temple surroundings respectfully, then enjoy a relaxed valley outing. Return for dinner and a possible bonfire at the stay, subject to conditions and permission.
```
becomes
```text
After breakfast, walk through the village to the Shangchul Mahadev temple. The meadow belongs to the temple, so keep it quiet and carry your litter back. In the afternoon, an easy outing in the Sainj valley. Dinner at the stay, and a bonfire if the weather and the property allow it.
```
[OWNER TO CONFIRM: the line that the meadow is temple land with house rules. It is widely reported locally, but please check it matches what you tell guests.]

**Shangarh day 3**
```text
Make time for breakfast and a final stroll before checkout. Take the proposed return transfer to Aut for your onward journey.
```
becomes
```text
Breakfast, one more walk if you want it, then check out and drive back down to Aut for your onward travel.
```

**Jibhi day 3**
```text
After breakfast, head up via Shoja to Jalori Pass and walk the Serolsar Lake trail with the group if the road and trail are open. Needs reasonable fitness and good footwear; a shorter local walk replaces it in snow or unsafe conditions.
```
becomes
```text
After breakfast, drive up through Shoja to Jalori Pass. If the road and trail are open, the group walks through the forest to Serolsar Lake, roughly 5 km each way. You need to be reasonably fit and wear shoes with grip. If there is too much snow or it isn't safe, we do a shorter local walk instead.
```
[OWNER TO CONFIRM: "roughly 5 km each way" is the commonly quoted distance. Change it if your group does a different length.]

**Manali day 3**
```text
An early start through the Atal Tunnel to Sissu for snow views, the frozen waterfall and time to play in the snow. Return to Manali in the evening, with a bonfire if conditions allow.
```
becomes
```text
An early start through the Atal Tunnel to Sissu on the Lahaul side. In winter the Sissu waterfall is usually frozen and there is snow to play in. Back to Manali in the evening, with a bonfire if conditions allow.
```

**Kashmir day 1**
```text
Arrive at Srinagar airport and take the proposed transfer to your stay. Settle in and enjoy the Dal Lake surroundings. A short shared shikara ride is proposed, subject to local conditions.
```
becomes
```text
Land at Srinagar airport and transfer to the hotel. The evening is free around Dal Lake, and a short shared shikara ride is planned if local conditions allow.
```

**Kashmir day 2**
```text
Explore a selection of Srinagar garden stops and leave time for the lakeside or local lanes. The final garden choices and entry charges will be confirmed with the operator.
```
becomes
```text
A few of the Mughal gardens in Srinagar, then free time by the lake or in the old lanes. Which gardens you visit, and their entry fees, are confirmed before the trip.
```
[OWNER TO CONFIRM: if it is always Nishat and Shalimar Bagh, name them here.]

**Kashmir day 3**
```text
Head out for a proposed day excursion to Gulmarg and return to Srinagar. A Gondola ride is optional, separately charged and subject to tickets, weather and operations.
```
becomes
```text
Day trip to Gulmarg and back to Srinagar for the night. The Gondola is optional and paid separately, and it depends on tickets, the weather and whether it is running that day.
```

**Kashmir day 4**
```text
Transfer to Pahalgam, check in and enjoy a relaxed riverside outing. Keep the rest of the afternoon open for settling into the valley.
```
becomes
```text
Drive to Pahalgam and check in. In the afternoon, an easy walk along the Lidder river. The rest of the day is yours.
```

**Kashmir day 5**
```text
Enjoy a slower day around Pahalgam. Aru or Betaab Valley can be requested as an optional excursion, with local transport and entry costs extra. Ask the stay about a possible bonfire and its charges.
```
becomes
```text
A slow day around Pahalgam. You can ask for a side trip to Aru or Betaab Valley; local transport and entry fees are extra. The hotel may set up a bonfire for a charge, so ask them.
```

**Kashmir day 6**
```text
Have breakfast, check out and take the proposed return transfer to Srinagar airport. Confirm a suitable flight time with the operator before booking your airfare.
```
becomes
```text
Breakfast, check out and drive back to Srinagar airport. Check a sensible flight time with us before you book your tickets.
```

Unchanged on purpose (already concrete): Jibhi days 1, 2, 4 and 5, and Manali days 1, 2, 4 and 5.

[OWNER TO CONFIRM: Chehni Kothi (near Jibhi) and Raghupur Fort (the other trail from Jalori Pass) are not in the current itinerary, so I haven't added them. If your groups do go there, add them to the Jibhi day 2 or day 3 text and to `places`.]

---

## 16. Dialogs (index.html)

### 16.1 Theme dialog
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `<p class="eyebrow">YOUR VIEW. YOUR VIBE.</p>` | `<p class="eyebrow">APPEARANCE</p>` |
| `<h2 id="theme-title">Set the mood.</h2>` | `<h2 id="theme-title">Light or dark</h2>` |
| `Golden mornings or after-dark adventures. Pick the look that feels like you.` | `Pick a theme, or let it follow your phone or laptop setting.` |
| `<span class="theme-choice-detail">The original, sunlit look</span>` | `<span class="theme-choice-detail">The default</span>` |
| `<span class="theme-choice-detail">Forest nights, fresh colour</span>` | `<span class="theme-choice-detail">Easier on the eyes at night</span>` |

### 16.2 Estimate dialog
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `<h2 id="booking-title">Make it a plan.</h2>` | `<h2 id="booking-title">Work out the price</h2>` |
| `<label for="booking-destination">Choose your escape</label>` | `<label for="booking-destination">Trip</label>` |
| `<legend>Your stay style</legend>` | `<legend>Stay type</legend>` |
| `<h3 id="booking-receipt-title" tabindex="-1">Your next trip,<br>on paper.</h3>` | `<h3 id="booking-receipt-title" tabindex="-1">Your estimate<br>is ready.</h3>` |
| `<strong>No charge. No reservation.</strong><br>Your estimate is ready to keep and discuss with the team.` | `<strong>Nothing paid, and no seats held yet.</strong><br>Download it, or send it to us on WhatsApp to book.` |
| `Discuss this trip with Trippy Trail <svg` | `Ask about this trip on Instagram <svg` |

### 16.3 Trip dialog
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `<p class="eyebrow">A little inspiration for your journey</p><h3>A possible way<br>to spend your days.</h3>` | `<p class="eyebrow">Itinerary</p><h3>Day<br>by day.</h3>` |

### 16.4 Enquiry dialog
- File: `index.html` · Matches: 1 each

| Find | Replace |
|---|---|
| `<p class="eyebrow">One good idea starts a journey</p><h2 id="plan-dialog-title">What’s your<br><em>kind of escape?</em></h2>` | `<p class="eyebrow">Enquiry</p><h2 id="plan-dialog-title">Tell us what<br><em>you’re after.</em></h2>` |
| `<label for="plan-style">What’s the mood?</label>` | `<label for="plan-style">What kind of trip?</label>` |
| `<option value="A mix of exploring and slowing down">A little bit of everything</option>` | `<option value="A mix of exploring and slowing down">A mix of both</option>` |
| `<option value="Open to suggestions">Surprise me</option>` | `<option value="Open to suggestions">Open to suggestions</option>` |
| `placeholder="Your starting city, who you’re travelling with, or a place you’ve been dreaming about…"` | `placeholder="e.g. Starting from Gurgaon, four friends, one of us is vegetarian"` |

### 16.5 Photo preview dialog: CUT (developer tool, see 14)
If it stays:

| Find | Replace |
|---|---|
| `<p class="eyebrow">Make the preview your own</p><h2 id="photo-dialog-title">Bring the<br><em>real moments.</em></h2>` | `<p class="eyebrow">Preview tool</p><h2 id="photo-dialog-title">Try your own<br><em>photos.</em></h2>` |

---

## 17. WhatsApp and enquiry messages (app.js)

These are what the visitor sends you, so they should sound like a normal person typing, not an exclamation-mark template.

### 17.1 Enquiry builder: first line
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
'Hi Trippy Trail! I would love to plan a trip.'
```
- Replace:
```text
'Hi Trippy Trail, I want to plan a trip.'
```

### 17.2 Enquiry builder: notes label
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
`A little more about my plans: ${notes}`
```
- Replace:
```text
`Notes: ${notes}`
```

### 17.3 Enquiry builder: closing line
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
'Please share your current departure dates, actual itinerary, starting point, inclusions and price. Thank you!'
```
- Replace:
```text
'Can you send me the dates, itinerary, starting point, what’s included and the price? Thanks.'
```

### 17.4 Ask-price message (Jibhi and Manali cards)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
`Hi Trippy Trail! Please share the price for the ${trip.title} trip
```
- Replace:
```text
`Hi Trippy Trail, please share the price for the ${trip.title} trip
```

### 17.5 `message()`: from the estimate
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
return 'Hi Trippy Trail! I would like to book. My estimate' + (parts.length ? ' (' + parts.join(', ') + ')' : '') + ': please confirm seats and the final price.';
```
- Replace:
```text
return 'Hi Trippy Trail, I’d like to book. My estimate' + (parts.length ? ' (' + parts.join(', ') + ')' : '') + '. Please confirm seats and the final price.';
```

### 17.6 `message()`: "arrival" label (the field is a departure date)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
text('#receipt-date') && 'arrival ' + text('#receipt-date')
```
- Replace:
```text
text('#receipt-date') && 'departure ' + text('#receipt-date')
```

### 17.7 `message()`: next batch
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
`Hi Trippy Trail! I'm interested in the ${b.label} batch (${b.trips}). We are __ people. Please share the price and seats.` : 'Hi Trippy Trail! I would like to know about your next trips.'
```
- Replace:
```text
`Hi Trippy Trail, I’m interested in the ${b.label} batch (${b.trips}). We are __ people. Please share the price and how many seats are left.` : 'Hi Trippy Trail, when are your next trips?'
```

### 17.8 `message()`: about one trip
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
return 'Hi Trippy Trail! I would like to know more about the ' + el.dataset.tripTitle + ' trip.';
```
- Replace:
```text
return 'Hi Trippy Trail, can you tell me more about the ' + el.dataset.tripTitle + ' trip?';
```

### 17.9 `message()`: general
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
return 'Hi Trippy Trail! I would like to know more about your trips.';
```
- Replace:
```text
return 'Hi Trippy Trail, I’d like to know more about your trips.';
```

### 17.10 Copy-fallback toast
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
'Message selected. Use Ctrl+C or Command+C to copy, then open Instagram.'
```
- Replace:
```text
'Message selected. Use Ctrl+C or Command+C to copy it, then paste it into WhatsApp or Instagram.'
```

The other toasts and form errors are already plain. Leave them.

---

## 18. PDF text (app.js)

### 18.1 Page headings
- File: `assets/js/app.js` · Matches: 1 each

| Find | Replace |
|---|---|
| `newPage('Your journey, day by day.',` | `newPage('Day by day',` |
| `newPage('The journey continues.',` | `newPage('Day by day (continued)',` |
| `newPage('The details that matter.',` | `newPage('Included and not included',` |
| `newPage('A little more to know.',` | `newPage('Included and not included (continued)',` |

### 18.2 PDF contact line (it currently points only to Instagram)
- File: `assets/js/app.js` · Matches: 1
- Find:
```text
text('Discuss your trip: instagram.com/trippy.trail_/',
```
- Replace:
```text
text('WhatsApp or call +91 89209 33972 · Trippytrail.in@gmail.com',
```
Developer note: ideally build this line from `window.TRIPPY_CONTACT`, so a number change in config.js reaches the PDF too.

The PDF header keeps "Good vibes. Great trails." as the brand line.

**Flag, not copy:** the PDF still has a "First trip offer (…%, code …)" line (`price.offerCode`). There are no coupons, so the developer should check this branch can never render, or remove it.

---

## 19. privacy.html

Light touch only. The legal meaning is unchanged.

### 19.1 Eyebrow
- File: `privacy.html` · Matches: 1
- Find:
```text
<p class="eyebrow">Your trust matters</p>
```
- Replace:
```text
<p class="eyebrow">Privacy</p>
```

### 19.2 Glance card label (the text under it is unchanged)
- File: `privacy.html` · Matches: 1
- Find:
```text
<b>Safe payments</b>
```
- Replace:
```text
<b>No card details</b>
```

### 19.3 "Who we are" (adds Manali and Tirthan, which were missing)
- File: `privacy.html` · Matches: 1
- Find:
```text
Trippy Trail is a small travel brand that plans group trips to places like Shangarh, Jibhi &amp; Shoja and Kashmir.
```
- Replace:
```text
Trippy Trail is a small travel company that runs group trips to Shangarh, Jibhi and Tirthan, Manali and Sissu, and Kashmir.
```

Everything else in privacy.html stays as written. Note: section 06 says the site is hosted on GitHub Pages. [OWNER TO CONFIRM: is that still true?]

---

## 20. 404.html

The heading "This trail doesn't go anywhere." stays (a single light line is fine).

### 20.1 Body text
- File: `404.html` · Matches: 1
- Find:
```text
The page you were looking for has moved or never existed. Let's get you back on the path.
```
- Replace:
```text
The link may be old or mistyped. All our trips are on the home page.
```

---

## Sections to cut (summary)

1. **"Daydream" band** (`#next-memory`): repeats the trip cards and gallery with the same photos.
2. **"Feeling" section** (`#approach`): abstract filler. Keep it only if rewritten as "How we run trips" (section 10) and the owner writes the intro.
3. **Journal / Instagram grid** (`#journal`): third use of the same photos. Merge into the gallery or cut.
4. **Scrolling marquee strip**: decoration only. If it stays, use place names (section 3).
5. **Browser-only review form**: hide until real reviews exist. Keep the "Coming soon" note.
6. **"Try photos in the layout" button and photo preview dialog**: developer tool, not for visitors.
7. **Footer business-details rows showing "To be added"**: hide each row until it has a value.

## [OWNER TO CONFIRM] list

1. Intro for "How we run trips" (10.4): who runs Trippy Trail and why, in the owner's own words.
2. Instagram line (11.3): only keep it if batch dates and updates really go up on Instagram.
3. Shangarh day 2: that the meadow is temple land with house rules (quiet, no litter).
4. Jibhi day 3: Serolsar Lake walk "roughly 5 km each way".
5. Kashmir day 2: name the gardens (for example Nishat and Shalimar Bagh) if they are fixed.
6. Chehni Kothi and Raghupur Fort: add them only if groups actually go there.
7. Delhi pickup point and reporting time (suggested FAQ).
8. Business details: registered name, GST number, tourism registration.
9. Hosting statement in privacy.html (GitHub Pages).
10. "Delhi to Delhi": the brief describes all trips as Delhi to Delhi, but the site data has Shangarh starting and ending at Aut bus stand and Kashmir at Srinagar airport (travel there is excluded). I kept the site data. If Shangarh and Kashmir are also meant to run from Delhi, the trip data, inclusions and exclusions need changing, not just the copy.
11. Hero headline option (2.1): keep the tagline as the H1, or use "Delhi to the hills."
