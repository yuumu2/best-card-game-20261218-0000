import { playerById } from './cards_player.js';

export const KILN_LIMIT = 12;

export function chargeKiln(current, gained) {
  return Math.min(KILN_LIMIT, current + gained);
}

export function anneal(board, pulse, counter) {
  return board.map((card, slot) => {
    if (!card || slot < 4) return card;
    const { form } = card;
    const blueprint = playerById.get(form.blueprint);
    if (pulse.overloaded.has(slot) || counter.overloaded.has(slot)) {
      return form.cracked ? null : { ...card, form: blueprint.forms[3] };
    }
    if (pulse.hits.has(slot) && !form.cracked && form.tier < 3) {
      return { ...card, form: blueprint.forms[form.tier] };
    }
    return card;
  });
}

export function upgraded(form) {
  return playerById.get(form.blueprint).forms[Math.min(form.tier, 2)];
}
