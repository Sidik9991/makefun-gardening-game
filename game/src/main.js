// Sunpatch Hollow — the game loop: state, clicks, days, overlays.
// One job: wire the modules together and keep the frame moving.

import { CANVAS, TOOLS, COMPOST_COST, YEAR_DAYS, makeRng } from './config.js';
import { cropById } from './crops.js';
import { newGarden, tillPlot, plantSeed, waterPlot, addCompost, harvestPlot, advanceDay, countRipe, countPlanted, plotAt } from './garden.js';
import { newEconomy, buySeed, sellAll, marketPrice, newGoals, checkGoals, goalsDone, harvestValue } from './market.js';
import { seasonOfDay, weatherForDay, forecastLine } from './seasons.js';
import { newInput, handleKey, toolName } from './input.js';
import { drawGame, plotRect, bedOrigin } from './render.js';
import { stageShot } from './shots.js';
import { sounds } from './audio.js';
import { CROPS } from './crops.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed') ?? '1');
const seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state;
if (shot) {
  state = stageShot(shot, seed);
} else {
  state = {
    seed,
    day: 1,
    weather: weatherForDay(1, seed),
    garden: newGarden(),
    economy: newEconomy(),
    goals: newGoals(),
    harvested: {},
    totalHarvested: 0,
    input: newInput(),
    gardener: { x: 840, y: 300, facing: -1 },
    drops: [],
    wateringFlash: 0,
    message: 'Welcome to Sunpatch Hollow — hoe, plant, water, harvest.',
    screen: 'play',
    summaryLines: [],
    basketValue: 0,
    ripeCount: 0,
    plantedCount: 0,
  };
}

function setMessage(msg) {
  state.message = msg;
  if (statusEl) statusEl.textContent = msg;
}

function statsForGoals() {
  return {
    harvested: state.harvested,
    economy: state.economy,
    plantedNow: countPlanted(state.garden),
    totalHarvested: state.totalHarvested,
  };
}

function refreshDerived() {
  state.ripeCount = countRipe(state.garden);
  state.plantedCount = countPlanted(state.garden);
  state.basketValue = harvestValue(state.economy, state.day, state.seed);
}

function announceGoals() {
  const newly = checkGoals(state.goals, statsForGoals());
  for (const g of newly) {
    setMessage(`🎯 Goal done: ${g.text} (${goalsDone(state.goals)}/12)`);
    sounds.goal();
  }
  return newly.length;
}

function endDay() {
  if (state.screen === 'summary') {
    state.screen = 'play';
    return;
  }
  if (state.screen === 'review') {
    location.reload();
    return;
  }
  if (state.screen !== 'play') {
    state.screen = 'play';
    return;
  }
  const result = advanceDay(state.garden, state.day, state.seed);
  const dayDone = state.day;
  const soldNote = '';
  state.day += 1;
  state.weather = weatherForDay(state.day, state.seed);
  refreshDerived();
  sounds.day();
  if (state.day > YEAR_DAYS) {
    const score = state.economy.money + state.basketValue + goalsDone(state.goals) * 5;
    state.summaryLines = [
      `Final coins: $${state.economy.money} · basket worth $${state.basketValue}`,
      `Crops harvested: ${state.totalHarvested} · earned at market: $${state.economy.earned}`,
      `Goals finished: ${goalsDone(state.goals)}/12`,
      `Year score: ${score} (coins + basket + 5 per goal)`,
    ];
    state.screen = 'review';
    return;
  }
  const season = seasonOfDay(state.day);
  state.summaryLines = [
    `Day ${dayDone} done — ${result.grown} crops grew${result.rained ? ', rain watered everything' : ''}.`,
    result.wilted > 0 ? `${result.wilted} crop(s) wilted in the wrong season.` : 'Nothing wilted.',
    `Ripe now: ${state.ripeCount} · Money $${state.economy.money} · ${season.name}, day ${((state.day - 1) % 7) + 1}/7.`,
    forecastLine(state.day - 1, state.seed),
  ];
  state.screen = 'summary';
  setMessage(`Day ${dayDone} ends — ${season.name} continues.`);
}

