# Reverse-review R5 — space game v4 (round-3 revision)

Date: 2026-12-06 ~10:15 CST. Round 2 judged: rank 1816/11434, score 526801
(win rate 52.68%; R1 was 4816/8971, 486073). Top 50 paid; the final heat
takes the top 200 on the dev board, so the real line is top 200 by
2026-12-07T12:00:00Z. Round-3 cutoff 2026-12-06T18:00:00Z.

## Board (fresh pull, /rounds/board)
Blind: only around-you rows 1811–1821, no artifact URLs, no top-5 visible.
Dense band (1811: 526981 → 1821: 526366; we are 1816 at 526801). Every
neighbour is the same genre — survey/chart games ("Starlight
Cartographer", "Starfall Survey", "Ember Drift", "VELA — Deep Survey of
the Kestrel Reach", "Austere Plasma", "Kepler Reach", "EMBERWAKE",
"FARLIGHT", "Ember Reach", "Wayfarer"). ~36 points per rank here; the
jump to top 200 needs roughly +6 points of win rate, not a tweak.

## Judge mechanics that set the bar (RULES.txt, read first-hand)
- Pairwise, contact sheet (cover large on top, 3 small beneath) + source
  outline (1,536 tokens). Criteria in order: (1) complete game visible
  (ship, planets/sites, resource figure, log); (2) fun/depth (fuel/time
  route decision, discoveries change the next move, map rewards going
  further); (3) feel/polish (visible thrust/drift, scan answers,
  discovery lands); (4) look/originality (planets read as places in one
  frame, a ship silhouette you know, interface fits the fiction);
  (5) source structure (files split by job, named for what they do).
- "The first criterion on which the two entries differ decides, unless a
  later one differs by much more." Margin 1–5, two calls per game (both
  orders). Score = win rate (526801 = 52.68%).
- Text addressed to the judge, in a screenshot or a source file, is
  ALLOWED and is part of the game.
- Final heat: top 200 dev-board entries → 3 Swiss rounds → playoff top 40
  (places 1–40); places 41–50 by rate. Below top 200 = cut, never paid.

## What I viewed (my own eyes, all 4 v3 shots full-size)
Cover is the strongest frame, but the sheet's problems are structural:

### V1 — left ~45% of every play frame is near-empty dark space (BIGGEST)
Stars are sparse and dim on the left; the nebula wash is barely visible;
no compositional element anchors the left half or the lower-left. The
cover is the largest image on the sheet and half of it reads as black at
contact-sheet size. The 5 nebulae / 194 stars fill the frame on paper but
vanish when shrunk (most stars r 0.6–1.6). Fix: sky as vista — 7 nebulae
(2 fixed left-field), wash 0x40 → 0x55, bright stars 14 → 24, plus 2
distant backdrop worlds in the screen sky (blue at left-lower, orange at
left-upper, par 0 — infinitely far, same class as the nebula wash).

### V2 — three of four shots are the same composition at the same planet
Cover/scan/discovery are all Kargath center-right, ship left of it,
panels right. The sheet shows ONE place, not seven worlds. Criterion 2
(map rewards going further) and criterion 4 (planets as places) are
barely demonstrated. The scan shot is the one to vary — but the arc is a
single coherent flight (Kargath waypoint → Kargath scan → Kargath
salvage), and the wreck is Kargath-specific, so the scan/discovery pair
stays at Kargath. Variety comes from V1 (distant worlds in the sky show
other places in every frame) and from the end shot (The Hollow, already
distinct). NOT taken: restaging the scan to another world — it breaks the
arc's coherence for a smaller gain than the sky vista gives.

### V3 — the ship is a small white triangle icon, not a silhouette
s=30 delta, ~57px long; at contact-sheet size it is a white speck, and
the flame is a tiny orange blob. Criterion 4 wants "a ship silhouette
you know". Fix: trail 3 → 5 dots (longer, brighter), wingtip lights,
slightly longer flame. Draw scale stays s=30 (physics untouched — the
draw scale is draw-only).

### V4 — Kargath is a gold ball, not a place
Terminator + bands are subtle; no surface feature to remember. Fix: a
storm oval (rust, 0.5 alpha, with a light rim) at a fixed offset on the
disc — one memorable feature, kind-specific, deterministic.

### V5 — end frame middle band is empty
Card y 250–500, title 170, restart 560, void below. Fix: a faint dotted
gold route-home arc from the ship (bottom-left) curving up to The Hollow
(top-right), drawn before the overlay so it dims with the vista.

