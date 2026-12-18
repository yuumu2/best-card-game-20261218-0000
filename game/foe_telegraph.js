import { foeForms } from './cards_foe.js';
import { optics } from './optical_primitives.js';

export const scripts = [
  { name: 'Sweep', slots: [0,1,2,3], every: 1, base: 2, spin: 0 },
  { name: 'Pendulum', slots: [3,1,0,2], every: 1, base: 2, spin: 1 },
  { name: 'Stagger', slots: [1,2,1,0], every: 2, base: 3, spin: 2 },
  { name: 'Pincer', slots: [0,3,1,2], every: 2, base: 3, spin: 1 },
  { name: 'Comb', slots: [2,3,0,1], every: 1, base: 3, spin: 3 },
  { name: 'Drill', slots: [0,2,0,3], every: 2, base: 4, spin: 0 },
  { name: 'Strobe', slots: [3,0,2,1], every: 3, base: 4, spin: 2 },
  { name: 'Tongs', slots: [1,3,2,0], every: 2, base: 3, spin: 3 },
  { name: 'Waltz', slots: [2,1,3,0], every: 3, base: 4, spin: 1 },
  { name: 'Cascade', slots: [3,2,1,0], every: 2, base: 4, spin: 3 },
  { name: 'Crown', slots: [0,3,2,1], every: 1, base: 4, spin: 2 },
  { name: 'Crossfire', slots: [2,0,3,1], every: 1, base: 5, spin: 1 },
];

export function telegraph(foe, turn, board, rng) {
  const script = scripts[foe.script];
  const active = script.slots[(turn - 1) % script.slots.length];
  const layouts = foe.deck.map((id, slot) => board[slot] ?? { form: foeForms.get(id), rotation: (slot + script.spin + foe.act) % 4 });
  layouts[active] = { ...layouts[active], rotation: (layouts[active].rotation + script.spin) % 4 };
  const power = script.base + foe.act - 1 + foe.passive.power(turn) + Math.floor(rng() * 2);
  const intents = [{ slot: active, x: active, y: 0, dir: 'S', n: power, fire: true }];
  if (turn > 1 && turn % script.every === 0 && (foe.act > 1 || foe.rank === 'boss')) {
    const slot = (active + 2) % 4;
    intents.push({ slot, x: slot, y: 0, dir: 'S', n: Math.max(2, power - 3) });
  }
  return { board: [...layouts, ...board.slice(4)], intents };
}

export function emitIntents(board, intents) {
  return intents.filter(({ slot }) => board[slot]).flatMap((intent) => {
    const { form } = board[intent.slot];
    const output = intent.fire ? optics[form.op].apply(intent.n, form.value, 'source', false) : { n: intent.n };
    const ray = { ...intent, n: output.n, suit: form.suit };
    return output.split ? [ray, { ...ray, dir: 'E' }] : [ray];
  });
}
