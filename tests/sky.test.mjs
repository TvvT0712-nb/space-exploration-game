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

test('screen sky fills the viewport: 204 stars in three parallax layers', () => {
  const sky = buildScreenSky(1);
  assert.equal(sky.stars.length, 204);
  const far = sky.stars.filter((s) => s.par === 0.12);
  const near = sky.stars.filter((s) => s.par === 0.35 && !s.bright);
  const bright = sky.stars.filter((s) => s.bright);
  assert.equal(far.length, 110);
  assert.equal(near.length, 70);
  assert.equal(bright.length, 24);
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

test('screen sky has seven nebula washes', () => {
  const sky = buildScreenSky(1);
  assert.equal(sky.nebulae.length, 7);
  for (const n of sky.nebulae) {
    assert.ok(n.r >= 380 && n.r <= 650, `r ${n.r}`);
    assert.equal(n.par, 0.08);
    assert.ok(n.x >= 0 && n.x <= 1280);
    assert.ok(n.y >= 0 && n.y <= 800);
    assert.ok(/^#[0-9a-f]{6}$/.test(n.color), n.color);
  }
  // The two fixed nebulae anchor the left half, where the staged shots
  // leave the frame emptiest.
  const fixed = sky.nebulae.slice(5);
  assert.deepEqual(fixed.map((n) => [n.x, n.y]), [[240, 540], [300, 150]]);
});

test('screen sky has three distant backdrop worlds, fixed left-field', () => {
  const sky = buildScreenSky(1);
  assert.equal(sky.distant.length, 3);
  assert.deepEqual(sky.distant.map((d) => [d.x, d.y, d.r]), [[200, 620, 40], [170, 190, 22], [150, 400, 30]]);
  // The blue world is ringed and the mid-left one banded, so they read as
  // places at contact-sheet size instead of glowing dots.
  assert.equal(sky.distant[0].ring, true);
  assert.equal(sky.distant[2].bands, true);
  for (const d of sky.distant) {
    assert.ok(d.x - d.r >= 0 && d.x + d.r <= 1280);
    assert.ok(d.y - d.r >= 0 && d.y + d.r <= 800);
    assert.ok(/^#[0-9a-f]{6}$/.test(d.color), d.color);
    assert.ok(/^#[0-9a-f]{6}$/.test(d.atmosphere), d.atmosphere);
  }
  // Same for another seed: the backdrop worlds are fixed furniture.
  assert.deepEqual(buildScreenSky(2).distant, sky.distant);
});

test('buildWorld attaches the screen sky', () => {
  const w = buildWorld(1);
  assert.ok(w.sky);
  assert.equal(w.sky.stars.length, 204);
  assert.equal(w.sky.nebulae.length, 7);
  assert.equal(w.sky.distant.length, 3);
});
