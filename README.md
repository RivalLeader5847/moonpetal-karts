# Moonpetal Karts

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/RivalLeader5847/moonpetal-karts/rank.svg)
![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/RivalLeader5847/moonpetal-karts/reward.svg)

<p>
<img src="https://make.fun/badge/best-kart-racer-game-20261222-1600.svg" alt="make.fun bounty" />
<img src="https://make.fun/badge/best-kart-racer-game-20261222-1600/RivalLeader5847/moonpetal-karts/rank.svg" alt="rank" />
<img src="https://make.fun/badge/best-kart-racer-game-20261222-1600/RivalLeader5847/moonpetal-karts/reward.svg" alt="reward" />
</p>

Entry for the make.fun bounty: https://make.fun/bounty/best-kart-racer-game-20261222-1600

<!-- NOTE: badge URLs assume the GitHub repo is RivalLeader5847/moonpetal-karts.
     If the repo gets a different name, update the rank/reward badge paths. -->

Race seven animal pilots through three laps of the Moonpetal Circuit. Lanterns line the lake, petals blow across the racing line and the light changes on each lap. The course, wheels, drivers, spectators, effects and interface are drawn in Canvas 2D. Web Audio synthesizes the music, engine and race cues after the first input.

## Play

Open `game/index.html` in a modern desktop browser. It contains the entire game. For a local preview, `node serve.ts` serves the same file at http://localhost:8080.

| Input | Action |
| --- | --- |
| Enter or click | Start |
| W or ↑ | Accelerate |
| S or ↓ | Brake and reverse |
| A / D or ← / → | Steer |
| Shift + steer | Drift. Release Shift when the blue sparks appear to boost. Hold longer for gold sparks and a longer boost. |
| Space | Use your item |
| P or Escape | Pause or resume |
| M | Toggle audio |
| R | Restart |

On a touch screen, play in landscape. Hold the track to drive, move left or right to steer, hold the lower right corner to drift and tap the item in the upper right to use it.

Pick up a glowing diamond to draw a Star Pepper for speed, a Bubble Shot to chase a rival, or an Oil Slick to leave behind you. Steering follows the general course of the road. Counter the outward pull in bends and avoid the slow edges. Your time stops when you finish. The remaining racers keep competing for their places.

## Hand-in

The checked-in HTML and four JPEGs are ready for the supplied Node hand-in. Use a current Node version with TypeScript stripping enabled, such as Node 24.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies the game and screenshots and creates `out/dossier.json`. Both `main.ts` and `vendor/makefun-game.ts` are unchanged. No package install, server, or screenshot tool is needed for hand-in.

## Development

- Edit the template and modules in `src/`. Run `node pack.mjs` to regenerate the single-file game. The packer uses the Node standard library and combines these modules in dependency order.
- Run `node test.mjs` from the project root to check physics, items, replay consistency, standings, offline packaging, screenshot sizes and the original hand-in files.
- The four queries in `shots.json` use the same fixed-step simulation, rendering and AI input as live play. They stop at the countdown, a boost with a held item, the second lap banner and the completed standings. Seed 8 is the default.
- To refresh the images, use `node capture.cjs` in a development environment with Playwright and Chromium. Set the optional `CHROMIUM` environment variable to a browser executable if needed. The script intercepts navigation locally in an offline context, captures the 1280 × 720 game canvas directly and adjusts JPEG encoding quality to stay below the byte limit.

MIT licensed.
