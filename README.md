[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yuumu2/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yuumu2/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
# REFRACT

**Bend, split & hijack light.** You and your foe build on opposite rows of a shared 2×4 glass table. Every card can refract either side's beam. Route light through an enemy mirror, split it with an Amber prism, or use a Sapphire lens to survive the counter-pulse. Gentle exposure Tempers a card through three cuts. Overloading it adds a Shatter Surge now and leaves a Cracked face behind.

The Optical Codex contains **355 countable forms** across **240 player forms** (60 blueprints, three Cut Tiers each, and 60 Cracked faces), **96 foe forms** (48 blueprints with Standard and Crowned forms), **12 Source Lamp lenses**, and **7 Convergence Seals**. The campaign has **36 foes** across **3 Acts**, with 12 telegraph archetypes.

## Play

Serve the repository from a terminal with `python3 -m http.server 8000` and open `http://localhost:8000/game/` in a browser. Choose a Source Lamp, then start your run.

Click a card and then a player slot, or drag a card onto the board. Press **1–5** to select a hand card, **R** to rotate the selected slot, and **Space** to pulse. When the Kiln starts a turn full, spend it to Forge a permanent upgrade or Vent a second beam from the right edge.

Crushing an occupied slot charges the Kiln and discounts the replacement by one Flux. After a win, pick one draft reward to carry into the next fight. In-battle cuts reset between fights, while forged cuts and draft rewards carry forward.

Use `?shot=cover&seed=REFRACT` for the deterministic cover fixture. The other fixture names are `title`, `win`, and `loss`. With rendered JPGs present in `screenshots/`, `node main.ts` stages the game and builds the submission dossier in `/output`.
