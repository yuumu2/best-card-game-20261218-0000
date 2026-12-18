import { verifyContent } from './invariants_check.js';
import { censusLine } from './content_census.js';
import { makeRun, advanceRun } from './run_progression.js';
import { beginTurn, build, placement, preview, resolvePulse } from './battle_engine.js';
import { playerForms } from './cards_player.js';
import { lamps } from './lamp_lenses.js';
import { screenshotPreset } from './screenshot_presets.js';
import { bindInput } from './input_controller.js';
import { drawTable, tableLayout } from './table_renderer.js';
import { panel, write } from './card_renderer.js';
import { battleControls, control, drawBattleHud } from './hud_renderer.js';
import { drawTitle, openCodex, titleControls } from './title_codex_ui.js';
import { drawOutcome, outcomeControls } from './run_overlays.js';
import { animatePulse, drawShards } from './pulse_animator.js';
import { chime } from './sound_synth.js';

verifyContent();

const stage = document.querySelector('#stage');
const canvas = document.querySelector('#table');
const chrome = document.querySelector('#chrome');
const codex = document.querySelector('#codex');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const baseSeed = params.get('seed') || 'REFRACT';
const fixture = screenshotPreset(params.get('shot'), baseSeed);
const initial = fixture ?? screenshotPreset('title', baseSeed);
let { state, screen } = initial;
let fixtureName = fixture?.name;
let sequence = 0;
let startLamp = lamps[0];
let animating = false;
let forgeOpen = false;
const ui = { hand: -1, selected: initial.selected ?? -1, hover: -1, swapping: false };

function resize() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
  stage.style.left = `${(innerWidth - 1280) / 2}px`;
  stage.style.top = `${(innerHeight - 720) / 2}px`;
}

function view() {
  return { layout: tableLayout(screen, animating ? 'pulse' : state.stage), selected: ui.selected,
    interactive: screen === 'battle' && state.stage === 'build' && !animating && !forgeOpen && codex.hidden };
}

function visibleResult() {
  if (state.stage !== 'build' && state.last) return state.last;
  const card = screen === 'battle' ? placement(state, ui.hand, ui.hover) : null;
  if (!card?.affordable) return preview(state);
  const board = [...state.board];
  board[ui.hover] = { form: card.form, rotation: 0 };
  return preview(state, board);
}

function draw(progress = 0) {
  const bg = ctx.createRadialGradient(640, 300, 50, 640, 350, 710);
  bg.addColorStop(0, '#273952'); bg.addColorStop(.7, '#101a2b'); bg.addColorStop(1, '#070b15');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 720);
  const result = visibleResult();
  const { layout } = view();
  const display = animating ? { ...state, stage: 'pulse' } : state;
  drawTable(ctx, display, result, layout, ui, progress);
  if (progress || state.stage === 'win' || state.stage === 'loss') drawShards(ctx, result.pulse.shattered, layout, progress || 1, state.seed);
  if (screen === 'title') drawTitle(ctx, state);
  else if (!animating && ['win','loss'].includes(state.stage)) drawOutcome(ctx, state, fixtureName);
  else drawBattleHud(ctx, state, result, ui);
  panel(ctx, 100, 694, 1080, 21, '#070e1c', '#273b54', 4);
  write(ctx, censusLine, 640, 705, { size: 11, align: 'center', color: '#a7bdd2' });
}

function render() {
  draw();
  chrome.replaceChildren();
  if (screen === 'title') titleControls(chrome, state, actions);
  else if (!animating && ['win','loss'].includes(state.stage)) outcomeControls(chrome, state, actions);
  else battleControls(chrome, state, ui, actions);
  if (forgeOpen) showForge();
}

function showForge() {
  const menu = document.createElement('div');
  Object.assign(menu.style, { left: '330px', top: '168px', width: '620px', maxHeight: '350px', overflow: 'auto',
    padding: '22px', background: '#101b2c', border: '1px solid #efc47c', borderRadius: '8px', pointerEvents: 'auto' });
  const label = document.createElement('h2');
  label.textContent = 'Forge a Cut Tier or swap the Source Lamp';
  menu.append(label);
  function option(text, choose) {
    const button = document.createElement('button');
    button.textContent = text;
    button.onclick = choose;
    menu.append(button);
  }
  for (const id of new Set(state.deck)) {
    const form = playerForms.get(id);
    if (form.tier < 3) option(`${form.name} → ${form.tier === 1 ? 'II' : 'III'}`, () => finishForge('forge', id));
  }
  for (const lamp of state.lenses) if (lamp !== state.lamp) option(`${lamp.name} · ${lamp.lumens} LM`, () => finishForge('lamp', lamp));
  option('CANCEL', () => { forgeOpen = false; render(); });
  chrome.append(menu);
}

function finishForge(action, value) {
  if (build(state, action, null, value)) chime();
  forgeOpen = false;
  render();
}

function resetUI() {
  Object.assign(ui, { hand: -1, selected: -1, hover: -1, swapping: false });
}

function restart(seed) {
  state = makeRun(seed, startLamp);
  screen = 'battle';
  fixtureName = undefined;
  resetUI();
  render();
}

const actions = {
  start: () => restart(state.seed),
  retry: () => restart(state.seed),
  newRun: () => {
    const next = screenshotPreset('title', `${baseSeed}-${++sequence}`);
    state = next.state;
    screen = 'title';
    fixtureName = undefined;
    startLamp = lamps[0];
    resetUI();
    render();
  },
  reward: (reward) => { if (advanceRun(state, reward)) { fixtureName = undefined; resetUI(); render(); } },
  lamp: (lamp) => { startLamp = lamp; state.lamp = lamp; state.flux = lamp.flux; render(); },
  codex: () => openCodex(codex, actions.closeCodex),
  closeCodex: () => { codex.hidden = true; canvas.focus(); },
  clear: () => { resetUI(); render(); },
  hover: (slot) => { if (slot !== ui.hover) { ui.hover = slot; draw(); } },
  selectHand: (index) => {
    if (!state.hand[index]) return false;
    ui.hand = index;
    ui.swapping = false;
    chime();
    render();
    return true;
  },
  chooseSlot: (slot) => {
    if (ui.hand >= 0) {
      if (build(state, 'play', slot, ui.hand)) { ui.hand = -1; chime(); }
    } else if (ui.swapping && build(state, 'swap', ui.selected, slot)) {
      ui.swapping = false;
      chime();
    }
    ui.selected = slot;
    render();
  },
  moveSlot: (direction) => {
    ui.selected = ui.selected < 4 ? 4 : 4 + (ui.selected - 4 + direction + 4) % 4;
    ui.hover = ui.selected;
    render();
  },
  rotate: () => { if (build(state, 'rotate', ui.selected)) { chime(); render(); } },
  swap: () => { ui.swapping = !ui.swapping; ui.hand = -1; render(); },
  vent: () => { if (build(state, 'vent')) { chime(); render(); } },
  forge: () => { forgeOpen = true; render(); },
  pulse: () => {
    if (!view().interactive || !resolvePulse(state)) return;
    animating = true;
    chime('pulse');
    resetUI();
    render();
    animatePulse(draw, () => {
      animating = false;
      if (state.stage === 'pulse') beginTurn(state);
      else chime(state.stage);
      render();
    });
  },
};

bindInput(canvas, codex, view, actions);
window.addEventListener('resize', resize);
resize();
render();
