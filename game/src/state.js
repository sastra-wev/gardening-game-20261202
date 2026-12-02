// Sunpatch Garden — the game state: one plain object, created fresh per run,
// plus the season calendar (weather for every day, rolled from a seed).

import { CROPS, DAYS_PER_SEASON, PLOT_COUNT, SEASONS, START_COINS } from './config.js';
import { mulberry32, pickWeighted } from './random.js';

// Weather for a whole season: mostly sunny, some cloud, a little rain.
export function rollSeasonWeather(seasonNumber) {
  const rng = mulberry32(0x5eed + seasonNumber * 7919);
  const days = [];
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    days.push(pickWeighted(rng, [
      { value: 'sunny', weight: 5 },
      { value: 'cloudy', weight: 3 },
      { value: 'rainy', weight: 2 },
    ]));
  }
  return days;
}

export function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 40, plumpDays: 0 };
}

export function createState() {
  const seeds = {};
  const basket = {};
  for (const crop of CROPS) {
    seeds[crop.id] = crop.startSeeds;
    basket[crop.id] = 0;
  }
  return {
    phase: 'play', // 'play' | 'summary'
    seasonNumber: 0, // 0-based; season name cycles through SEASONS
    day: 1, // 1..DAYS_PER_SEASON
    coins: START_COINS,
    seeds,
    basket,
    plots: Array.from({ length: PLOT_COUNT }, emptyPlot),
    weather: rollSeasonWeather(0),
    tool: 'seed', // 'seed' | 'water' | 'harvest'
    selectedCrop: 'carrot',
    hoverPlot: -1,
    mouse: { x: 0, y: 0, down: false },
    particles: [],
    floaters: [],
    stats: freshStats(),
    message: 'Pick a seed, then click an empty bed.',
    messageAt: 0,
  };
}

export function freshStats() {
  return { planted: 0, harvested: 0, earned: 0, plump: 0 };
}

export function seasonOf(state) {
  return SEASONS[state.seasonNumber % SEASONS.length];
}

export function weatherToday(state) {
  return state.weather[state.day - 1];
}

export function sellPriceFor(state, crop) {
  const base = crop.sellPrice;
  return seasonOf(state).bonusCrop === crop.id ? Math.ceil(base * 1.5) : base;
}

export function basketValue(state) {
  let total = 0;
  for (const crop of CROPS) total += state.basket[crop.id] * sellPriceFor(state, crop);
  return total;
}

export function basketCount(state) {
  let total = 0;
  for (const crop of CROPS) total += state.basket[crop.id];
  return total;
}
