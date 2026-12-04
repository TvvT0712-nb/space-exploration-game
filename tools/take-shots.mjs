// Playwright screenshot + smoke test for Starfarer.
// Serves game/ via the local server, opens each ?shot=, checks for
// console errors, and saves JPEG screenshots to screenshots/.
// Run from the entry root:  node tools/take-shots.mjs
// (playwright-core is loaded from the shared racing-tools node_modules;
// the game itself ships no dependencies.)
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/racing-tools/node_modules/playwright-core');

const exe = process.env.CHROME_PATH || '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const port = process.env.PORT || 8081;
const shots = [
  { shot: 'play', file: '1-cover.jpg' },
  { shot: 'scan', file: '2-scan.jpg' },
  { shot: 'discovery', file: '3-discovery.jpg' },
  { shot: 'end', file: '4-end.jpg' },
];

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const errors = [];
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

// Extra: real play smoke test — title screen, launch, fly, scan.
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push(`play pageerror: ${e.message}`));
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const title = await page.evaluate(() => window.__starfarer.screen);
console.log('title screen:', title);
await page.keyboard.press('Enter');
await page.waitForTimeout(500);
const launched = await page.evaluate(() => window.__starfarer.screen);
console.log('after Enter:', launched);
await page.keyboard.down('KeyW');
await page.waitForTimeout(2000);
await page.keyboard.up('KeyW');
await page.keyboard.down('KeyA');
await page.waitForTimeout(400);
await page.keyboard.up('KeyA');
const after = await page.evaluate(() => {
  const s = window.__starfarer.state;
  return {
    screen: window.__starfarer.screen,
    fuel: Math.round(s.ship.fuel * 10) / 10,
    speed: Math.round(Math.hypot(s.ship.vx, s.ship.vy)),
    x: Math.round(s.ship.x),
    y: Math.round(s.ship.y),
    elapsed: Math.round(s.elapsed * 10) / 10,
  };
});
console.log('after play:', JSON.stringify(after));
await browser.close();
console.log('console errors:', errors.length ? errors : 'none');
if (errors.length) process.exitCode = 1;
