// Sunpatch Garden — pointer and keyboard input. Translates clicks into the
// garden's rules (garden.js) and spawns the little bursts of feedback the
// renderer draws: droplets when watering, sparks when a crop comes in.

import { CROPS } from './config.js';
import { endDay, harvestAt, nextSeason, plantAt, sellBasket, waterAt } from './garden.js';
import {
  basketRect, endDayRect, nextSeasonRect, plotRect, pointInRect, seedCardRect, sellRect, toolRect,
} from './layout.js';
import { sounds } from './audio.js';

function burst(state, x, y, kind, n, spread = 46) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 20 + Math.random() * 55;
    state.particles.push({
      kind,
      x: x + (Math.random() - 0.5) * spread,
      y: y + (Math.random() - 0.5) * spread * 0.5,
      vx: Math.cos(a) * v,
      vy: kind === 'drop' ? 30 + Math.random() * 60 : -20 - Math.random() * 45,
      rot: Math.random() * Math.PI,
      life: 0,
      maxLife: 0.55 + Math.random() * 0.5,
    });
  }
}

function floater(state, x, y, text) {
  state.floaters.push({ x, y, text, life: 0, maxLife: 1.25 });
}

function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
}

function applyToPlot(state, index) {
  const r = plotRect(index);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (state.tool === 'water') {
    waterAt(state, index);
    burst(state, cx, cy - 10, 'drop', 16);
    state.canTilt = 0.55;
    setTimeout(() => { state.canTilt = 0.12; }, 260);
    sounds.water();
    say(state, 'Soaked. That bed will grow tonight.');
    return;
  }
  if (state.tool === 'harvest') {
    const before = state.plots[index].cropId;
    const note = harvestAt(state, index);
    if (before && !state.plots[index].cropId) {
      burst(state, cx, cy - 16, 'spark', 14);
      floater(state, cx, cy - 44, note.includes('Plump') ? 'Plump x2!' : '+1');
      sounds.harvest();
    } else {
      sounds.error();
    }
    say(state, note);
    return;
  }
  // seed tool: clicking a ripe crop still picks it — the friendliest rule.
  const plot = state.plots[index];
  if (plot.cropId) {
    const note = harvestAt(state, index);
    if (!state.plots[index].cropId) {
      burst(state, cx, cy - 16, 'spark', 12);
      sounds.harvest();
    } else {
      sounds.error();
    }
    say(state, note);
    return;
  }
  const note = plantAt(state, index);
  if (state.plots[index].cropId) {
    burst(state, cx, cy + 18, 'leaf', 8);
    sounds.plant();
  } else {
    sounds.error();
  }
  say(state, note);
}

function handleClick(state, x, y) {
  if (state.phase === 'summary') {
    if (pointInRect(x, y, nextSeasonRect())) {
      nextSeason(state);
      sounds.season();
      say(state, 'A new season. The beds are ready.');
    }
    return;
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (pointInRect(x, y, seedCardRect(i))) {
      state.selectedCrop = CROPS[i].id;
      state.tool = 'seed';
      say(state, `${CROPS[i].name} seeds in hand.`);
      return;
    }
  }
  for (const which of ['water', 'harvest']) {
    if (pointInRect(x, y, toolRect(which))) {
      state.tool = which;
      say(state, which === 'water' ? 'Watering can in hand.' : 'Ready to harvest ripe crops.');
      return;
    }
  }
  if (pointInRect(x, y, sellRect())) {
    const { total, note } = sellBasket(state);
    if (total > 0) {
      const b = basketRect();
      floater(state, b.x + b.w / 2, b.y - 8, `+${total} coins`);
      sounds.sell();
    } else {
      sounds.error();
    }
    say(state, note);
    return;
  }
  if (pointInRect(x, y, endDayRect())) {
    const events = endDay(state);
    sounds.day();
    if (state.phase === 'summary') {
      sounds.season();
      say(state, events.includes('autosell')
        ? 'The season is done — the market bought your leftover basket.'
        : 'The season is done — time to count the harvest.');
    } else if (events.includes('rain')) {
      say(state, 'Rain in the night — every bed drank deep.');
    } else if (events.includes('thirsty')) {
      say(state, 'Some beds were too dry to grow last night.');
    } else {
      say(state, 'A new day in the garden.');
    }
    return;
  }
  for (let i = 0; i < state.plots.length; i++) {
    if (pointInRect(x, y, plotRect(i))) {
      applyToPlot(state, i);
      return;
    }
  }
}

export function attachInput(canvas, state) {
  const toGame = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  canvas.addEventListener('pointermove', (ev) => {
    const { x, y } = toGame(ev);
    state.mouse.x = x;
    state.mouse.y = y;
    state.hoverPlot = -1;
    if (state.phase === 'play') {
      for (let i = 0; i < state.plots.length; i++) {
        if (pointInRect(x, y, plotRect(i))) state.hoverPlot = i;
      }
    }
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = toGame(ev);
    state.mouse.x = x;
    state.mouse.y = y;
    handleClick(state, x, y);
  });
  window.addEventListener('keydown', (ev) => {
    if (state.phase !== 'play') return;
    const num = parseInt(ev.key, 10);
    if (num >= 1 && num <= CROPS.length) {
      state.selectedCrop = CROPS[num - 1].id;
      state.tool = 'seed';
      say(state, `${CROPS[num - 1].name} seeds in hand.`);
    } else if (ev.key === 'w' || ev.key === 'W') {
      state.tool = 'water';
      say(state, 'Watering can in hand.');
    } else if (ev.key === 'h' || ev.key === 'H') {
      state.tool = 'harvest';
      say(state, 'Ready to harvest ripe crops.');
    } else if (ev.key === ' ') {
      ev.preventDefault();
      handleClick(state, endDayRect().x + 4, endDayRect().y + 4);
    }
  });
}
