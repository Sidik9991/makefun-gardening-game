// Sunpatch Hollow — mouse and keyboard input.
// One job: turn clicks and keys into tool choices and plot actions.

import { TOOLS, TOOL_KEYS } from './config.js';

export function newInput() {
  return {
    tool: TOOLS.WATER,
    selectedSeed: 'lettuce',
    hoverBed: -1,
    hoverPlot: -1,
    mouseX: 0,
    mouseY: 0,
    pressed: null,
  };
}

export function toolName(tool) {
  return { hoe: 'Hoe', seed: 'Plant seed', water: 'Watering can', harvest: 'Harvest' }[tool];
}

export function toolKey(tool) {
  return { hoe: 'Q', seed: 'W', water: 'E', harvest: 'R' }[tool];
}

// Key handling: 1-6 pick a seed, Q/W/E/R pick a tool, Space/Enter ends the
// day, H toggles help, S sells the whole basket.
export function handleKey(input, key, callbacks) {
  const k = key.toLowerCase();
  if (k >= '1' && k <= '6') {
    const seeds = ['lettuce', 'carrot', 'tomato', 'strawberry', 'sunflower', 'pumpkin'];
    input.selectedSeed = seeds[Number(k) - 1];
    input.tool = TOOLS.SEED;
    callbacks.onMessage?.(`Seed: ${input.selectedSeed}. Click a tilled plot to plant.`);
    return true;
  }
  if (TOOL_KEYS[k]) {
    input.tool = TOOL_KEYS[k];
    callbacks.onMessage?.(`Tool: ${toolName(input.tool)}.`);
    return true;
  }
  if (key === ' ' || key === 'Enter') {
    callbacks.onEndDay?.();
    return true;
  }
  if (k === 'h') {
    callbacks.onHelp?.();
    return true;
  }
  if (k === 's') {
    callbacks.onSellAll?.();
    return true;
  }
  if (k === 'c') {
    callbacks.onCompost?.();
    return true;
  }
  return false;
}
