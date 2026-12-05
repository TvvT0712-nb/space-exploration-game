// Game flow: ranks, discovery scoring, mission clock and end conditions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, update, onDiscovery, rankFor, MISSION_TIME } from '../game/src/game.js';
import { findSite } from '../game/src/world.js';

test('ranks climb with score', () => {
  assert.equal(rankFor(0, 0)[0], 'DRIFTER');
  assert.equal(rankFor(350, 2)[0], 'ROOKIE SURVEYOR');
  assert.equal(rankFor(800, 4)[0], 'SEASONED SCOUT');
  assert.equal(rankFor(1300, 5)[0], 'STAR CHARTIST');
  assert.equal(rankFor(1800, 7)[0], 'MASTER SURVEYOR');
});

test('discovery adds data points and counts', () => {
  const g = makeGame(1);
  g.screen = 'play';
  const site = findSite(g.world, 'kargath');
  onDiscovery(g, { site, discovery: site.discovery, fuelGained: 0, revealed: null });
  assert.equal(g.score, 250);
  assert.equal(g.discoveries, 1);
  assert.ok(g.banner && g.banner.title === 'RING SALVAGE');
  assert.equal(g.log.entries.length, 1);
});

test('surveying all seven bodies ends the game complete with a time bonus', () => {
  const g = makeGame(1);
  g.screen = 'play';
  g.elapsed = 100; g.timeLeft = MISSION_TIME - 100;
  for (const b of g.world.bodies) {
    if (b.id === 'the-hollow') continue;
    b.scanned = true; // completeDiscovery marks this before calling onDiscovery
    onDiscovery(g, { site: b, discovery: b.discovery, fuelGained: 0, revealed: null });
  }
  assert.equal(g.screen, 'play');
  const last = findSite(g.world, 'the-hollow');
  last.scanned = true;
  onDiscovery(g, { site: last, discovery: last.discovery, fuelGained: 0, revealed: null });
  assert.equal(g.screen, 'end');
  assert.equal(g.endReason, 'complete');
  assert.equal(g.rank, 'MASTER SURVEYOR');
  assert.ok(g.score > 1700, `score ${g.score}`);
});

test('mission clock expiring ends the game', () => {
  const g = makeGame(1);
  g.screen = 'play';
  g.elapsed = MISSION_TIME - 0.1;
  update(g, 0.2);
  assert.equal(g.screen, 'end');
  assert.equal(g.endReason, 'time');
});

test('thrust in play burns fuel over time', () => {
  const g = makeGame(1);
  g.screen = 'play';
  g.input.keys.add('KeyW');
  const fuel0 = g.ship.fuel;
  update(g, 1);
  assert.ok(g.ship.fuel < fuel0);
  assert.ok(g.ship.thrusting);
});

test('title advances to play on Enter', () => {
  const g = makeGame(1);
  assert.equal(g.screen, 'title');
  g.input.pressed.add('Enter');
  update(g, 0.1);
  assert.equal(g.screen, 'play');
  assert.ok(g.log.entries.length >= 1);
});

test('kargath discovery shows the wrecked freighter', () => {
  const g = makeGame(1);
  g.screen = 'play';
  const site = findSite(g.world, 'kargath');
  assert.equal(g.wreck, null);
  onDiscovery(g, { site, discovery: site.discovery, fuelGained: 0, revealed: null });
  assert.ok(g.wreck);
  assert.equal(g.wreck.x, site.x - 206);
  assert.equal(g.wreck.y, site.y + 42);
});

test('other discoveries do not show a wreck', () => {
  const g = makeGame(1);
  g.screen = 'play';
  const site = findSite(g.world, 'cinder');
  onDiscovery(g, { site, discovery: site.discovery, fuelGained: 0, revealed: null });
  assert.equal(g.wreck, null);
});
