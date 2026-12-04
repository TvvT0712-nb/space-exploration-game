// Scanning and discovery: hold E near a body to scan it. A scan takes
// time, costs fuel, and answers visibly — a ring closes on the body, then
// the discovery lands: banner, log line, data points, and whatever the find
// changes (fuel, a revealed hidden site, a refuel).
import { findSite } from './world.js';

export const SCAN = { range: 300, duration: 1.4 };

export function makeScanner() {
  return { target: null, progress: 0, active: false };
}

export function nearestScannable(world, x, y) {
  let best = null;
  let bestD = SCAN.range;
  for (const site of world.bodies.concat(world.hidden)) {
    if (!site.revealed || site.scanned) continue;
    const d = Math.hypot(site.x - x, site.y - y) - site.radius;
    if (d < bestD) { bestD = d; best = site; }
  }
  return best;
}

// Advance the scan. Returns 'complete' when the scan lands, 'started' on
// first tick, 'none' when nothing is in range, 'broke' if the ship left range.
export function stepScan(scanner, world, ship, dt, onComplete) {
  const target = nearestScannable(world, ship.x, ship.y);
  if (!target) {
    scanner.active = false; scanner.target = null; scanner.progress = 0;
    return 'none';
  }
  if (scanner.target !== target) {
    scanner.target = target; scanner.progress = 0; scanner.active = true;
    return 'started';
  }
  scanner.active = true;
  scanner.progress += dt / SCAN.duration;
  if (scanner.progress >= 1) {
    scanner.active = false; scanner.progress = 0; scanner.target = null;
    completeDiscovery(world, ship, target, onComplete);
    return 'complete';
  }
  return 'scanning';
}

// Apply a discovery: mark scanned, pay out data/fuel, reveal hidden sites.
export function completeDiscovery(world, ship, site, onComplete) {
  site.scanned = true;
  const d = site.discovery;
  let fuelGained = 0;
  if (d.refuel) {
    fuelGained = 100 - ship.fuel;
    ship.fuel = 100;
  } else if (d.fuel) {
    fuelGained = Math.min(d.fuel, 100 - ship.fuel);
    ship.fuel = Math.min(100, ship.fuel + d.fuel);
  }
  let revealed = null;
  if (d.reveals) {
    const hidden = findSite(world, d.reveals);
    if (hidden && !hidden.revealed) { hidden.revealed = true; revealed = hidden; }
  }
  if (onComplete) onComplete({ site, discovery: d, fuelGained, revealed });
  return { site, discovery: d, fuelGained, revealed };
}
