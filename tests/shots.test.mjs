// Staged screenshot poses: the geometry the judge actually sees.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from '../game/src/game.js';
import { stageShot } from '../game/src/shots.js';
import { findSite } from '../game/src/world.js';
import { VIEW } from '../game/src/render.js';

const screen = (game, wx, wy) => ({
  x: (wx - game.cam.x) * game.cam.zoom + VIEW.width / 2,
  y: (wy - game.cam.y) * game.cam.zoom + VIEW.height / 2,
});

test('scan shot: Halcyon, ring clears the log panel, ship just outside the scan ring', () => {
  const g = makeGame(1);
  stageShot(g, 'scan', 1);
  // v5: the scan shot shows a SECOND place (Halcyon, ice world) so the
  // sheet is not Kargath in three of four cells.
  assert.equal(g.scanner.target.id, 'halcyon');
  assert.equal(g.score, 250);
  assert.equal(g.discoveries, 2);
  assert.deepEqual(g.waypoint, { x: g.scanner.target.x, y: g.scanner.target.y });
  const h = findSite(g.world, 'halcyon');
  const p = screen(g, h.x, h.y);
  assert.ok(Math.abs(p.x - 790) < 2 && Math.abs(p.y - 320) < 2, `planet at ${p.x},${p.y}`);
  const ringRight = p.x + h.radius * 2.15; // outer ring ellipse
  assert.ok(ringRight <= 1064, `ring right edge ${ringRight} slides behind the panel`);
  const shipD = Math.hypot(g.ship.x - h.x, g.ship.y - h.y);
  assert.ok(shipD > h.radius * 1.35, `ship ${shipD} inside the scan ring`);
  assert.ok(shipD < h.radius * 2, `ship ${shipD} too far from the planet`);
});

test('discovery shot: wreck on the ring, planet clear of banner and panel', () => {
  const g = makeGame(1);
  stageShot(g, 'discovery', 1);
  const k = findSite(g.world, 'kargath');
  const p = screen(g, k.x, k.y);
  assert.ok(p.y - k.radius - 14 > 212, `planet label ${p.y - k.radius - 14} clips the banner`);
  assert.ok(p.x + k.radius * 2.15 <= 1064, `ring right edge slides behind the panel`);
  assert.ok(g.wreck);
  const w = screen(g, g.wreck.x, g.wreck.y);
  assert.ok(w.x > 0 && w.x < VIEW.width && w.y > 0 && w.y < VIEW.height, `wreck off-screen ${w.x},${w.y}`);
  assert.equal(g.particles.length, 48);
  // v5 arc: Halcyon's ICE VAULT (+400) landed between the scan and this
  // shot, so the score is 250 + 400 + 250 and Halcyon reads scanned.
  assert.equal(g.score, 900);
  assert.equal(g.discoveries, 4);
  assert.equal(findSite(g.world, 'halcyon').scanned, true);
});

test('end shot: zoomed vista, hollow top-right, ship bottom-left', () => {
  const g = makeGame(1);
  stageShot(g, 'end', 1);
  assert.equal(g.cam.zoom, 1.3);
  const h = findSite(g.world, 'the-hollow');
  const hp = screen(g, h.x, h.y);
  assert.ok(Math.abs(hp.x - 980) < 2 && Math.abs(hp.y - 200) < 2, `hollow at ${hp.x},${hp.y}`);
  const sp = screen(g, g.ship.x, g.ship.y);
  assert.ok(sp.x < 360 && sp.y > 600, `ship at ${sp.x},${sp.y} not bottom-left`);
});

test('cover shot: ship holds still, planet clear of panel and labels', () => {
  const g = makeGame(1);
  stageShot(g, 'play', 1);
  assert.equal(g.demoHold, true);
  const k = findSite(g.world, 'kargath');
  const p = screen(g, k.x, k.y);
  assert.ok(Math.abs(p.x - 810) < 2 && Math.abs(p.y - 470) < 2, `planet at ${p.x},${p.y}`);
  assert.ok(p.x + k.radius * 2.15 <= 1064, `ring right edge slides behind the panel`);
  // Ship label pill (ship at screen centre, pill ~120 wide) clears the
  // planet name (centred on the planet, ~80 wide).
  assert.ok(640 + 60 < p.x - 40, 'ship pill overlaps the planet name');
});