function applyToolToPlot(bed, index) {
  const input = state.input;
  const plot = plotAt(state.garden, bed, index);
  const r = plotRect(bed, index);
  state.gardener.x = 840;
  state.gardener.y = r.y + r.height / 2 + 46;
  state.gardener.facing = -1;
  let msg = null;
  if (input.tool === TOOLS.HOE) {
    msg = tillPlot(state.garden, bed, index);
    if (msg) sounds.till();
  } else if (input.tool === TOOLS.SEED) {
    const cropId = input.selectedSeed;
    if ((state.economy.seeds[cropId] ?? 0) <= 0) {
      msg = `No ${cropById(cropId).name} seeds — buy one in the seed shop.`;
    } else {
      state.economy.seeds[cropId] -= 1;
      msg = plantSeed(state.garden, bed, index, cropId);
      if (msg && msg.startsWith('Planted')) sounds.plant();
      else state.economy.seeds[cropId] += 1;
    }
  } else if (input.tool === TOOLS.WATER) {
    msg = waterPlot(state.garden, bed, index);
    if (msg) {
      sounds.water();
      state.drops = [];
      for (let i = 0; i < 9; i += 1) {
        state.drops.push({ x: r.x + 20 + i * 9, y: r.y - 14 - ((i * 7) % 22), vy: 0 });
      }
      state.wateringFlash = 1;
    }
  } else if (input.tool === TOOLS.HARVEST) {
    const got = harvestPlot(state.garden, bed, index);
    if (got) {
      state.economy.harvest[got.crop.id] = (state.economy.harvest[got.crop.id] ?? 0) + got.count;
      state.harvested[got.crop.id] = (state.harvested[got.crop.id] ?? 0) + got.count;
      state.totalHarvested += got.count;
      msg = `Harvested ${got.count} ${got.crop.name}${got.count > 1 ? 's' : ''}.`;
      sounds.harvest();
    } else {
      msg = plot.crop ? 'Not ripe yet — keep it watered.' : 'Nothing to harvest here.';
    }
  }
  if (msg) setMessage(msg);
  refreshDerived();
  announceGoals();
}

function sellAllBasket() {
  const result = sellAll(state.economy, state.day, state.seed);
  if (result.count === 0) {
    setMessage('Basket is empty — harvest something first.');
    return;
  }
  sounds.coin();
  setMessage(`Sold ${result.count} crops for $${result.total}.`);
  refreshDerived();
  announceGoals();
}

function compostAtHover() {
  const { hoverBed, hoverPlot } = state.input;
  if (hoverBed < 0) {
    setMessage('Hover a plot, then press C to add compost ($3).');
    return;
  }
  if (state.economy.money < COMPOST_COST) {
    setMessage('Not enough coins for compost.');
    return;
  }
  const msg = addCompost(state.garden, hoverBed, hoverPlot);
  if (msg === 'Compost added — richer soil.') {
    state.economy.money -= COMPOST_COST;
    state.economy.spent += COMPOST_COST;
    sounds.plant();
  }
  setMessage(msg);
  refreshDerived();
}

function plotFromPoint(x, y) {
  for (let b = 0; b < 4; b += 1) {
    for (let i = 0; i < 6; i += 1) {
      const r = plotRect(b, i);
      if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) return { bed: b, index: i };
    }
  }
  return null;
}

function seedShopRow(y) {
  // Seed shop rows live in the sidebar panel starting at y=166+30, 21px apart.
  if (y < 186 || y > 186 + 6 * 21) return -1;
  return Math.floor((y - 186) / 21);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS.width,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  state.input.mouseX = p.x;
  state.input.mouseY = p.y;
  const hit = plotFromPoint(p.x, p.y);
  state.input.hoverBed = hit ? hit.bed : -1;
  state.input.hoverPlot = hit ? hit.index : -1;
});

canvas.addEventListener('click', (event) => {
  if (state.screen !== 'play') {
    if (state.screen === 'review') location.reload();
    else state.screen = 'play';
    return;
  }
  const p = canvasPoint(event);
  // End Day button
  if (p.x >= 888 && p.x <= 1272 && p.y >= 656 && p.y <= 700) {
    endDay();
    return;
  }
  // Seed shop rows buy a seed and select it.
  if (p.x >= 888 && p.x <= 1272) {
    const row = seedShopRow(p.y);
    if (row >= 0 && row < CROPS.length) {
      const crop = CROPS[row];
      const msg = buySeed(state.economy, crop.id);
      state.input.selectedSeed = crop.id;
      state.input.tool = TOOLS.SEED;
      setMessage(msg);
      refreshDerived();
      return;
    }
  }
  const hit = plotFromPoint(p.x, p.y);
  if (hit) applyToolToPlot(hit.bed, hit.index);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key === 'Enter') event.preventDefault();
  handleKey(state.input, event.key, {
    onMessage: setMessage,
    onEndDay: endDay,
    onHelp: () => { state.screen = state.screen === 'help' ? 'play' : 'help'; },
    onSellAll: sellAllBasket,
    onCompost: compostAtHover,
  });
  refreshDerived();
});

refreshDerived();

if (shot) {
  // Staged frame: paint twice, then signal the screenshot is ready.
  drawGame(ctx, state);
  drawGame(ctx, state);
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Droplets fall and fade.
    if (state.drops.length > 0) {
      for (const d of state.drops) d.y += 260 * dt;
      state.drops = state.drops.filter((d) => d.y < 720);
      if (state.drops.length === 0) state.wateringFlash = 0;
    }
    drawGame(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
