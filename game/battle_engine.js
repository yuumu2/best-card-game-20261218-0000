import { shuffledDraw, spentCard } from './run_progression.js';
import { playerForms } from './cards_player.js';
import { emitIntents, telegraph } from './foe_telegraph.js';
import { lampSources, solve } from './refract_solver.js';
import { anneal, chargeKiln, KILN_LIMIT, upgraded } from './kiln_temper.js';

export function beginTurn(state) {
  state.turn++;
  Object.assign(state, telegraph(state.foe, state.turn, state.board, state.rng));
  shuffledDraw(state, 5);
  state.flux = state.lamp.flux + state.bonusFlux;
  state.bonusFlux = 0;
  state.vent = false;
  state.kilnReady = state.kiln === KILN_LIMIT;
  state.stage = 'build';
}

export function startBattle(state, foe) {
  Object.assign(state, { foe, foeHP: foe.hp, hp: 30, turn: 0, board: Array(8).fill(null), intents: [],
    hand: [], draw: [], discard: [], kiln: 0, bonusFlux: 0, last: null });
  beginTurn(state);
}

export function placement(state, handIndex, slot) {
  const form = playerForms.get(state.hand[handIndex]);
  if (!form || !Number.isInteger(slot) || slot < 4 || slot > 7) return null;
  const old = state.board[slot];
  const cost = Math.max(1, form.cost - Number(Boolean(old)));
  return { form, old, cost, affordable: state.flux >= cost };
}

export function build(state, action, slot, extra) {
  if (state.stage !== 'build') return false;
  if (action === 'vent' || action === 'forge' || action === 'lamp') {
    if (!state.kilnReady || state.kiln !== KILN_LIMIT) return false;
    if (action === 'forge' && !state.deck.includes(extra)) return false;
    if (action === 'forge') {
      const target = upgraded(playerForms.get(extra)).id;
      if (target === extra) return false;
      state.deck[state.deck.indexOf(extra)] = target;
      const pile = [state.hand, state.draw, state.discard].find((items) => items.includes(extra));
      if (pile) pile[pile.indexOf(extra)] = target;
      else {
        const card = state.board.find((tile) => tile?.original === extra);
        if (card) { card.original = target; if (!card.form.cracked && card.form.tier < playerForms.get(target).tier) card.form = playerForms.get(target); }
      }
    }
    if (action === 'lamp') {
      if (!state.lenses.includes(extra) || state.lamp === extra) return false;
      state.lamp = extra;
    }
    if (action === 'vent') state.vent = true;
    state.kiln = 0;
    state.kilnReady = false;
    return true;
  }
  if (!Number.isInteger(slot) || slot < 4 || slot > 7) return false;
  if (action === 'play') {
    const card = placement(state, extra, slot);
    if (!card?.affordable) return false;
    if (card.old) {
      state.kiln = chargeKiln(state.kiln, 2);
      spentCard(state, card.old);
    }
    state.board[slot] = { form: card.form, original: state.hand[extra], rotation: 0 };
    state.hand.splice(extra, 1);
    state.flux -= card.cost;
    return true;
  }
  if (!state.board[slot] || state.flux < 1) return false;
  if (action === 'rotate') {
    state.board[slot].rotation = (state.board[slot].rotation + 1) % 4;
  } else if (action === 'swap' && extra >= 4 && extra <= 7 && extra !== slot) {
    [state.board[slot], state.board[extra]] = [state.board[extra], state.board[slot]];
  } else return false;
  state.flux--;
  return true;
}

export function preview(state, board = state.board) {
  const pulse = solve({ board, owner: 'player', sources: lampSources(state.lamp, state.vent) });
  const survivors = board.map((card, i) => pulse.shattered.has(i) ? null : card);
  const counter = solve({ board: survivors, owner: 'foe', sources: emitIntents(survivors, state.intents) });
  const intentSources = emitIntents(board, state.intents);
  const intent = solve({ board, owner: 'foe', sources: intentSources });
  const immediateWin = pulse.foeDamage >= state.foeHP;
  return { board, pulse, counter, intent, intentSources, survivors, immediateWin,
    foeDamage: pulse.foeDamage + (immediateWin ? 0 : counter.foeDamage),
    playerDamage: pulse.playerDamage + (immediateWin ? 0 : counter.playerDamage) };
}

export function resolvePulse(state) {
  if (state.stage !== 'build') return null;
  const result = preview(state);
  const counter = result.immediateWin ? { ...result.counter, overloaded: new Set(), maxBeam: 0 } : result.counter;
  state.hp = Math.max(0, state.hp - result.playerDamage);
  state.foeHP = Math.max(0, state.foeHP - result.foeDamage);
  state.board = anneal(result.survivors, result.pulse, counter);
  state.kiln = chargeKiln(state.kiln, result.pulse.kiln);
  state.bonusFlux = result.pulse.flux;
  state.maxBeam = Math.max(state.maxBeam, result.pulse.maxBeam, counter.maxBeam);
  state.totalTurns++;
  state.score += result.foeDamage * 10 + result.pulse.shattered.size * 25;
  state.last = result;
  state.stage = state.hp === 0 ? 'loss' : state.foeHP === 0 ? 'win' : 'pulse';
  return result;
}
