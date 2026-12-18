# REFRACT — bend, split & hijack light

A shared glass table turns every enemy mirror into a possible weapon. Trace the cyan light to the upper edge and protect your lower edge from crimson counterfire.

**Competition:** [make.fun/bounty/best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000)

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yuumu2/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yuumu2/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
Run locally: serve game/ with any static file server, then open index.html in a desktop browser.

## Play

Serve the repository with a static web server and open `game/index.html`. Select a lamp, then press Enter or click Start Run. The codex opens with C from the title.

- Click a hand card (1–5), then a lower socket (J K L ;). Crushing a card saves 1 Flux, down to a minimum cost of 1, and adds 2 Kiln.
- Select either row (U I O P for the upper row). R rotates the selected card clockwise. S swaps a selected lower card with another lower slot. Each action costs 1 Flux. Escape clears selection.
- The white arrows show exits for light travelling right. T marks tolerance. Preview the whole route before pressing Space to pulse. Side exits dissipate. A top exit hits the foe and a bottom exit threatens you.
- A stronger beam shatters a foe, pays its tolerance and cancels its shot. Safe player light raises your cut. Overload adds 4 light, cracks the lens and destroys it on a second overload. Enemy light can overload your cards too.
- At 12 Kiln at the beginning of a build, F forges a selected player card or cycles the lamp with no card selected. V spends the charge on a right-edge beam instead.
- Pick a reward with 1–3 or skip with Enter. Each new battle restores 30 Core. On defeat, Enter retries the seed and N starts the next seed.

## Content manifest

355 forms comprise 240 player forms (60 blueprints × three cuts plus 60 Cracked faces), 96 foe forms (48 Standard and 48 Crowned), 12 lamp lenses and 7 convergence seals. Three acts contain 36 foes including six bosses, with 12 intent scripts.

For frozen, silent scenes append `?shot=cover&seed=7341` to the page, or substitute `title`, `win` or `loss`. Rendered screenshots belong in the root screenshots directory, cover first in filename order. Run `node main.ts` to package the game and captures.
