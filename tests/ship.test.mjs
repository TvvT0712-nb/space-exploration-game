// Ship physics: thrust burns fuel and builds velocity, coasting is free,
// braking kills velocity, drag caps speed, world edge bounces softly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeShip, stepShip, speedOf, clampToWorld, SHIP } from '../game/src/ship.js';
import { WORLD } from '../game/src/world.js';

test('thrust accelerates along heading and burns fuel', () => {
  const ship = makeShip(0, 0, 0);
  stepShip(ship, { thrust: true, turn: 0, brake: false }, 1);
  assert.ok(ship.vx > 200, `vx ${ship.vx}`);
  assert.ok(ship.fuel < SHIP.startFuel);
});

test('no thrust, no fuel burn; coasting keeps velocity (minus drag)', () => {
  const ship = makeShip(0, 0, 0);
  stepShip(ship, { thrust: true, turn: 0, brake: false }, 1);
  const fuelAfterBurn = ship.fuel;
  const v = speedOf(ship);
  stepShip(ship, { thrust: false, turn: 0, brake: false }, 1);
  assert.equal(ship.fuel, fuelAfterBurn);
  assert.ok(speedOf(ship) > v * 0.8, 'coast keeps most speed');
  assert.ok(speedOf(ship) < v, 'drag still bites');
});

test('brake kills velocity', () => {
  const ship = makeShip(0, 0, 0);
  stepShip(ship, { thrust: true, turn: 0, brake: false }, 1);
  const v = speedOf(ship);
  stepShip(ship, { thrust: false, turn: 0, brake: true }, 1);
  assert.ok(speedOf(ship) < v * 0.5);
});

test('speed never exceeds maxSpeed', () => {
  const ship = makeShip(0, 0, 0);
  for (let i = 0; i < 20; i++) stepShip(ship, { thrust: true, turn: 0, brake: false }, 0.5);
  assert.ok(speedOf(ship) <= SHIP.maxSpeed + 1e-6);
});

test('turn changes heading, no thrust needed', () => {
  const ship = makeShip(0, 0, 0);
  stepShip(ship, { thrust: false, turn: 1, brake: false }, 1);
  assert.ok(Math.abs(ship.angle - SHIP.turnRate) < 1e-9);
});

test('empty tank means no thrust', () => {
  const ship = makeShip(0, 0, 0);
  ship.fuel = 0;
  stepShip(ship, { thrust: true, turn: 0, brake: false }, 1);
  assert.equal(speedOf(ship), 0);
  assert.equal(ship.thrusting, false);
});

test('world edge bounces the ship back inside', () => {
  const ship = makeShip(10, 100, Math.PI);
  ship.vx = -200;
  stepShip(ship, { thrust: false, turn: 0, brake: false }, 0.5);
  clampToWorld(ship, WORLD);
  assert.ok(ship.x >= 60);
  assert.ok(ship.vx > 0);
});
