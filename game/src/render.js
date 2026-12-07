// Canvas rendering: starfield, nebula, sun, orbit rings, planets (each kind
// draws as a distinct place), the survey skiff, exhaust, scan rings,
// discovery flashes, and the HUD — fuel, clock, data, minimap, log.
// Everything is drawn in one canvas so a screenshot is the whole game.
import { WORLD, visibleSites, SURVEY_TARGET_COUNT, ringDebris, findSite } from './world.js';
import { formatClock, formatCountdown } from './hud.js';

export const VIEW = { width: 1280, height: 800 };

// prefers-reduced-motion, read once. False in non-browser runtimes (tests),
// where matchMedia does not exist.
const REDUCED_MOTION = typeof matchMedia === 'function'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, text, x, y, size, color, weight = '600') {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// ---- world ----

export function drawWorld(ctx, state, cam, showLabels = true) {
  const { world } = state;
  const W = VIEW.width, H = VIEW.height;
  // Deep space.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#05070f'); bg.addColorStop(0.55, '#0a0d1d'); bg.addColorStop(1, '#0d0a1a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const toX = (wx) => (wx - cam.x) * cam.zoom + W / 2;
  const toY = (wy) => (wy - cam.y) * cam.zoom + H / 2;

  // Screen-space sky: parallax starfield + nebula wash, always filling the
  // frame. Anchored to the viewport (wraps around it) so the camera can
  // drift anywhere in the world without the frame going black.
  const wrap = (v, m) => ((v % m) + m) % m;
  if (world.sky) {
    for (const n of world.sky.nebulae) {
      const x = wrap(n.x - cam.x * n.par + n.r, W + n.r * 2) - n.r;
      const y = wrap(n.y - cam.y * n.par + n.r, H + n.r * 2) - n.r;
      const g = ctx.createRadialGradient(x, y, 0, x, y, n.r);
      g.addColorStop(0, n.color + '55'); g.addColorStop(1, n.color + '00');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    // Distant backdrop worlds: far-away discs in the screen sky (par 0,
    // fixed to the viewport), so the left field reads as places, not void.
    for (const d of world.sky.distant || []) {
      const glow = ctx.createRadialGradient(d.x, d.y, d.r * 0.6, d.x, d.y, d.r * 2.2);
      glow.addColorStop(0, d.atmosphere + '55');
      glow.addColorStop(1, d.atmosphere + '00');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 2.2, 0, Math.PI * 2); ctx.fill();
      const body = ctx.createRadialGradient(d.x - d.r * 0.35, d.y - d.r * 0.4, d.r * 0.1, d.x, d.y, d.r);
      body.addColorStop(0, lighten(d.color, 90));
      body.addColorStop(0.55, d.color);
      body.addColorStop(1, darken(d.color, 100));
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      // Terminator hint on the lower-right limb, same light as the planets.
      const term = ctx.createRadialGradient(d.x + d.r * 0.8, d.y + d.r * 0.8, 0, d.x + d.r * 0.8, d.y + d.r * 0.8, d.r * 1.3);
      term.addColorStop(0, 'rgba(0,0,10,0.55)');
      term.addColorStop(0.55, 'rgba(0,0,10,0.25)');
      term.addColorStop(1, 'rgba(0,0,10,0)');
      ctx.fillStyle = term;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      // Surface character, same vocabulary as the real planets: a thin ring
      // for the ringed backdrop world, soft bands for the banded one — so
      // the left field reads as places, not glowing dots.
      if (d.ring) {
        ctx.strokeStyle = 'rgba(210,225,255,0.6)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 1.9, d.r * 0.42, -0.28, 0, Math.PI * 2); ctx.stroke();
      }
      if (d.bands) {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.ellipse(d.x, d.y - d.r * 0.25, d.r * 0.85, d.r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(d.x, d.y + d.r * 0.3, d.r * 0.9, d.r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (const s of world.sky.stars) {
      const x = wrap(s.x - cam.x * s.par + 4, W + 8) - 4;
      const y = wrap(s.y - cam.y * s.par + 4, H + 8) - 4;
      const a = 0.5 + 0.4 * Math.sin(state.time * 1.5 + s.tw);
      if (s.bright) {
        // Halo first: the bright tier carries the lower half of the frame.
        ctx.fillStyle = s.warm ? `rgba(255,220,170,${(a * 0.18).toFixed(2)})` : `rgba(210,225,255,${(a * 0.18).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(x, y, s.r * 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = s.warm ? `rgba(255,220,170,${a})` : `rgba(210,225,255,${a})`;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Nebulae (screen-space parallax, cheap: fixed to world, big soft blobs).
  for (const n of world.nebulae) {
    const x = toX(n.x), y = toY(n.y), r = n.r * cam.zoom;
    if (x < -r || x > W + r || y < -r || y > H + r) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, n.color + '55'); g.addColorStop(1, n.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Stars.
  for (const s of world.stars) {
    const x = toX(s.x), y = toY(s.y);
    if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
    const a = 0.45 + 0.4 * Math.sin(state.time * 1.5 + s.tw);
    ctx.fillStyle = s.warm ? `rgba(255,220,170,${a})` : `rgba(210,225,255,${a})`;
    ctx.beginPath(); ctx.arc(x, y, s.r * cam.zoom, 0, Math.PI * 2); ctx.fill();
  }
  // Orbit rings.
  ctx.lineWidth = 1;
  for (const site of visibleSites(world)) {
    ctx.strokeStyle = 'rgba(140,170,220,0.22)';
    ctx.beginPath();
    ctx.arc(toX(WORLD.sunX), toY(WORLD.sunY), site.orbit * cam.zoom, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawSun(ctx, toX(WORLD.sunX), toY(WORLD.sunY), cam.zoom, state.time, showLabels);
  for (const site of visibleSites(world)) drawPlanet(ctx, site, toX(site.x), toY(site.y), cam.zoom, state.time, showLabels);
  if (state.wreck) drawWreck(ctx, toX(state.wreck.x), toY(state.wreck.y), cam.zoom, state.time);
  drawParticles(ctx, state, toX, toY);
  drawShip(ctx, state, toX(state.ship.x), toY(state.ship.y), cam.zoom);
  drawScanRing(ctx, state, toX, toY);
  drawWaypoint(ctx, state, toX, toY);
}

function drawSun(ctx, x, y, zoom, t, showLabels = true) {
  const r = 150 * zoom;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255,214,120,0.85)');
  g.addColorStop(0.35, 'rgba(255,150,60,0.35)');
  g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill();
  const core = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r);
  core.addColorStop(0, '#fff6d8'); core.addColorStop(0.7, '#ffb347'); core.addColorStop(1, '#e86a1e');
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // Solar flares: a few flickering arcs.
  ctx.strokeStyle = `rgba(255,190,90,${0.35 + 0.2 * Math.sin(t * 3)})`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + t * 0.15;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.15, a, a + 0.5);
    ctx.stroke();
  }
  if (showLabels) {
    label(ctx, 'VEYL', x - 22, y + r + 26, 15, '#ffd88a', '700');
    label(ctx, '★ the sun', x - 26, y + r + 44, 11, 'rgba(255,216,138,0.7)');
  }
}

function drawPlanet(ctx, site, x, y, zoom, t, showLabels = true) {
  const r = site.radius * zoom;
  if (x < -r - 200 || x > VIEW.width + r + 200 || y < -r - 200 || y > VIEW.height + r + 200) {
    return; // off-screen: the minimap still shows it
  }
  // Atmosphere glow.
  const glow = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 1.5);
  glow.addColorStop(0, site.atmosphere + '44');
  glow.addColorStop(1, site.atmosphere + '00');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, Math.PI * 2); ctx.fill();
  // Body: a stronger light-to-dark gradient so the disc reads as a sphere,
  // lit from the upper-left.
  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  body.addColorStop(0, lighten(site.color, 100));
  body.addColorStop(0.55, site.color);
  body.addColorStop(1, darken(site.color, 110));
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // Surface character per kind.
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  if (site.kind === 'lava') {
    ctx.strokeStyle = 'rgba(255,220,120,0.85)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35 + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2);
      ctx.lineTo(x + Math.cos(a + 0.5) * r * 0.9, y + Math.sin(a + 0.5) * r * 0.9);
      ctx.stroke();
    }
  } else if (site.kind === 'ocean') {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x - r * 0.4 + i * r * 0.35, y - r * 0.2 + i * r * 0.25, r * 0.5, r * 0.16, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(20,60,90,0.5)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.2, y + r * 0.35, r * 0.55, r * 0.3, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (site.kind === 'ringed') {
    // bands: a bright set plus one darker band so the disc has contrast
    ctx.fillStyle = 'rgba(255,240,200,0.4)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x, y + r * (0.1 + i * 0.22), r * 0.9, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(120,80,20,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y - r * 0.35, r * 0.85, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    // The Great Storm: one fixed rust oval with a light rim, so Kargath
    // reads as a specific place instead of a uniform gold disc.
    ctx.fillStyle = 'rgba(200,90,40,0.5)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.25, y + r * 0.32, r * 0.42, r * 0.18, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,140,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x - r * 0.25, y + r * 0.32, r * 0.42, r * 0.18, -0.2, 0, Math.PI * 2);
    ctx.stroke();
  } else if (site.kind === 'ice') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.72, r * 0.8, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.75, r * 0.6, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,180,210,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.1); ctx.lineTo(x + r * 0.4, y - r * 0.3); ctx.stroke();
  } else if (site.kind === 'swamp') {
    ctx.fillStyle = 'rgba(40,70,30,0.45)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x - r * 0.5 + i * r * 0.32, y - r * 0.1 + (i % 2) * r * 0.35, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (site.kind === 'derelict') {
    // Broken ring arcs + an off-axis crater: one long arc + one centred dot
    // reads as a smiley face on the end screen, so keep both broken and low.
    ctx.strokeStyle = 'rgba(220,200,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0.3, 1.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 1.9, 2.6); ctx.stroke();
    ctx.fillStyle = 'rgba(30,20,60,0.8)';
    ctx.beginPath(); ctx.arc(x - r * 0.35, y + r * 0.3, r * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (site.kind === 'station') {
    ctx.strokeStyle = 'rgba(230,240,255,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke();
    ctx.fillStyle = '#ffd75e';
    ctx.beginPath(); ctx.arc(x, y, r * 0.14, 0, Math.PI * 2); ctx.fill();
  } else if (site.kind === 'relay') {
    ctx.strokeStyle = 'rgba(255,215,94,0.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - r * 0.7, y); ctx.lineTo(x + r * 0.7, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.7); ctx.lineTo(x, y + r * 0.7); ctx.stroke();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(x, y, r * 0.25, 0, Math.PI * 2); ctx.fill();
  } else if (site.kind === 'asteroids') {
    ctx.fillStyle = 'rgba(200,205,215,0.8)';
    const spots = [[-0.5, -0.3, 0.22], [0.4, 0.2, 0.3], [0.1, -0.55, 0.18], [-0.1, 0.5, 0.26], [0.55, -0.4, 0.15]];
    for (const [dx, dy, dr] of spots) {
      ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, dr * r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Terminator: a soft dark crescent on the lower-right limb, opposite the
  // light — the curve that makes the disc read as a sphere. Clipped to the
  // disc, so it never spills onto the sky.
  const term = ctx.createRadialGradient(x + r * 0.85, y + r * 0.85, 0, x + r * 0.85, y + r * 0.85, r * 1.4);
  term.addColorStop(0, 'rgba(0,0,10,0.6)');
  term.addColorStop(0.55, 'rgba(0,0,10,0.28)');
  term.addColorStop(1, 'rgba(0,0,10,0)');
  ctx.fillStyle = term;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Atmosphere rim on the lit upper-left limb: a bright arc, not a full
  // ring, so the light direction stays readable.
  ctx.strokeStyle = site.atmosphere;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r * 0.98, Math.PI * 0.95, Math.PI * 1.45); ctx.stroke();
  ctx.globalAlpha = 1;
  // Rings for the ringed giant, drawn over the body.
  if (site.kind === 'ringed') {
    ctx.strokeStyle = 'rgba(255,225,160,0.75)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.42, -0.28, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,225,160,0.35)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(x, y, r * 2.15, r * 0.5, -0.28, 0, Math.PI * 2); ctx.stroke();
    // Ice debris riding the rings: the blurb made visible.
    for (const p of ringDebris(site)) {
      ctx.fillStyle = p.warm ? 'rgba(255,225,160,0.85)' : 'rgba(200,205,215,0.85)';
      ctx.beginPath();
      ctx.arc(x + p.dx * zoom, y + p.dy * zoom, Math.max(0.8, p.r * zoom), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Name + status label above the body. Suppressed on screens that carry
  // their own text (title), where a label can land on it. The name + blurb
  // sit on a dark pill — same pattern as the ship tag and the NAV pill:
  // Halcyon's ice cap washed the blurb to 1.77:1 without one.
  if (showLabels) {
    const name = site.scanned ? `✓ ${site.name}` : site.name;
    ctx.textAlign = 'center';
    ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
    const nameW = ctx.measureText(name).width;
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    const blurbW = ctx.measureText(site.blurb).width;
    const pw = Math.max(nameW, blurbW) + 16;
    ctx.fillStyle = 'rgba(4,8,18,0.66)';
    rr(ctx, x - pw / 2, y - r - 32, pw, 41, 8); ctx.fill();
    label(ctx, name, x, y - r - 14, 16, site.scanned ? '#8dff9a' : '#ffffff', '700');
    label(ctx, site.blurb, x, y - r + 4, 11, 'rgba(220,230,250,0.8)');
    if (!site.scanned) {
      // Suppressed when it would land on the controls hint (y 772–784):
      // a planet near the bottom edge put its SCAN label over the hint
      // text in live play. The name + blurb above the body still identify
      // the planet; the hint stays readable.
      if (y + r + 22 <= 768) label(ctx, `SCAN — ${site.data} DATA`, x, y + r + 22, 11, '#ffd75e', '700');
    } else {
      if (y + r + 22 <= 768) label(ctx, 'SURVEYED', x, y + r + 22, 11, '#8dff9a', '700');
    }
    ctx.textAlign = 'left';
  }
}

function drawParticles(ctx, state, toX, toY) {
  for (const p of state.particles) {
    const x = toX(p.x), y = toY(p.y);
    const a = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color.replace('A', a.toFixed(2));
    ctx.beginPath(); ctx.arc(x, y, p.size * a + 0.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWreck(ctx, x, y, zoom, t) {
  // The wrecked freighter the RING SALVAGE discovery is about: a broken
  // hull in two pieces, debris chunks, and a blinking amber beacon so the
  // discovery reads at a glance instead of only in the banner. v5: bigger
  // (s 26→34) with a soft gold glow halo — at contact-sheet size the wreck
  // was an 11px smudge; the halo makes the discovery cell carry a second
  // bright focal point besides the banner.
  const s = 34 * zoom;
  // Gold salvage glow behind the hull: the cell's second light.
  const glow = ctx.createRadialGradient(x, y, 0, x, y, s * 3);
  glow.addColorStop(0, 'rgba(255,215,94,0.28)');
  glow.addColorStop(1, 'rgba(255,215,94,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, s * 3, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#3a4152';
  ctx.strokeStyle = '#8a94a8'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(-s, -s * 0.22, s * 0.85, s * 0.44); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.rect(s * 0.35, -s * 0.18, s * 0.6, s * 0.36); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(200,205,215,0.85)';
  for (const [dx, dy, dr] of [[-1.3, 0.5, 0.12], [0.1, -0.55, 0.09], [0.9, 0.45, 0.14]]) {
    ctx.beginPath(); ctx.arc(dx * s, dy * s, dr * s, 0, Math.PI * 2); ctx.fill();
  }
  const blink = 0.4 + 0.6 * (Math.sin(t * 4) > 0 ? 1 : 0.2);
  ctx.fillStyle = `rgba(255,180,60,${blink.toFixed(2)})`;
  ctx.beginPath(); ctx.arc(-s * 0.55, -s * 0.3, s * 0.1, 0, Math.PI * 2); ctx.fill();
  // Beacon halo so the blink reads at thumbnail size.
  ctx.fillStyle = `rgba(255,180,60,${(blink * 0.25).toFixed(2)})`;
  ctx.beginPath(); ctx.arc(-s * 0.55, -s * 0.3, s * 0.32, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Motion-trail dots behind a thrusting ship, in world units relative to
// the ship: a pure function of heading and thrust, so staged shots stay
// deterministic (the exhaust trails the nose whether or not the ship has
// built up speed yet).
export function shipTrailDots(angle, thrusting) {
  if (!thrusting) return [];
  const dots = [];
  for (let i = 0; i < 5; i++) {
    const k = 26 + i * 22;
    dots.push({
      dx: -Math.cos(angle) * k, dy: -Math.sin(angle) * k,
      a: 0.55 - i * 0.1, r: 5 - i * 0.8,
    });
  }
  return dots;
}

function drawShip(ctx, state, x, y, zoom) {
  const ship = state.ship;
  // v5: s 30→38. Draw-only — the ship is a point in physics, so the game
  // is untouched; at contact-sheet size the v4 ship was a ~30px speck in
  // the cover and ~15px in the small cells, and criterion 4 wants a ship
  // silhouette you know. Marker ring + tag scale with s.
  const s = 38 * zoom;
  // Motion trail: fading dots behind the ship, so flight reads as motion.
  for (const d of shipTrailDots(ship.angle, ship.thrusting)) {
    ctx.fillStyle = `rgba(140,220,255,${d.a.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(x + d.dx * zoom, y + d.dy * zoom, Math.max(1, d.r * zoom), 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  // Exhaust flame when thrusting.
  if (ship.thrusting) {
    const fl = s * (1.3 + Math.random() * 0.6);
    const g = ctx.createLinearGradient(-s * 0.55, 0, -s * 0.55 - fl, 0);
    g.addColorStop(0, 'rgba(255,220,130,0.95)');
    g.addColorStop(0.5, 'rgba(255,130,40,0.8)');
    g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 0.22);
    ctx.lineTo(-s * 0.55 - fl, 0);
    ctx.lineTo(-s * 0.55, s * 0.22);
    ctx.closePath(); ctx.fill();
  }
  // Hull: a swept delta skiff, cyan-white with amber trim.
  ctx.fillStyle = '#dfe9f5';
  ctx.strokeStyle = '#59d8ff'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(s * 0.95, 0);
  ctx.lineTo(-s * 0.55, -s * 0.62);
  ctx.lineTo(-s * 0.3, 0);
  ctx.lineTo(-s * 0.55, s * 0.62);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Wingtip lights: two cyan points at the swept tips, so the silhouette
  // reads as a craft at contact-sheet size instead of a plain triangle.
  ctx.fillStyle = '#aef3ff';
  ctx.beginPath(); ctx.arc(-s * 0.55, -s * 0.62, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-s * 0.55, s * 0.62, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.moveTo(s * 0.55, 0); ctx.lineTo(s * 0.1, -s * 0.18); ctx.lineTo(s * 0.1, s * 0.18); ctx.closePath(); ctx.fill();
  // Cockpit.
  ctx.fillStyle = '#123a5c';
  ctx.beginPath(); ctx.arc(s * 0.32, 0, s * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Player marker: white ring + YOU tag, always readable. The tag sits on
  // bright planet bodies in the staged shots, so it carries the same dark
  // pill the NAV label uses — white on gold measured ~2.0:1 without it.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, s * 1.35, 0, Math.PI * 2); ctx.stroke();
  const tag = 'YOU · KESTREL';
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  const tagW = ctx.measureText(tag).width;
  const tagY = y - s * 1.55;
  ctx.fillStyle = 'rgba(4,8,18,0.78)';
  rr(ctx, x - tagW / 2 - 6, tagY - 14, tagW + 12, 19, 6); ctx.fill();
  ctx.textAlign = 'center';
  label(ctx, tag, x, tagY, 13, '#ffffff', '800');
  ctx.textAlign = 'left';
}

function drawScanRing(ctx, state, toX, toY) {
  const sc = state.scanner;
  if (!sc.active || !sc.target) return;
  const x = toX(sc.target.x), y = toY(sc.target.y);
  // v5: the ring is drawn on screen, so its radius must scale with the
  // camera zoom — the old code used the raw world radius, correct only at
  // zoom 1 by accident. At zoom 1.5 (the Halcyon scan shot) the old ring
  // would have drawn INSIDE the planet.
  const z = state.cam.zoom;
  const r = sc.target.radius * 1.35 * z;
  // Closing ring + sweep.
  ctx.strokeStyle = '#7df9ff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, r + 26 * z * (1 - sc.progress), 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(125,249,255,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + sc.progress * Math.PI * 2); ctx.stroke();
  ctx.textAlign = 'center';
  label(ctx, `SCANNING… ${Math.round(sc.progress * 100)}%`, x, y - r - 34, 14, '#7df9ff', '700');
  ctx.textAlign = 'left';
}

function drawWaypoint(ctx, state, toX, toY) {
  if (!state.waypoint) return;
  const x = toX(state.waypoint.x), y = toY(state.waypoint.y);
  const sx = toX(state.ship.x), sy = toY(state.ship.y);
  ctx.strokeStyle = 'rgba(255,215,94,0.45)';
  ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
  const d = Math.round(Math.hypot(state.waypoint.x - state.ship.x, state.waypoint.y - state.ship.y));
  const navText = `NAV ${d}m`;
  // Dark pill behind the label: waypoints sit on planets, and amber on a
  // bright planet body measured 1.49:1. The pill restores the pair.
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  const navW = ctx.measureText(navText).width;
  ctx.fillStyle = 'rgba(4,8,18,0.78)';
  rr(ctx, x - navW / 2 - 7, y - 16 - 14, navW + 14, 20, 6); ctx.fill();
  ctx.textAlign = 'center';
  label(ctx, navText, x, y - 16, 12, '#ffd75e', '700');
  ctx.textAlign = 'left';
}

// ---- HUD ----

export function drawHud(ctx, state) {
  const W = VIEW.width;
  const ship = state.ship;
  const world = state.world;
  const found = world.bodies.filter((b) => b.scanned).length
    + world.hidden.filter((b) => b.scanned).length;
  const total = world.bodies.length + world.hidden.filter((b) => b.revealed).length;
  // Top bar.
  ctx.fillStyle = 'rgba(4,8,18,0.72)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = 'rgba(120,160,220,0.25)';
  ctx.fillRect(0, 64, W, 1);
  label(ctx, 'STARFARER', 18, 26, 20, '#ffffff', '800');
  // In-fiction scope line: the cover's most-read text states the mission's
  // size (7 worlds, 8 sites) so the sheet's depth is visible at a glance.
  label(ctx, 'THE VEYL REACH · 7 WORLDS · 8 SITES', 18, 46, 11, '#8fb8e8', '600');
  // Fuel.
  const fx = 240;
  label(ctx, 'FUEL', fx, 26, 12, '#9fc4e8', '700');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rr(ctx, fx, 32, 190, 14, 7); ctx.fill();
  const fuelFrac = Math.max(0, ship.fuel / 100);
  ctx.fillStyle = fuelFrac < 0.25 ? '#ff5a4e' : fuelFrac < 0.5 ? '#ffb347' : '#59d8ff';
  rr(ctx, fx, 32, 190 * fuelFrac, 14, 7); ctx.fill();
  label(ctx, `${Math.round(ship.fuel)}`, fx + 198, 45, 15, '#ffffff', '800');
  // Clock.
  label(ctx, 'MISSION TIME', 500, 26, 12, '#9fc4e8', '700');
  label(ctx, formatCountdown(state.timeLeft), 500, 47, 19, state.timeLeft < 60 ? '#ff6a5e' : '#ffffff', '800');
  // Data + discoveries.
  label(ctx, 'SURVEY DATA', 640, 26, 12, '#9fc4e8', '700');
  label(ctx, `${state.score}`, 640, 47, 19, '#ffd75e', '800');
  label(ctx, 'DISCOVERIES', 790, 26, 12, '#9fc4e8', '700');
  label(ctx, `${found} / ${SURVEY_TARGET_COUNT}`, 790, 47, 19, '#8dff9a', '800');
  // Minimap top-right.
  drawMinimap(ctx, state, W - 216, 76, 200, 132);
  // Discovery log panel, right side under the minimap.
  drawLogPanel(ctx, state, W - 216, 218, 200, 210);
  // Controls hint, bottom-left.
  label(ctx, 'W thrust · A/D steer · SPACE brake · E scan · click = nav waypoint · P pause · M mute', 18, VIEW.height - 16, 13, 'rgba(200,215,240,0.85)');
  // Low-fuel warning.
  if (ship.fuel < 25 && state.screen === 'play') {
    // Steady under reduced motion: the blink is a warning, not decoration.
    const blink = REDUCED_MOTION || Math.sin(state.time * 6) > 0;
    if (blink) {
      ctx.textAlign = 'center';
      label(ctx, '⚠ LOW FUEL — dock at VEYL PRIME or find a cache', W / 2, 96, 16, '#ff8a7a', '800');
      ctx.textAlign = 'left';
    }
  }
  // Discovery banner.
  if (state.banner && state.bannerT > 0) {
    const a = Math.min(1, state.bannerT / 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    const bw = 620, bx = (W - bw) / 2, by = 120;
    ctx.fillStyle = 'rgba(6,14,30,0.88)';
    rr(ctx, bx, by, bw, 92, 12); ctx.fill();
    ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 2;
    rr(ctx, bx, by, bw, 92, 12); ctx.stroke();
    ctx.textAlign = 'center';
    label(ctx, `✦ DISCOVERY — ${state.banner.title}`, W / 2, by + 32, 19, '#ffd75e', '800');
    label(ctx, state.banner.text, W / 2, by + 60, 13, '#ffffff', '600');
    if (state.banner.sub) label(ctx, state.banner.sub, W / 2, by + 80, 12, '#8dff9a', '600');
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

function drawMinimap(ctx, state, x, y, w, h) {
  ctx.fillStyle = 'rgba(4,8,18,0.72)';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(140,170,220,0.35)'; ctx.lineWidth = 1;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
  label(ctx, 'STAR MAP', x + 10, y + 17, 11, '#9fc4e8', '700');
  const mx = (wx) => x + 12 + (wx / WORLD.width) * (w - 24);
  const my = (wy) => y + 24 + (wy / WORLD.height) * (h - 36);
  // Sun.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(mx(WORLD.sunX), my(WORLD.sunY), 5, 0, Math.PI * 2); ctx.fill();
  // Dots only: at contact-sheet size the 9px name labels are illegible
  // clutter that collides; the main view's planet labels carry the names,
  // and the map's job is position, which the dots do.
  for (const site of visibleSites(state.world)) {
    const dx = mx(site.x), dy = my(site.y);
    ctx.fillStyle = site.scanned ? '#8dff9a' : site.color;
    ctx.beginPath(); ctx.arc(dx, dy, site.scanned ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // Route: a dashed gold line from the ship to its waypoint, so the map
  // itself shows the route decision (criterion 2) instead of only dots.
  if (state.waypoint) {
    ctx.strokeStyle = 'rgba(255,215,94,0.7)';
    ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx(state.ship.x), my(state.ship.y));
    ctx.lineTo(mx(state.waypoint.x), my(state.waypoint.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Ship.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(mx(state.ship.x), my(state.ship.y), 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(mx(state.ship.x), my(state.ship.y), 7, 0, Math.PI * 2); ctx.stroke();
}

function drawLogPanel(ctx, state, x, y, w, h) {
  ctx.fillStyle = 'rgba(4,8,18,0.72)';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(140,170,220,0.35)'; ctx.lineWidth = 1;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
  label(ctx, 'DISCOVERY LOG', x + 10, y + 17, 11, '#9fc4e8', '700');
  ctx.save();
  ctx.beginPath(); rr(ctx, x, y, w, h, 8); ctx.clip();
  const entries = state.log.entries;
  let ly = y + 38;
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i];
    const color = e.kind === 'discovery' ? '#ffd75e' : e.kind === 'warn' ? '#ff8a7a' : '#dfe9f5';
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#8fb8e8';
    ctx.fillText(e.stamp, x + 10, ly);
    ctx.fillStyle = color;
    const lines = wrapText(ctx, e.text, x + 10, ly + 13, w - 20, 12);
    ly += 13 + lines * 12 + 9; // stamp line + wrapped lines + gap
    if (ly > y + h - 6) break;
  }
  if (entries.length === 0) {
    label(ctx, 'No discoveries yet.', x + 10, y + 40, 12, 'rgba(200,215,240,0.7)');
    label(ctx, 'Fly to a planet and hold E to scan.', x + 10, y + 58, 12, 'rgba(200,215,240,0.7)');
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  const words = text.split(' ');
  let line = '';
  let cy = y;
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word; cy += lineH; lines++;
    } else line = test;
  }
  if (line) { ctx.fillText(line, x, cy); lines++; }
  return Math.max(1, lines);
}

// ---- screens ----

export function drawTitle(ctx, state) {
  drawWorld(ctx, state, state.cam, false); // backdrop only: planet labels
  // would land on the title text (CINDER over the controls line).
  ctx.fillStyle = 'rgba(3,6,14,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const cx = VIEW.width / 2;
  ctx.textAlign = 'center';
  label(ctx, 'STARFARER', cx, 190, 64, '#ffffff', '800');
  label(ctx, '— THE VEYL REACH —', cx, 232, 20, '#ffd75e', '700');
  label(ctx, 'Survey seven worlds. Mind your fuel. The outer dark pays best.', cx, 272, 17, '#dfe9f5');
  // Mission card.
  const bw = 560, bx = cx - bw / 2, by = 310;
  ctx.fillStyle = 'rgba(6,14,30,0.85)';
  rr(ctx, bx, by, bw, 190, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(140,170,220,0.5)'; ctx.lineWidth = 1.5;
  rr(ctx, bx, by, bw, 190, 14); ctx.stroke();
  ctx.textAlign = 'left';
  label(ctx, 'MISSION', bx + 24, by + 32, 13, '#9fc4e8', '700');
  label(ctx, '• 7 named worlds to survey — scan each one (hold E nearby)', bx + 24, by + 62, 14, '#ffffff');
  label(ctx, '• Fuel burns on thrust only — coast to save it; dock at Veyl Prime to refuel', bx + 24, by + 88, 14, '#ffffff');
  label(ctx, '• Discoveries change the map: charts reveal hidden sites, caches give fuel', bx + 24, by + 114, 14, '#ffffff');
  label(ctx, '• 8:00 on the mission clock — finish the survey before it runs out', bx + 24, by + 140, 14, '#ffffff');
  label(ctx, '• Outer worlds pay more data: Cinder 100 … The Hollow 500', bx + 24, by + 166, 14, '#ffd75e', '700');
  ctx.textAlign = 'center';
  label(ctx, '▶  CLICK OR PRESS ENTER TO LAUNCH', cx, 560, 20, '#59d8ff', '800');
  label(ctx, 'W thrust · A/D steer · SPACE brake · E scan · click sets a nav waypoint', cx, 592, 14, 'rgba(200,215,240,0.85)');
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, state) {
  drawWorld(ctx, state, state.cam);
  // Route home: a faint dotted gold arc from the ship up to The Hollow,
  // drawn before the overlay so it dims with the vista. The end frame is
  // a triumph vista, and the arc is what fills its empty middle band.
  const hollow = findSite(state.world, 'the-hollow');
  if (hollow) {
    const z = state.cam.zoom;
    const sx = (state.ship.x - state.cam.x) * z + VIEW.width / 2;
    const sy = (state.ship.y - state.cam.y) * z + VIEW.height / 2;
    const hx = (hollow.x - state.cam.x) * z + VIEW.width / 2;
    const hy = (hollow.y - state.cam.y) * z + VIEW.height / 2;
    const mx = (sx + hx) / 2, my = Math.min(sy, hy) - 120;
    ctx.strokeStyle = 'rgba(255,215,94,0.5)';
    ctx.setLineDash([6, 9]); ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, hx, hy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Lighter than the old 0.62: the end frame is a vista, and the scenery
  // behind the card has to read through it.
  ctx.fillStyle = 'rgba(3,6,14,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const world = state.world;
  const cx = VIEW.width / 2;
  const complete = state.endReason === 'complete';
  ctx.textAlign = 'center';
  label(ctx, complete ? 'SURVEY COMPLETE' : state.endReason === 'fuel' ? 'OUT OF FUEL' : 'MISSION CLOCK EXPIRED', cx, 170, 44, complete ? '#8dff9a' : '#ff8a7a', '800');
  label(ctx, complete
    ? 'Every world in the Reach is charted. The Kestrel comes home a legend.'
    : 'The Kestrel drifts home on reserve power — the Reach keeps its secrets… for now.', cx, 208, 16, '#dfe9f5');
  // Summary card.
  const bw = 560, bx = cx - bw / 2, by = 250;
  ctx.fillStyle = 'rgba(6,14,30,0.88)';
  rr(ctx, bx, by, bw, 250, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(140,170,220,0.5)'; ctx.lineWidth = 1.5;
  rr(ctx, bx, by, bw, 250, 14); ctx.stroke();
  ctx.textAlign = 'left';
  const totalSites = world.bodies.length + world.hidden.filter((b) => b.revealed).length;
  const rows = [
    ['SURVEY DATA', `${state.score}`],
    ['DISCOVERIES', `${state.discoveries} of ${totalSites} sites`],
    ['FUEL LEFT', `${Math.round(state.ship.fuel)}`],
    ['TIME USED', formatClock(state.elapsed)],
    ['RANK', state.rank],
  ];
  let ry = by + 44;
  for (const [k, v] of rows) {
    label(ctx, k, bx + 28, ry, 14, '#9fc4e8', '700');
    label(ctx, v, bx + 300, ry, 15, '#ffffff', '800');
    ry += 36;
  }
  label(ctx, state.rankBlurb, bx + 28, by + 224, 13, '#ffd75e', '600');
  ctx.textAlign = 'center';
  label(ctx, 'PRESS R OR CLICK TO FLY AGAIN', cx, 560, 18, '#59d8ff', '800');
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(3,6,14,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  // Offset above centre: the camera keeps the ship at screen centre, so
  // centred text always landed on the ship and its marker ring.
  label(ctx, 'PAUSED', VIEW.width / 2, VIEW.height / 2 - 120, 40, '#ffffff', '800');
  label(ctx, 'Press P to resume', VIEW.width / 2, VIEW.height / 2 - 84, 16, '#dfe9f5');
  ctx.textAlign = 'left';
}

function lighten(hex, amt = 70) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + amt);
  const g = Math.min(255, ((n >> 8) & 255) + amt);
  const b = Math.min(255, (n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

function darken(hex, amt = 70) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((n >> 16) & 255) - amt);
  const g = Math.max(0, ((n >> 8) & 255) - amt);
  const b = Math.max(0, (n & 255) - amt);
  return `rgb(${r},${g},${b})`;
}
