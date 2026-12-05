[![make.fun competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/afgcdfhvcfghvc-hub/makefun-space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/afgcdfhvcfghvc-hub/makefun-space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# Deep Drift Survey

A space exploration game in one sector: **6 star systems, 44 worlds, 18 anomalies —
62 survey sites** — explored by a single ship on real Newtonian drift, against a
**90-day** contract clock. Log **25 discoveries** from a deck of **24** to complete
the survey of the Kestrel Reach.

## The game

- **Thrust and drift you can feel.** The ship keeps its momentum: thrust costs fuel,
  coasting is free, and the cheapest route is a plan, not a straight line.
- **Scan, then survey.** A scan ping (SPACE) reveals the sites it washes over; the
  sector chart fills only where your scans have been. Hold position over a world, a
  derelict, a ruin or a comet and hold **E** to survey it.
- **Discoveries change the next move.** A prospector's cache refills your tanks, a dead
  cartographer's charts reveal a whole system, a spore squall eats your hull. Every find
  is written into the ship's log with its day, its yield and its story.
- **Fuel is a route, not a bar.** Scoop volatiles from gas giants for free — slowly —
  or dock at the two starbases and trade salvage for fuel and hull plates.
- **Eight kinds of world**, each painted as its own place: banded gas giants, singing
  ice, ember-scripted lava fields, arithmetic reefs under alien oceans.

## Controls

| Input | Action |
| --- | --- |
| W / ↑ | thrust |
| A / D, ← / → | rotate |
| S / ↓ | brake |
| SPACE | scan ping |
| hold E | survey the site you are drifting over |
| F | dock at a starbase (trade salvage) |
| mouse click | set a waypoint |

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the kit's `buildDossier`.
- `game/index.html`, `game/style.css` — the page and the survey office's interface.
- `game/src/` — one file per job: `config.js` (the expedition's numbers),
  `random.js` (seeded generation), `world.js` (the sector: 6 systems, 44 worlds,
  18 anomalies), `discoveries.js` (the 24-card deck), `ship.js` (physics),
  `render.js` (the canvas), `hud.js` (resources, chart, log), `audio.js`
  (a WebAudio synth — no audio files), `shots.js` (posed states for the
  screenshots), `main.js` (the expedition loop).
- `screenshots/` — three real renders of the game, taken in a headless browser
  from the `?shot=` poses the game itself supports.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Play it locally

Serve `game/` with any static file server and open `index.html` in a desktop
browser — the game loads nothing from the network. To reproduce the hand-in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
