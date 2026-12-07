// The Veyl Reach: the star map. One sun, seven named bodies on fixed orbits
// plus two hidden sites that only appear when a discovery reveals them.
// Outer bodies are worth more survey data than inner ones, so the route
// outward is the decision the whole game is about.
//
// Layout (world units, sun at the centre): orbit radius grows outward and
// so does the reward. Every body carries one discovery: what the scan finds
// and what it changes about the next move.
import { makeRng, range } from './random.js';

export const WORLD = { width: 6400, height: 4200, sunX: 3200, sunY: 2100 };

export const BODIES = [
  {
    id: 'cinder', name: 'CINDER', kind: 'lava', orbit: 520, radius: 64,
    color: '#e85d2a', atmosphere: '#ff9a3c', data: 100,
    blurb: 'Magma world, cracked crust',
    discovery: {
      title: 'MAGMA VENTS', kind: 'fuel',
      text: 'Cinder vents raw promethium — fuel cache tapped, +30 FUEL.',
      fuel: 30, data: 100,
    },
  },
  {
    id: 'thale', name: 'THALE', kind: 'ocean', orbit: 880, radius: 78,
    color: '#2f7fc9', atmosphere: '#7fd4ff', data: 150,
    blurb: 'Ocean world, storm seas',
    discovery: {
      title: 'ANCIENT CHART', kind: 'artifact',
      text: 'A drowned beacon holds an Ancient Chart — it marks a lost relay out past Mire.',
      data: 150, reveals: 'echo-relay',
    },
  },
  {
    id: 'veyl-prime', name: 'VEYL PRIME', kind: 'station', orbit: 1180, radius: 70,
    color: '#c8d2dc', atmosphere: '#9fd8ff', data: 80, home: true,
    blurb: 'Home station — refuel here',
    discovery: {
      title: 'HOME DOCK', kind: 'fuel',
      text: 'Veyl Prime dock crew tops the tanks — FUEL full, hull patched.',
      fuel: 100, data: 80, refuel: true,
    },
  },
  {
    id: 'kargath', name: 'KARGATH', kind: 'ringed', orbit: 1620, radius: 118,
    color: '#d8a24a', atmosphere: '#ffe1a0', data: 250,
    blurb: 'Ringed giant, ice debris',
    discovery: {
      title: 'RING SALVAGE', kind: 'salvage',
      text: 'Kargath’s rings hide a wrecked freighter — salvage nets rare alloys.',
      data: 250, fuel: 10,
    },
  },
  {
    id: 'mire', name: 'MIRE', kind: 'swamp', orbit: 2080, radius: 72,
    color: '#7da65a', atmosphere: '#c4e88a', data: 300,
    blurb: 'Spore moon, thick haze',
    discovery: {
      title: 'SPORE SIGNAL', kind: 'anomaly',
      text: 'Mire’s spores pulse in sequence — a beacon answers from the ice dark. Halcyon marked.',
      data: 300, reveals: 'halcyon-beacon',
    },
  },
  {
    id: 'halcyon', name: 'HALCYON', kind: 'ice', orbit: 2200, radius: 92,
    color: '#bfe8f2', atmosphere: '#e8fbff', data: 400,
    blurb: 'Ice world, frozen vaults',
    discovery: {
      title: 'ICE VAULT', kind: 'artifact',
      text: 'Beneath Halcyon’s ice: a vault of star charts from a crew that never came home.',
      data: 400, fuel: 15,
    },
  },
  {
    id: 'the-hollow', name: 'THE HOLLOW', kind: 'derelict', orbit: 2960, radius: 84,
    color: '#8a7fd0', atmosphere: '#c9b8ff', data: 500,
    blurb: 'Derelict archive, dead quiet',
    discovery: {
      title: 'THE ARCHIVE', kind: 'artifact',
      text: 'The Hollow’s archive wakes: the full survey of the Reach, logged by its last crew.',
      data: 500,
    },
  },
];

