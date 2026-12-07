// Lightweight screenshot runner: same shots as tools/take-shots.mjs but on
// the headless shell with low-memory flags, for when the box is loaded.
// Serves game/ on :8081 itself. Run from the entry root:
//   node tools/take-shots-light.mjs [shot...]
// With no args it takes all four shots + the play smoke test.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/racing-tools/node_modules/playwright-core');

const shell = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const port = 8081;
const all = [
  { shot: 'play', file: '1-cover.jpg' },
  { shot: 'scan', file: '2-scan.jpg' },
  { shot: 'discovery', file: '3-discovery.jpg' },
  { shot: 'end', file: '4-end.jpg' },
];
const wanted = process.argv.slice(2);
const shots = wanted.length ? all.filter((s) => wanted.includes(s.shot)) : all;
if (!shots.length) { console.error('unknown shot', wanted); process.exit(2); }

// Start the static server (same as serve.ts, port 8081).
const server = spawn('node', ['serve.ts', '--port', String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));

const browser = await chromium.launch({
  executablePath: shell,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--single-process', '--no-zygote', '--disable-extensions'],
});
const errors = [];
try {
  for (const { shot, file } of shots) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${shot}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${shot} pageerror: ${e.message}`));
    await page.goto(`http://localhost:${port}/?shot=${shot}&seed=1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    const probe = await page.evaluate(() => {
      const g = window.__starfarer;
      if (!g) return null;
      const s = g.state;
      return {
        screen: g.screen,
        score: s.score,
        discoveries: s.discoveries,
        fuel: Math.round(s.ship.fuel),
        timeLeft: Math.round(s.timeLeft),
        log: s.log.entries.length,
      };
    });
    console.log(shot, JSON.stringify(probe));
    if (!probe) throw new Error(`no __starfarer handle on shot ${shot}`);
    await page.screenshot({ path: `screenshots/${file}`, type: 'jpeg', quality: 82 });
    await page.close();
  }

  if (!wanted.length) {
    // Play smoke test: title screen, launch, fly, scan.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (e) => errors.push(`play pageerror: ${e.message}`));
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    console.log('title screen:', await page.evaluate(() => window.__starfarer.screen));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    console.log('after Enter:', await page.evaluate(() => window.__starfarer.screen));
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(2000);
    await page.keyboard.up('KeyW');
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyA');
    console.log('after play:', JSON.stringify(await page.evaluate(() => {
      const s = window.__starfarer.state;
      return {
        screen: window.__starfarer.screen,
        fuel: Math.round(s.ship.fuel * 10) / 10,
        speed: Math.round(Math.hypot(s.ship.vx, s.ship.vy)),
        x: Math.round(s.ship.x),
        y: Math.round(s.ship.y),
        elapsed: Math.round(s.elapsed * 10) / 10,
      };
    })));
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log('console errors:', errors.length ? errors : 'none');
if (errors.length) process.exitCode = 1;
