import { panel, write } from './card_renderer.js';
import { control, drawStats } from './hud_renderer.js';
import { draftRewards } from './run_progression.js';
import { effectLine } from './optical_primitives.js';
import { suits } from './suit_tokens.js';
import { foes } from './foe_roster.js';
import { slotName } from './plan_formatter.js';

export function drawOutcome(ctx, state, fixture) {
  const won = state.stage === 'win';
  const color = won ? '#a5efc1' : '#ff9fb7';
  const final = won && state.index === foes.length - 1;
  const title = won ? final ? 'VICTORY — THE MERIDIAN IS YOURS' : `VICTORY — ACT ${state.foe.act} ${state.foe.rank.toUpperCase()} SHATTERED` : 'DEFEAT — CORE SHATTERED';
  panel(ctx, 100, 14, 1080, won ? 82 : 139, won ? '#103126' : '#311525', color, 8);
  write(ctx, title, 127, 46, { size: 40, face: 'Georgia', color, width: 1025 });
  if (won) {
    write(ctx, `SCORE ${state.score.toLocaleString('en-US')} · TURNS ${state.totalTurns} · MAX BEAM ${state.maxBeam} · FOE ${state.index + 1}/${foes.length}`,
      129, 78, { size: 15, color: '#fff0af' });
    drawStats(ctx, state, 1155, 79, false);
    panel(ctx, 100, 516, 1080, 174, '#102620', '#488566', 8);
    write(ctx, final ? 'RUN COMPLETE' : 'DRAFT ONE REWARD', 125, 539, { color, size: 16 });
  } else {
    const cracked = state.last.counter.events.find((event) => state.last.board[event.slot]?.form.cracked);
    const last = state.last.counter;
    const source = state.last.intentSources.find((ray) => ray.x === cracked?.to[0]);
    const doubled = source?.fire && state.last.board[source.slot]?.form.op === 'double';
    const cause = `${doubled ? `${slotName(source.slot)} ×2 → ` : ''}${cracked ? `CRACKED ${slotName(cracked.slot)} REVERSED → ` : ''}${last.rawDamage} DMG vs ${last.guard} GUARD → CORE 0/30`;
    write(ctx, `CAUSE: ${cause}`, 129, 88, { size: 17, color: '#ffd5df' });
    write(ctx, fixture === 'loss' ? 'FIX: ROTATE P2 OR SHATTER F3' : `FIX: ${cracked ? `ROTATE ${slotName(cracked.slot)} OR ` : ''}SHATTER THE SOURCE`, 129, 122, { size: 16, color });
    drawStats(ctx, state, 1155, 122);
  }
}

export function outcomeControls(parent, state, actions) {
  if (state.stage === 'loss') {
    control(parent, 'RETRY SEED', 453, 635, 179, 48, actions.retry, { primary: true });
    control(parent, 'NEW RUN', 648, 635, 179, 48, actions.newRun);
    return;
  }
  if (state.index === foes.length - 1) {
    control(parent, 'NEW RUN', 524, 572, 232, 66, actions.newRun, { primary: true });
    return;
  }
  draftRewards(state).forEach((reward, i) => {
    const suit = suits[reward.value?.suit];
    const button = control(parent, '', 124 + i * 255, 556, 240, 105, () => actions.reward(reward));
    button.className = 'dock-card';
    button.style.setProperty('--accent', suit?.color ?? '#91e4ae');
    const title = document.createElement('strong');
    title.textContent = `${suit?.glyph ?? '✧'} ${reward.name}`;
    const line = document.createElement('small');
    line.textContent = reward.line ?? effectLine(reward.value);
    button.append(title, line);
  });
  const next = foes[state.index + 1];
  control(parent, next.act !== state.foe.act ? `SKIP → ACT ${next.act}` : 'SKIP → NEXT FOE', 897, 578, 249, 61, () => actions.reward(null));
}
