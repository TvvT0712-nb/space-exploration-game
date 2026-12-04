// Boot: canvas setup, main loop, shot staging for screenshots, and the
// window handle the play-test tools use (window.__starfarer).
import { makeGame, update, draw } from './game.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { VIEW } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const game = makeGame(seed);
game.canvas = canvas;
attachInput(game.input, canvas);

const shot = params.get('shot');
if (shot) stageShot(game, shot, seed);

window.__starfarer = {
  state: game,
  get screen() { return game.screen; },
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(game, dt);
  draw(game, ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
