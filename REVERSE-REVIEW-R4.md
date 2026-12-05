# Reverse-review R4 — space game v3 verification (my own eyes)

Date: 2026-12-05 ~00:10 CST. All 4 v3 shots viewed full-size + contact sheet.

## Verified fixed (R3 W1–W7)
- W1 dead bottom third: 194 stars (110 far / 70 near / 14 bright with halo),
  5 nebulae, wash alpha 0x40, orbit rings 0.22. Frames read as vistas at
  full size and at contact-sheet size. Residual: the lower third of the
  scan/discovery frames is still the sparsest zone (mostly dark + orbit
  arcs); the planet dominates the sheet, so this is acceptable, not a
  blocker.
- W2 discovery shown: the wrecked freighter sits on the ring's left tip
  (two hull fragments + debris + blinking amber beacon), 28 ice-debris dots
  ride the two ring ellipses, and the 36-particle burst (r=60, life 2.0s)
  leaves a fading gold sparkle field visible in the shot. The wreck is
  small at thumbnail scale but identifiable at full size; the banner + log
  carry the story, the wreck confirms it.
- W3 flat planets: Kargath now reads as a sphere — body gradient
  lighten+100/darken−110, dark terminator crescent on the lower-right limb,
  bright atmosphere rim arc on the upper-left limb, bands at 0.40 alpha
  plus one dark band. Same treatment applies to every body (shared
  drawPlanet).
- W4 empty end frame: zoom 1.3 — The Hollow is a ~235px derelict top-right
  with visible crater + broken arcs, the ship is ~80px bottom-left with its
  ring, overlay 0.45 lets the starfield read through. The card, the title,
  and the restart line are all clear of both bodies.
- W5 ship motion: angle-based trail (3 fading dots behind the nose while
  thrusting) shows in the cover next to the flame; real play gets the same
  trail whenever it thrusts.
- W6 ship label contrast: dark pill behind "YOU · KESTREL", measured
  worst case 10.86:1 (pill over the brightest lit-limb pixel) — passes the
  4.5:1 text bar with margin. No label/panel overlap in any shot.
- W7 ring behind the log panel: scan and discovery rings now stop at the
  panel edge (ring right edge 1064 ≤ 1064, asserted in tests). The ring
  reads as complete in both shots.

## Deviations from the R3 plan (found by viewing, fixed, recorded here)
1. Trail is angle+thrust based, not velocity-based: the cover holds the
   ship still (see 2), so a velocity trail would be empty in the shot that
   needs it most; exhaust trailing the nose while thrusting is the more
   physical rule anyway, and it is deterministic.
2. Cover pose changed to demoHold + dx/dy −170/−70: the live loop's thrust
   (260 px/s²) carried the ship ~470 units into Kargath during the 1.5s
   screenshot wait, stacking the new ship-label pill on the planet's name
   and blurb. demoHold holds the ship exactly where posed while the flame,
   exhaust, trail and fuel burn stay on (fuel 77 → 72 in the shot). The
   planet lands at screen (810, 470), ring at the panel edge.
3. Discovery particles' life 0.8 → 2.0s: the burst had expired before the
   1.5s screenshot, so the "bigger particles" change was invisible. Now a
   fading sparkle field survives to the shot.

## Interface audit (skill order)
- Contrast: ship label 10.86:1 worst case; NAV pill, scan label, banner,
  log, HUD all dark-on-light or light-on-dark with pills — pass.
- Layout: no clipped/overlapped content in any of the 4 shots at full
  size; planet labels clear of banners and panels; end card clear of the
  Hollow and the ship.
- Writing/typography/colors: unchanged from R2 (verified then); the
  "SURVEYED" / "✓ KARGATH" states agree with the log.
- Known residual (not fixed): minimap labels still collide at
  contact-sheet size — the map is secondary to the main view and the
  collision-skip already prevents overlap at full size.

## Numbers
- Tests 37/37 (28 existing + 9 new: sky counts, debris-on-ellipse,
  wreck offset, discovery wreck, pose geometry incl. cover, trail math).
- take-shots: 0 console errors; play smoke green (fuel 95.7, speed 309,
  ship moved, title → play on Enter).
- Arc monotonic across the sheet: score 250 → 250 → 500 → 1980;
  discoveries 2 → 2 → 3 → 8; fuel 72 → 68 → 70 → 34;
  time left 328 → 248 → 189 → 78; log stamps 02:30 → 03:50 → 04:50.
- One self-inflicted bug caught by the shot run, not by tests: game.js
  used SHIP.thrustFuel without importing SHIP (pageerror, fixed, re-shot).
