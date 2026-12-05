// World map: deterministic for a seed, seven named bodies, two hidden
// sites, outer bodies worth more data than inner ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld, findSite, surveyComplete, scannedCount, WORLD, ringDebris, wreckOffset } from '../game/src/world.js';

test('same seed builds the same map', () => {
  const a = buildWorld(7);
  const b = buildWorld(7);
  assert.deepEqual(a.bodies.map((s) => [s.x, s.y]), b.bodies.map((s) => [s.x, s.y]));
  assert.deepEqual(a.stars, b.stars);
});

test('seven named bodies, all inside the map', () => {
  const w = buildWorld(1);
  assert.equal(w.bodies.length, 7);
  for (const b of w.bodies) {
    assert.ok(b.x > 0 && b.x < WORLD.width);
    assert.ok(b.y > 0 && b.y < WORLD.height);
    assert.ok(b.name.length > 0);
    assert.ok(b.discovery && b.discovery.data > 0);
  }
});

test('outer bodies pay more data than inner ones', () => {
  const w = buildWorld(1);
  const data = w.bodies.map((b) => b.discovery.data);
  assert.ok(data[0] < data[data.length - 1], `inner ${data[0]} vs outer ${data[data.length - 1]}`);
  assert.ok(w.bodies.find((b) => b.id === 'the-hollow').discovery.data >= 500);
});

test('hidden sites start unrevealed', () => {
  const w = buildWorld(1);
  assert.equal(w.hidden.length, 2);
  assert.ok(w.hidden.every((s) => !s.revealed));
  assert.equal(findSite(w, 'echo-relay').revealed, false);
});

test('survey completes only when all seven bodies are scanned', () => {
  const w = buildWorld(1);
  assert.equal(surveyComplete(w), false);
  for (const b of w.bodies) b.scanned = true;
  assert.equal(surveyComplete(w), true);
  assert.equal(scannedCount(w), 7);
});

test('ring debris rides the ring ellipses, deterministically', () => {
  const w = buildWorld(1);
  const kargath = findSite(w, 'kargath');
  const a = ringDebris(kargath);
  const b = ringDebris(kargath);
  assert.deepEqual(a, b);
  assert.equal(a.length, 28);
  for (const p of a) {
    // Undo the -0.28 tilt, then the point must sit on one of the two ring
    // ellipses (rx 1.9r/2.15r, ry 0.42r/0.5r) within rounding.
    const tilt = -0.28;
    const ux = p.dx * Math.cos(-tilt) - p.dy * Math.sin(-tilt);
    const uy = p.dx * Math.sin(-tilt) + p.dy * Math.cos(-tilt);
    const onInner = Math.abs((ux / (kargath.radius * 1.9)) ** 2 + (uy / (kargath.radius * 0.42)) ** 2 - 1);
    const onOuter = Math.abs((ux / (kargath.radius * 2.15)) ** 2 + (uy / (kargath.radius * 0.5)) ** 2 - 1);
    assert.ok(Math.min(onInner, onOuter) < 0.02, `debris off-ring: ${ux},${uy}`);
    assert.ok(p.r >= 1 && p.r <= 3.5);
  }
});

test('wreck offset sits on the ring, clear of the planet disc', () => {
  const w = buildWorld(1);
  const kargath = findSite(w, 'kargath');
  const off = wreckOffset();
  // Left of the disc edge (-118) and inside the ring's reach (-254).
  assert.ok(off.dx < -kargath.radius && off.dx > -kargath.radius * 2.15, `dx ${off.dx}`);
  assert.ok(Math.abs(off.dy) < kargath.radius, `dy ${off.dy}`);
});
