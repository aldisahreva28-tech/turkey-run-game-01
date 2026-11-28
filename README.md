# Gobble Escape — a turkey's Thanksgiving getaway

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/aldisahreva28-tech/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/aldisahreva28-tech/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete 2D canvas turkey escape game for the make.fun bounty
**turkey-run-game-01** ("Make the best turkey escape game"). The turkey is
on the Thanksgiving menu, so it runs: outrun the farmer across the farmyard,
through the cornfield and past the kitchen yard to the safety of the forest —
1,200 metres away — jumping fences, hay bales, pumpkins and the smoking oven,
sliding under the farmer's falling carving knives, and grabbing every corn
cob on the way.

## How to play

- **Goal:** reach the forest at 1,200 m to escape. If the farmer catches up
  with you, or you lose all 3 hearts, you are caught — and dinner is served.
- **Jump:** `Space`, `↑`, `W`, or click/tap the game.
- **Slide:** `↓`, `S`, or press-and-hold the lower half of the game.
- **Shuffle:** `←` / `→` (or `A` / `D`) to step back or forward a little.
- **Pause:** `P`. **Mute:** `M`. **Restart:** `R` (or the on-screen button).
- **Scoring:** each metre and each corn cob adds points; golden corn is
  worth 50. Every stumble costs a heart, 25 points, and lets the farmer
  close in — run clean and he drifts back. A spotted warning (`!` over the
  farmer and "HE IS CLOSE!") tells you when he is near.

The farmer chases, searches and corners: he starts 210 px behind, closes
62 px on every hit, and grabs the turkey when the gap runs out. The run
gets faster and denser as the stages change — Farmyard (0 m), Cornfield
(400 m), Kitchen Yard (800 m, ovens and falling knives).

## Screenshots

- `screenshots/1-start.jpg` — title screen
- `screenshots/2-play.jpg` — a run in play, with HUD (score, corn, distance,
  hearts, stage progress to the forest)
- `screenshots/3-end.jpg` — the caught end screen, with restart

All three are real renders of this game's own code, staged deterministically
with `?shot=start|play|end&seed=1`.

## Play it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome — the game needs no
server and makes no network request: every picture is drawn on canvas and
every sound is synthesised with WebAudio.

## File layout

| Path | What it does |
| --- | --- |
| `main.ts` | The entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library. |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged. |
| `game/index.html` | The page: a full-window canvas and the module entry point. |
| `game/src/main.js` | Bootstrap, canvas scaling, screens, game loop, screenshot mode. |
| `game/src/world.js` | The run itself: physics, spawning, collisions, the farmer's chase, stages, scoring. |
| `game/src/render.js` | All the art: turkey, farmer, barn, oven, knives, corn, HUD, title and end screens. |
| `game/src/config.js` | Field, physics, stages, palette and scoring constants. |
| `game/src/random.js` | Seeded random generator (mulberry32) for reproducible runs. |
| `game/src/audio.js` | Synthesised WebAudio sounds: jump, corn, hit, gobble, caught/escaped jingles. |
| `game/src/input.js` | Keyboard and mouse/touch input in logical canvas coordinates. |
| `game/src/shots.js` | The deterministic screenshot scenes and their autopilot. |
| `serve.ts` | A tiny static server for local play-testing. |
| `shots.json` | The three screenshot shots and their queries. |
| `LICENSE` | MIT. |

## Determinism

The world is driven by one seeded generator, and `main.ts` reads no clock
or randomness, so two runs write byte-identical output:

```sh
mkdir -p out1 out2
MAKEFUN_OUTPUT_DIR=out1 node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out1 out2   # no differences
```

## License

MIT — see `LICENSE`.
