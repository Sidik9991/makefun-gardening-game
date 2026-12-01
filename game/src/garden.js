// Sunpatch Hollow — the garden itself: plots, soil, planting, watering,
// growth and harvest. One job: the soil and everything in it.

import { BEDS, PLOTS_PER_BED, COMPOST_BOOST, makeRng } from './config.js';
import { cropById, seasonFactor, stageOf } from './crops.js';
import { seasonOfDay, weatherForDay } from './seasons.js';

export function emptyPlot() {
  return {
    tilled: false, crop: null, progress: 0, water: 0,
    compost: 0, wilted: false, justWatered: 0,
  };
}

export function newGarden() {
  return { plots: Array.from({ length: BEDS * PLOTS_PER_BED }, emptyPlot) };
}

export function plotAt(garden, bed, index) {
  return garden.plots[bed * PLOTS_PER_BED + index];
}

export function isRipe(plot) {
  return plot.crop !== null && !plot.wilted && plot.progress >= 1;
}

export function plotStage(plot) {
  if (!plot.crop) return -1;
  return stageOf(plot.progress);
}

// Hoe: turn grass into a tilled bed plot. Returns a message or null.
export function tillPlot(garden, bed, index) {
  const plot = plotAt(garden, bed, index);
  if (plot.tilled) return null;
  plot.tilled = true;
  return 'Tilled a plot.';
}

export function plantSeed(garden, bed, index, cropId) {
  const plot = plotAt(garden, bed, index);
  if (!plot.tilled) return 'Till the soil first (hoe).';
  if (plot.crop) return 'Something already grows here.';
  plot.crop = cropId;
  plot.progress = 0;
  plot.wilted = false;
  return `Planted ${cropById(cropId).name}.`;
}

export function waterPlot(garden, bed, index) {
  const plot = plotAt(garden, bed, index);
  if (!plot.tilled) return 'Till the soil first (hoe).';
  plot.water = 1;
  plot.justWatered = 1;
  return 'Watered.';
}

export function addCompost(garden, bed, index) {
  const plot = plotAt(garden, bed, index);
  if (!plot.tilled) return 'Till the soil first (hoe).';
  if (plot.compost >= 2) return 'This soil is rich enough.';
  plot.compost += 1;
  return 'Compost added — richer soil.';
}

export function harvestPlot(garden, bed, index) {
  const plot = plotAt(garden, bed, index);
  if (!isRipe(plot)) return null;
  const crop = cropById(plot.crop);
  const bonus = plot.compost > 0 ? 1 : 0;
  const count = 1 + bonus;
  plot.crop = null;
  plot.progress = 0;
  plot.wilted = false;
  plot.water = Math.max(0, plot.water - 0.3);
  return { crop, count };
}

export function countRipe(garden) {
  return garden.plots.filter(isRipe).length;
}

export function countPlanted(garden) {
  return garden.plots.filter((p) => p.crop !== null).length;
}

// One night passes: crops grow where the soil is wet, water dries out, rain
// waters everything for free, disliked-season crops may wilt.
export function advanceDay(garden, day, seed) {
  const season = seasonOfDay(day);
  const weather = weatherForDay(day, seed);
  const rng = makeRng(seed * 104729 + day * 17);
  let grown = 0;
  let wilted = 0;
  for (const plot of garden.plots) {
    plot.justWatered = 0;
    if (weather.rain) plot.water = 1;
    if (plot.crop && !plot.wilted) {
      if (plot.water > 0) {
        const crop = cropById(plot.crop);
        const rate = (1 / crop.growDays) * seasonFactor(crop, season.id)
          * (1 + plot.compost * COMPOST_BOOST);
        plot.progress = Math.min(1, plot.progress + rate);
        grown += 1;
      }
      const crop = cropById(plot.crop);
      if (crop.disliked === season.id && rng() < 0.12) {
        plot.wilted = true;
        wilted += 1;
      }
    }
    plot.water = Math.max(0, plot.water - 0.45);
  }
  return { grown, wilted, rained: weather.rain };
}
