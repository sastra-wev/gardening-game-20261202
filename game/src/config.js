// Sunpatch Garden — static configuration: canvas, palette, crops, seasons, weather.
// Everything the other modules need to agree on lives here and nowhere else.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const DAYS_PER_SEASON = 14;
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

export const START_COINS = 40;

// The five crops of Sunpatch Garden. growDays is how many watered days a crop
// needs to ripen; a crop only grows on a day it ends with damp soil.
export const CROPS = [
  { id: 'carrot', name: 'Star Carrot', seedCost: 3, sellPrice: 8, growDays: 2, startSeeds: 3,
    leaf: '#3f9e4d', fruit: '#f07f1e', fruitDark: '#c85f0d', note: 'Fast and friendly' },
  { id: 'tomato', name: 'Ember Tomato', seedCost: 5, sellPrice: 14, growDays: 3, startSeeds: 2,
    leaf: '#2e7d3b', fruit: '#e23b2e', fruitDark: '#b02318', note: 'Steady earner' },
  { id: 'pepper', name: 'Sun Pepper', seedCost: 7, sellPrice: 20, growDays: 4, startSeeds: 1,
    leaf: '#35924a', fruit: '#f5b81d', fruitDark: '#d18f06', note: 'Loves a long drink' },
  { id: 'melon', name: 'Moon Melon', seedCost: 10, sellPrice: 30, growDays: 5, startSeeds: 0,
    leaf: '#4aa657', fruit: '#bfe3c0', fruitDark: '#7fb98a', note: 'Slow, pale, pricey' },
  { id: 'corn', name: 'Cloud Corn', seedCost: 12, sellPrice: 40, growDays: 6, startSeeds: 0,
    leaf: '#57a047', fruit: '#ffd94a', fruitDark: '#e0aa12', note: 'The season prize' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

// Three seasons cycle forever; each one pays a bonus (x1.5, rounded up) for one crop.
export const SEASONS = [
  { name: 'Spring', bonusCrop: 'carrot', sky: '#ffe9b8', skyLow: '#fff6dd' },
  { name: 'Summer', bonusCrop: 'melon', sky: '#ffd98f', skyLow: '#ffedb8' },
  { name: 'Autumn', bonusCrop: 'corn', sky: '#ffc98a', skyLow: '#ffe3ba' },
];

export const BONUS_MULT = 1.5;

// Weather for a day. drain is how much moisture the soil loses overnight;
// rain tops every bed up by itself.
export const WEATHER = {
  sunny: { label: 'Sunny', drain: 45, glyph: 'sun' },
  cloudy: { label: 'Cloudy', drain: 32, glyph: 'cloud' },
  rainy: { label: 'Rainy', drain: 0, glyph: 'rain' },
};

export const PALETTE = {
  ink: '#3a2a1a',
  paper: '#fff8ea',
  panel: '#fffdf4',
  panelEdge: '#d9b98a',
  wood: '#a9713d',
  woodDark: '#7d4f24',
  soilDry: '#c49a68',
  soilMid: '#9c7443',
  soilWet: '#6f4a2c',
  grass: '#8fce62',
  grassDark: '#6db344',
  gold: '#f5b81d',
  water: '#3f9fd8',
  accent: '#e4572e',
};
