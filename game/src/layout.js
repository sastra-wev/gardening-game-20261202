// Sunpatch Garden — layout: every rectangle the renderer draws and the input
// handler hit-tests, computed in one place so the two can never drift apart.

import { PLOT_COLS, PLOT_ROWS, VIEW_W } from './config.js';

export const TOP_BAR_H = 64;
export const PANEL_X = 908;
export const PANEL_W = VIEW_W - PANEL_X - 20;

export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  const gap = 14;
  const x0 = 28;
  const y0 = 148;
  const w = 203;
  const h = 174;
  return { x: x0 + col * (w + gap), y: y0 + row * (h + gap), w, h };
}

export function calendarCellRect(dayIndex) {
  return { x: 292 + dayIndex * 46, y: 10, w: 42, h: 44 };
}

export function coinsRect() {
  return { x: 1096, y: 12, w: 160, h: 40 };
}

export function seedCardRect(i) {
  return { x: PANEL_X + 14, y: 108 + i * 69, w: PANEL_W - 28, h: 62 };
}

export function toolRect(which) {
  const y = 462;
  const w = (PANEL_W - 28 - 8) / 2;
  return which === 'water'
    ? { x: PANEL_X + 14, y, w, h: 56 }
    : { x: PANEL_X + 14 + w + 8, y, w, h: 56 };
}

export function basketRect() {
  return { x: PANEL_X + 14, y: 552, w: PANEL_W - 28, h: 54 };
}

export function sellRect() {
  return { x: PANEL_X + 14, y: 612, w: PANEL_W - 28, h: 36 };
}

export function endDayRect() {
  return { x: PANEL_X + 14, y: 654, w: PANEL_W - 28, h: 42 };
}

export function signRect() {
  return { x: 176, y: 82, w: 708, h: 50 };
}

export function gardenerRect() {
  return { x: 44, y: 66, w: 108, h: 78 };
}

export function summaryRect() {
  return { x: 340, y: 150, w: 600, h: 420 };
}

export function nextSeasonRect() {
  const s = summaryRect();
  return { x: s.x + 150, y: s.y + s.h - 84, w: 300, h: 52 };
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
