/* Trippy Trail owner settings. Edit this file to change contact numbers and departure dates. */
/* OWNER INPUT: real departure dates per trip, as "YYYY-MM-DD" lists, e.g. shangarh: ["2026-12-04","2026-12-18"].
   Leave a list empty when there are no dates yet: the booking form then says "Dates announced soon".
   Jibhi-Shoja-Tirthan and Manali-Sissu are price-on-request trips: their dates show as "Next batch" on the site. */
window.TRIPPY_DEPARTURES = { shangarh: [], jibhi: ["2026-12-18", "2026-12-24"], manali: ["2026-12-24"], kashmir: [] };
/* OWNER INPUT: trips whose list above is empty because dates are given on request. They say "Dates on request"
   instead of "Dates announced soon". Kashmir is here until the owner confirms its dates and trip length.
   To bring dates back: add them to TRIPPY_DEPARTURES and take the trip out of this list. */
window.TRIPPY_DATES_ON_REQUEST = ["kashmir"];
/* OWNER INPUT: the last day of a batch, when it differs from the trip length on the site. Start date: end date.
   Leave a trip out to use its usual length (for example 5 days for Jibhi: 18 Dec -> 18-22 Dec). */
window.TRIPPY_DEPARTURE_ENDS = {};
/* Festive looks on the home page. Each one switches itself on at the start of "from" and off at the end of "to"
   (India time), so nothing needs deleting afterwards. look: "christmas" or "new-year". For next year, change the dates. */
window.TRIPPY_FESTIVE = [
  { look: "christmas", from: "2026-12-23", to: "2026-12-25", greeting: "Merry Christmas from Trippy Trail" },
  { look: "new-year", from: "2026-12-26", to: "2027-01-10", greeting: "Wishing you a happy 2027" }
];
/* OWNER INPUT: add verified numbers here to switch the WhatsApp and call buttons on.
   whatsapp: country code + number, digits only, e.g. "919876543210" (no +, spaces or dashes).
   phone: same format; a leading + is allowed. Leave both empty to keep every button hidden. */
window.TRIPPY_CONTACT = { whatsapp: "918920933972", phone: "+918920933972", email: "Trippytrail.in@gmail.com" };
/* OWNER INPUT: business registration details shown in the footer. Leave a value "" until you have it; nothing is shown as registered until it is filled in.
   registeredName: the legal name the business is registered under. gstNumber: your GST number. tourismRegistration: your state tourism registration number. */
window.TRIPPY_BUSINESS = { registeredName: "", gstNumber: "", tourismRegistration: "" };
/* Live booking. Off =the site stays a demo. Turn on (enabled: true) only when the API is running and the owner inputs are in.
   base: leave "" when the website is served by the Trippy Trail server itself (same address); otherwise the API address, e.g. "https://api.example.com". */
window.TRIPPY_API = { enabled: false, base: "", turnstileSiteKey: "" };
/* OWNER SWITCH: online payment gateway (Razorpay). Hidden for now: the client does not want online payments,
   so visitors contact the team on WhatsApp or by phone to confirm and pay.
   Nothing is deleted: set enabled: true to show the payment step, payment wording and Razorpay checkout again. */
window.TRIPPY_PAYMENTS = { enabled: false };
document.documentElement.classList.toggle('payments-off', !window.TRIPPY_PAYMENTS.enabled);
