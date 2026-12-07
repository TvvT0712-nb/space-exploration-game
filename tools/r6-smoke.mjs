// Title-screen render + play smoke test on the headless shell.
// Run from the entry root: node tools/r6-smoke.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/racing-tools/node_modules/playwright-core');

const shell = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const port = 8082;

const server = spawn('node', ['serve.ts', '--port', String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));

const browser = await chromium.launch({
  executablePath: shell,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--no-zygote', '--disable-extensions'],
});
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  console.log('title screen:', await page.evaluate(() => window.__starfarer.screen));
  await page.screenshot({ path: 'screenshots/0-title.jpg', type: 'jpeg', quality: 82 });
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
  // Pause state render.
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  console.log('paused:', await page.evaluate(() => window.__starfarer.state.paused));
  await page.screenshot({ path: '/tmp/r6-paused.jpg', type: 'jpeg', quality: 82 });
  await page.close();
} finally {
  await browser.close();
  server.kill();
}
console.log('console errors:', errors.length ? errors : 'none');
if (errors.length) process.exitCode = 1;
