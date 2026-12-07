// Deterministic staged states for screenshots (?shot=...&seed=...).
// These pose the game for a readable frame; they never change the rules.
// Cover = mid-flight at a ringed giant, HUD + log visible, ship marked.
import { findSite, wreckOffset } from './world.js';
import { logLine } from './hud.js';
import { completeDiscovery } from './scan.js';
import { rankFor } from './game.js';

function poseNear(game, siteId, dx, dy, angle, still = false) {
  const site = findSite(game.world, siteId);
  game.ship.x = site.x + dx;
  game.ship.y = site.y + dy;
  game.ship.angle = angle;
  // Staged shots that are not thrusting hold still: the ship's drift would
  // close the gap to the planet during the screenshot wait.
  game.ship.vx = still ? 0 : Math.cos(angle) * 120;
  game.ship.vy = still ? 0 : Math.sin(angle) * 120;
  game.cam.x = game.ship.x;
  game.cam.y = game.ship.y;
  return site;
}

function seedLog(game) {
  logLine(game.log, 62, 'CINDER: MAGMA VENTS +100', 'discovery');
  logLine(game.log, 148, 'THALE: ANCIENT CHART +150', 'discovery');
  logLine(game.log, 148, 'New site charted: ECHO RELAY', 'discovery');
  logLine(game.log, 150, 'Waypoint set: KARGATH', 'info');
}

