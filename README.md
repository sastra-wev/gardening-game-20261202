# Sunpatch Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sastra-wev/gardening-game-20261202/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sastra-wev/gardening-game-20261202/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A small garden, tended daily. **Sunpatch Garden** is a cosy canvas gardening
game about twelve soil beds, five crops, one watering can, and a fourteen-day
season that never waits for you.

## How to play

1. **Plant** — pick a crop in the Seed Pouch, then click an empty bed. Each
   crop costs a seed (the pouch restocks for coins when it runs dry) and pays
   off on its own schedule: a Star Carrot in two days, a Cloud Corn in six.
2. **Water** — take the watering can and soak the beds. Soil moisture carries
   between days; crops only grow overnight on damp soil, and well-watered
   crops turn **plump** and harvest double.
3. **Watch the sky** — the season calendar shows the weather ahead. Rain
   waters everything for free; a sunny spell drains the beds fast.
4. **Harvest & sell** — ripe rows glow gold. Pick them into the Harvest
   Basket and sell the basket for coins. Each season favours one bonus crop
   that sells for half again as much.
5. **Survive the season** — after day 14 the season is counted: beds planted,
   crops picked, plump harvests, coins earned. Anything still in the basket
   is sold at market for you — nothing you grew is ever lost. Then the next
   season begins.

Keyboard: `1`–`5` choose a crop, `W` the watering can, `H` harvest,
`Space` ends the day.

## Running it

The game is plain static files — open `game/index.html` in a desktop browser,
or serve the folder:

```sh
PORT=8080 node serve.ts
```

`main.ts` is the hand-in program: it copies `game/` and `screenshots/` to the
output directory and writes the entry dossier.

## Tech

No dependencies, no build step, no network calls. The garden is drawn with
the Canvas 2D API from small single-job modules under `game/src/` (state,
rules, layout, plants, rendering, input, sound), and the few sounds are
synthesised with WebAudio. MIT licensed.
