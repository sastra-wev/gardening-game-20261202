// Sunpatch Garden — boot and the frame loop. Wires the state, input and
// renderer together, steps the particle physics, and stages a screenshot
// scene when the page is opened with ?shot=<name>.

import { VIEW_H, VIEW_W } from './config.js';
import { attachInput } from './input.js';
import { plotRect } from './layout.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { createState, weatherToday } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const state = createState();
if (weatherToday(state) === 'rainy') {
  for (const plot of state.plots) plot.moisture = Math.max(plot.moisture, 85);
  state.message = 'Rain to start the season — the beds are soaked.';
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(state, params.get('shot'), plotRect);

attachInput(canvas, state);

const status = document.getElementById('status');
let lastNote = '';
function announce() {
  const note = `Day ${state.day}, ${state.message} Coins ${state.coins}.`;
  if (note !== lastNote && status) {
    status.textContent = note;
    lastNote = note;
  }
}

function stepParticles(dt) {
  for (const p of state.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'drop') p.vy += 320 * dt;
    if (p.kind === 'leaf') p.rot += dt * 3;
  }
  state.particles = state.particles.filter((p) => p.life < p.maxLife);
  for (const f of state.floaters) {
    f.life += dt;
    f.y -= 26 * dt;
  }
  state.floaters = state.floaters.filter((f) => f.life < f.maxLife);
}

let last = performance.now();
let shotReadySignalled = false;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) stepParticles(dt);
  render(ctx, state, state.frozen ? 1400 : now);
  announce();
  if (!shotReadySignalled) {
    shotReadySignalled = true;
    window.__shotReady = true; // the screenshot capture waits for this
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