export function stageShot(game, shot, seed) {
  if (shot === 'start') {
    game.screen = 'title';
    const home = findSite(game.world, 'veyl-prime');
    game.ship.x = home.x + 220; game.ship.y = home.y - 160;
    game.cam.x = game.world.sunX; game.cam.y = game.world.sunY;
    return;
  }
  if (shot === 'play') {
    // Cover: mid-flight at Kargath, thrust on, two worlds already surveyed.
    // Arc anchor at 02:30 — the scan and discovery shots that follow are
    // LATER in the same flight (03:50, 04:50), so fuel/time/data move one
    // way across the sheet instead of running backward.
    game.screen = 'play';
    completeDiscovery(game.world, game.ship, findSite(game.world, 'cinder'), () => {});
    completeDiscovery(game.world, game.ship, findSite(game.world, 'thale'), () => {});
    game.score = 250; game.discoveries = 2;
    game.ship.fuel = 77; // demo thrust burns ~5 during the shot wait → reads 72
    game.elapsed = 150; game.timeLeft = 330; game.time = 150;
    // Ship up-left of the planet, planet down-right at screen (810, 470):
    // the ship's label pill clears the planet's name, and the ring's right
    // edge stops at the log panel's edge. demoHold keeps the ship exactly
    // here — live thrust would carry it ~470 units into the planet during
    // the screenshot wait and stack the two labels.
    poseNear(game, 'kargath', -170, -70, 0.5, true);
    game.demoThrust = true;
    game.demoHold = true;
    game.waypoint = { x: findSite(game.world, 'kargath').x, y: findSite(game.world, 'kargath').y };
    seedLog(game);
    return;
  }
  if (shot === 'scan') {
    // 03:50 — same flight, now scanning HALCYON, the ice world. v5: the
    // sheet showed ONE place in three of four cells (Kargath everywhere);
    // the scan shot is the cell to vary, and Halcyon (r=92, ice-white with
    // caps and a crack) reads as a different place at a glance. The log
    // keeps the flight honest: a Halcyon waypoint is set, then the scan.
    // Numbers still move one way (fuel 72→68, time 05:29→04:09, score
    // held at 250 — the scan is in progress, not landed).
    game.screen = 'play';
    completeDiscovery(game.world, game.ship, findSite(game.world, 'cinder'), () => {});
    completeDiscovery(game.world, game.ship, findSite(game.world, 'thale'), () => {});
    game.score = 250; game.discoveries = 2;
    game.ship.fuel = 68;
    game.elapsed = 230; game.timeLeft = 250; game.time = 230;
    // Planet right of the ship, fully in frame with its scan ring and
    // label; ship just outside the closing scan ring (ship 170 from
    // centre > ring 92*1.35=124, < 2r=184). Ring right edge 790+124≈914
    // (+ closing offset) stays clear of the log panel at x=1064.
    const halcyon = poseNear(game, 'halcyon', -150, 80, -0.49, true);
    game.scanner.active = true;
    game.scanner.target = halcyon;
    game.scanner.progress = 0.68;
    game.demoScan = true;
    game.waypoint = { x: halcyon.x, y: halcyon.y };
    logLine(game.log, 62, 'CINDER: MAGMA VENTS +100', 'discovery');
    logLine(game.log, 148, 'THALE: ANCIENT CHART +150', 'discovery');
    logLine(game.log, 148, 'New site charted: ECHO RELAY', 'discovery');
    logLine(game.log, 150, 'Waypoint set: KARGATH', 'info');
    logLine(game.log, 220, 'Waypoint set: HALCYON', 'info');
    logLine(game.log, 230, 'Scanning HALCYON…', 'info');
    return;
  }
  if (shot === 'discovery') {
    // 04:50 — the Kargath scan lands: RING SALVAGE. v5: the flight between
    // the scan and this shot now includes Halcyon's ICE VAULT (+400, +15
    // fuel), so the arc is 250 → 900, discoveries 2 → 4, fuel 68 → 76
    // (+15 Halcyon +10 salvage − 17 burn across the flight). The log keeps
    // the beats in order: Halcyon scan, Halcyon find, Kargath scan, salvage,
    // then the route decision.
    game.screen = 'play';
    game.score = 900; game.discoveries = 4;
    game.ship.fuel = 76;
    game.elapsed = 290; game.timeLeft = 190; game.time = 290;
    // Planet down-right of the ship, clear of the banner (banner spans
    // y 120–212; Kargath's r=118 label sits r+14 above its centre, so the
    // planet centre must be below ~y 344 on screen — dy=-90 puts it at 490).
    // dx −170 pulls the planet left so its ring stops at the log panel's
    // edge instead of sliding behind it.
    poseNear(game, 'kargath', -170, -90, -0.16, true);
    const kargath = findSite(game.world, 'kargath');
    // The wreck is part of the discovery: show the freighter on the ring.
    const off = wreckOffset();
    game.wreck = { x: kargath.x + off.dx, y: kargath.y + off.dy };
    // Land the discovery through the real path so banner/log/score agree.
    game.banner = {
      title: 'RING SALVAGE',
      text: 'Kargath’s rings hide a wrecked freighter — salvage nets rare alloys.',
      sub: '+10 FUEL · +250 DATA',
    };
    game.bannerT = 4.5;
    kargath.scanned = true;
    const thale = findSite(game.world, 'thale');
    thale.scanned = true;
    const cinder = findSite(game.world, 'cinder');
    cinder.scanned = true;
    const halcyon = findSite(game.world, 'halcyon');
    halcyon.scanned = true;
    // Thale's Ancient Chart revealed the relay in the cover's flight;
    // keep it revealed so the minimap and log agree in this shot too.
    const relay = findSite(game.world, 'echo-relay');
    relay.revealed = true;
    logLine(game.log, 62, 'CINDER: MAGMA VENTS +100', 'discovery');
    logLine(game.log, 148, 'THALE: ANCIENT CHART +150', 'discovery');
    logLine(game.log, 148, 'New site charted: ECHO RELAY', 'discovery');
    logLine(game.log, 150, 'Waypoint set: KARGATH', 'info');
    logLine(game.log, 220, 'Waypoint set: HALCYON', 'info');
    logLine(game.log, 230, 'Scanning HALCYON…', 'info');
    logLine(game.log, 250, 'HALCYON: ICE VAULT +400', 'discovery');
    logLine(game.log, 270, 'Scanning KARGATH…', 'info');
    logLine(game.log, 290, 'KARGATH: RING SALVAGE +250', 'discovery');
    // The discovery changes the next move: say so in the log. The sheet
    // has to show a route decision, not just a list of finds.
    logLine(game.log, 290, 'Route: THE HOLLOW next — salvage funds the run', 'info');
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      game.particles.push({
        x: kargath.x + Math.cos(a) * 80, y: kargath.y + Math.sin(a) * 80,
        vx: Math.cos(a) * 80, vy: Math.sin(a) * 80,
        // Life 2.0s: the screenshot lands 1.5s in, so a fading sparkle
        // field is still visible around the wreck instead of nothing.
        life: 2.0, maxLife: 2.0, size: 6, color: 'rgba(255,215,94,A)',
      });
    }
    return;
  }
  if (shot === 'end') {
    game.screen = 'end';
    game.endReason = 'complete';
    for (const b of game.world.bodies) b.scanned = true;
    const relay = findSite(game.world, 'echo-relay');
    relay.revealed = true; relay.scanned = true;
    game.score = 1980; game.discoveries = 8;
    game.ship.fuel = 34;
    game.elapsed = 402; game.timeLeft = 78; game.time = 402;
    poseNear(game, 'the-hollow', -580, 420, 0.4, true);
    // Camera offset so The Hollow sits top-right, clear of the summary card,
    // and the ship sits bottom-left, clear of the restart line. Zoom 1.3:
    // the derelict is a real presence (~235px across) instead of a dim blob,
    // and the ship reads as a ship. Camera recomputed for the zoom so the
    // Hollow stays at screen (980, 200): cam = hollow − (340/1.3, −200/1.3).
    const hollow = findSite(game.world, 'the-hollow');
    game.cam.zoom = 1.3;
    game.cam.x = hollow.x - 262;
    game.cam.y = hollow.y + 154;
    const [rank, blurb] = rankFor(game.score, game.discoveries);
    game.rank = rank; game.rankBlurb = blurb;
    logLine(game.log, 402, 'THE HOLLOW: THE ARCHIVE +500', 'discovery');
    return;
  }
}
