# ClearPath — Is This Door Open to Everyone?

> **Live Demo:** [aarav-clearpath.vercel.app](https://aarav-clearpath.vercel.app) — Live single-photo ADA doorway measurement app


One photo of a door with a letter-size sheet taped on it becomes an honest inches measurement against the ADA 32-inch standard. Built for the 2026 Congressional App Challenge (PA-17).

## Run it (2 min)
1. python3 -m http.server 8765
2. Open http://localhost:8765 (modules need http, not file double-click)
3. Click Load demo door, then Measure. Or load your own photo: tap 4 paper corners (TL, TR, BR, BL), tap both jambs, Measure.

## How it works
- js/geom.js: 8x8 homography solve (partial-pivot Gaussian elimination, student core), pixel-to-inch mapping, reprojection error, Monte Carlo tap-jitter CI.
- js/demo.js: synthetic 34.0 in door scene (labeled demo).
- js/app.js: 4-step flow (photo, corners, jambs, route plus report), top-down view, report-card export.

## Survey protocol
Letter sheet flat on door, 6-10 ft back, straight on, camera at handle height, full width in frame. Route width by tape (floor is not the door plane).

## Outputs (labeled in UI)
- Measured: your taps through the paper homography. Estimated: width with 95pct CI. Demo: synthetic only, labeled.

## Privacy
Photo never leaves the device. No accounts, no uploads, no analytics.

## Validate
node geom_check.mjs, node demo_check.mjs (both green Oct 22); real-door tape comparison protocol in research/clearpath_validation.md.

## Backup line
tosslab/ holds the parked physics-lab app (stable, synthetic-validated). Main submission line is ClearPath.

## AI disclosure
Scaffold and docs assisted by AI; homography, solver, and uncertainty math implemented and understood by the student, who photographs real doors, validates, and narrates. Details: docs/ai_usage_disclosure.md.

---

Author: [Aarav Shah](https://github.com/aarav-shah2010) (`aarav-shah2010`)
