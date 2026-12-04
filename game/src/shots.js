// Deterministic staged states for screenshots (?shot=...&seed=...).
// These pose the game for a readable frame; they never change the rules.
// Cover = mid-flight at a ringed giant, HUD + log visible, ship marked.
import { findSite } from './world.js';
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
  logLine(game.log, 210, 'Waypoint set: KARGATH', 'info');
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
    game.screen = 'play';
    completeDiscovery(game.world, game.ship, findSite(game.world, 'cinder'), () => {});
    completeDiscovery(game.world, game.ship, findSite(game.world, 'thale'), () => {});
    game.score = 250; game.discoveries = 2;
    game.ship.fuel = 77; // demo thrust burns ~5 during the shot wait → reads 72
    game.elapsed = 210; game.timeLeft = 270; game.time = 210;
    poseNear(game, 'kargath', -430, -260, 0.5);
    game.demoThrust = true;
    game.waypoint = { x: findSite(game.world, 'kargath').x, y: findSite(game.world, 'kargath').y };
    seedLog(game);
    return;
  }
  if (shot === 'scan') {
    game.screen = 'play';
    completeDiscovery(game.world, game.ship, findSite(game.world, 'cinder'), () => {});
    game.score = 100; game.discoveries = 1;
    game.ship.fuel = 81;
    game.elapsed = 96; game.timeLeft = 384; game.time = 96;
    // Planet up-right of the ship, fully in frame with its ring and label.
    const thale = poseNear(game, 'thale', -260, 130, -0.46, true);
    game.scanner.active = true;
    game.scanner.target = thale;
    game.scanner.progress = 0.68;
    game.demoScan = true;
    logLine(game.log, 62, 'CINDER: MAGMA VENTS +100', 'discovery');
    logLine(game.log, 96, 'Scanning THALE…', 'info');
    return;
  }
  if (shot === 'discovery') {
    game.screen = 'play';
    game.score = 250; game.discoveries = 2;
    game.ship.fuel = 88;
    game.elapsed = 150; game.timeLeft = 330; game.time = 150;
    // Planet right of the ship, clear of the banner (banner spans y 120–212).
    poseNear(game, 'thale', -310, 50, -0.16, true);
    const thale = findSite(game.world, 'thale');
    // Land the discovery through the real path so banner/log/score agree.
    game.banner = {
      title: 'ANCIENT CHART',
      text: 'A drowned beacon holds an Ancient Chart — it marks a lost relay out past Mire.',
      sub: 'New site charted: ECHO RELAY — +150 DATA',
    };
    game.bannerT = 4.5;
    thale.scanned = true;
    const cinder = findSite(game.world, 'cinder');
    cinder.scanned = true;
    const relay = findSite(game.world, 'echo-relay');
    relay.revealed = true;
    logLine(game.log, 62, 'CINDER: MAGMA VENTS +100', 'discovery');
    logLine(game.log, 148, 'THALE: ANCIENT CHART +150', 'discovery');
    logLine(game.log, 148, 'New site charted: ECHO RELAY', 'discovery');
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      game.particles.push({
        x: thale.x + Math.cos(a) * 30, y: thale.y + Math.sin(a) * 30,
        vx: Math.cos(a) * 80, vy: Math.sin(a) * 80,
        life: 0.8, maxLife: 0.8, size: 3, color: 'rgba(255,215,94,A)',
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
    // and the ship sits bottom-left, clear of the restart line.
    const hollow = findSite(game.world, 'the-hollow');
    game.cam.x = hollow.x - 340;
    game.cam.y = hollow.y + 200;
    const [rank, blurb] = rankFor(game.score, game.discoveries);
    game.rank = rank; game.rankBlurb = blurb;
    logLine(game.log, 402, 'THE HOLLOW: THE ARCHIVE +500', 'discovery');
    return;
  }
}
