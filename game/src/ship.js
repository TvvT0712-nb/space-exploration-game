// Ship physics: Newtonian thrust and drift. The ship has heading, velocity
// and fuel; thrust burns fuel and adds acceleration along the heading,
// steering turns the nose, and a little drag keeps speeds sane. No thrust,
// no fuel burn — coasting is free, which is the whole route-planning game:
// burn to get moving, coast, burn to stop.
export const SHIP = {
  accel: 260,       // px/s^2 at full thrust
  turnRate: 3.4,    // rad/s
  drag: 0.12,       // 1/s velocity decay
  maxSpeed: 520,
  thrustFuel: 3.2,  // fuel per second of thrust
  scanFuel: 3,      // fuel per scan
  startFuel: 100,
};

export function makeShip(x, y, angle = -Math.PI / 2) {
  return {
    x, y, angle, vx: 0, vy: 0,
    fuel: SHIP.startFuel, thrusting: false, turning: 0,
  };
}

export function speedOf(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

// One physics step. input: { thrust, turn (-1..1), brake }.
export function stepShip(ship, input, dt) {
  ship.turning = input.turn || 0;
  ship.angle += ship.turning * SHIP.turnRate * dt;
  ship.thrusting = false;
  if (input.thrust && ship.fuel > 0) {
    ship.thrusting = true;
    ship.vx += Math.cos(ship.angle) * SHIP.accel * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.accel * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.thrustFuel * dt);
  }
  if (input.brake) {
    // Retro burn: kill velocity, costs a little fuel.
    const sp = speedOf(ship);
    if (sp > 1 && ship.fuel > 0) {
      const kill = Math.min(sp, 300 * dt);
      ship.vx -= (ship.vx / sp) * kill;
      ship.vy -= (ship.vy / sp) * kill;
      ship.fuel = Math.max(0, ship.fuel - SHIP.thrustFuel * 0.5 * dt);
    }
  }
  // Drag + speed cap.
  const decay = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= decay;
  ship.vy *= decay;
  const sp = speedOf(ship);
  if (sp > SHIP.maxSpeed) {
    ship.vx = (ship.vx / sp) * SHIP.maxSpeed;
    ship.vy = (ship.vy / sp) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  return ship;
}

// Keep the ship inside the map: soft bounce at the edge.
export function clampToWorld(ship, world) {
  const m = 60;
  if (ship.x < m) { ship.x = m; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > world.width - m) { ship.x = world.width - m; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < m) { ship.y = m; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > world.height - m) { ship.y = world.height - m; ship.vy = -Math.abs(ship.vy) * 0.5; }
}
