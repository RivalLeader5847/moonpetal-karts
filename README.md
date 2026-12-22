# Moonpetal Karts

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/RivalLeader5847/moonpetal-karts/rank.svg)
![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/RivalLeader5847/moonpetal-karts/reward.svg)

Race seven animal rivals for three laps around a lantern-lit lake at sunset. Everything is drawn in Canvas 2D, with synthesized Web Audio.

Open `game/index.html` directly in desktop Chrome. Hold W or ↑ during the countdown to launch. Steer with A/D or ←/→ and brake with S or ↓. Hold Shift while turning at speed, then release for a boost. Drive through floating boxes and press Space to use a rocket boost, fire a homing comet or drop ink. Press R to race again.

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` with Node 24 to package the game and screenshots.

With Playwright and Chromium installed, run `node capture.cjs` before packaging to capture the four offline replay views. Set `CHROME_PATH` to use an existing Chrome executable.