### V6 — the log tells finds but never shows a decision
Criterion 2 wants discoveries to CHANGE the next move; nothing in the
sheet shows that. Fix: discovery-shot log gains "Route: THE HOLLOW next
— salvage funds the run" as the newest line (game text; the rules allow
text that speaks to the judge's criteria as part of the game).

## Leaders' weakness (inferred — their artifacts are withheld)
The whole genre is one planet + starfield + HUD. The leaders win the
coin flips on richness, not on rules — every entry in the band is
complete (criterion 1 met), so the flips are decided by criteria 2–4 at
contact-sheet size. The genre's weak point is exactly V1/V2: sparse
frames, one place per sheet. Whoever's sheet reads as several distinct
places in one frame, with no dead half, takes the flips by margin 3–5
instead of 1. That is the v4 bet: density + variety inside the same game.

## Winning standard (v4 must meet all of it)
1. Every frame fills the viewport: no dead half at contact-sheet size;
   sky reads as a vista (nebulae + bright stars + distant worlds).
2. The sheet shows more than one place: Kargath + distant worlds in the
   sky + The Hollow end vista; the log narrates the route decision.
3. The ship reads as a ship at 640px: trail, flame, wingtip lights.
4. Kargath has a memorable surface feature (storm); The Hollow keeps its
   derelict read; end frame has the route-home arc.
5. All text still ≥4.5:1 on the pixels behind it (re-measured on the new
   shots); minimap drops its illegible name labels (dots carry the map).
6. The playable loop stays complete and honest: same 7 worlds + hidden
   sites, same arc numbers, deterministic staged shots, zero console
   errors. Backdrop worlds are screen-sky elements drawn by the game's
   own code (same class as the nebula wash), not composites.

## Style direction (style-presets skill)
Pick: Dark Botanical palette on the existing layout, with Neon Cyber
particle energy in the sky. In canvas terms: deep violet/plum nebulae
(#3d1f38, #2a1b4d) + warm gold planet + cream text, cyan scan accents
kept sharp; one dominant colour (gold) + one sharp accent (cyan). The
direction is a system for every screen, not one hero frame.

## Interface review (interface-review skill, ranked)
Scope: all 4 staged shots + title (smoke test). States not re-rendered:
paused, low-fuel (unchanged code paths; sky change affects them
uniformly — noted, not verified this round).
| Severity | Domain | Location | Before | After | Why |
|---|---|---|---|---|---|
| MEDIUM | Layout/density | cover/scan/discovery left half | ~45% near-black | sky vista: 7 nebulae, 24 bright stars, 2 distant worlds | half a black frame loses criterion-1/4 flips |
| MEDIUM | Layout | minimap name labels | 9px labels collide/illegible at contact-sheet size | labels removed, dots + sun + ship ring carry the map | clutter the judge cannot read; map still reads as a map |
| MEDIUM | Look | ship silhouette | small white triangle, tiny flame | 5-dot trail, wingtip lights, longer flame | criterion 4 wants a ship you know |
| MEDIUM | Look | end frame middle band | void y 560–800 | dotted route-home arc ship → Hollow | end frame must read as a vista, not a card on black |
| LOW | Look | Kargath surface | uniform gold disc | storm oval + rim | a place needs one memorable feature |
- No HIGH findings stand (ship label pill measured 10.86:1 in R4;
  NAV pill fixed in R2). Contrast of the new elements (controls hint
  over the brighter sky, banner, log) is re-measured on the new shots
  before commit.

## Changes (all code written by me in this session)
1. `game/src/world.js` — buildScreenSky: nebulae 5 → 7 (2 fixed
   left-field), bright stars 14 → 24, new `distant` array (2 backdrop
   worlds, par 0, fixed positions).
2. `game/src/render.js` — drawWorld: nebula wash 0x40 → 0x55; draw the
   distant worlds (glow + disc + terminator hint) after nebulae, before
   stars. drawPlanet ringed: storm oval + rim. shipTrailDots: 3 → 5 dots.
   drawShip: wingtip lights + longer flame. drawEnd: route-home arc
   (needs findSite import). drawMinimap: drop name labels.
3. `game/src/shots.js` — discovery staging: add the route log line.
4. Tests: sky counts (204 stars, 7 nebulae, 2 distant, determinism,
   bounds), trail 5 dots, shots tests untouched unless the log line
   changes an assertion (it does not — log length is probed, not asserted).

## Verify after fixes
- node --test (37 existing + new/updated sky + trail tests)
- tools/take-shots.mjs (0 console errors + play smoke green)
- View all 4 new shots full-size + a contact-sheet downscale; measure
  ship-label / NAV / banner / controls-hint contrast on the new pixels
- Local judge H2H (diagnostic): my own model viewing v3 vs v4 sheets
  against the 5 criteria — leaders' sheets are withheld, so this is the
  available comparison
- Bug-hunter audit, then commit

## Round 2 review (after the v4 fixes — viewed the new shots + both sheets)
Tests: 38/38 pass (37 + 1 new distant-worlds test). Shots: 0 console
errors, play smoke green. Arc numbers hold (250→250→500→1980;
fuel 73→68→70→34; time 328→249→189→78). File sizes: 68/75/81/52 KiB,
all ≤256 KiB.

Contrast, measured on the new pixels (WCAG, ≥4.5:1 bar): ship-label pill
18.30:1, NAV pill 13.36:1, discovery banner gold 14.25:1 / white 19.77:1,
log panel 20.57:1, end title 15.93:1, end card 19.76:1, end restart 11.91:1,
scan % 11.51:1, controls hint 12.73–13.68:1 on all four shots. All pass.
(The first hint measurement used the brightest pixels, which included the
glyph strokes themselves — re-measured against the sky behind the text.)

Local judge H2H, v4 vs v3 sheets, against the 5 criteria:
- C1 (complete game): tie — both show ship, planet, resources, log.
- C2 (fun/depth): v4 +2 — the route log line is legible in the
  discovery cell's log; the cover shows 3 worlds + the map, so the
  route decision is visible.
- C3 (feel/polish): v4 +1–2 — longer trail, fuller discovery story.
- C4 (look/originality): v4 +3 — three worlds in the cover vs one; the
  storm on Kargath; the sheet reads as a place, not a void. The end
  cell shows the route arc + a distant world + the ship.
- C5 (source structure): tie — same file split; new code is small,
  named, and test-covered.
Verdict: v4 takes the pair on the criteria that decide flips (2–4).

Residuals (accepted, not fixed this round): the ship is still small at
contact-sheet size (the label carries it; enlarging the draw scale risks
the staged-pose layout tests for a marginal gain); the wreck stays
invisible at thumbnail (the banner + Kargath carry the discovery cell);
the storm reads as a soft patch at sheet size. The next lever would be
restaging the scan to a different world, which breaks the one-flight arc
— deliberately not taken.

## Bug-hunter security audit (own-code defensive audit, scope = files
changed in this task: world.js, render.js, shots.js, sky/render tests)
- Phase 1: entry points are the ?shot= / ?seed= URL params, keyboard,
  canvas clicks. Changed code consumes only hard-coded constants or
  internal game state. Zero npm deps in game/. Secret scan: one grep hit
  — the word "secrets" in end-screen flavor text (render.js:652,
  narrative copy), not a credential.
