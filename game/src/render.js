// Sunpatch Garden — rendering. Draws the whole scene to one canvas each
// frame: sky and grass, the season calendar, the beds, the gardener with the
// tool in hand, and the right-hand panel (seed pouch, tools, basket).

import { CROPS, PALETTE, VIEW_H, VIEW_W, WEATHER } from './config.js';
import { growthStage, isRipe } from './garden.js';
import {
  basketRect, calendarCellRect, coinsRect, endDayRect, gardenerRect, nextSeasonRect,
  plotRect, seedCardRect, sellRect, signRect, summaryRect, toolRect, PANEL_X, PANEL_W, TOP_BAR_H,
} from './layout.js';
import { drawCropIcon, drawPlant, drawSickle, drawWateringCan } from './plants.js';
import { basketCount, basketValue, seasonOf, sellPriceFor } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function soilColor(moisture) {
  if (moisture < 50) return lerpColor(PALETTE.soilDry, PALETTE.soilMid, moisture / 50);
  return lerpColor(PALETTE.soilMid, PALETTE.soilWet, (moisture - 50) / 50);
}

export function drawWeatherGlyph(ctx, kind, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (kind === 'sunny') {
    ctx.strokeStyle = '#e0aa12';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = kind === 'rainy' ? '#9db8c6' : '#c9cfd6';
    for (const [dx, dy, r] of [[-7, 2, 6], [0, -2, 8], [7, 2, 6], [0, 4, 7]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (kind === 'rainy') {
      ctx.strokeStyle = '#3f9fd8';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (const dx of [-7, 0, 7]) {
        ctx.beginPath();
        ctx.moveTo(dx, 10);
        ctx.lineTo(dx - 2, 16);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawBackground(ctx, state, t) {
  const season = seasonOf(state);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, season.skyLow);
  grad.addColorStop(0.24, '#fdf3d3');
  grad.addColorStop(0.25, PALETTE.grass);
  grad.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 0.008 * (i + 1)) + i * 430) % (VIEW_W + 240) - 120;
    const cy = 96 + i * 14;
    for (const [dx, dy, r] of [[-26, 4, 15], [0, -4, 20], [26, 4, 15], [0, 7, 17]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // sandy path strip where the gardener stands
  ctx.fillStyle = '#ecd3a0';
  rr(ctx, 16, 70, 880, 70, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125,79,36,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(255,248,234,0.92)';
  ctx.fillRect(0, 0, VIEW_W, TOP_BAR_H);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOP_BAR_H - 3, VIEW_W, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sunpatch Garden', 22, 26);
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = '#8a6b42';
  ctx.fillText('a small garden, tended daily', 24, 50);

  // the season's calendar: one cell per day, weather marked, today ringed
  for (let d = 0; d < state.weather.length; d++) {
    const r = calendarCellRect(d);
    const isToday = d === state.day - 1 && state.phase === 'play';
    const isPast = d < state.day - 1 || state.phase === 'summary';
    ctx.fillStyle = isToday ? '#ffd94a' : isPast ? '#e6d9ba' : PALETTE.paper;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = isToday ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = isToday ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = isPast ? '#a68d5f' : PALETTE.ink;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(d + 1), r.x + 5, r.y + 10);
    drawWeatherGlyph(ctx, state.weather[d], r.x + r.w / 2, r.y + 30, 0.82);
  }

  const season = seasonOf(state);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(season.name, 1088, 26);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#8a6b42';
  ctx.fillText(`Year ${Math.floor(state.seasonNumber / 3) + 1}`, 1088, 47);

  const c = coinsRect();
  ctx.fillStyle = '#ffd94a';
  rr(ctx, c.x, c.y, c.w, c.h, 20);
  ctx.fill();
  ctx.strokeStyle = '#d18f06';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b87700';
  ctx.beginPath();
  ctx.arc(c.x + 22, c.y + 20, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', c.x + 22, c.y + 21);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(state.coins), c.x + 42, c.y + 21);
}

function drawSign(ctx, state) {
  const r = signRect();
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, r.x + 6, r.y + r.h - 6, 8, 12, 3);
  ctx.fill();
  rr(ctx, r.x + r.w - 14, r.y + r.h - 6, 8, 12, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.font = '15.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const weather = WEATHER[state.weather[state.day - 1]];
  const text = state.phase === 'summary'
    ? 'The season is done — time to count the harvest.'
    : `Day ${state.day}: ${weather.label.toLowerCase()} skies. ${state.message}`;
  ctx.fillText(text, r.x + r.w / 2, r.y + r.h / 2 + 1);
}

export function drawGardener(ctx, state, t) {
  const r = gardenerRect();
  const bob = Math.sin(t / 480) * 1.6;
  const cx = r.x + 34;
  const ground = r.y + r.h;
  ctx.save();
  ctx.translate(0, bob);
  // boots and overalls
  ctx.fillStyle = '#5d4023';
  rr(ctx, cx - 17, ground - 8, 13, 8, 3);
  ctx.fill();
  rr(ctx, cx + 5, ground - 8, 13, 8, 3);
  ctx.fill();
  ctx.fillStyle = '#2e7d8c';
  rr(ctx, cx - 16, ground - 42, 34, 36, 7);
  ctx.fill();
  // shirt and arms
  ctx.fillStyle = '#f3e2b8';
  rr(ctx, cx - 19, ground - 62, 40, 24, 9);
  ctx.fill();
  ctx.strokeStyle = '#e8cf9e';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 16, ground - 54);
  ctx.lineTo(cx - 24, ground - 32);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 17, ground - 54);
  ctx.lineTo(cx + 32, ground - 40);
  ctx.stroke();
  // head and straw hat
  ctx.fillStyle = '#f2c094';
  ctx.beginPath();
  ctx.arc(cx, ground - 72, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(cx - 4.5, ground - 73, 1.7, 0, Math.PI * 2);
  ctx.arc(cx + 4.5, ground - 73, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, ground - 68, 5.5, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = '#e8c832';
  ctx.beginPath();
  ctx.ellipse(cx, ground - 83, 21, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, ground - 88, 11, 7, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // the tool in hand
  const hx = cx + 36;
  const hy = ground - 38 + bob * 0.4;
  if (state.tool === 'water') {
    drawWateringCan(ctx, hx, hy, 1.05, state.canTilt ?? 0.12);
  } else if (state.tool === 'harvest') {
    drawSickle(ctx, hx, hy, 1.15);
  } else {
    ctx.fillStyle = '#c98d4b';
    rr(ctx, hx - 11, hy - 12, 24, 28, 8);
    ctx.fill();
    ctx.strokeStyle = '#96682c';
    ctx.lineWidth = 2;
    ctx.stroke();
    const crop = CROPS.find((c) => c.id === state.selectedCrop);
    if (crop) drawCropIcon(ctx, crop, hx + 1, hy + 3, 0.62);
  }
  ctx.restore();
}

function drawPlots(ctx, state, t) {
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = plotRect(i);
    // wooden frame
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    // soil, darker the damper it is
    const inset = 9;
    ctx.fillStyle = soilColor(plot.moisture);
    rr(ctx, r.x + inset, r.y + inset, r.w - inset * 2, r.h - inset * 2, 8);
    ctx.fill();
    // tilled rows
    ctx.strokeStyle = 'rgba(70,45,20,0.25)';
    ctx.lineWidth = 3;
    for (let row = 0; row < 3; row++) {
      const y = r.y + 44 + row * 40;
      ctx.beginPath();
      ctx.moveTo(r.x + 20, y);
      ctx.lineTo(r.x + r.w - 20, y);
      ctx.stroke();
    }
    const stage = growthStage(plot);
    if (plot.cropId) {
      const crop = CROPS.find((c) => c.id === plot.cropId);
      const sway = Math.sin(t / 700 + i * 1.7) * 0.03;
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, sway);
      // stage pips
      for (let p = 0; p < 3; p++) {
        ctx.fillStyle = p <= stage ? PALETTE.gold : 'rgba(255,246,221,0.5)';
        ctx.beginPath();
        ctx.arc(r.x + 20 + p * 13, r.y + 20, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (isRipe(plot)) {
        const pulse = 0.55 + Math.sin(t / 300 + i) * 0.25;
        ctx.strokeStyle = `rgba(255,217,74,${pulse})`;
        ctx.lineWidth = 4;
        rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 10);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,240,170,${pulse})`;
        for (const [dx, dy] of [[26, 42], [r.w - 30, 30], [r.w - 44, 66]]) {
          ctx.beginPath();
          ctx.arc(r.x + dx, r.y + dy + Math.sin(t / 260 + dx) * 3, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    // moisture meter
    const mx = r.x + 16;
    const my = r.y + r.h - 20;
    const mw = r.w - 32;
    ctx.fillStyle = 'rgba(255,246,221,0.55)';
    rr(ctx, mx, my, mw, 8, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.water;
    if (plot.moisture > 1) {
      rr(ctx, mx, my, Math.max(8, (mw * plot.moisture) / 100), 8, 4);
      ctx.fill();
    }
    // hover ring
    if (state.hoverPlot === i && state.phase === 'play') {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 13);
      ctx.stroke();
    }
  }
}

function drawPanel(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, PANEL_X, 72, PANEL_W, 628, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEED POUCH', PANEL_X + 14, 92);
  const season = seasonOf(state);
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.fillStyle = '#8a6b42';
  ctx.textAlign = 'right';
  ctx.fillText(`season bonus: ${CROPS.find((c) => c.id === season.bonusCrop).name} x1.5`, PANEL_X + PANEL_W - 14, 92);
  ctx.textAlign = 'left';

  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const r = seedCardRect(i);
    const selected = state.tool === 'seed' && state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#ffedb8' : '#fff8ea';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawCropIcon(ctx, crop, r.x + 30, r.y + r.h / 2, 1.05);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 15.5px system-ui, sans-serif';
    ctx.fillText(crop.name, r.x + 56, r.y + 19);
    ctx.font = '11.5px system-ui, sans-serif';
    ctx.fillStyle = '#8a6b42';
    ctx.fillText(`${crop.note} · ${crop.growDays} days`, r.x + 56, r.y + 40);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`x${state.seeds[crop.id]}`, r.x + r.w - 12, r.y + 19);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#8a6b42';
    ctx.fillText(`seed ${crop.seedCost}c · sells ${sellPriceFor(state, crop)}c`, r.x + r.w - 12, r.y + 40);
    ctx.textAlign = 'left';
  }

  // tools
  for (const which of ['water', 'harvest']) {
    const r = toolRect(which);
    const active = state.tool === which;
    ctx.fillStyle = active ? '#dceffb' : '#fff8ea';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.water : PALETTE.panelEdge;
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.stroke();
    if (which === 'water') drawWateringCan(ctx, r.x + 30, r.y + 30, 0.85, 0.15);
    else drawSickle(ctx, r.x + 28, r.y + 26, 1.1);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 14.5px system-ui, sans-serif';
    ctx.fillText(which === 'water' ? 'Watering Can' : 'Harvest', r.x + 56, r.y + 21);
    ctx.font = '11.5px system-ui, sans-serif';
    ctx.fillStyle = '#8a6b42';
    ctx.fillText(which === 'water' ? 'soak a bed (W)' : 'pick ripe crops (H)', r.x + 56, r.y + 40);
  }

  // harvest basket
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('HARVEST BASKET', PANEL_X + 14, 538);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#8a6b42';
  ctx.textAlign = 'right';
  ctx.fillText(basketCount(state) > 0 ? `worth ${basketValue(state)}c` : 'empty', PANEL_X + PANEL_W - 14, 538);
  ctx.textAlign = 'left';
  const b = basketRect();
  ctx.fillStyle = '#f7e8c8';
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  CROPS.forEach((crop, i) => {
    const cx = b.x + 34 + i * 66;
    drawCropIcon(ctx, crop, cx, b.y + 24, 0.85);
    ctx.fillStyle = state.basket[crop.id] > 0 ? PALETTE.ink : '#b8a071';
    ctx.font = '700 13.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${state.basket[crop.id]}`, cx, b.y + 45);
    ctx.textAlign = 'left';
  });

  const s = sellRect();
  const canSell = basketCount(state) > 0;
  ctx.fillStyle = canSell ? '#3f9e4d' : '#cfd4c9';
  rr(ctx, s.x, s.y, s.w, s.h, 9);
  ctx.fill();
  ctx.fillStyle = canSell ? '#ffffff' : '#8a8f85';
  ctx.font = '700 14.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(canSell ? `Sell basket for ${basketValue(state)} coins` : 'Sell basket', s.x + s.w / 2, s.y + s.h / 2 + 1);
  ctx.textAlign = 'left';

  const e = endDayRect();
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, e.x, e.y, e.w, e.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.day >= 14 ? 'End the Season ▸' : 'End Day ▸', e.x + e.w / 2, e.y + e.h / 2 + 1);
  ctx.textAlign = 'left';
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const a = Math.max(0, 1 - p.life / p.maxLife);
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(63,159,216,${0.85 * a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(245,184,29,${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = `rgba(63,158,77,${a})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 6, 3.4, p.rot, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    const a = Math.max(0, 1 - f.life / f.maxLife);
    ctx.fillStyle = `rgba(58,42,26,${a})`;
    ctx.font = '700 19px system-ui, sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.textAlign = 'left';
}

function drawSummary(ctx, state) {
  ctx.fillStyle = 'rgba(46,30,12,0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const r = summaryRect();
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, r.x, r.y, r.w, r.h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  const season = seasonOf(state);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${season.name} Complete!`, r.x + r.w / 2, r.y + 52);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#8a6b42';
  const best = CROPS.map((c) => c.name).join(' · ');
  ctx.fillText('The beds rest, the basket is counted.', r.x + r.w / 2, r.y + 84);
  const rows = [
    ['Beds planted', state.stats.planted],
    ['Crops harvested', state.stats.harvested],
    ['Plump double harvests', state.stats.plump],
    ['Coins earned this season', state.stats.earned],
  ];
  ctx.font = '17px system-ui, sans-serif';
  rows.forEach(([label, value], i) => {
    const y = r.y + 128 + i * 40;
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.fillText(label, r.x + 70, y);
    ctx.font = '700 19px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(value), r.x + r.w - 70, y);
    ctx.font = '17px system-ui, sans-serif';
  });
  ctx.fillStyle = '#8a6b42';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Crops of Sunpatch: ${best}`, r.x + r.w / 2, r.y + r.h - 104);
  const n = nextSeasonRect();
  const next = seasonOf({ seasonNumber: state.seasonNumber + 1 });
  ctx.fillStyle = '#3f9e4d';
  rr(ctx, n.x, n.y, n.w, n.h, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`Start ${next.name} ▸`, n.x + n.w / 2, n.y + n.h / 2 + 1);
  ctx.textAlign = 'left';
}

function drawCursorTool(ctx, state) {
  if (state.phase !== 'play') return;
  const { x, y } = state.mouse;
  if (x <= 0 || y <= 0) return;
  if (state.tool === 'water') drawWateringCan(ctx, x + 14, y + 10, 0.8, 0.35);
  else if (state.tool === 'harvest') drawSickle(ctx, x + 8, y + 6, 0.95);
}

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawBackground(ctx, state, t);
  drawTopBar(ctx, state);
  drawSign(ctx, state);
  drawPlots(ctx, state, t);
  drawGardener(ctx, state, t);
  drawPanel(ctx, state);
  drawParticles(ctx, state);
  if (state.phase === 'summary') drawSummary(ctx, state);
  drawCursorTool(ctx, state);
}
