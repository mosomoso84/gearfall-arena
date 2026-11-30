# Gearfall Arena

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/mosomoso84/gearfall-arena/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/mosomoso84/gearfall-arena/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A complete two-player local fighting game that runs offline in a desktop browser
from static files only — no library, no network request, no build step. Two
foundry duelists, EMBERCLAW and GLACIUS, fight a best-of-three at 60 Hz: walks,
jumps, three attacks each with startup and recovery frames, block and guard
break, knockback, projectiles, supers, a round timer and a full HUD. Open
`game/index.html` (or run `node serve.ts` and visit localhost) and play.

## Run it

```sh
node serve.ts   # then open http://localhost:8080 (or just open game/index.html directly)
node main.ts    # build the make.fun dossier into MAKEFUN_OUTPUT_DIR (default ./output)
```

## Controls

| Input | Action |
| --- | --- |
| P1: W A S D | move, jump, block (S) (EMBERCLAW) |
| P1: F / G / H | jab / heavy / super |
| P2: arrow keys | move, jump, block (Down) (GLACIUS) |
| P2: K / L / ; | jab / heavy / super |

## Deterministic demo shots

`?shot=start&seed=N` shows the title screen with the control card;
`?shot=fight&seed=N` runs a scripted duel (pokes, fireballs, a blocked super)
and freezes on the impact frame; `?shot=ko&seed=N` drives a round to a
knockout and freezes on the K.O. banner. The simulation is seeded (mulberry32)
with no wall-clock input, so the same seed replays the same frames and the
captures reproduce byte for byte.

## Layout

- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — kit files (`main.ts` gained
  a build-time check cross-referencing `shots.json` against `screenshots/`).
- `game/index.html` + `game/src/*.js` — the game, as classic scripts so the
  entry page opens directly from `file://`.
- `shots.json` — one row per screenshot naming its scene query.
- `screenshots/` — three captures from the shot scripts.
- `.makefun/owner.json` — the make.fun claim file.

Written from scratch: the 60 Hz fixed-step fight loop, the per-attack frame
data and hit/block resolution, projectiles, the AI-free scripted input for the
shots, the arena renderer and the HUD — roughly 600 lines of plain browser
JavaScript.

---

<sub>Entered on [make.fun](https://make.fun/?ref=5c3sa3j8&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
