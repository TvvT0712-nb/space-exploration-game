[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/TvvT0712-nb/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/TvvT0712-nb/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Starfarer — The Veyl Reach

You are the pilot of the survey skiff **Kestrel**, charting the Veyl Reach:
seven named worlds around the sun Veyl, each worth scanning, each holding
one discovery. Fuel burns only on thrust — coast to save it, dock at Veyl
Prime to refuel, and push outward: the outer worlds pay far more survey
data than the inner ones. Discoveries change the map — an Ancient Chart
reveals a lost relay, a spore signal marks a beacon in the ice dark. Eight
minutes on the mission clock. Finish the survey before it runs out.

## How to play

- **W / ↑** — thrust (burns fuel) · **A/D or ←/→** — steer · **SPACE** — retro-brake
- **E** — hold near a world to scan it (scan ring closes, discovery lands)
- **Click** — set a nav waypoint (bearing line + distance)
- **P** — pause · **M** — mute · **R** — fly again after the mission ends
- **Enter / click** — launch from the title screen

## The loop

Burn to get moving, coast, burn to stop. Every scan costs fuel and time,
so the route is the decision: sweep the cheap inner worlds first, or burn
straight for the 500-data archive at The Hollow and hope a fuel cache is
on the way? Hidden sites only appear when a discovery reveals them.

## What is in this repo

- `game/` — the whole game, plain static files, no build step: `index.html`
  plus `src/` modules with one job each (star map, ship physics, scanning,
  renderer, HUD/log, synthesised audio, input, game state, shot staging)
- `tests/` — node tests for physics, the map, scanning and game flow
- `tools/take-shots.mjs` — Playwright screenshot + play-through smoke test
- `screenshots/` — 4 real renders of the game's own code (cover first)
- `vendor/makefun-game.ts` — the kit's library, copied unchanged
- `main.ts` — hands the entry in (Node 22, standard library only)

Play it locally: `node serve.ts`, then open http://localhost:8080.
