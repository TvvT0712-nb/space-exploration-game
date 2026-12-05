// Screen-space sky: the parallax starfield + nebula wash that fills every
// frame regardless of where the ship is in the world. Pure function of the
// seed, so screenshots stay deterministic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld, buildScreenSky } from '../game/src/world.js';

test('screen sky is deterministic for a seed', () => {
  const a = buildScreenSky(1);
  const b = buildScreenSky(1);
  assert.deepEqual(a, b);
  const c = buildScreenSky(2);
  assert.notDeepEqual(a.stars.map((s) => s.x), c.stars.map((s) => s.x));
});

test('screen sky fills the viewport: 194 stars in three parallax layers', () => {
  const sky = buildScreenSky(1);
  assert.equal(sky.stars.length, 194);
  const far = sky.stars.filter((s) => s.par === 0.12);
  const near = sky.stars.filter((s) => s.par === 0.35 && !s.bright);
  const bright = sky.stars.filter((s) => s.bright);
  assert.equal(far.length, 110);
  assert.equal(near.length, 70);
  assert.equal(bright.length, 14);
  for (const s of sky.stars) {
    assert.ok(s.x >= 0 && s.x < 1280, `x ${s.x}`);
    assert.ok(s.y >= 0 && s.y < 800, `y ${s.y}`);
    assert.ok(s.r >= 0.6 && s.r <= 3.4, `r ${s.r}`);
    assert.ok(s.tw >= 0 && s.tw < Math.PI * 2);
    assert.ok(typeof s.warm === 'boolean');
  }
  for (const s of near) assert.ok(s.r >= 1.2, `near star r ${s.r}`);
  for (const s of bright) assert.ok(s.r >= 2.4 && s.r <= 3.4, `bright star r ${s.r}`);
});

test('screen sky has five nebula washes', () => {
  const sky = buildScreenSky(1);
  assert.equal(sky.nebulae.length, 5);
  for (const n of sky.nebulae) {
    assert.ok(n.r >= 380 && n.r <= 650, `r ${n.r}`);
    assert.equal(n.par, 0.08);
    assert.ok(n.x >= 0 && n.x <= 1280);
    assert.ok(n.y >= 0 && n.y <= 800);
    assert.ok(/^#[0-9a-f]{6}$/.test(n.color), n.color);
  }
});

test('buildWorld attaches the screen sky', () => {
  const w = buildWorld(1);
  assert.ok(w.sky);
  assert.equal(w.sky.stars.length, 194);
  assert.equal(w.sky.nebulae.length, 5);
});