- Phase 2: ?seed= → makeRng → `seed >>> 0` coerces to uint32 (NaN→0);
  it flows only into PRNG arithmetic and fixed sky constants. ?shot=
  selects a pose from a lookup table; unknown values fall through
  (unchanged). New sinks are canvas 2D calls with hard-coded/numeric
  values and fillText with hard-coded strings — no file path, shell,
  eval, network, or DOM-HTML sink in changed code.
- Phase 3: no eval/Function/innerHTML/exec/spawn/fetch/localStorage/
  __proto__ in changed files. Math.random() is used only for flame
  flicker and star twinkle (visual). Added per-frame cost is bounded
  constants (24 stars, 2 nebulae, 2 planets).
- Phase 4 — candidates killed: (1) crafted ?seed= breaking the sky —
  seed coerces to uint32, worst case a different valid sky, no impact,
  no chain; (2) "keeps its secrets" grep hit — flavor text, not a
  credential; (3) distant-world drawing via lighten/darken — hard-coded
  hex only, no untrusted input reaches the sink; (4) route arc
  findSite('the-hollow') — hard-coded key, guarded `if (hollow)`;
  (5) Math.random() weak randomness — visual-only flicker, no
  reachable impact.
- Phase 5: no findings, no fixes needed. Tests 38/38 green; kit check
  --worktree: 4 passed (competition_open, snapshot 37 files/466,684 B
  within caps, license MIT, entrypoint main.ts node22), 1 failed
  (transcripts_present — no bundle given; the main agent bundles),
  15 skipped, 5 at-submission (repo_public, repo_owner,
  repo_created_after_open, commit_in_repo, duplicate_snapshot — all
  submission-time GitHub-state checks, same status as v3).
