// Sunpatch Garden — screenshot scenes. The page reads ?shot=<name>&seed=1
// and stages a real, playable state of the game at a photogenic moment, so
// the maker's screenshots are honest renders of the game's own code.
// In a staged scene time is frozen: particles hang where they were placed.

import { rollSeasonWeather } from './state.js';

function setPlot(state, index, cropId, growth, moisture, plumpDays = 0) {
  state.plots[index] = { cropId, growth, moisture, plumpDays };
}

function dropletsOver(state, plotIndex, plotRectOf) {
  const r = plotRectOf(plotIndex);
  for (let i = 0; i < 14; i++) {
    const f = i / 14;
    state.particles.push({
      kind: 'drop',
      x: r.x + 30 + f * (r.w - 60) + ((i * 37) % 13) - 6,
      y: r.y + 26 + f * 52 + ((i * 53) % 17),
      vx: 0, vy: 0, rot: 0, life: 0.2, maxLife: 1,
    });
  }
}

export function stageShot(state, name, plotRectOf) {
  state.frozen = true;
  if (name === 'cover') {
    // Mid-Spring, day 6: beds at every stage, the can mid-pour on the melon.
    state.day = 6;
    state.coins = 128;
    setPlot(state, 0, 'corn', 6, 55, 3);
    setPlot(state, 1, 'tomato', 3, 80, 1);
    setPlot(state, 2, 'carrot', 1.2, 65);
    setPlot(state, 3, 'melon', 2.5, 95, 1);
    setPlot(state, 4, 'pepper', 4, 70, 2);
    setPlot(state, 5, 'carrot', 2, 45, 1);
    setPlot(state, 6, 'tomato', 1.5, 30);
    setPlot(state, 7, null, 0, 20);
    setPlot(state, 8, 'corn', 3, 75, 1);
    setPlot(state, 9, 'melon', 5, 60, 3);
    setPlot(state, 10, 'pepper', 2, 85);
    setPlot(state, 11, null, 0, 50);
    state.seeds = { carrot: 2, tomato: 1, pepper: 0, melon: 1, corn: 0 };
    state.basket = { carrot: 3, tomato: 2, pepper: 0, melon: 1, corn: 0 };
    state.tool = 'water';
    state.canTilt = 0.55;
    state.stats = { planted: 14, harvested: 6, earned: 88, plump: 1 };
    state.message = 'The Moon Melon is drinking deep.';
    dropletsOver(state, 3, plotRectOf);
  } else if (name === 'plant') {
    // Day 2: seeds in hand, the first carrots already up.
    state.day = 2;
    state.coins = 34;
    setPlot(state, 0, 'carrot', 1.1, 70);
    setPlot(state, 1, 'carrot', 2, 60, 1);
    setPlot(state, 5, 'tomato', 0.3, 95);
    setPlot(state, 9, 'pepper', 0.8, 55);
    state.plots[6].moisture = 25;
    state.plots[2].moisture = 80;
    state.seeds = { carrot: 1, tomato: 2, pepper: 0, melon: 0, corn: 0 };
    state.tool = 'seed';
    state.selectedCrop = 'tomato';
    state.hoverPlot = 6;
    state.mouse = { x: 512, y: 424, down: false };
    state.message = 'Ember Tomato in hand — click an empty bed to sow.';
    state.stats = { planted: 4, harvested: 0, earned: 0, plump: 0 };
  } else if (name === 'harvest') {
    // Day 9: a ripe row ready to pick, the basket already heavy.
    state.day = 9;
    state.coins = 96;
    setPlot(state, 0, 'corn', 6, 65, 3);
    setPlot(state, 1, 'tomato', 1.8, 40);
    setPlot(state, 2, 'pepper', 4, 70, 2);
    setPlot(state, 3, 'melon', 3.2, 55, 1);
    setPlot(state, 4, 'melon', 5, 60, 3);
    setPlot(state, 5, 'carrot', 0.6, 85);
    setPlot(state, 6, 'corn', 2.8, 50, 1);
    setPlot(state, 7, 'tomato', 3, 75, 2);
    setPlot(state, 8, 'pepper', 1.2, 35);
    setPlot(state, 9, 'carrot', 2, 70, 1);
    setPlot(state, 10, null, 0, 45);
    setPlot(state, 11, 'corn', 4.4, 65, 2);
    state.seeds = { carrot: 0, tomato: 1, pepper: 1, melon: 0, corn: 1 };
    state.basket = { carrot: 4, tomato: 3, pepper: 2, melon: 1, corn: 2 };
    state.tool = 'harvest';
    state.stats = { planted: 19, harvested: 12, earned: 154, plump: 3 };
    state.message = 'Ripe rows glow gold — click to pick them.';
    state.floaters.push({ x: 130, y: 210, text: 'Plump x2!', life: 0.15, maxLife: 1 });
  } else if (name === 'summary') {
    state.day = 14;
    state.phase = 'summary';
    state.coins = 386;
    setPlot(state, 0, 'corn', 6, 50, 3);
    setPlot(state, 3, 'melon', 5, 55, 2);
    setPlot(state, 5, 'carrot', 2, 60, 1);
    setPlot(state, 8, 'tomato', 3, 45, 1);
    state.basket = { carrot: 2, tomato: 1, pepper: 0, melon: 1, corn: 1 };
    state.stats = { planted: 26, harvested: 31, earned: 342, plump: 5 };
    state.weather = rollSeasonWeather(0);
  }
}
