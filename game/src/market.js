// Sunpatch Hollow — money, the seed shop, the daily market and the twelve
// harvest goals. One job: the economy and what counts as winning.

import { CROPS, cropById } from './crops.js';
import { makeRng } from './config.js';

export function newEconomy() {
  return {
    money: 24,
    seeds: { lettuce: 2, carrot: 1, tomato: 0, strawberry: 0, sunflower: 0, pumpkin: 0 },
    harvest: {},
    sold: 0,
    earned: 0,
    spent: 0,
  };
}

// The market price of a crop on a day: base price wobbles ±30% by a seeded
// roll, so some days are for selling and some for holding.
export function marketPrice(crop, day, seed) {
  const rng = makeRng(seed * 31 + day * 7 + crop.id.length * 101);
  const wobble = 0.7 + rng() * 0.6;
  return Math.max(1, Math.round(crop.sellPrice * wobble));
}

export function buySeed(economy, cropId) {
  const crop = cropById(cropId);
  if (economy.money < crop.seedCost) return 'Not enough coins for that seed.';
  economy.money -= crop.seedCost;
  economy.spent += crop.seedCost;
  economy.seeds[cropId] = (economy.seeds[cropId] ?? 0) + 1;
  return `Bought a ${crop.name} seed.`;
}

export function sellHarvest(economy, cropId, count, day, seed) {
  const have = economy.harvest[cropId] ?? 0;
  if (have <= 0) return null;
  const n = Math.min(count, have);
  const price = marketPrice(cropById(cropId), day, seed);
  const total = price * n;
  economy.harvest[cropId] = have - n;
  economy.money += total;
  economy.earned += total;
  economy.sold += n;
  return { crop: cropById(cropId), count: n, price, total };
}

export function sellAll(economy, day, seed) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const have = economy.harvest[crop.id] ?? 0;
    if (have <= 0) continue;
    const price = marketPrice(crop, day, seed);
    total += price * have;
    count += have;
    economy.harvest[crop.id] = 0;
  }
  economy.money += total;
  economy.earned += total;
  economy.sold += count;
  return { total, count };
}

export function harvestValue(economy, day, seed) {
  let value = 0;
  for (const crop of CROPS) {
    value += (economy.harvest[crop.id] ?? 0) * marketPrice(crop, day, seed);
  }
  return value;
}

export function seedCount(economy) {
  return Object.values(economy.seeds).reduce((a, b) => a + b, 0);
}

export function harvestCount(economy) {
  return Object.values(economy.harvest).reduce((a, b) => a + b, 0);
}

// Twelve goals, checked after every harvest and sale. Each is a small,
// checkable promise: the year is won by finishing as many as you can.
export function newGoals() {
  return [
    { id: 'g1', text: 'Harvest 3 lettuce', done: false, check: (s) => s.harvested.lettuce >= 3 },
    { id: 'g2', text: 'Harvest 3 carrots', done: false, check: (s) => s.harvested.carrot >= 3 },
    { id: 'g3', text: 'Harvest a tomato', done: false, check: (s) => s.harvested.tomato >= 1 },
    { id: 'g4', text: 'Harvest a pumpkin', done: false, check: (s) => s.harvested.pumpkin >= 1 },
    { id: 'g5', text: 'Grow all 6 crops', done: false, check: (s) => Object.keys(s.harvested).filter((k) => s.harvested[k] > 0).length >= 6 },
    { id: 'g6', text: 'Hold $50 at once', done: false, check: (s) => s.economy.money >= 50 },
    { id: 'g7', text: 'Hold $100 at once', done: false, check: (s) => s.economy.money >= 100 },
    { id: 'g8', text: 'Sell 10 crops', done: false, check: (s) => s.economy.sold >= 10 },
    { id: 'g9', text: 'Earn $60 at market', done: false, check: (s) => s.economy.earned >= 60 },
    { id: 'g10', text: 'Fill all 24 plots', done: false, check: (s) => s.plantedNow >= 24 },
    { id: 'g11', text: 'Harvest 20 crops', done: false, check: (s) => s.totalHarvested >= 20 },
    { id: 'g12', text: 'Finish 8 goals', done: false, check: (s, goals) => goals.filter((g) => g.done && g.id !== 'g12').length >= 8 },
  ];
}

export function checkGoals(goals, stats) {
  const newly = [];
  for (const goal of goals) {
    if (!goal.done && goal.check(stats, goals)) {
      goal.done = true;
      newly.push(goal);
    }
  }
  return newly;
}

export function goalsDone(goals) {
  return goals.filter((g) => g.done).length;
}
