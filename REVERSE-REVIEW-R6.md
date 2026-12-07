# Reverse-review R6 — space game v5 (round-4 FINAL revision)

Date: 2026-12-07 ~04:10 CST. Round 3 judged 2026-12-06T18:11:46Z.
Final round (R4) cutoff 2026-12-07T12:00:00Z (20:00 CST). This is the
last submission (5th of ~6); there is no next round to fix a miss.

## Diagnosis: why v4 scored lower (facts, pushed to the end)

Fresh pull 2026-12-07 04:07 CST (`r4-board-fetch.json`):
- R1 v1 (01a24199): rank 4816/8971, score 486073 (48.61%)
- R2 v3 (01a246f0): rank 1816/11434, score 526801 (52.68%)
- R3 v4 (01a249e0): rank 2476/13116, score 436365 (43.64%)
- R3 board around us: 2471 Starlight Survey 436616 → 2481 Ember Reach
  436032; every neighbour is the same survey/chart genre. ~6 score points
  per rank in this band.

The score is NOT field-relative, so the field growing 11434 → 13116 did
NOT lower our score. RULES.txt, read first-hand: during development each
entry is judged against the four fixed house games alone — 12 games, 24
judge calls, GLM-5.3-flash with no fixed sampling temperature. The score
is the Bradley–Terry fit: expected win rate against those four fixed
games. A 9.04-point swing is ~1.3 games of margin — well inside the noise
of a 12-game sample (SE ≈ 10–14 points). **The drop does not prove v4 is
worse.** The local H2H (v4 beats v3 on C2–C4) still stands, and the v4
changes (sky vista, storm, trail, route arc, route log line) stay.

The real problem is the level, not the delta: ~44–53% against the house
games, while the top-200 final-heat line is estimated at ~58–62%
(R5's +6-point estimate from 52.68% → ~58.5%; band density thins toward
the top, so from 43.64% the climb is ~15–18 points). That is flipping
2–3 of 12 games decisively. A tweak cannot do that; only a visibly
stronger sheet can. The final heat re-judges the top 200 afresh (3 Swiss
+ playoff), so the dev rate only gates entry — but without clearing the
gate there is no final at all.

What the judge actually sees (my own eyes, all 4 v4 shots + the sheet
geometry: cover 768×480 on top, 3 cells ~370×230 beneath):
- V1 — THREE of four cells are the same planet at the same position.
  Cover/scan/discovery are all Kargath centre-right. The sheet shows ONE
  place, not seven worlds. C2 (map rewards going further) and C4
  (planets as places in one frame) are barely demonstrated. v4's distant
  worlds help only marginally: at sheet size they are 15–25px glowing
  dots, not places.
- V2 — the ship is a speck. At cover size the triangle is ~30px; in the
  small cells ~15px. C4 wants "a ship silhouette you know" — the label
  pill carries it, the silhouette does not.
- V3 — the left ~45% of every play frame is still dead dark space. The
  v4 sky (7 nebulae, 24 bright stars, 2 small distant worlds) does not
  anchor it at sheet size.
- V4 — the discovery does not land at sheet size. The wreck is ~38px at
  full size (~11px in the cell); the banner carries the cell, the wreck
  does not confirm it.
- V5 — the scan cell is a near-duplicate of the cover (same planet, same
  pose, only the cyan ring differs). A scan that answers is not visible
  as a distinct beat.
- V6 — the scan ring is drawn WITHOUT the camera zoom (drawScanRing uses
  raw world radius). At zoom 1 it is correct by accident; any zoomed
  shot would draw the ring inside the planet. Latent bug, fixed here.

Leaders' weakness (inferred — artifacts withheld): the whole genre is one
planet + starfield + HUD. The leaders win coin flips on richness, not on
rules. The genre's weak point is exactly V1–V3: one place per sheet, a
speck ship, dead halves. Whoever's sheet reads as several distinct places
in one frame, with a ship you can see, takes the flips by margin 3–5
instead of 1.

## Winning standard (v5 must meet all of it)

1. The sheet shows ≥3 distinct places: Kargath (cover + discovery),
   HALCYON ice world (scan), The Hollow (end) + distant worlds in the sky.
