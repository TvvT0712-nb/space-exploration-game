// Pure render math: the motion trail is a function of heading + thrust only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { shipTrailDots } from '../game/src/render.js';

test('trail is empty when not thrusting, three fading dots when thrusting', () => {
  assert.deepEqual(shipTrailDots(0.5, false), []);
  const dots = shipTrailDots(0, true);
  assert.equal(dots.length, 3);
  // Heading 0 (east): the trail runs west, fading with distance.
  assert.ok(dots[0].dx < 0 && dots[0].dy === 0);
  assert.ok(dots[0].a > dots[1].a && dots[1].a > dots[2].a);
  assert.ok(Math.abs(dots[0].dx) < Math.abs(dots[1].dx));
  assert.ok(Math.abs(dots[1].dx) < Math.abs(dots[2].dx));
  const up = shipTrailDots(-Math.PI / 2, true);
  assert.ok(up[0].dy > 0 && Math.abs(up[0].dx) < 1e-9);
});
