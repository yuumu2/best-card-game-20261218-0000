import { playerBlueprints, playerForms } from './cards_player.js';
import { foeForms } from './cards_foe.js';
import { lamps } from './lamp_lenses.js';
import { makeRun } from './run_progression.js';
import { preview, resolvePulse } from './battle_engine.js';
import { seededRng, shuffle } from './seeded_rng.js';

function tile(id, rotation = 0) {
  const form = playerForms.get(id) ?? foeForms.get(id);
  return { form, rotation, original: form.blueprint ? `${form.blueprint}-1` : undefined };
}

function cover(seed) {
  const state = makeRun(seed, lamps[0], 17);
  Object.assign(state, { hp: 22, foeHP: 18, turn: 4, totalTurns: 18, score: 1850, kiln: 8, flux: 3,
    board: [tile('f-sighter-s'), tile('f-mirror-s'), tile('f-razor-s'), null,
      tile('p-prism-1'), tile('p-cutter-1', 3), tile('p-lens-2', 3), tile('p-briar-cracked')],
    hand: ['p-flint-1','p-weir-1','p-fork-1','p-sprout-1','p-ember-1'],
    intents: [{ slot: 0, x: 2, y: 0, origin: 0, dir: 'S', n: 11 }, { slot: 2, x: 2, y: 0, dir: 'S', n: 7 }],
  });
  const committed = [...state.hand, ...state.board.slice(4).map((card) => card.original)];
  const available = playerBlueprints.map(({ forms }) => forms[0].id).filter((id) => !committed.includes(id));
  const shuffled = shuffle(available, seededRng(`${seed}/cover-piles`));
  state.draw = shuffled.slice(0, 14);
  state.discard = shuffled.slice(14, 19);
  state.deck = [...committed, ...state.draw, ...state.discard];
  return { state, screen: 'battle', selected: 5 };
}

function title(seed) {
  const state = makeRun(seed, lamps[0]);
  state.board = [null, tile('f-moonpool-s'), null, null,
    tile('p-briar-1'), tile('p-prism-1'), tile('p-cutter-1', 1), tile('p-lens-1', 2)];
  state.intents = [{ slot: 1, x: 3, y: 0, origin: 1, dir: 'S', n: 8 }];
  return { state, screen: 'title' };
}

function win(seed) {
  const state = makeRun(seed, lamps[3], 23);
  Object.assign(state, { hp: 19, foeHP: 34, turn: 3, totalTurns: 23, score: 2900, kiln: 4, flux: 1,
    board: [tile('f-moraine-s'), tile('f-palisade-s'), tile('f-glassfin-s'), null,
      tile('p-cutter-1', 1), tile('p-furnace-1', 1), tile('p-brand-cracked', 1), tile('p-flint-1')], intents: [] });
  resolvePulse(state);
  return { state, screen: 'battle' };
}

function loss(seed) {
  const state = makeRun(seed, lamps[0], 20);
  Object.assign(state, { hp: 8, foeHP: 23, turn: 5, totalTurns: 20, score: 2060, kiln: 7, flux: 1,
    board: [null, null, tile('f-razor-s'), tile('f-moraine-s'), tile('p-vine-1', 2), tile('p-trench-cracked'), tile('p-ford-1'), null],
    intents: [{ slot: 2, x: 1, y: 0, origin: 2, dir: 'S', n: 7, fire: true }, { slot: 3, x: 2, y: 0, origin: 3, dir: 'S', n: 3 }], });
  resolvePulse(state);
  return { state, screen: 'battle' };
}

const presets = { cover, title, win, loss };
const aliases = { 1: 'cover', 2: 'title', 3: 'win', 4: 'loss', '1-cover': 'cover', '2-title': 'title', '3-win': 'win', '4-loss': 'loss' };

export function screenshotPreset(shot, seed) {
  const name = aliases[shot] ?? shot;
  if (!Object.hasOwn(presets, name)) return null;
  const frame = presets[name](seed);
  return { ...frame, name, result: frame.state.last ?? preview(frame.state) };
}