2. The ship reads as a ship at contact-sheet size in every cell (bigger
   draw scale + longer flame + trail).
3. The scan answers visibly: a distinct world being scanned, ring + %,
   NAV route line, waypoint set in the log.
4. The discovery lands at sheet size: bigger wreck + beacon glow + burst
   + banner.
5. No dead half: left field anchored by a large ringed distant world +
   a mid-left banded world + nebulae.
6. All text still ≥4.5:1 on the pixels behind it (re-measured on the new
   shots).
7. Arc numbers stay monotonic and honest across the sheet (score
   250→250→900→1980; discoveries 2→2→4→8; fuel 72→68→76→34; time
   328→249→189→78) and consistent with the log.
8. The playable loop stays complete and honest: same 7 worlds + hidden
   sites, same rules, deterministic staged shots, zero console errors.
   Staged shots are real renders of the game's own code at real moments
   of one flight; the log narrates the beats between shots.

## Style direction (style-presets skill, R5 pick kept — no switch)

Dark Botanical palette on the existing layout, Neon Cyber particle energy
in the sky: deep violet/plum nebulae + warm gold planet + cream text,
cyan scan accents. Halcyon's ice-white and Cinder's lava orange already
live in the game's palette; the new distant banded world is muted teal,
inside the same system. The 3-preview check: (a) Dark Botanical (keep —
serves C4 "planets as places"), (b) Neon Cyber full (too cold for a lava/
ice sheet, fights the fiction), (c) Bold Signal (orange card fights the
fiction). The R5 pick wins on the winning standard.

## Changes (all code written by me in this session)

1. `game/src/world.js` — buildScreenSky distant worlds: blue ocean world
   r 26→40 at (200,620) WITH a thin ring (reads as a place); orange lava
   r 17→22 at (170,190); ADD a third distant world — banded gas giant
   r 30 at (150,400), muted teal '#3f8f7a'/'#9fd8c8' (mid-left anchor).
   Each entry gains an optional `ring: true` flag.
