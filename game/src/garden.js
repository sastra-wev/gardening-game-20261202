// Sunpatch Garden — the rules of the garden: planting, watering, harvesting,
// the end of a day (growth and thirst), selling the basket, and rolling from
// one season into the next. Pure state changes; render.js draws the result.

import { CROPS, cropById, DAYS_PER_SEASON, WEATHER } from './config.js';
import { emptyPlot, freshStats, rollSeasonWeather, sellPriceFor, weatherToday } from './state.js';

// Growth is measured in "watered days". Stage 0 seed, 1 sprout, 2 growing, 3 ripe.
export function growthStage(plot) {
  if (!plot.cropId) return -1;
  const crop = cropById(plot.cropId);
  const ratio = plot.growth / crop.growDays;
  if (ratio >= 1) return 3;
  return Math.min(2, Math.floor(ratio * 3));
}

export function isRipe(plot) {
  return growthStage(plot) === 3;
}

export function plantAt(state, index) {
  const plot = state.plots[index];
  if (plot.cropId) return 'That bed is taken.';
  const crop = cropById(state.selectedCrop);
  if (state.seeds[crop.id] > 0) {
    state.seeds[crop.id] -= 1;
  } else if (state.coins >= crop.seedCost) {
    state.coins -= crop.seedCost; // pouch empty: buy the seed as you sow it
  } else {
    return `Not enough coins for ${crop.name} seeds.`;
  }
  plot.cropId = crop.id;
  plot.growth = 0;
  plot.plumpDays = 0;
  state.stats.planted += 1;
  return `${crop.name} planted. Keep its soil damp!`;
}

export function waterAt(state, index) {
  const plot = state.plots[index];
  plot.moisture = 100;
  return null;
}

export function harvestAt(state, index) {
  const plot = state.plots[index];
  if (!plot.cropId) return 'Nothing to harvest there.';
  if (!isRipe(plot)) return 'Not ripe yet — give it water and days.';
  const crop = cropById(plot.cropId);
  const plump = plot.plumpDays >= Math.ceil(crop.growDays / 2);
  const yieldCount = plump ? 2 : 1;
  state.basket[crop.id] += yieldCount;
  state.stats.harvested += yieldCount;
  if (plump) state.stats.plump += 1;
  state.plots[index] = emptyPlot();
  return plump ? `Plump ${crop.name} x${yieldCount}!` : `${crop.name} harvested.`;
}

export function sellBasket(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    total += state.basket[crop.id] * sellPriceFor(state, crop);
    count += state.basket[crop.id];
    state.basket[crop.id] = 0;
  }
  if (count === 0) return { total: 0, note: 'The basket is empty.' };
  state.coins += total;
  state.stats.earned += total;
  return { total, note: `Sold the basket for ${total} coins.` };
}

// The heart of the game: sleep, and the garden changes. Crops grow only if
// their soil is still damp at day's end; damp soil also fattens them toward
// a plump double harvest. Then the weather drinks what is left.
export function endDay(state) {
  const weather = WEATHER[weatherToday(state)];
  const events = [];
  for (const plot of state.plots) {
    if (!plot.cropId) {
      plot.moisture = Math.max(0, plot.moisture - weather.drain);
      continue;
    }
    if (plot.moisture >= 30) {
      plot.growth += plot.moisture >= 70 ? 1.25 : 1;
      if (plot.moisture >= 60) plot.plumpDays += 1;
    } else {
      events.push('thirsty');
    }
    plot.moisture = Math.max(0, plot.moisture - weather.drain);
  }
  if (state.day >= DAYS_PER_SEASON) {
    state.phase = 'summary';
    // Nothing the player grew is ever lost: when the season closes, the
    // market buys whatever is still sitting in the basket.
    const { total } = sellBasket(state);
    if (total > 0) events.push('autosell');
    return events;
  }
  state.day += 1;
  if (weatherToday(state) === 'rainy') {
    for (const plot of state.plots) plot.moisture = Math.max(plot.moisture, 85);
    events.push('rain');
  }
  return events;
}

export function nextSeason(state) {
  state.seasonNumber += 1;
  state.day = 1;
  state.phase = 'play';
  state.plots = state.plots.map(() => emptyPlot());
  state.weather = rollSeasonWeather(state.seasonNumber);
  state.stats = freshStats();
  if (weatherToday(state) === 'rainy') {
    for (const plot of state.plots) plot.moisture = Math.max(plot.moisture, 85);
  }
}
