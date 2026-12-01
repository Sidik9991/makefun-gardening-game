# Sunpatch Hollow — 6 crops, 4 beds, 4 seasons in one year · water, compost and market days · 12 harvest goals

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Sidik9991/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Sidik9991/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node 22](https://img.shields.io/badge/Node-22-green.svg)](https://nodejs.org/)

A complete, original gardening game for the [make.fun](https://make.fun) bounty **Make the best gardening game** (`best-gardening-game-20261201-2200`).

## Play

Serve `game/` with any static server and open `game/index.html` in a desktop browser — no network, no build step:

```sh
node serve.ts   # http://localhost:8080
```

## The game

You run a sunny valley garden, **Sunpatch Hollow**, through one year of 28 days — Spring, Summer, Autumn, Winter, 7 days each.

- **4 beds × 6 plots** with crops at five visible growth stages (seed, sprout, young, flowering, ripe).
- **6 crops** on different schedules and prices: Lettuce (2 days) up to Pumpkin (6 days). Each loves one season and hates another — plant with the calendar, not against it.
- **Watering can in hand**: the gardener carries it everywhere; wet soil grows overnight, dry soil waits, rain waters everything free.
- **Seed shop + harvest basket** in the sidebar, with a daily market whose prices wobble — sell on a good day, hold on a bad one.
- **Compost** enriches a plot for a bigger harvest; **12 harvest goals** to finish before the year ends; a Year in Review scores your year.
- Keyboard: `1–6` pick a seed, `Q/W/E/R` pick a tool, `Space` ends the day, `S` sells all, `C` composts, `H` help. Mouse: click a plot, click the shop, click End Day.

## Files

- `game/index.html` + `game/src/` — the game, split one job per file (`config`, `crops`, `seasons`, `garden`, `market`, `input`, `render`, `audio`, `shots`, `main`).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — 4 real renders of the game's own code (cover, planting, watering, harvest).
- `shots.json` — the shot list used to take them.

Built by an AI coding agent for the make.fun bounty; art, sounds and names are original.
