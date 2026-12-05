// Game state and loop: title → play → end. Owns the mission clock, the
// score, the discovery banner, exhaust/discovery particles, the camera and
// the end conditions. Physics lives in ship.js, scanning in scan.js.
import { buildWorld, surveyComplete, SURVEY_TARGET_COUNT, WORLD, wreckOffset } from './world.js';
import { makeShip, stepShip, clampToWorld, speedOf, SHIP } from './ship.js';
import { makeScanner, stepScan, SCAN } from './scan.js';
import { makeLog, logLine } from './hud.js';
import { makeAudio, ensureAudio, setEngine, playScanPing, playDiscovery, playClick, playAlarm } from './audio.js';
import { makeInput, attachInput, consumePress, flyInput } from './input.js';
import { drawWorld, drawHud, drawTitle, drawEnd, drawPaused, VIEW } from './render.js';

export const MISSION_TIME = 480; // 8:00 on the clock

export function rankFor(score, discoveries) {
  if (discoveries >= SURVEY_TARGET_COUNT && score >= 1700) return ['MASTER SURVEYOR', 'The Reach holds no secrets from you.'];
  if (score >= 1200) return ['STAR CHARTIST', 'A fine survey — the outer dark still calls.'];
  if (score >= 700) return ['SEASONED SCOUT', 'Solid work. Push further out next flight.'];
  if (score >= 300) return ['ROOKIE SURVEYOR', 'A start. The inner worlds are charted.'];
  return ['DRIFTER', 'Barely off the dock — fly further, scan more.'];
}

export function makeGame(seed = 1) {
  const world = buildWorld(seed);
  const home = world.bodies.find((b) => b.id === 'veyl-prime');
  const ship = makeShip(home.x + 220, home.y - 160, -0.6);
  return {
    seed,
    screen: 'title',
    paused: false,
    time: 0,
    elapsed: 0,
    timeLeft: MISSION_TIME,
    world,
    ship,
    scanner: makeScanner(),
    log: makeLog(6),
    score: 0,
    discoveries: 0,
    particles: [],
    banner: null,
    bannerT: 0,
    waypoint: null,
    wreck: null, // the Kargath freighter, once its salvage discovery lands
    demoThrust: false, // staged screenshot poses: keep thrust/scan on
    demoScan: false,   // through the live loop while the shot is taken
    demoHold: false, // staged cover: hold position (flame + fuel burn on,
    // ship still) so the pose is exactly where it was staged
    cam: { x: ship.x, y: ship.y, zoom: 1 },
    endReason: null,
    rank: '',
    rankBlurb: '',
    input: makeInput(),
    audio: makeAudio(),
    deadTimer: 0,
    lowFuelWarned: false,
  };
}

function spawnExhaust(state) {
  const s = state.ship;
  if (!s.thrusting) return;
  const back = s.angle + Math.PI;
  for (let i = 0; i < 2; i++) {
    state.particles.push({
      x: s.x + Math.cos(back) * 22 + (Math.random() - 0.5) * 8,
      y: s.y + Math.sin(back) * 22 + (Math.random() - 0.5) * 8,
      vx: Math.cos(back) * 90 + (Math.random() - 0.5) * 40,
      vy: Math.sin(back) * 90 + (Math.random() - 0.5) * 40,
      life: 0.5, maxLife: 0.5, size: 3.5,
      color: 'rgba(255,170,60,A)',
    });
  }
}

function spawnBurst(state, x, y, color) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 180;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.9, maxLife: 0.9, size: 2 + Math.random() * 3,
      color,
    });
  }
}

function stepParticles(state, dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.98; p.vy *= 0.98;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.particles.length > 400) state.particles.length = 400;
}

function endGame(state, reason) {
  state.screen = 'end';
  state.endReason = reason;
  const [rank, blurb] = rankFor(state.score, state.discoveries);
  state.rank = rank;
  state.rankBlurb = blurb;
  if (reason === 'complete') {
    state.score += Math.round(state.timeLeft); // time bonus
    logLine(state.log, state.elapsed, `Survey complete — time bonus +${Math.round(state.timeLeft)} data.`, 'discovery');
  }
}

export function onDiscovery(state, result) {
  const { site, discovery, fuelGained, revealed } = result;
  state.score += discovery.data;
  state.discoveries += 1;
  const sub = revealed
    ? `New site charted: ${revealed.name} — ${revealed.blurb}`
    : fuelGained > 0
      ? `+${Math.round(fuelGained)} FUEL · +${discovery.data} DATA`
      : `+${discovery.data} DATA`;
  state.banner = { title: discovery.title, text: discovery.text, sub };
  state.bannerT = 4.5;
  if (site.id === 'kargath') {
    // The salvage discovery is about a wrecked freighter: show it, on the
    // ring where the discovery text says it hides.
    const off = wreckOffset();
    state.wreck = { x: site.x + off.dx, y: site.y + off.dy };
  }
  logLine(state.log, state.elapsed, `${site.name}: ${discovery.title} +${discovery.data}`, 'discovery');
  if (revealed) logLine(state.log, state.elapsed, `New site charted: ${revealed.name}`, 'discovery');
  spawnBurst(state, site.x, site.y, 'rgba(255,215,94,A)');
  playDiscovery(state.audio);
  if (surveyComplete(state.world)) endGame(state, 'complete');
}

