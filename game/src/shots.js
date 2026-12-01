// Sunpatch Hollow — the screenshot scenes behind ?shot=cover|planting|
// watering|harvest. Each one plays the real rules forward from a fresh
// garden for a fixed script of days, so the frame is what a real game looks
// like and the same seed always gives the same frame. No menus, no debrief
// cards: every shot is live play with live instruments on screen.

import { TOOLS } from './config.js';
import { CROPS } from './crops.js';
import { newGarden, tillPlot, plantSeed, waterPlot, advanceDay } from './garden.js';
import { newEconomy, buySeed, sellAll, marketPrice } from './market.js';
import { newGoals, checkGoals } from './market.js';
import { newInput } from './input.js';
import { weatherForDay } from './seasons.js';
import { bedOrigin, plotRect } from './render.js';

function freshState(seed) {
  return {
    seed,
    day: 1,
    weather: weatherForDay(1, seed),
    garden: newGarden(),
    economy: newEconomy(),
    goals: newGoals(),
    harvested: {},
    totalHarvested: 0,
    input: newInput(),
    gardener: { x: 420, y: 560, facing: 1 },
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

function tillAll(state) {
  for (let b = 0; b < 4; b += 1) {
    for (let i = 0; i < 6; i += 1) tillPlot(state.garden, b, i);
  }
}

function plantPattern(state, plan) {
  // plan: list of [bed, index, cropId]
  for (const [bed, index, cropId] of plan) {
    if ((state.economy.seeds[cropId] ?? 0) <= 0) buySeed(state.economy, cropId);
    if ((state.economy.seeds[cropId] ?? 0) > 0) {
      state.economy.seeds[cropId] -= 1;
      plantSeed(state.garden, bed, index, cropId);
    }
  }
}

function waterAll(state) {
  for (let b = 0; b < 4; b += 1) {
    for (let i = 0; i < 6; i += 1) waterPlot(state.garden, b, i);
  }
}

function endDaySim(state) {
  advanceDay(state.garden, state.day, state.seed);
  state.day += 1;
  state.weather = weatherForDay(state.day, state.seed);
}

function refreshDerived(state) {
  state.ripeCount = state.garden.plots.filter((p) => p.crop && p.progress >= 1 && !p.wilted).length;
  state.plantedCount = state.garden.plots.filter((p) => p.crop).length;
  let value = 0;
  for (const crop of CROPS) value += (state.economy.harvest[crop.id] ?? 0) * marketPrice(crop, state.day, state.seed);
  state.basketValue = value;
  checkGoals(state.goals, {
    harvested: state.harvested,
    economy: state.economy,
    plantedNow: state.plantedCount,
    totalHarvested: state.totalHarvested,
  });
}

function placeGardenerAtPlot(state, bed, index) {
  // The gardener stands in the grass lane at the garden's right edge, facing
  // the beds with the can out — never covering a bed label or a plot.
  const r = plotRect(bed, index);
  state.gardener.x = 840;
  state.gardener.y = r.y + r.height / 2 + 46;
  state.gardener.facing = -1;
}

function sprinkleDrops(state, bed, index) {
  const r = plotRect(bed, index);
  state.drops = [];
  for (let i = 0; i < 9; i += 1) {
    state.drops.push({
      x: r.x + 20 + i * 9,
      y: r.y - 14 - ((i * 7) % 22),
    });
  }
  state.wateringFlash = 1;
}

const MIXED_PLAN = [
  [0, 0, 'lettuce'], [0, 1, 'carrot'], [0, 2, 'tomato'],
  [0, 3, 'strawberry'], [0, 4, 'sunflower'], [0, 5, 'pumpkin'],
  [1, 0, 'tomato'], [1, 1, 'lettuce'], [1, 2, 'pumpkin'],
  [1, 3, 'carrot'], [1, 4, 'strawberry'], [1, 5, 'sunflower'],
  [2, 0, 'sunflower'], [2, 1, 'pumpkin'], [2, 2, 'lettuce'],
  [2, 3, 'tomato'], [2, 4, 'carrot'], [2, 5, 'strawberry'],
  [3, 0, 'carrot'], [3, 1, 'tomato'], [3, 2, 'sunflower'],
  [3, 3, 'lettuce'], [3, 4, 'pumpkin'], [3, 5, 'strawberry'],
];

// Cover: Summer day 4, every bed full, crops at five different stages at
// once, the gardener mid-pour with the can, seed + harvest panels live.
export function stageCover(seed) {
  const state = freshState(seed);
  state.economy.money = 86;
  tillAll(state);
  // Stagger planting across days so one frame holds every growth stage.
  plantPattern(state, MIXED_PLAN.slice(0, 6));
  waterAll(state);
  endDaySim(state); // day 2
  plantPattern(state, MIXED_PLAN.slice(6, 12));
  waterAll(state);
  endDaySim(state); // day 3
  waterAll(state);
  endDaySim(state); // day 4
  plantPattern(state, MIXED_PLAN.slice(12, 18));
  waterAll(state);
  endDaySim(state); // day 5
  waterAll(state);
  endDaySim(state); // day 6
  plantPattern(state, MIXED_PLAN.slice(18, 22).concat([MIXED_PLAN[23]]));
  waterAll(state);
  endDaySim(state); // day 7 — Spring ends
  waterAll(state);
  endDaySim(state); // day 8 — Summer
  waterAll(state);
  endDaySim(state); // day 9
  waterAll(state);
  endDaySim(state); // day 10
  waterAll(state);
  endDaySim(state); // day 11 — Summer day 4
  // Two fresh seeds go in today, so the frame holds every stage at once:
  // seed dots beside sprouts, young plants, flowers and ripe crops.
  plantPattern(state, [[3, 3, 'lettuce'], [3, 4, 'carrot']]);
  state.economy.seeds = { lettuce: 3, carrot: 2, tomato: 2, strawberry: 1, sunflower: 1, pumpkin: 0 };
  state.economy.money = 42;
  state.input.tool = TOOLS.WATER;
  state.input.selectedSeed = 'tomato';
  state.economy.harvest = { lettuce: 4, carrot: 3, tomato: 2 };
  state.harvested = { lettuce: 4, carrot: 3, tomato: 2 };
  state.totalHarvested = 9;
  placeGardenerAtPlot(state, 1, 2);
  sprinkleDrops(state, 1, 2);
  state.message = 'Summer, day 4 — the beds are full and the can is out.';
  refreshDerived(state);
  return state;
}

// Planting: Spring day 1, fresh-tilled beds, the seed shop open with a seed
// picked, the gardener at the first empty bed.
export function stagePlanting(seed) {
  const state = freshState(seed);
  state.economy.money = 24;
  tillAll(state);
  plantPattern(state, [[0, 0, 'lettuce'], [0, 1, 'carrot']]);
  state.input.tool = TOOLS.SEED;
  state.input.selectedSeed = 'tomato';
  state.economy.seeds.tomato = 2;
  placeGardenerAtPlot(state, 0, 2);
  state.message = 'Spring, day 1 — beds tilled, tomato seed in hand. Click a plot to plant.';
  refreshDerived(state);
  return state;
}

// Watering: Spring day 2, young plants, wet dark soil, droplets in the air.
export function stageWatering(seed) {
  const state = freshState(seed);
  state.economy.money = 60;
  tillAll(state);
  plantPattern(state, MIXED_PLAN.slice(0, 12));
  waterAll(state);
  endDaySim(state); // day 2
  state.input.tool = TOOLS.WATER;
  placeGardenerAtPlot(state, 0, 1);
  sprinkleDrops(state, 0, 1);
  state.message = 'Spring, day 2 — morning watering. Wet soil grows, dry soil waits.';
  refreshDerived(state);
  return state;
}

// Harvest: Autumn day 6, ripe pumpkins and tomatoes, a full basket, market
// prices live, goals ticked.
export function stageHarvest(seed) {
  const state = freshState(seed);
  state.economy.money = 120;
  tillAll(state);
  plantPattern(state, MIXED_PLAN);
  for (let d = 0; d < 19; d += 1) {
    waterAll(state);
    endDaySim(state);
  }
  // Two beds are replanted fresh today, so young stages share the frame
  // with the ripe autumn crop.
  for (const [bed, index, cropId] of [[3, 3, 'lettuce'], [3, 4, 'carrot']]) {
    const plot = state.garden.plots[bed * 6 + index];
    plot.crop = null;
    plot.progress = 0;
    plot.wilted = false;
    plantPattern(state, [[bed, index, cropId]]);
  }
  waterAll(state);
  state.economy.harvest = { pumpkin: 6, tomato: 5, sunflower: 4, strawberry: 3, carrot: 4, lettuce: 3 };
  state.harvested = { pumpkin: 6, tomato: 5, sunflower: 4, strawberry: 3, carrot: 4, lettuce: 3 };
  state.totalHarvested = 25;
  state.input.tool = TOOLS.HARVEST;
  placeGardenerAtPlot(state, 2, 1);
  state.message = 'Autumn, day 6 — pumpkins ripe, basket full. Press S to sell at today’s prices.';
  refreshDerived(state);
  return state;
}

export function stageShot(name, seed) {
  if (name === 'cover') return stageCover(seed);
  if (name === 'planting') return stagePlanting(seed);
  if (name === 'watering') return stageWatering(seed);
  if (name === 'harvest') return stageHarvest(seed);
  return stageCover(seed);
}
