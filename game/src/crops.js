// Sunpatch Hollow — the six crops: grow time, price, favourite season.
// One job: what each seed is and what it is worth.

export const CROPS = [
  {
    id: 'lettuce', name: 'Lettuce', short: 'Let', seedCost: 1, sellPrice: 3,
    growDays: 2, favourite: 'spring', disliked: 'winter',
    color: '#7cc24a', ripeColor: '#a8e063', blurb: 'Fast and cheap.',
  },
  {
    id: 'carrot', name: 'Carrot', short: 'Car', seedCost: 2, sellPrice: 5,
    growDays: 3, favourite: 'spring', disliked: 'summer',
    color: '#e8823a', ripeColor: '#f6a45c', blurb: 'Sweet spring roots.',
  },
  {
    id: 'tomato', name: 'Tomato', short: 'Tom', seedCost: 3, sellPrice: 8,
    growDays: 4, favourite: 'summer', disliked: 'winter',
    color: '#4da34d', ripeColor: '#d94f3d', blurb: 'Summer reds.',
  },
  {
    id: 'strawberry', name: 'Strawberry', short: 'Str', seedCost: 4, sellPrice: 9,
    growDays: 4, favourite: 'summer', disliked: 'autumn',
    color: '#5aa84f', ripeColor: '#e33e5f', blurb: 'Sweet summer berries.',
  },
  {
    id: 'sunflower', name: 'Sunflower', short: 'Sun', seedCost: 4, sellPrice: 10,
    growDays: 5, favourite: 'summer', disliked: 'winter',
    color: '#5d9c46', ripeColor: '#f2c230', blurb: 'Tall autumn gold.',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', short: 'Pum', seedCost: 5, sellPrice: 14,
    growDays: 6, favourite: 'autumn', disliked: 'spring',
    color: '#4e8f43', ripeColor: '#ef7d1a', blurb: 'Slow autumn prize.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

// Growth multiplier for a crop in a season: favourite grows half again as
// fast, disliked grows half as fast. The season choice is the real decision.
export function seasonFactor(crop, seasonId) {
  if (crop.favourite === seasonId) return 1.5;
  if (crop.disliked === seasonId) return 0.5;
  return 1;
}

// Stage 0..4 from growth progress 0..1: seed, sprout, young, flowering, ripe.
export function stageOf(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.85) return 3;
  if (progress >= 0.55) return 2;
  if (progress >= 0.2) return 1;
  return 0;
}
