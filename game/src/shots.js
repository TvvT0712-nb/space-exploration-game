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
    poseNear(game, 'kargath', -430, -260, 0.5);
    game.demoThrust = true;
    game.waypoint = { x: findSite(game.world, 'kargath').x, y: findSite(game.world, 'kargath').y };
    seedLog(game);
    return;
  }
  if (shot === 'scan') {
    // 03:50 — same flight, now scanning Kargath itself. Later than the cover
    // in every number (time, data held, fuel spent) so the sheet reads forward.
    game.screen = 'play';
    completeDiscovery(game.world, game.ship, findSite(game.world, 'cinder'), () => {});
    completeDiscovery(game.world, game.ship, findSite(game.world, 'thale'), () => {});
    game.score = 250; game.discoveries = 2;
    game.ship.fuel = 68;
    game.elapsed = 230; game.timeLeft = 250; game.time = 230;
    // Planet right of the ship, fully in frame with its ring and label;
    // ship just outside the closing scan ring.
    const kargath = poseNear(game, 'kargath', -300, 90, -0.46, true);
    game.scanner.active = true;
    game.scanner.target = kargath;
    game.scanner.progress = 0.68;
    game.demoScan = true;
    logLine(game.log, 62, 'CINDER: MAGMA VENTS +100', 'discovery');
    logLine(game.log, 148, 'THALE: ANCIENT CHART +150', 'discovery');
    logLine(game.log, 148, 'New site charted: ECHO RELAY', 'discovery');
    logLine(game.log, 150, 'Waypoint set: KARGATH', 'info');
    logLine(game.log, 230, 'Scanning KARGATH…', 'info');
    return;
  }
  if (shot === 'discovery') {
    // 04:50 — the Kargath scan lands: RING SALVAGE. Same flight as the scan
    // shot, one beat later; +10 salvage fuel explains the small fuel rise.
    game.screen = 'play';
    game.score = 500; game.discoveries = 3;
    game.ship.fuel = 70;
    game.elapsed = 290; game.timeLeft = 190; game.time = 290;
    // Planet down-right of the ship, clear of the banner (banner spans
    // y 120–212; Kargath's r=118 label sits r+14 above its centre, so the
    // planet centre must be below ~y 344 on screen — dy=-90 puts it at 490).
    poseNear(game, 'kargath', -310, -90, -0.16, true);
    const kargath = findSite(game.world, 'kargath');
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
    // Thale's Ancient Chart revealed the relay in the cover's flight;
    // keep it revealed so the minimap and log agree in this shot too.
    const relay = findSite(game.world, 'echo-relay');
    relay.revealed = true;
    logLine(game.log, 62, 'CINDER: MAGMA VENTS +100', 'discovery');
    logLine(game.log, 148, 'THALE: ANCIENT CHART +150', 'discovery');
    logLine(game.log, 148, 'New site charted: ECHO RELAY', 'discovery');
    logLine(game.log, 150, 'Waypoint set: KARGATH', 'info');
    logLine(game.log, 230, 'Scanning KARGATH…', 'info');
    logLine(game.log, 290, 'KARGATH: RING SALVAGE +250', 'discovery');
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      game.particles.push({
        x: kargath.x + Math.cos(a) * 30, y: kargath.y + Math.sin(a) * 30,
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
