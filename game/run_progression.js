import { choose, seededRng, shuffle } from './seeded_rng.js';
import { playerBlueprints, starterCards } from './cards_player.js';
import { lamps, starterLamps } from './lamp_lenses.js';
import { chargeKiln, KILN_LIMIT } from './kiln_temper.js';
import { foes } from './foe_roster.js';
import { startBattle } from './battle_engine.js';

export function makeRun(seed, lamp = lamps[0], index = 0) {
  const state = { seed, lamp, index, rng: seededRng(seed), deck: [...starterCards], lenses: [...new Set([...starterLamps, lamp])],
    score: 0, totalTurns: 0, maxBeam: 0, forgeMarks: 0 };
  startBattle(state, foes[index]);
  return state;
}

export function shuffledDraw(state, target) {
  if (state.turn === 1) state.draw = shuffle(state.deck, state.rng);
  while (state.hand.length < target) {
    if (!state.draw.length) state.draw = shuffle(state.discard.splice(0), state.rng);
    if (!state.draw.length) break;
    state.hand.push(state.draw.pop());
  }
}

export function spentCard(state, card) {
  if (card.original) state.discard.push(card.original);
}

export function draftRewards(state) {
  const rng = seededRng(`${state.seed}/draft/${state.index}`);
  const card = choose(playerBlueprints.filter((card) => !state.deck.some((id) => id.startsWith(`${card.id}-`))), rng);
  const unowned = lamps.filter((lamp) => !state.lenses.includes(lamp));
  const lens = choose(unowned.length ? unowned : lamps.filter((lamp) => lamp !== state.lamp), rng);
  return [
    card ? { type: 'card', value: card.forms[0], name: card.name } : null,
    lens ? { type: 'lamp', value: lens, name: lens.name, line: `${lens.lumens} lumens · ${lens.flux} Flux / turn` } : null,
    { type: 'kiln', name: 'Eternal Ember', line: 'Start each future battle with +2 Kiln' },
  ].filter(Boolean);
}

export function advanceRun(state, reward) {
  if (state.stage !== 'win' || state.index >= foes.length - 1) return false;
  if (reward?.type === 'card') state.deck.push(reward.value.id);
  if (reward?.type === 'lamp') {
    if (!state.lenses.includes(reward.value)) state.lenses.push(reward.value);
    state.lamp = reward.value;
  }
  if (reward?.type === 'kiln') state.forgeMarks++;
  state.index++;
  startBattle(state, foes[state.index]);
  state.kiln = chargeKiln(0, state.forgeMarks * 2);
  state.kilnReady = state.kiln === KILN_LIMIT;
  return true;
}
