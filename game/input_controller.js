import { handIndex } from './hud_renderer.js';
import { boardSlot } from './table_renderer.js';

export function bindInput(canvas, codex, read, actions) {
  let drag = -1;
  function locate(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 1280 / rect.width;
    const y = (event.clientY - rect.top) * 720 / rect.height;
    return { hand: handIndex(x, y), slot: boardSlot(x, y, read().layout) };
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (!read().interactive || event.button !== 0) return;
    const { hand } = locate(event);
    if (hand >= 0 && actions.selectHand(hand)) {
      drag = hand;
      canvas.setPointerCapture(event.pointerId);
    }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!read().interactive) return;
    const { slot } = locate(event);
    actions.hover(slot);
  });
  canvas.addEventListener('pointerleave', () => actions.hover(-1));
  canvas.addEventListener('pointerup', (event) => {
    if (!read().interactive || event.button !== 0) return;
    const { slot } = locate(event);
    if (slot >= 4) actions.chooseSlot(slot);
    else if (drag < 0) actions.clear();
    drag = -1;
  });
  canvas.addEventListener('pointercancel', () => { drag = -1; actions.clear(); });
  window.addEventListener('keydown', (event) => {
    if (!codex.hidden) {
      if (event.key === 'Escape') actions.closeCodex();
      return;
    }
    if (!read().interactive || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'Space' && event.target.tagName !== 'BUTTON') { event.preventDefault(); actions.pulse(); }
    if (event.key.toLowerCase() === 'r') actions.rotate();
    if (/^[1-5]$/.test(event.key)) actions.selectHand(Number(event.key) - 1);
    if (event.key === 'Escape') actions.clear();
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      actions.moveSlot(event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1);
    }
    if (event.key === 'Enter' && event.target.tagName !== 'BUTTON' && read().selected >= 4) actions.chooseSlot(read().selected);
  });
}