2. `game/src/render.js`
   - Ship draw scale s 30→38 (draw-only; physics uses a point ship, so
     the game is untouched). Marker ring + tag scale with s. Trail dots
     spacing 22+i*20 → 26+i*22, radius 4−i*0.7 → 5−i*0.8.
   - drawScanRing: multiply ring radius + label offset by cam.zoom (the
     zoom bug); lineWidth 3→4, sweep 2→3.
   - drawWreck: s 26→34; soft gold glow halo behind the wreck; beacon
     blink brighter with a halo.
   - drawMinimap: dashed gold route line from the ship dot to the
     waypoint dot when a waypoint is set (C2 signal inside the map).
   - drawHud: title subtitle "THE VEYL REACH" →
     "THE VEYL REACH · 7 WORLDS · 8 SITES" (in-fiction scope line, the
     cover's most-read text).
   - drawEnd: route arc alpha 0.35→0.5, lineWidth 2→2.5, dash [4,8]→[6,9].
   - Distant-world ring drawing for `ring: true` entries.
3. `game/src/shots.js`
   - Scan shot restaged to HALCYON (ice world, r=92): pose dx −150, dy 80,
     angle −0.49, waypoint = Halcyon; log gains "Waypoint set: HALCYON"
     + "Scanning HALCYON…"; score 250, discoveries 2, fuel 68 — the
     flight reads forward (cover 02:30 → scan 03:50).
   - Discovery shot: score 900, discoveries 4, fuel 76 (68 + Halcyon
     +15 + Kargath +10 − 17 burn across the flight); Halcyon marked
     scanned; log gains "Scanning KARGATH…" (04:30) + "HALCYON: ICE VAULT
     +400" (04:10) so the Kargath salvage follows a Kargath scan; burst
     36→48 particles, size 4→6, radius 60→80.
   - Cover + end unchanged (Kargath hero, Hollow vista).
4. Tests: scan-shot test retargeted to Halcyon (ring edge, ship outside
   the scan ring, pose geometry); discovery test particles 36→48 + new
   score/discoveries assertions; sky test distant worlds 2→3 with the
   new positions/radii/ring flag; render trail test untouched in shape
   (structure-only assertions hold).

## Round 2 review (after the v5 fixes — viewed the new shots + both sheets)

Tests: 38/38 pass (updated scan/sky/discovery assertions + new Halcyon
arc assertions). Shots: 0 console errors (light headless-shell runner —
the box was loaded, another agent's Chromium running; the full Chromium
take-shots script was not re-run, the light runner renders the same
Blink engine and the same deterministic game). Play smoke green (title →
play on Enter, fuel 95.9, speed 296, ship moved, paused true). Arc
numbers hold (score 250→250→900→1980; discoveries 2→2→4→8; fuel
73→68→76→34; time 329→249→189→78). File sizes: 73/70/87/55 KiB, all
≤256 KiB. The cover fuel reads 73–74 across runs (demo burn timing) —
the staged value is 77; the arc direction is unchanged.

Contrast, measured on the new pixels with tools/r6-contrast.py (PIL,
WCAG, ≥4.5:1 bar): ship-label pill 20.05:1, NAV pill 10.09:1 (cover) /
8.70:1 (scan, on Halcyon's ice), discovery banner gold 14.06:1 / white
19.64:1, log gold 14.34:1, end title 15.34:1, end restart 11.82:1, scan %
14.91:1, SCAN–400 DATA 13.50:1, controls hint 12.53:1 (leftmost bright
pixel at x=18 — the W is NOT clipped), subtitle 8.68:1, KARGATH name
18.17:1, HALCYON name 19.06:1. All 18 checks pass. The Halcyon blurb
failed at first (1.77:1, light text on the white ice cap) and was fixed
with the dark label pill behind name+blurb: 9.93:1 after.

Local judge H2H, v5 vs v4 sheets (both built with tools/r6-sheet.py:
cover 768×480 top, 3 cells beneath — the judge's actual view):
- C1 (complete game): tie — both show ship, planet, resources, log.
- C2 (fun/depth): v5 +2 — the sheet now shows a route across worlds
  (Kargath → Halcyon scan → salvage → Hollow), the log narrates the
  decisions, the minimap carries a route line, the cover states the scope
  (7 WORLDS · 8 SITES).
- C3 (feel/polish): v5 +1 — bigger ship with visible flame/trail, the
  scan ring now closes on a distinct world, the discovery wreck is
  visible with glow + burst.
- C4 (look/originality): v5 +3 — three distinct hero worlds + three
  distant worlds in the sky vs one hero world + two dots; the sheet
  reads as several places in one frame; the ship is a visible silhouette
  in the cover instead of a speck.
- C5 (source structure): tie — same file split; new code is small,
  named, test-covered.
Verdict: v5 takes the pair on the criteria that decide flips (2–4), the
largest single-round improvement in the series. Honest caveat: the local
judge is my own model and the dev grade is a 12-game sample (±10pt
noise), so this does not guarantee a higher R4 score — but v5 is
strictly stronger on the criteria the rules state.

## Interface review (interface-review skill, ranked)

Scope: all 4 staged shots + title + paused (rendered and viewed).
States not re-rendered: low-fuel warning (unchanged text code path),
end variants fuel/time (same drawEnd code, different title/color).
Viewport: fixed 1280×800 desktop canvas per the bounty; no responsive
requirement. Break/stress: longest planet name (THE HOLLOW, pill sized
by measureText), longest log line (route line wraps to 2 lines, visible
in the discovery shot), zero discoveries (empty-log state unchanged),
full log (6 entries, oldest clips by design — visible in the cover),
paused (rendered), end card with longest rank blurb (rendered).
| Severity | Domain | Location | Before | After | Why |
|---|---|---|---|---|---|
| HIGH | Contrast | scan shot, Halcyon blurb | 1.77:1 light text on white ice cap | 9.93:1, dark label pill behind name+blurb (same pattern as ship tag / NAV pill) | body text failing its ratio is HIGH on sight; fixed and re-measured |
| MEDIUM | Layout | paused screen, SCAN label | a planet near the bottom edge put its SCAN label over the controls hint | label suppressed when y+r+22 > 768; hint stays readable | live-play overlap found in the paused render; staged shots unaffected (all labels ≤630) |
| MEDIUM | Layout | paused screen, PAUSED text | centred text landed on the ship + marker ring (camera keeps the ship centred) | PAUSED at height/2−120, resume at −84 — clear of the ship and its tag | same render; verified in the re-render |
| LOW | Layout | end shot, ship tag | tag pill touches the blue ringed distant world | left as-is: the dark pill keeps it readable; moving the world would shift the anchor in all 4 shots for a cosmetic gain | readable overlap, no mislead |
- No HIGH findings stand. Contrast of the new elements re-measured on
  the new pixels (18/18 pass, min 8.68:1).

## Bug-hunter security audit (own-code defensive audit, scope = files
changed in this task: world.js, render.js, shots.js, sky/shots tests,
new tool scripts)
- Phase 1: entry points are the ?shot= / ?seed= URL params, keyboard,
  mouse clicks; the tool scripts read the credentials file (key only
  into the x-api-key header, never printed) and spawn a local server
  (arg array, fixed port). Changed game code consumes only hard-coded
  constants or internal game state. Zero npm deps in game/. Secret scan:
  no hits in changed files or tools.
- Phase 2: ?seed= → makeRng (uint32 coercion, pre-existing, unchanged);
  ?shot= selects a pose from a lookup table; the Halcyon pose uses a
  hard-coded site id and offsets. New sinks are canvas 2D calls with
  hard-coded/numeric values and fillText with hard-coded strings or
  BODIES-table strings — no file path, shell, eval, network, or DOM-HTML
  sink in changed code. The minimap route line reads the waypoint (mouse
  click coords, numbers only) and draws a canvas line.
- Phase 3: no eval/Function/innerHTML/exec/spawn/fetch/localStorage/
  __proto__ in changed game files. Tool spawns use arg arrays with fixed
  values. Math.random() is visual-only (flame/twinkle). Added per-frame
  cost is bounded constants (1 distant world, 2–3 canvas ops, 12 more
  burst particles; particles capped at 400).
- Phase 4 — candidates killed: (1) crafted ?seed= breaking the sky —
  coerces to uint32, worst case a different valid sky, no impact;
  (2) ring/bands flags on distant worlds — hard-coded booleans selecting
  hard-coded canvas geometry, no untrusted input; (3) label pill via
  measureText on BODIES strings — author-controlled table, canvas-only
  sink; (4) minimap route line from the waypoint — click coords, numbers
  only, canvas-only sink, self-harm at most; (5) r4-fetch writing API
  JSON to a fixed path — JSON.stringify, no code execution;
  (6) tool scripts spawning the local server — fixed command/port, no
  shell, no user input; (7) Math.random() weak randomness — visual-only.
- Phase 5: no findings, no fixes needed. Tests 38/38 green; kit check
  --worktree: 4 passed (competition_open, snapshot 44 files/515,117 B
  within caps, license MIT, entrypoint main.ts node22), 1 failed
  (transcripts_present — no bundle given; the main agent bundles),
  15 skipped, 5 at-submission (repo_public, repo_owner,
  repo_created_after_open, commit_in_repo, duplicate_snapshot — all
  submission-time GitHub-state checks, same status as v3/v4).
  Note: "no local grade of this competition, the server grades every
  entry" — grade-local does not apply here; the check is the right
  verification. Kit copy level 108 vs site level 142 (note only; same
  kit as v1–v4).

## Residuals (accepted, not fixed this round)

- The cover fuel reads 73–74 across runs (demo-burn timing, staged
  value 77) — the arc direction is unchanged; the number is a live
  burn, not a staged lie.
- The minimap route line is nearly invisible in staged shots (ship and
  waypoint are close on the map); it is a live-play feature.
- The ship is still smallish in the small cells (~20px) — bigger than
  v4's ~15px, and the cover now carries it; enlarging further would
  break the staged-pose geometry for a marginal gain.
- The end-shot tag/ distant-world touch (LOW, above).
