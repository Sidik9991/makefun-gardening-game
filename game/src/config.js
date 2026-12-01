// Sunpatch Hollow — shared constants: canvas, beds, tools, tuning.
// One job: the numbers every other module agrees on.

export const CANVAS = { width: 1280, height: 800 };
export const GARDEN = { x: 0, y: 0, width: 872, height: 800 };
export const SIDEBAR = { x: 880, y: 0, width: 400, height: 800 };

export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const PLOT_COLS = 3;
export const PLOT_ROWS = 2;
export const PLOT = { width: 112, height: 66, gapX: 10, gapY: 10 };
export const BED_PAD = 16;

export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT;

export const START_MONEY = 24;
export const COMPOST_COST = 3;
export const COMPOST_BOOST = 0.5;

export const TOOLS = {
  HOE: 'hoe',
  SEED: 'seed',
  WATER: 'water',
  HARVEST: 'harvest',
};

export const TOOL_KEYS = { q: TOOLS.HOE, w: TOOLS.SEED, e: TOOLS.WATER, r: TOOLS.HARVEST };

// Deterministic RNG (mulberry32) so ?shot= scenes repeat exactly.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PALETTE = {
  skySpring: '#bfe3a8', skySummer: '#ffe9a3', skyAutumn: '#f7c489', skyWinter: '#cfe0ee',
  grass: '#7fae5a', grassDark: '#6b9c4c',
  soilDry: '#a97c50', soilWet: '#6f4a2f', soilTilled: '#8a5f3c',
  bedWood: '#7a5230', bedWoodDark: '#5f3d22',
  panel: '#fff8e7', panelEdge: '#d8c49a', ink: '#2e2a1e', inkSoft: '#6b5d43',
  accent: '#3f7d3a', gold: '#c98f1b', red: '#b3402a',
};
