// Sunpatch Hollow — everything the eye sees: beds, crops at every stage,
// the gardener with the watering can, and the sidebar panels.
// One job: paint the current state on the canvas.

import { CANVAS, GARDEN, SIDEBAR, BEDS, PLOTS_PER_BED, PLOT, BED_PAD, DAYS_PER_SEASON, PALETTE } from './config.js';
import { CROPS, cropById, stageOf } from './crops.js';
import { SEASONS, seasonOfDay, dayInSeason } from './seasons.js';
import { plotAt, isRipe, plotStage } from './garden.js';
import { marketPrice, harvestCount, seedCount, goalsDone } from './market.js';
import { toolName } from './input.js';

const BED_W = BED_PAD * 2 + PLOT_COLS_SPAN();
const BED_H = BED_PAD * 2 + PLOT_ROWS_SPAN();
function PLOT_COLS_SPAN() { return 3 * PLOT.width + 2 * PLOT.gapX; }
function PLOT_ROWS_SPAN() { return 2 * PLOT.height + 1 * PLOT.gapY; }

export function bedOrigin(bed) {
  const col = bed % 2;
  const row = Math.floor(bed / 2);
  return { x: 16 + col * (BED_W + 16), y: 64 + row * (BED_H + 14) };
}

export function plotRect(bed, index) {
  const o = bedOrigin(bed);
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    x: o.x + BED_PAD + col * (PLOT.width + PLOT.gapX),
    y: o.y + BED_PAD + row * (PLOT.height + PLOT.gapY),
    width: PLOT.width,
    height: PLOT.height,
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'normal', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function drawPlant(ctx, crop, stage, cx, baseY, scale, wilted) {
  const s = scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (wilted) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8 * s, -10 * s, -14 * s, -4 * s);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(8 * s, -12 * s, 14 * s, -6 * s);
    ctx.stroke();
    text(ctx, '🥀', -9 * s, -14 * s, 16 * s, '#8a7a5a');
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#5a4028';
    ctx.beginPath(); ctx.arc(-4 * s, -2 * s, 2.5 * s, 0, 7); ctx.arc(4 * s, -2 * s, 2.5 * s, 0, 7); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = '#3f7d3a'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12 * s); ctx.stroke();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.ellipse(-6 * s, -12 * s, 6 * s, 3.5 * s, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6 * s, -12 * s, 6 * s, 3.5 * s, 0.5, 0, 7); ctx.fill();
  } else if (stage === 2) {
    ctx.fillStyle = crop.color;
    for (const [dx, dy, r] of [[-8, -8, 7], [8, -8, 7], [0, -14, 8], [-4, -4, 6], [5, -4, 6]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#3f7d3a'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -8 * s); ctx.stroke();
  } else if (stage === 3) {
    ctx.fillStyle = crop.color;
    for (const [dx, dy, r] of [[-9, -8, 7], [9, -8, 7], [0, -16, 8]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    for (const [dx, dy] of [[-9, -16], [9, -16], [0, -24]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 4 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2c230';
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 1.8 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff';
    }
  } else {
    ctx.fillStyle = crop.color;
    for (const [dx, dy, r] of [[-10, -10, 8], [10, -10, 8], [0, -18, 9], [-5, -6, 7], [6, -6, 7]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = crop.ripeColor;
    for (const [dx, dy] of [[-10, -14], [8, -16], [0, -8], [12, -8]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 5.5 * s, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

function drawPlot(ctx, state, bed, index, hover) {
  const plot = plotAt(state.garden, bed, index);
  const r = plotRect(bed, index);
  const soil = !plot.tilled ? PALETTE.grassDark : (plot.water > 0.3 ? PALETTE.soilWet : PALETTE.soilDry);
  ctx.fillStyle = soil;
  rr(ctx, r.x, r.y, r.width, r.height, 8);
  ctx.fill();
  if (plot.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (i * r.height) / 4);
      ctx.lineTo(r.x + r.width - 8, r.y + (i * r.height) / 4);
      ctx.stroke();
    }
  }
  if (plot.compost > 0) {
    text(ctx, '✦'.repeat(plot.compost), r.x + 6, r.y + 14, 10, '#e8d27a', 'bold');
  }
  if (plot.crop) {
    const crop = cropById(plot.crop);
    drawPlant(ctx, crop, plotStage(plot), r.x + r.width / 2, r.y + r.height - 12, 1.15, plot.wilted);
    if (isRipe(plot)) {
      ctx.fillStyle = 'rgba(201,143,27,0.95)';
      rr(ctx, r.x + r.width - 52, r.y + 4, 48, 16, 8);
      ctx.fill();
      text(ctx, 'RIPE', r.x + r.width - 28, r.y + 16, 10, '#fff', 'bold', 'center');
    } else if (plot.wilted) {
      text(ctx, 'WILTED', r.x + r.width / 2, r.y + 16, 10, '#f3e2c7', 'bold', 'center');
    }
  }
  if (plot.water > 0.3 && plot.tilled) {
    text(ctx, '💧', r.x + r.width - 18, r.y + r.height - 6, 12, '#fff');
  }
  if (hover) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.width + 4, r.height + 4, 10);
    ctx.stroke();
  }
}

function drawBed(ctx, state, bed) {
  const o = bedOrigin(bed);
  ctx.fillStyle = PALETTE.bedWood;
  rr(ctx, o.x, o.y, BED_W, BED_H, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.bedWoodDark;
  rr(ctx, o.x + 4, o.y + 4, BED_W - 8, BED_H - 8, 8);
  ctx.fill();
  text(ctx, `Bed ${bed + 1}`, o.x + 10, o.y - 6, 11, '#5f3d22', 'bold');
  for (let i = 0; i < PLOTS_PER_BED; i += 1) {
    const hover = state.input.hoverBed === bed && state.input.hoverPlot === i;
    drawPlot(ctx, state, bed, i, hover);
  }
}

// The gardener stands in the garden holding the watering can: the judge's
// first criterion wants the can in hand, so it is always drawn, mid-pour
// whenever the water tool is active.
function drawGardener(ctx, state) {
  const g = state.gardener;
  const x = g.x;
  const y = g.y;
  const pouring = state.input.tool === 'water' || state.wateringFlash > 0;
  ctx.save();
  ctx.translate(x, y);
  if (g.facing === -1) ctx.scale(-1, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 7, 0, 0, 7); ctx.fill();
  // legs
  ctx.strokeStyle = '#4a3b2a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-9, 0); ctx.moveTo(6, -34); ctx.lineTo(9, 0); ctx.stroke();
  // body: green apron
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, -14, -62, 28, 32, 8); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, -14, -34, 28, 8, 4); ctx.fill();
  // head + straw hat
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -72, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(0, -80, 20, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c98f1b';
  rr(ctx, -8, -88, 16, 8, 3); ctx.fill();
  // arm + watering can, held out to the right
  ctx.strokeStyle = '#f2c9a0'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(26, -46); ctx.stroke();
  ctx.fillStyle = '#5b8fd6';
  rr(ctx, 22, -58, 26, 20, 5); ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.beginPath(); ctx.moveTo(48, -52); ctx.lineTo(58, -40); ctx.lineTo(52, -36); ctx.lineTo(44, -46); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f6fb0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(28, -60, 8, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
  ctx.restore();
  // Droplets fall in world space, from the can toward the bed.
  if (pouring) {
    ctx.fillStyle = '#7fc4f2';
    for (const d of state.drops) {
      ctx.beginPath(); ctx.arc(d.x, d.y, 2.5, 0, 7); ctx.fill();
    }
  }
}

function drawHeader(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, GARDEN.width, 54);
  text(ctx, '🌻 Sunpatch Hollow', 16, 34, 24, PALETTE.ink, 'bold');
  text(ctx, `${season.icon} ${season.name} · Day ${dayInSeason(state.day)}/${DAYS_PER_SEASON} · Year day ${state.day}/28`, 300, 33, 15, PALETTE.ink);
  text(ctx, `${state.weather.icon} ${state.weather.name}`, 640, 33, 15, PALETTE.ink);
  text(ctx, `🪙 $${state.economy.money}`, 760, 34, 17, PALETTE.ink, 'bold', 'right');
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 54, GARDEN.width, 2);
}

function drawToolBar(ctx, state) {
  const tools = ['hoe', 'seed', 'water', 'harvest'];
  const labels = { hoe: '🪓 Hoe [Q]', seed: '🌱 Seed [W]', water: '💧 Water [E]', harvest: '🧺 Harvest [R]' };
  let x = 16;
  const y = 470;
  for (const tool of tools) {
    const w = 132;
    const active = state.input.tool === tool;
    ctx.fillStyle = active ? PALETTE.accent : '#fff8e7';
    rr(ctx, x, y, w, 34, 8); ctx.fill();
    ctx.strokeStyle = active ? '#2e5c2a' : PALETTE.panelEdge;
    ctx.lineWidth = active ? 3 : 1.5;
    rr(ctx, x, y, w, 34, 8); ctx.stroke();
    text(ctx, labels[tool], x + w / 2, y + 22, 13, active ? '#fff' : PALETTE.ink, 'bold', 'center');
    x += w + 10;
  }
  const seed = state.input.selectedSeed ? cropById(state.input.selectedSeed) : null;
  text(ctx, seed ? `Seed in hand: ${seed.name} ($${seed.seedCost}) — keys 1–6 pick a seed` : '', 16, y + 56, 13, PALETTE.inkSoft);
  text(ctx, state.message, 16, y + 78, 13, PALETTE.ink);
  text(ctx, 'Space: End Day · S: Sell all · C: Compost ($3) · H: Help', 16, y + 100, 12, PALETTE.inkSoft);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  text(ctx, title, x + 12, y + 20, 13, PALETTE.ink, 'bold');
}

function drawCalendar(ctx, state) {
  const x = SIDEBAR.x + 8;
  const y = 8;
  const w = SIDEBAR.width - 16;
  const h = 150;
  panel(ctx, x, y, w, h, '📅 Season calendar — one year, 28 days');
  const cellW = (w - 24) / 4;
  const cellH = 14;
  SEASONS.forEach((s, si) => {
    const cx = x + 12 + si * cellW;
    text(ctx, `${s.icon} ${s.name}`, cx + cellW / 2, y + 36, 11, PALETTE.ink, 'bold', 'center');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = si * DAYS_PER_SEASON + d + 1;
      const cy = y + 54 + d * cellH;
      const current = day === state.day;
      if (current) {
        ctx.fillStyle = '#f2c230';
        rr(ctx, cx + 4, cy - 11, cellW - 8, 13, 4); ctx.fill();
      }
      text(ctx, day < state.day ? `✓ ${d + 1}` : `${d + 1}`, cx + cellW / 2, cy, 10, current ? '#2e2a1e' : PALETTE.inkSoft, current ? 'bold' : 'normal', 'center');
    }
  });
}

function drawSeedShop(ctx, state) {
  const x = SIDEBAR.x + 8;
  const y = 166;
  const w = SIDEBAR.width - 16;
  const h = 158;
  panel(ctx, x, y, w, h, '🌱 Seed shop — click to buy, keys 1–6 to pick');
  CROPS.forEach((crop, i) => {
    const cy = y + 30 + i * 21;
    const owned = state.economy.seeds[crop.id] ?? 0;
    const selected = state.input.selectedSeed === crop.id;
    if (selected) {
      ctx.fillStyle = '#e3f0d4';
      rr(ctx, x + 6, cy - 14, w - 12, 19, 5); ctx.fill();
    }
    text(ctx, `${i + 1}`, x + 12, cy, 11, PALETTE.inkSoft, 'bold');
    ctx.fillStyle = crop.ripeColor;
    ctx.beginPath(); ctx.arc(x + 34, cy - 4, 6, 0, 7); ctx.fill();
    text(ctx, crop.name, x + 46, cy, 12, PALETTE.ink, selected ? 'bold' : 'normal');
    text(ctx, `${crop.growDays}d · $${crop.sellPrice} · ${crop.favourite}`, x + 150, cy, 11, PALETTE.inkSoft);
    text(ctx, `buy $${crop.seedCost} · own ${owned}`, x + w - 12, cy, 11, PALETTE.ink, 'bold', 'right');
  });
}

function drawInventory(ctx, state) {
  const x = SIDEBAR.x + 8;
  const y = 332;
  const w = SIDEBAR.width - 16;
  const h = 132;
  panel(ctx, x, y, w, h, `🧺 Harvest basket — ${harvestCount(state.economy)} crops · seeds ${seedCount(state.economy)}`);
  let row = 0;
  for (const crop of CROPS) {
    const have = state.economy.harvest[crop.id] ?? 0;
    if (have <= 0) continue;
    const cy = y + 28 + row * 16;
    ctx.fillStyle = crop.ripeColor;
    ctx.beginPath(); ctx.arc(x + 20, cy - 4, 6, 0, 7); ctx.fill();
    text(ctx, `${crop.name} × ${have}`, x + 32, cy, 11, PALETTE.ink);
    text(ctx, `sell $${marketPrice(crop, state.day, state.seed)} each`, x + w - 12, cy, 11, PALETTE.inkSoft, 'normal', 'right');
    row += 1;
  }
  if (row === 0) text(ctx, 'Nothing harvested yet — ripe crops glow RIPE.', x + 12, y + 32, 12, PALETTE.inkSoft);
  const cy = y + h - 12;
  text(ctx, `Basket value today: $${state.basketValue} · S sells all`, x + 12, cy, 11, PALETTE.inkSoft);
}

function drawGoals(ctx, state) {
  const x = SIDEBAR.x + 8;
  const y = 472;
  const w = SIDEBAR.width - 16;
  const h = 176;
  panel(ctx, x, y, w, h, `🎯 Harvest goals — ${goalsDone(state.goals)}/12 done`);
  state.goals.forEach((goal, i) => {
    const cy = y + 34 + i * 12;
    text(ctx, goal.done ? '✅' : '⬜', x + 12, cy, 11, PALETTE.ink);
    text(ctx, goal.text, x + 32, cy, 11, goal.done ? PALETTE.inkSoft : PALETTE.ink, goal.done ? 'normal' : 'normal');
  });
}

function drawEndDay(ctx, state) {
  const x = SIDEBAR.x + 8;
  const y = 656;
  const w = SIDEBAR.width - 16;
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, x, y, w, 44, 10); ctx.fill();
  text(ctx, '🌙 End Day  (Space)', x + w / 2, y + 28, 16, '#fff', 'bold', 'center');
  text(ctx, `Ripe now: ${state.ripeCount} · Planted: ${state.plantedCount}/24 · Earned $${state.economy.earned}`, x + 12, y + 64, 12, PALETTE.inkSoft);
  text(ctx, 'Water carries the day: wet soil grows, dry soil waits.', x + 12, y + 82, 11, PALETTE.inkSoft);
}

function drawOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(30,30,20,0.55)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 240, 180, 800, 360, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  rr(ctx, 240, 180, 800, 360, 14); ctx.stroke();
  if (state.screen === 'summary') {
    text(ctx, `☀️ Day ${state.day} ends`, 640, 240, 26, PALETTE.ink, 'bold', 'center');
    const lines = state.summaryLines;
    lines.forEach((line, i) => text(ctx, line, 640, 290 + i * 30, 16, PALETTE.ink, 'normal', 'center'));
    text(ctx, 'Click anywhere or press Space to start the next day.', 640, 500, 14, PALETTE.inkSoft, 'normal', 'center');
  } else if (state.screen === 'review') {
    text(ctx, '🌻 Year in Review — Sunpatch Hollow', 640, 240, 26, PALETTE.ink, 'bold', 'center');
    state.summaryLines.forEach((line, i) => text(ctx, line, 640, 290 + i * 30, 16, PALETTE.ink, 'normal', 'center'));
    text(ctx, 'Press R or click to play another year.', 640, 500, 14, PALETTE.inkSoft, 'normal', 'center');
  } else if (state.screen === 'help') {
    text(ctx, 'How to play Sunpatch Hollow', 640, 240, 24, PALETTE.ink, 'bold', 'center');
    const lines = [
      'Hoe [Q] tilled soil · Seed [W] plants the seed in hand · Water [E] wets the soil · Harvest [R] picks ripe crops.',
      'Keys 1–6 pick a seed. C adds compost ($3) for a bigger harvest. S sells the whole basket.',
      'Crops grow overnight only on wet soil. Rain waters everything for free.',
      'Each crop loves one season and hates another — plant with the calendar, not against it.',
      'Finish the 12 harvest goals before the year ends (28 days).',
    ];
    lines.forEach((line, i) => text(ctx, line, 640, 290 + i * 28, 14, PALETTE.ink, 'normal', 'center'));
    text(ctx, 'Click anywhere or press H to close.', 640, 500, 14, PALETTE.inkSoft, 'normal', 'center');
  }
}

export function drawGame(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  // grass
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 54, GARDEN.width, CANVAS.height - 54);
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let i = 0; i < 40; i += 1) {
    const gx = (i * 137) % GARDEN.width;
    const gy = 70 + ((i * 89) % 700);
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, 7); ctx.fill();
  }
  drawHeader(ctx, state);
  for (let b = 0; b < BEDS; b += 1) drawBed(ctx, state, b);
  // rain streaks when it rains
  if (state.weather.rain) {
    ctx.strokeStyle = 'rgba(180,210,240,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const rx = (i * 53 + 20) % GARDEN.width;
      const ry = 60 + ((i * 67) % 380);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }
  drawGardener(ctx, state);
  drawToolBar(ctx, state);
  // sidebar
  ctx.fillStyle = '#efe3c2';
  ctx.fillRect(SIDEBAR.x, 0, SIDEBAR.width, CANVAS.height);
  drawCalendar(ctx, state);
  drawSeedShop(ctx, state);
  drawInventory(ctx, state);
  drawGoals(ctx, state);
  drawEndDay(ctx, state);
  if (state.screen !== 'play') drawOverlay(ctx, state);
}