// Hidden sites: not on the map until a discovery reveals them.
export const HIDDEN_SITES = [
  {
    id: 'echo-relay', name: 'ECHO RELAY', kind: 'relay', orbit: 1900, radius: 40,
    angle: 2.4, color: '#ffd75e', atmosphere: '#fff3b0', data: 200,
    blurb: 'Lost relay, still pinging',
    discovery: {
      title: 'RELAY LOG', kind: 'anomaly',
      text: 'Echo Relay’s log names a cache in the Shattered Ring — a fuel depot, unguarded.',
      data: 200, reveals: 'shattered-ring',
    },
  },
  {
    id: 'shattered-ring', name: 'SHATTERED RING', kind: 'asteroids', orbit: 2350, radius: 96,
    angle: 5.6, color: '#9aa3ad', atmosphere: '#d7dee6', data: 300,
    blurb: 'Asteroid field, old depot',
    discovery: {
      title: 'DEPOT CACHE', kind: 'fuel',
      text: 'The Shattered Ring depot still holds sealed tanks — +40 FUEL.',
      fuel: 40, data: 300,
    },
  },
];

export const SURVEY_TARGET_COUNT = 7; // the seven named bodies complete the survey

// Screen-space sky: the parallax starfield + nebula wash that fills every
// frame no matter where the ship is in the world. World-space stars are
// spread over 6400x4200, so a viewport shows ~20 of them and the frame
// reads half-black; the screen sky is anchored to the viewport instead
// (with a slow parallax drift so it still feels like space, not wallpaper).
// Pure function of the seed, so screenshots stay deterministic.
export const VIEW_SKY = { width: 1280, height: 800 };
export function buildScreenSky(seed = 1) {
  const rng = makeRng(seed * 7919 + 13); // separate stream from the world gen
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: range(rng, 0, VIEW_SKY.width), y: range(rng, 0, VIEW_SKY.height),
      r: range(rng, 0.6, 1.6), tw: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.25, par: 0.12,
    });
  }
  for (let i = 0; i < 70; i++) {
    stars.push({
      x: range(rng, 0, VIEW_SKY.width), y: range(rng, 0, VIEW_SKY.height),
      r: range(rng, 1.2, 2.6), tw: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.25, par: 0.35,
    });
  }
  // Bright tier: a few larger stars with a soft halo, so the lower half of
  // the frame has points of light instead of a flat dark field.
  for (let i = 0; i < 24; i++) {
    stars.push({
      x: range(rng, 0, VIEW_SKY.width), y: range(rng, 0, VIEW_SKY.height),
      r: range(rng, 2.4, 3.4), tw: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.25, par: 0.35, bright: true,
    });
  }
  const nebColors = ['#27355e', '#17384a', '#3d1f38', '#1b3a2a', '#2a1b4d'];
  const nebulae = [];
  for (let i = 0; i < 5; i++) {
    nebulae.push({
      x: range(rng, 0, VIEW_SKY.width), y: range(rng, 0, VIEW_SKY.height),
      r: range(rng, 380, 650), color: nebColors[i % nebColors.length], par: 0.08,
    });
  }
  // Two fixed nebulae anchor the left half, where the staged shots leave
  // the frame emptiest: the random five alone leave the left field dark.
  nebulae.push(
    { x: 240, y: 540, r: 560, color: '#3d1f38', par: 0.08 },
    { x: 300, y: 150, r: 460, color: '#17384a', par: 0.08 },
  );
  // Distant backdrop worlds: far-away discs in the screen sky, par 0
  // (infinitely far, like the nebula wash — same class of backdrop element,
  // drawn by the game's own code, not a composite). Fixed positions so
  // every staged shot shows other places in the left field, where the
  // frame is otherwise empty. v5: the blue world is bigger and ringed so
  // it reads as a PLACE at contact-sheet size, not a glowing dot, and a
  // third banded world anchors the mid-left; the left half of every frame
  // was still dead dark space in v4.
  const distant = [
    { x: 200, y: 620, r: 40, color: '#2f7fc9', atmosphere: '#7fd4ff', ring: true },
    { x: 170, y: 190, r: 22, color: '#e85d2a', atmosphere: '#ff9a3c' },
    { x: 150, y: 400, r: 30, color: '#3f8f7a', atmosphere: '#9fd8c8', bands: true },
  ];
  return { stars, nebulae, distant };
}

