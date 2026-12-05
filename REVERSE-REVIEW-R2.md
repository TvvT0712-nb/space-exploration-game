# Reverse-review R2 — space exploration game (round-2 revision)

Date: 2026-12-05 ~18:05 CST. After the R1 fixes, re-verified with my own eyes.

## Re-check of R1 findings
- **N1 (empty void): FIXED.** All 4 new shots show a full starfield top to bottom;
  the bottom third is no longer black. Contact-sheet downscale (640px, cover large
  on top, 3 thumbnails beneath) reads as a complete game at a glance: planet,
  ship, HUD, star map, log all legible.
- **N2 (incoherent arc): FIXED.** take-shots probes: cover 250 data / 2 disc /
  fuel 71 / 328s left → scan 250 / 2 / 68 / 248s → discovery 500 / 3 / 70 / 188s
  → end 1980 / 8 / 34 / 78s. Time, data, discoveries monotonic; the one fuel
  rise (68→70) is the +10 salvage fuel printed in the discovery banner itself.
  Log stamps run 01:02 → 02:28 → 02:30 → 03:50 → 04:50 across the sheet.
- **N3 (smiley Hollow): FIXED.** End shot: broken arcs + off-axis crater; reads
  as a derelict planet, not a face.
- **N4 (cover composition): FIXED by N1.** Frame reads full; zoom left at 1.0.
- **N5 (scan spacing): FIXED.** Ship sits just outside the closing scan ring,
  planet right, ring visible between them.

## New check: discovery banner overlap (found while viewing, fixed same round)
The Kargath label (r=118) sat high enough to clip the banner's bottom edge.
Fix: discovery pose dy 50 → −90 (planet down-right, label at y≈358, clear).
Re-took all shots; verified the label is fully visible.

## Verification
- Tests 28/28 pass (24 existing + 4 new sky tests).
- take-shots.mjs: 0 console errors; play smoke test green (title → play,
  thrust burns fuel 100→93.6, speed 436, ship moves).
- Kit check run without transcripts: fails only on the transcript gate (the main
  agent's bundle step) plus the usual submission-time checks — no code problem.
- Determinism: two take-shots runs produced identical probe values; screenshots
  re-taken after the pose fix only.

## Remaining nits (judge-noise, not taken)
- Kargath's ring passes behind the discovery-log panel in the scan/discovery
  shots — reads as depth (panel is a HUD element), planet body fully visible.
- Minimap labels are small at contact-sheet size — secondary element; the star
  map's job is carried by the dots + the main view.
- Nebula wash is subtle by design (alpha ~0.19); the stars carry the fill.

## Loop state
No further concrete problem found. R2 exhausted — proceed to bug-hunter audit,
then commit. Changes: world.js (buildScreenSky + attach), render.js (screen sky
draw + derelict face fix), shots.js (monotonic arc, Kargath scan/discovery),
tests/sky.test.mjs (new), REVERSE-REVIEW-R1.md, REVERSE-REVIEW-R2.md.
