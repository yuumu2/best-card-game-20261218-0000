import { rotatePort } from './cards_player.js';
import { optics } from './optical_primitives.js';
import { suits } from './suit_tokens.js';

export function write(ctx, value, x, y, { size = 14, color = '#e6efff', align = 'left', weight = 700, face = 'Trebuchet MS', width } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "${face}", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (width) ctx.fillText(value, x, y, width);
  else ctx.fillText(value, x, y);
}

export function panel(ctx, x, y, w, h, fill, stroke, radius = 8) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

export function drawCard(ctx, card, x, y, w, h, options = {}) {
  const { form, rotation = 0 } = card;
  const suit = suits[form.suit];
  const cx = x + w / 2;
  const cy = y + h * .49;
  ctx.save();
  ctx.globalAlpha = options.dim ? .48 : 1;
  const fill = ctx.createLinearGradient(x, y, x + w, y + h);
  fill.addColorStop(0, form.cracked ? '#25192e' : suit.ink);
  fill.addColorStop(.58, '#131c2c');
  fill.addColorStop(1, '#080e1a');
  panel(ctx, x, y, w, h, fill, options.selected ? '#fff2ba' : `${suit.color}92`);
  panel(ctx, x + 5, y + 5, w - 10, h - 10, '#080e1820', `${suit.color}35`, 6);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 6);
  ctx.clip();
  const facets = ctx.createLinearGradient(x, y, x + w, y + h);
  facets.addColorStop(0, `${suit.color}34`);
  facets.addColorStop(1, `${suit.color}02`);
  ctx.fillStyle = facets;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(cx + 32, y);
  ctx.lineTo(x + 5, y + h * .77);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1;
  for (let ring = 1; ring <= 3; ring++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 14 + ring * 8, 12 + ring * 7, Math.PI / 7, 0, Math.PI * 2);
    ctx.strokeStyle = `${suit.color}29`;
    ctx.stroke();
  }
  ctx.shadowColor = suit.color;
  ctx.shadowBlur = 16;
  write(ctx, suit.glyph, cx, cy, { color: suit.color, size: h * .47, align: 'center' });
  ctx.shadowBlur = 0;
  if (options.hand) {
    write(ctx, String(form.cost), x + 15, cy + 14, { color: '#ffe1a6', size: 16 });
    write(ctx, `TOL ${form.tolerance}`, x + w - 10, cy + 14, { size: 9, align: 'right', color: '#b2c5dc' });
  } else {
    const markers = { N: [cx, y], E: [x + w, cy], S: [cx, y + h], W: [x, cy] };
    for (const port of form.ports) {
      const [px, py] = markers[rotatePort(port, rotation)];
      panel(ctx, px - 4, py - 4, 8, 8, suit.color, '#f1f8ff', 2);
    }
  }
  if (form.cracked) {
    ctx.beginPath();
    ctx.moveTo(x + w * .76, y);
    ctx.lineTo(cx + 8, cy - 9);
    ctx.lineTo(cx - 4, cy + 2);
    ctx.lineTo(x + w * .33, y + h);
    ctx.moveTo(cx - 4, cy + 2);
    ctx.lineTo(x + w - 5, cy + 10);
    ctx.strokeStyle = '#ffd0e1';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
  if (options.hand) drawCardLabels(ctx, form, x, y, w, h, true);
}

export function drawCardLabels(ctx, form, x, y, w, h, hand = false) {
  const cx = x + w / 2;
  const baseline = y + h - 16;
  panel(ctx, x + 6, y + 6, w - 12, 22, '#0c1524', null, 4);
  panel(ctx, x + 6, baseline - 10, w - 12, 20, '#0a1220', null, 4);
  write(ctx, form.name.toUpperCase(), cx, y + 17, { size: 13, align: 'center', width: w - 22 });
  write(ctx, form.cracked ? 'CRACKED' : optics[form.op].label, cx, baseline,
    { size: 10, color: form.cracked ? '#ffc0d4' : suits[form.suit].color, align: 'center', width: w - 76 });
  if (!hand) write(ctx, String(form.tolerance), x + w - 11, baseline, { size: 10, align: 'right', color: '#b2c5dc' });
  if (form.tier > 1) {
    for (let i = 0; i < form.tier; i++) {
      panel(ctx, x + 10 + i * 9, baseline - 3.5, 7, 7, '#ffda72', '#fff2b6', 3);
    }
  }
}
