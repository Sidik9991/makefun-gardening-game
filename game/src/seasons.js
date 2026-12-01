// Sunpatch Hollow — seasons, the calendar and the daily weather.
// One job: what day it is, what season, and what the sky does.

import { DAYS_PER_SEASON, SEASON_COUNT, YEAR_DAYS, makeRng } from './config.js';

export const SEASONS = [
  { id: 'spring', name: 'Spring', icon: '🌱', sky: '#bfe3a8', tint: '#8fce6e' },
  { id: 'summer', name: 'Summer', icon: '☀️', sky: '#ffe9a3', tint: '#f2c230' },
  { id: 'autumn', name: 'Autumn', icon: '🍂', sky: '#f7c489', tint: '#d97b2f' },
  { id: 'winter', name: 'Winter', icon: '❄️', sky: '#cfe0ee', tint: '#8fb4d6' },
];

export function seasonOfDay(day) {
  const index = Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonName(day) {
  return seasonOfDay(day).name;
}

export function isYearOver(day) {
  return day > YEAR_DAYS;
}

const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀️', rain: false },
  { id: 'cloudy', name: 'Cloudy', icon: '☁️', rain: false },
  { id: 'rain', name: 'Rain', icon: '🌧️', rain: true },
];

// Weather for a day, rolled from a seed so a screenshot seed repeats it.
export function weatherForDay(day, seed) {
  const rng = makeRng(seed * 7919 + day * 131);
  const roll = rng();
  if (roll < 0.24) return WEATHERS[2];
  if (roll < 0.52) return WEATHERS[1];
  return WEATHERS[0];
}

// Tomorrow's forecast line, for the end-of-day summary.
export function forecastLine(day, seed) {
  if (day >= YEAR_DAYS) return 'The year is done — time for the Year in Review.';
  const w = weatherForDay(day + 1, seed);
  const s = seasonOfDay(day + 1);
  return `Tomorrow: ${w.icon} ${w.name} in ${s.name}${w.rain ? ' — free watering!' : ''}`;
}
