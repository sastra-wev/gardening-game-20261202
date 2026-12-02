// Sunpatch Garden — the plant art. Every crop is drawn from plain canvas
// shapes in four stages: 0 seed, 1 sprout, 2 growing, 3 ripe with fruit.
// Each crop keeps its own silhouette so it reads at a glance at any stage.

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3, y - h * 0.6, x, y - h);
  ctx.stroke();
}

function fruitBall(ctx, x, y, r, fill, dark) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

// cx is the plant's centre, groundY the soil line it grows from.
// sway is a small angle in radians, animated by the caller.
export function drawPlant(ctx, crop, stage, cx, groundY, sway) {
  if (stage < 0) return;
  ctx.save();
  ctx.translate(cx, groundY);
  // seed mound with three dots
  ctx.fillStyle = 'rgba(90,58,30,0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (stage === 0) {
    ctx.fillStyle = '#5d4023';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(dx, 0, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  ctx.rotate(sway);
  if (stage === 1) {
    stem(ctx, 0, 0, 26, crop.leaf);
    leaf(ctx, 0, -24, 22, -0.7, crop.leaf);
    leaf(ctx, 0, -24, 22, 0.7 + Math.PI, crop.leaf);
    leaf(ctx, -2, -16, 16, -2.6, crop.leaf);
    leaf(ctx, 2, -16, 16, -0.5, crop.leaf);
    ctx.restore();
    return;
  }
  const tall = crop.id === 'corn' ? 1.5 : 1;
  const h = (stage === 2 ? 52 : 66) * tall;
  stem(ctx, 0, 0, h, crop.leaf);
  leaf(ctx, 0, -h * 0.45, 30, -0.8, crop.leaf);
  leaf(ctx, 0, -h * 0.45, 30, Math.PI + 0.8, crop.leaf);
  leaf(ctx, 0, -h * 0.75, 26, -0.5, crop.leaf);
  leaf(ctx, 0, -h * 0.75, 26, Math.PI + 0.5, crop.leaf);
  leaf(ctx, 0, -h, 18, -1.2, crop.leaf);
  if (stage === 2) {
    // young fruit buds, still the leaf colour's lighter kin
    fruitBall(ctx, -13, -h * 0.55, 6, crop.fruit, crop.fruitDark);
    fruitBall(ctx, 14, -h * 0.7, 5, crop.fruit, crop.fruitDark);
    ctx.restore();
    return;
  }
  // stage 3: ripe, each crop with its own harvest shape
  if (crop.id === 'carrot') {
    for (const dx of [-16, 0, 16]) {
      leaf(ctx, dx, -h * 0.8, 24, -1.1, crop.leaf);
      leaf(ctx, dx, -h * 0.8, 24, -2.0, crop.leaf);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(dx, -4, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = crop.fruitDark;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else if (crop.id === 'tomato') {
    fruitBall(ctx, -20, -h * 0.5, 13, crop.fruit, crop.fruitDark);
    fruitBall(ctx, 18, -h * 0.68, 15, crop.fruit, crop.fruitDark);
    fruitBall(ctx, 0, -h * 0.3, 11, crop.fruit, crop.fruitDark);
  } else if (crop.id === 'pepper') {
    for (const [dx, dy, c] of [[-18, -h * 0.5, crop.fruit], [16, -h * 0.62, '#e4572e'], [0, -h * 0.34, crop.fruit]]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 9, 14, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = crop.fruitDark;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else if (crop.id === 'melon') {
    leaf(ctx, -24, -6, 30, -2.9, crop.leaf);
    leaf(ctx, 24, -6, 30, -0.2, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, -14, 30, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -14, 30, 19, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -14, 12, 19, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (crop.id === 'corn') {
    for (const [dx, dy] of [[-10, -h * 0.55], [11, -h * 0.72]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 8, 17, dx < 0 ? -0.25 : 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = crop.fruitDark;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    leaf(ctx, 0, -h, 22, -1.4, '#e8c832');
  }
  ctx.restore();
}

// A small ripe-crop icon for the seed pouch and the harvest basket.
export function drawCropIcon(ctx, crop, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (crop.id === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(8, -8);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    leaf(ctx, 0, -8, 14, -1.2, crop.leaf);
    leaf(ctx, 0, -8, 14, -1.9, crop.leaf);
  } else if (crop.id === 'melon') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    leaf(ctx, 0, -8, 12, -1.1, crop.leaf);
  } else if (crop.id === 'corn') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    leaf(ctx, -4, 10, 13, -2.6, crop.leaf);
    leaf(ctx, 4, 10, 13, -0.5, crop.leaf);
  } else {
    fruitBall(ctx, 0, 2, 12, crop.fruit, crop.fruitDark);
    leaf(ctx, 0, -8, 13, -1.1, crop.leaf);
    leaf(ctx, 0, -8, 13, -2.0, crop.leaf);
  }
  ctx.restore();
}

// The watering can, drawn around its handle grip point so the gardener (or
// the player's cursor) can hold it. tilt tips the spout down.
export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f9fd8';
  ctx.strokeStyle = '#22719f';
  ctx.lineWidth = 2;
  // body
  ctx.beginPath();
  ctx.roundRect(-16, -12, 34, 26, 6);
  ctx.fill();
  ctx.stroke();
  // spout
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.lineTo(-30, 12);
  ctx.lineTo(-26, 18);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // rose head
  ctx.fillStyle = '#22719f';
  ctx.beginPath();
  ctx.ellipse(-29, 15, 6, 4, 0.7, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#22719f';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(14, -2, 10, -1.2, 1.4);
  ctx.stroke();
  ctx.restore();
}

export function drawSickle(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8a8f98';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(2, -4, 13, Math.PI * 0.9, Math.PI * 1.95);
  ctx.stroke();
  ctx.strokeStyle = '#7d4f24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(12, 4);
  ctx.lineTo(18, 16);
  ctx.stroke();
  ctx.restore();
}
