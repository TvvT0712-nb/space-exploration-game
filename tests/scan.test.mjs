// Scanning and discovery: range-gated, timed, pays data/fuel, reveals
// hidden sites, and only completes once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld, findSite } from '../game/src/world.js';
import { makeShip } from '../game/src/ship.js';
import { makeScanner, stepScan, nearestScannable, SCAN } from '../game/src/scan.js';

function near(world, id) {
  const site = findSite(world, id);
  return makeShip(site.x + site.radius + 40, site.y, 0);
}

test('no scannable body in range means no scan', () => {
  const world = buildWorld(1);
  const ship = makeShip(0, 0, 0);
  const sc = makeScanner();
  assert.equal(stepScan(sc, world, ship, 0.1), 'none');
  assert.equal(sc.active, false);
});

test('scan completes after its duration and marks the body surveyed', () => {
  const world = buildWorld(1);
  const ship = near(world, 'cinder');
  const sc = makeScanner();
  let done = null;
  let res = stepScan(sc, world, ship, 0.1, (r) => { done = r; });
  assert.equal(res, 'started');
  for (let i = 0; i < 20 && res !== 'complete'; i++) {
    res = stepScan(sc, world, ship, SCAN.duration / 10, (r) => { done = r; });
  }
  assert.equal(res, 'complete');
  assert.ok(done);
  assert.equal(findSite(world, 'cinder').scanned, true);
  assert.equal(done.discovery.data, 100);
});

test('scanned bodies are not scannable again', () => {
  const world = buildWorld(1);
  const ship = near(world, 'cinder');
  findSite(world, 'cinder').scanned = true;
  assert.equal(nearestScannable(world, ship.x, ship.y), null);
});

test('Thale discovery reveals the Echo Relay hidden site', () => {
  const world = buildWorld(1);
  const ship = near(world, 'thale');
  const sc = makeScanner();
  let done = null;
  stepScan(sc, world, ship, 0.1, (r) => { done = r; });
  for (let i = 0; i < 20 && !done; i++) stepScan(sc, world, ship, SCAN.duration / 10, (r) => { done = r; });
  assert.ok(done);
  assert.equal(findSite(world, 'echo-relay').revealed, true);
  assert.ok(done.revealed && done.revealed.id === 'echo-relay');
});

test('fuel cache discovery tops the tank up', () => {
  const world = buildWorld(1);
  const ship = near(world, 'cinder');
  ship.fuel = 50;
  const sc = makeScanner();
  let done = null;
  stepScan(sc, world, ship, 0.1, (r) => { done = r; });
  for (let i = 0; i < 20 && !done; i++) stepScan(sc, world, ship, SCAN.duration / 10, (r) => { done = r; });
  assert.equal(ship.fuel, 80);
  assert.equal(done.fuelGained, 30);
});

test('leaving range mid-scan breaks it', () => {
  const world = buildWorld(1);
  const ship = near(world, 'cinder');
  const sc = makeScanner();
  stepScan(sc, world, ship, 0.1);
  stepScan(sc, world, ship, SCAN.duration / 2);
  assert.ok(sc.progress > 0.3);
  ship.x = 0; ship.y = 0;
  assert.equal(stepScan(sc, world, ship, 0.1), 'none');
  assert.equal(sc.progress, 0);
});
