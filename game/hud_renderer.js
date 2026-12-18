import { drawCard, panel, write } from './card_renderer.js';
import { playerForms } from './cards_player.js';
import { effectLine } from './optical_primitives.js';
import { formatPlan, slotName } from './plan_formatter.js';

export function control(parent, label, x, y, w, h, action, options = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  Object.assign(button.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  if (options.primary) button.className = 'primary';
  button.disabled = Boolean(options.disabled);
  button.addEventListener('click', action);
  parent.append(button);
  return button;
}

export const handBoxes = Array.from({ length: 5 }, (_, i) => ({ x: 265 + i * 151, y: 558, w: 137, h: 128 }));

export function handIndex(x, y) {
  return handBoxes.findIndex((box) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h);
}

export function drawStats(ctx, state, x, y) {
  write(ctx, `HP ${state.hp}/30    FLUX ${state.flux}    KILN ${state.kiln}/12    SCORE ${state.score.toLocaleString('en-US')}`,
    x, y, { color: '#bed5ec', size: 14, align: 'right' });
}

export function drawBattleHud(ctx, state, result, ui) {
  write(ctx, 'REFRACT', 101, 23, { face: 'Georgia', size: 24, color: '#fff0c9' });
  write(ctx, `ACT ${state.foe.act}  /  ${state.foe.rank.toUpperCase()}  /  ${state.foe.name.toUpperCase()}  /  TURN ${state.turn}`, 240, 24, { size: 13, color: '#c4cde0' });
  drawStats(ctx, state, 1179, 23);
  panel(ctx, 100, 41, 1080, 42, '#111e31', '#4d7c97', 5);
  write(ctx, formatPlan(state, result), 640, 62, { size: 26, color: '#effaff', align: 'center' });
  panel(ctx, 100, 522, 1080, 170, '#0e1728', '#394e69', 10);
  write(ctx, `DECK ${state.draw.length}  /  DISCARD ${state.discard.length}`, 118, 540, { size: 13, color: '#d5e5f4' });
  write(ctx, 'HAND', 266, 540, { size: 12, color: '#9dbad1' });
  const hovered = state.hand[ui.hand] ? playerForms.get(state.hand[ui.hand]) : state.board[ui.hover]?.form;
  if (hovered) write(ctx, `${hovered.name.toUpperCase()} · ${effectLine(hovered)}`, 331, 540, { size: 13, color: '#a7cbe0', width: 690 });
  for (const [i, box] of handBoxes.entries()) {
    const id = state.hand[i];
    if (!id) continue;
    const form = playerForms.get(id);
    drawCard(ctx, { form }, box.x, box.y, box.w, box.h, { hand: true, selected: ui.hand === i });
    write(ctx, `${i + 1}`, box.x + 11, box.y + 17, { size: 10, color: '#c8d4e0' });
  }
  const slotHint = ui.swapping ? 'CHOOSE DESTINATION' : ui.selected >= 4 ? `${slotName(ui.selected)} SELECTED` : 'SELECT A SLOT';
  write(ctx, slotHint, 118, 680, { size: 11, color: '#9eb7d2' });
}

export function battleControls(parent, state, ui, actions) {
  const busy = state.stage !== 'build';
  control(parent, 'ROTATE 1', 117, 555, 127, 32, actions.rotate, { disabled: busy || ui.selected < 4 || !state.board[ui.selected] || state.flux < 1 });
  const swap = control(parent, 'SWAP 1', 117, 592, 127, 32, actions.swap, { disabled: busy || ui.selected < 4 || !state.board[ui.selected] || state.flux < 1 });
  swap.dataset.active = String(ui.swapping);
  swap.setAttribute('aria-pressed', String(ui.swapping));
  control(parent, 'PULSE', 1029, 558, 133, 59, actions.pulse, { primary: true, disabled: busy });
  control(parent, 'VENT', 1029, 623, 63, 33, actions.vent, { disabled: busy || !state.kilnReady });
  control(parent, 'FORGE', 1098, 623, 64, 33, actions.forge, { disabled: busy || !state.kilnReady });
  control(parent, 'CODEX', 1029, 661, 133, 25, actions.codex);
}
