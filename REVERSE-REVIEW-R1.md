# Reverse-review R1 — space exploration game (round-2 revision)

Date: 2026-12-05 17:45 CST. Round 1 judged: rank 4816/8971, score 486073.
Round 2 cutoff 2026-12-06T00:00:00Z (Dec 6 08:00 CST); entries close 2026-12-07T12:00:00Z.
Board: blind, only around-you rows visible (4811–4821, scores 486316–485914, dense band);
no neighbor artifact URLs anywhere — no neighbor covers to download. Reverse-review is
therefore ours vs the win criteria + the judge's revealed preferences from prior rounds
(racing diagnosis: cover must show theme/subject/state, no empty frame; wordloom: staged
shots must form a coherent, high-potential playthrough).

## What I viewed (my own eyes)
All 4 submitted screenshots, full size. Cover is the strongest frame: big ringed Kargath,
YOU·KESTREL marked, NAV + SCAN labels, star map, discovery log, HUD all readable.
But every frame shares the same structural weakness.

## Findings (judged impact order)

### N1 — every frame is ~50% empty black void (BIGGEST)
Root cause in code, not taste: stars are world-space (520 over the whole 6400×4200 world),
so a 1280×800 viewport shows ~20 tiny stars; the 9 nebulae are world-fixed r 420–900
blobs at alpha 0x55, almost always off-screen or invisible. Cover bottom third is pure
black; scan/discovery shots have void between ship and planet and below both.
Judge sees a contact sheet; half-black frames lose pairwise to games that fill the frame.
FIX (renderer-only, no gameplay change): screen-space parallax sky — 2 star layers
(~180 stars, seeded, wrap around the viewport, parallax 0.12 / 0.35) + 3 soft
screen-space nebula washes. Pure function buildScreenSky(seed) in world.js, unit-tested
(count, bounds, determinism), drawn in drawWorld before the world layers.

### N2 — the four staged shots are NOT a coherent mission arc
HUD numbers run backward across the sheet (sheet order = cover → scan → discovery → end):
- cover: 04:28 left, 250 data, 2/7, fuel 70
- scan: 06:22 left, 100 data, 1/7, fuel 81
- discovery: 05:29 left, 250 data, 2/7, fuel 88
- end: 1980, 8/8, fuel 34
Fuel RISES 70→81→88 across shots 1–3 with no refuel in any log; time-left rises
04:28→06:22 then falls. A judge reading four frames as one flight sees a ship that
gains fuel while flying. FIX: re-time into one monotonic arc and make scan + discovery
the same continuous beat (approach → scan → salvage at Kargath):
- cover @150s (02:30, 330 left): 250 data, 2 disc (Cinder+Thale), fuel 77→~70.
  Log: Cinder@62, Thale@148, Echo Relay@148, Waypoint Kargath@150.
- scan @230s (03:50, 250 left): scanning KARGATH 68%, 250 data, 2 disc, fuel 68.
  Log adds "Scanning KARGATH…"@230.
- discovery @290s (04:50, 190 left): KARGATH RING SALVAGE lands, 500 data, 3 disc,
  fuel 70 (+10 salvage fuel explains the small rise). Banner + particles at Kargath.
  Log adds "KARGATH: RING SALVAGE +250"@290. (Ancient Chart beat stays in the cover
  log; the discovery banner becomes the salvage — same "discovery lands" moment.)
- end @402s: unchanged (1980, 8/8, fuel 34, T+06:42).
Fuel arc 77→70→68→70(+10 salvage)→34; data 250→250→500→1980; time strictly forward.

### N3 — The Hollow reads as a smiley face on the end screen
Derelict kind draws one arc (0.3→2.4 rad) + one dark crater dot at (+0.2r, −0.2r):
in the end shot it is an eye + a smile. FIX: break the arc into two shorter arcs
(0.3→1.1, 1.9→2.6) and move the crater to (−0.35r, +0.3r).

### N4 — cover composition: planet + ship sit upper-middle, bottom third empty
N1's sky fill mitigates most of it. Do NOT change zoom (1.0 keeps Kargath's rings and
labels intact); re-check after N1 lands. If the bottom still reads empty, add a faint
distant second body in the cover pose instead of zooming.

### N5 — scan shot: ship and planet far apart, void between
Pose for the Kargath scan closer (−300, 90): ship just outside the scan ring
(r = 118×1.35 = 159), planet right, ship left, ring visible between them.

## Not taken
- Theme/world change (neighbours are all survey/chart games; ours is a coherent loom of
  the same genre — a reskin is out of scope and the cover already reads).
- New mechanics (fuel cache pickups in-flight, hazards): the loop already has
  fuel/time/data/discoveries/hidden sites; new systems risk breaking the 24/24 tests
  and the staged shots for marginal judged gain. Depth is shown, not added, this round.
- Neighbor covers: unavailable (blind board, no artifact URLs).

## Verify after fixes
- node --test (24/24 + new sky tests)
- tools/take-shots.mjs (0 console errors + play smoke test)
- View all 4 new shots + a contact-sheet downscale (cover large, 3 small) for readability
- R2 reverse-review, then bug-hunter, then commit