// Deterministic ring debris for a ringed giant: ice chunks riding the two
// ring ellipses (rx 1.9r / 2.15r, tilt -0.28), so the "ice debris" blurb is
// visible instead of only written. Pure function of the site id.
export function ringDebris(site) {
  let h = 2166136261;
  for (const c of site.id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rng = makeRng(h >>> 0);
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const ring = i % 2 === 0 ? 1.9 : 2.15;
    const th = range(rng, 0, Math.PI * 2);
    // Ellipse radii: inner ring (1.9r, 0.42r), outer ring (2.15r, 0.5r).
    const ex = ring === 1.9 ? site.radius * 1.9 : site.radius * 2.15;
    const ey = ring === 1.9 ? site.radius * 0.42 : site.radius * 0.5;
    const px = Math.cos(th) * ex;
    const py = Math.sin(th) * ey;
    const tilt = -0.28;
    pts.push({
      dx: px * Math.cos(tilt) - py * Math.sin(tilt),
      dy: px * Math.sin(tilt) + py * Math.cos(tilt),
      r: range(rng, 1, 3.5),
      warm: rng() < 0.4,
    });
  }
  return pts;
}

// The wrecked freighter's offset from a ringed giant's centre: on the
// upper-left stretch of the ring ellipse, clear of the planet disc and of
// the right-hand HUD panels. Pure constant, shared by the staged shot and
// the live discovery path.
export function wreckOffset() {
  return { dx: -206, dy: 42 };
}

// Build the map for a seed: fixed orbit angles per body (hand-placed so the
// map reads well), starfield, nebulae. Deterministic for the seed.
export function buildWorld(seed = 1) {
  const rng = makeRng(seed);
  // Hand-placed orbit angles: spread around the sun so no two bodies crowd.
  const angles = {
    cinder: 0.6, thale: 2.1, 'veyl-prime': 3.6, kargath: 4.6,
    mire: 5.6, halcyon: 1.0, 'the-hollow': 2.9,
  };
  const bodies = BODIES.map((b) => {
    const a = angles[b.id];
    return {
      ...b,
      angle: a,
      x: WORLD.sunX + Math.cos(a) * b.orbit,
      y: WORLD.sunY + Math.sin(a) * b.orbit,
      scanned: false,
      revealed: true,
    };
  });
  const hidden = HIDDEN_SITES.map((s) => ({
    ...s,
    x: WORLD.sunX + Math.cos(s.angle) * s.orbit,
    y: WORLD.sunY + Math.sin(s.angle) * s.orbit,
    scanned: false,
    revealed: false,
  }));
  const stars = [];
  for (let i = 0; i < 520; i++) {
    stars.push({
      x: range(rng, 0, WORLD.width), y: range(rng, 0, WORLD.height),
      r: range(rng, 0.6, 2.2), tw: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.25,
    });
  }
  const nebulae = [];
  const nebColors = ['#2a1b4d', '#123a4d', '#4d1b2e', '#1b3a2a'];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: range(rng, 300, WORLD.width - 300), y: range(rng, 300, WORLD.height - 300),
      r: range(rng, 420, 900), color: nebColors[i % nebColors.length],
    });
  }
  return { bodies, hidden, stars, nebulae, sky: buildScreenSky(seed), seed };
}

export function allSites(world) {
  return [...world.bodies, ...world.hidden];
}

export function visibleSites(world) {
  return allSites(world).filter((s) => s.revealed);
}

export function findSite(world, id) {
  return allSites(world).find((s) => s.id === id) || null;
}

export function scannedCount(world) {
  return allSites(world).filter((s) => s.scanned).length;
}

export function surveyComplete(world) {
  return world.bodies.every((b) => b.scanned);
}
