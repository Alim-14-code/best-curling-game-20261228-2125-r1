[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Alim-14-code/best-curling-game-20261228-2125-r1/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Alim-14-code/best-curling-game-20261228-2125-r1/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

# SENJA SHEET — Twilight Curling Club

An offline canvas curling game under sunset skies and warm lanterns. Play red **MERAH** against computer skip Laras and teal **PANDAN** on a top-down sheet. No downloads, external assets, modules, or network calls.

## Features

- Eight ends, eight stones per team per end, alternating deliveries with the hammer throwing last. Tied matches continue to extra ends.
- Curling motion, elastic stone contacts, guards, takeouts, out-of-play removal and a hog-line check.
- Predicted dotted shot paths, adjustable rotation and weight, glossy brush trails, animated sweepers, and limited sweep stamina.
- Computer guards, draws and takeouts, with its own sweep decisions.
- Closest-stone scoring, highlighted counting stones, measuring lines, end-by-end scoreboard and hammer changes; blank ends retain the hammer.
- Gesture-unlocked synthesized sliding, sweeping, collision and scoring audio, with mute, pause and help.
- Four deterministic screenshot scenes via `?shot=1` through `?shot=4`; functional checks via `?autotest=1`.

## Controls

| Input | Action |
| --- | --- |
| Enter / click | Start; advance after an end |
| Mouse | Aim from the hack |
| Hold Space / left mouse, release | Build weight and deliver |
| A / Q, D / E | Decrease / increase curl; return to zero for straight |
| 1 / 2 / 3 | Guard / draw / takeout weight preset |
| Hold Space / S / left mouse during delivery | Sweep: longer travel, less curl, uses stamina |
| P / Escape | Pause / resume |
| H | Help |
| M | Mute / unmute |
| R | New match |

Only your closest stones inside the house that beat the opponent's best stone score. Scoring gives the hammer to the opponent.

## Run and package

Open `game/index.html` in a desktop browser, or serve `game/` with a local static server. The logical canvas is 1280×800 and scales to fit the window.

With Node 22, run `node main.ts`. It validates and copies `game/` and the four JPEG screenshots to `MAKEFUN_OUTPUT_DIR` (default `/output`), then generates `dossier.json` with the supplied standard-library-only builder. No installation or build step is needed.
