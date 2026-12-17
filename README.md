# Trippy Trail

Website and booking system for Trippy Trail ("Good vibes. Great trails.").

| Folder | What it is |
|---|---|
| `website/` | The live static site (HTML/CSS/JS, PWA). Deployed to https://trippytrail.in by GitHub Pages on every push to `update-nov-2026`. Go-live checklist: `docs/LAUNCH-NOTES.md` (kept out of `website/` so it is not published). |
| `backend-node/` | Node 22 + Express + SQLite booking backend (Razorpay, seat holds, admin). See `backend-node/README.md`. Run tests with `npm test`. |
| `.github/workflows/pages.yml` | Publishes `website/` to GitHub Pages. |

New to the code? Start with `docs/DEVELOPER-GUIDE.md`.

Business rules: 5% group saving from 8 travellers, 1–30 travellers per booking, no coupons.
