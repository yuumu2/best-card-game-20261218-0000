import { playerBlueprints } from './cards_player.js';
import { foeBlueprints } from './cards_foe.js';
import { lamps } from './lamp_lenses.js';
import { seals } from './convergence_seals.js';
import { foes } from './foe_roster.js';
import { optics } from './optical_primitives.js';
import { suitIds } from './suit_tokens.js';
import { census } from './content_census.js';
import { MAX_HOPS, solve, validPort } from './refract_solver.js';
import { scripts } from './foe_telegraph.js';

function requireInvariant(condition, message) {
  if (!condition) throw new Error(`REFRACT invariant: ${message}`);
}

export function verifyContent() {
  const expected = { forms: 355, player: 240, foe: 96, lamps: 12, seals: 7, foes: 36, acts: 3 };
  for (const [key, count] of Object.entries(expected)) requireInvariant(census[key] === count, key);
  const forms = [...playerBlueprints, ...foeBlueprints].flatMap(({ forms }) => forms);
  const ids = [...forms, ...playerBlueprints, ...foeBlueprints, ...lamps, ...seals, ...foes].map(({ id }) => id);
  requireInvariant(new Set(ids).size === ids.length, 'unique registry IDs');
  for (const suit of suitIds) {
    requireInvariant(playerBlueprints.filter((card) => card.suit === suit).length === 15, `${suit} blueprints`);
    requireInvariant(lamps.filter((lamp) => lamp.suit === suit).length === 3, `${suit} lamps`);
  }
  for (const form of forms) {
    requireInvariant(optics[form.op] && form.ports.length >= 1 && form.ports.length <= 2 && form.ports.every(validPort), form.id);
    requireInvariant(new Set(form.ports).size === form.ports.length, `${form.id} duplicate port`);
    requireInvariant(form.tolerance > 0 && form.value >= 0, `${form.id} power`);
    requireInvariant(form.ports.length === (form.op === 'split' ? 2 : 1), `${form.id} operator exits`);
    for (const [entry, route] of Object.entries(form.entries ?? {})) {
      requireInvariant(validPort(entry) && optics[route.op] && route.ports.every(validPort), `${form.id} supplemental entry`);
    }
  }
  for (const blueprint of playerBlueprints) {
    const graphs = blueprint.forms.map(({ ports, op }) => `${ports.join('')}/${op}`);
    requireInvariant(graphs.length === 4 && new Set(graphs).size === 4 && blueprint.forms[3].cracked, blueprint.id);
  }
  for (const { forms: [standard, crowned] } of foeBlueprints) {
    requireInvariant(standard.op !== crowned.op && standard.tolerance !== crowned.tolerance, standard.id);
  }
  requireInvariant(scripts.length === 12 && new Set(foes.map((foe) => foe.deck.join('/'))).size === 36, 'foe scripts and decks');
  for (let act = 1; act <= 3; act++) {
    const roster = foes.filter((foe) => foe.act === act);
    requireInvariant(roster.length === 12 && roster.filter((foe) => foe.rank === 'boss').length === 2, `act ${act}`);
  }
  const test = (from, to) => solve({ owner: 'player', sources: [{ x: -1, y: 1, dir: 'E', n: 4 }], board: [
    null, null, null, null, { form: { ...forms[0], op: 'bend', ports: [from] } }, { form: { ...forms[0], op: 'bend', ports: [to] } },
  ] });
  requireInvariant(test('E', 'W').events.at(-1).effect === 'RESONANCE +4', 'resonance terminates a loop');
  requireInvariant(MAX_HOPS === 8 && test('E', 'E').events.every((event) => event.hop < MAX_HOPS), 'eight-hop ceiling');
  const pairs = seals.filter(({ suits }) => suits.length === 2).map(({ suits }) => [...suits].sort().join('/'));
  requireInvariant(pairs.length === 6 && new Set(pairs).size === 6 && seals.some(({ suits }) => suits.length === 0), 'six suit pairs and Prismatic');
  return census;
}