export function update(state, dt) {
  state.time += dt;
  if (state.bannerT > 0) state.bannerT -= dt;
  stepParticles(state, dt);

  if (state.screen === 'title') {
    // Slow drift of the title camera around the sun.
    state.cam.x = WORLD.sunX + Math.cos(state.time * 0.03) * 500;
    state.cam.y = WORLD.sunY + Math.sin(state.time * 0.03) * 300;
    if (consumePress(state.input, 'Enter') || state.input.mouse.clicked) {
      state.input.mouse.clicked = false;
      ensureAudio(state.audio);
      playClick(state.audio);
      state.screen = 'play';
      logLine(state.log, 0, 'Kestrel away from Veyl Prime. Survey the Reach.', 'info');
      logLine(state.log, 0, 'Hold E near a world to scan it. Outer worlds pay more.', 'info');
    }
    return;
  }

  if (state.screen === 'end') {
    if (consumePress(state.input, 'KeyR') || state.input.mouse.clicked) {
      state.input.mouse.clicked = false;
      // Soft reset in place: keep the attached input/audio/canvas, replace
      // everything else with a fresh game so listeners are never doubled.
      const keepInput = state.input;
      const keepAudio = state.audio;
      const keepCanvas = state.canvas;
      const fresh = makeGame(state.seed);
      Object.assign(state, fresh);
      state.input = keepInput;
      state.audio = keepAudio;
      state.canvas = keepCanvas;
      state.input.keys.clear();
      state.input.pressed.clear();
      state.input.mouse.clicked = false;
      state.screen = 'title';
    }
    return;
  }

  // Play.
  if (consumePress(state.input, 'KeyP')) state.paused = !state.paused;
  if (consumePress(state.input, 'KeyM')) state.audio.muted = !state.audio.muted;
  if (state.paused) return;

  state.elapsed += dt;
  state.timeLeft = Math.max(0, MISSION_TIME - state.elapsed);

  // Scanning (demoScan/demoThrust keep a staged screenshot pose alive
  // through the live loop: the shot's scan ring and exhaust stay on).
  const fly = flyInput(state.input);
  fly.thrust = fly.thrust || state.demoThrust;
  if (state.demoHold) {
    // Staged cover: the ship holds exactly where it was posed — the live
    // loop's thrust would otherwise carry it ~470 units into the planet
    // during the screenshot wait and stack its label on the planet's.
    // The flame, exhaust and fuel burn stay on, so the shot still reads
    // as flight.
    state.ship.thrusting = true;
    state.ship.fuel = Math.max(0, state.ship.fuel - SHIP.thrustFuel * dt);
  } else {
    stepShip(state.ship, fly, dt);
  }
  clampToWorld(state.ship, state.world);
  spawnExhaust(state);
  setEngine(state.audio, speedOf(state.ship), state.ship.thrusting);

  // Nav waypoint from click (screen → world).
  if (state.input.mouse.clicked) {
    state.input.mouse.clicked = false;
    const m = state.input.mouse;
    state.waypoint = {
      x: state.cam.x + (m.clickX - VIEW.width / 2) / state.cam.zoom,
      y: state.cam.y + (m.clickY - VIEW.height / 2) / state.cam.zoom,
    };
    playClick(state.audio);
  }

  const scanHeld = fly.scan || state.demoScan;
  if (state.demoScan) {
    // Staged shot: the ring stays exactly as posed, the scan never lands.
  } else if (scanHeld) {
    const before = state.scanner.active;
    const res = stepScan(state.scanner, state.world, state.ship, dt, (r) => onDiscovery(state, r));
    if (res === 'started' && !before) playScanPing(state.audio);
  } else if (state.scanner.active) {
    state.scanner.active = false; state.scanner.progress = 0; state.scanner.target = null;
  }

  // Low-fuel warning once.
  if (state.ship.fuel < 25 && !state.lowFuelWarned) {
    state.lowFuelWarned = true;
    logLine(state.log, state.elapsed, 'WARNING: fuel low — dock at Veyl Prime or find a cache.', 'warn');
    playAlarm(state.audio);
  }

  // Camera follows the ship.
  const k = Math.min(1, dt * 4);
  state.cam.x += (state.ship.x - state.cam.x) * k;
  state.cam.y += (state.ship.y - state.cam.y) * k;

  // End conditions.
  if (state.timeLeft <= 0) { endGame(state, 'time'); return; }
  if (state.ship.fuel <= 0) {
    if (speedOf(state.ship) < 15) {
      state.deadTimer += dt;
      if (state.deadTimer > 1.2) endGame(state, 'fuel');
    } else state.deadTimer = 0;
  }
}

export function draw(state, ctx) {
  if (state.screen === 'title') { drawTitle(ctx, state); return; }
  if (state.screen === 'end') { drawEnd(ctx, state); return; }
  drawWorld(ctx, state, state.cam);
  drawHud(ctx, state);
  if (state.paused) drawPaused(ctx);
}
