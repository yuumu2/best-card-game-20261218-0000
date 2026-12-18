import { drawCard, panel, write } from './card_renderer.js';
import { beamText, slotName } from './plan_formatter.js';

const columns = [315, 530, 745, 960];

export function tableLayout(screen, stage) {
  if (screen === 'title') return { rows: [270, 438], top: 153, bottom: 567, size: [148, 117] };
  if (stage === 'win') return { rows: [215, 370], top: 104, bottom: 507, size: [148, 103] };
  if (stage === 'loss') return { rows: [288, 470], top: 160, bottom: 613, size: [148, 120] };
  return { rows: [205, 386], top: 89, bottom: 512, size: [148, 117] };
}

export function boardSlot(x, y, layout) {
  const row = layout.rows.findIndex((cy) => Math.abs(y - cy) <= layout.size[1] / 2 + 12);
  const col = columns.findIndex((cx) => Math.abs(x - cx) <= layout.size[0] / 2 + 14);
  return row < 0 || col < 0 ? -1 : row * 4 + col;
}

function position(x, y, layout) {
  return [columns[x] ?? (x < 0 ? 120 : 1160), layout.rows[y] ?? (y < 0 ? layout.top + 21 : layout.bottom - 18)];
}

function ray(ctx, event, layout, counter, progress, frozen) {
  const from = position(...event.from, layout);
  const to = position(...event.to, layout);
  const lane = counter && !frozen ? 12 : 0;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const tint = event.blue ? '#56aaff' : counter ? '#ff4f82' : '#7ce9ff';
  const thickness = Math.min(14, 2.8 + event.n * .23);
  ctx.save();
  ctx.translate(dy ? lane : 0, dx ? lane : 0);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(...from);
  ctx.lineTo(from[0] + dx * progress, from[1] + dy * progress);
  if ((event.to[1] < 0 || event.to[1] > 1) && progress === 1) ctx.lineTo(640, to[1]);
  if (counter && !event.blue && !frozen) ctx.setLineDash([13, 8]);
  ctx.shadowColor = tint;
  ctx.shadowBlur = 18;
  ctx.lineWidth = thickness + 4;
  ctx.strokeStyle = `${tint}46`;
  ctx.stroke();
  ctx.lineWidth = thickness;
  ctx.strokeStyle = tint;
  ctx.stroke();
  ctx.shadowBlur = 4;
  ctx.lineWidth = Math.max(1, thickness * .34);
  ctx.strokeStyle = event.blue ? '#b0d6ff' : counter ? '#ffd4e2' : '#ffffff';
  ctx.stroke();
  ctx.restore();
}

function pill(ctx, text, x, y, color) {
  ctx.font = '800 26px Arial';
  const width = ctx.measureText(text).width + 24;
  panel(ctx, x - width / 2, y - 18, width, 36, '#0a1120', `${color}a0`, 8);
  write(ctx, text, x, y + 1, { size: 26, color, align: 'center' });
}

function core(ctx, x, y, label, hp, total, color) {
  const g = ctx.createLinearGradient(x - 90, y, x + 90, y);
  g.addColorStop(0, '#0a1220'); g.addColorStop(.5, `${color}36`); g.addColorStop(1, '#0a1220');
  panel(ctx, x - 93, y - 17, 186, 34, g, `${color}8a`, 5);
  if (hp === 0) {
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 17);
    ctx.lineTo(x + 3, y - 4);
    ctx.lineTo(x - 9, y + 4);
    ctx.lineTo(x + 15, y + 17);
    ctx.moveTo(x + 3, y - 4);
    ctx.lineTo(x + 35, y - 14);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  write(ctx, label, x - 74, y, { size: 11, color });
  write(ctx, `${hp}/${total}`, x + 74, y, { size: 23, color: hp ? '#f7fbff' : color, align: 'right' });
}

export function drawTable(ctx, state, result, layout, ui, animation) {
  const { top, bottom, rows, size: [w, h] } = layout;
  const frozen = state.stage === 'win' || state.stage === 'loss';
  const glass = ctx.createLinearGradient(145, top, 1090, bottom);
  glass.addColorStop(0, '#202f45'); glass.addColorStop(.46, '#101c2f'); glass.addColorStop(1, '#14283a');
  panel(ctx, 100, top, 1080, bottom - top, glass, '#53677c', 18);
  panel(ctx, 111, top + 8, 1058, bottom - top - 16, '#0a15264d', '#314962', 13);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(112, top + 9, 1056, bottom - top - 18, 12);
  ctx.clip();
  ctx.strokeStyle = '#7cc4ed14';
  for (let x = 120; x < 1180; x += 20) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke(); }
  for (let y = top + 12; y < bottom; y += 20) { ctx.beginPath(); ctx.moveTo(100, y); ctx.lineTo(1180, y); ctx.stroke(); }
  ctx.restore();
  for (const [row, cy] of rows.entries()) {
    for (const [col, cx] of columns.entries()) {
      const slot = row * 4 + col;
      const card = result.board[slot];
      const x = cx - w / 2;
      const y = cy - h / 2;
      panel(ctx, x - 7, y - 7, w + 14, h + 14, '#070e1d66', '#58779166', 10);
      if (card) drawCard(ctx, card, x, y, w, h, { selected: ui.selected === slot, dim: frozen && result.pulse.shattered.has(slot) });
      else write(ctx, '+', cx, cy, { size: 26, color: '#446078', align: 'center', weight: 400 });
      write(ctx, slotName(slot), x - 13, y + 9, { color: row ? '#8fbed7' : '#fca0ba', size: 12, align: 'right' });
    }
  }

  const drawnCounter = animation ? result.counter.events : result.intent.events.filter((event) => !result.pulse.shattered.has(event.root));
  const events = state.stage === 'loss' ? result.counter.events : state.stage === 'win' ? result.pulse.events : [...result.pulse.events, ...drawnCounter];
  if (state.stage !== 'win' && !animation) {
    for (const source of result.intentSources) {
      if (source.origin === undefined || source.origin === source.x) continue;
      if (state.stage === 'loss' && !result.counter.events.some((event) => event.root === source.slot && event.to[1] > 1)) continue;
      const [a, b] = [columns[source.origin], columns[source.x]];
      const y = rows[0] + h * .67;
      ctx.save();
      ctx.strokeStyle = '#fc6496';
      ctx.lineWidth = frozen ? 4 : 2;
      if (!frozen) ctx.setLineDash([10, 7]);
      ctx.beginPath();
      const lane = frozen ? 0 : 12;
      ctx.moveTo(a, rows[0]); ctx.lineTo(a, y); ctx.lineTo(b + lane, y); ctx.lineTo(b + lane, rows[0]);
      ctx.stroke();
      ctx.restore();
    }
  }
  for (const event of events) {
    const enemy = event.owner === 'foe';
    if (animation && enemy && result.immediateWin) continue;
    const phase = enemy ? (animation - .55) / .45 : animation / .55;
    const t = animation ? Math.max(0, Math.min(1, phase * 9 - event.hop)) : 1;
    if (t > 0) ray(ctx, event, layout, enemy, t, frozen || Boolean(animation));
  }
  const split = result.pulse.events.find((event) => event.split);
  const shatter = result.pulse.events.find((event) => event.effect?.startsWith('SHATTER'));
  const guarded = result.counter.events.find((event) => event.guard);
  if (frozen) {
    const hit = events.findLast((event) => event.to[1] === (state.stage === 'loss' ? 2 : -1));
    if (hit) pill(ctx, `${hit.n} ${state.stage === 'loss' ? 'DMG' : 'LM'}`, position(...hit.from, layout)[0] + 110, (rows[0] + rows[1]) / 2, state.stage === 'loss' ? '#ff98b5' : '#a9f7ff');
  } else {
    if (split) pill(ctx, beamText(split), position(...split.to, layout)[0] + 42, rows[1] - 81, '#b8f7ff');
    if (shatter) pill(ctx, `${shatter.effect} · CANCELLED`, Math.min(970, position(...shatter.to, layout)[0] + 136), rows[0] - 75, '#ffb5c8');
    if (guarded) pill(ctx, beamText(guarded), position(...guarded.to, layout)[0] + 112, rows[1] + 78, '#86c3ff');
    if (result.intentSources[0]) pill(ctx, `${result.intentSources[0].n} DMG`, 183, rows[0] + 49, '#ff9ab8');
  }
  core(ctx, 640, top + 20, 'FOE CORE', state.foeHP, state.foe.hp, '#ffa2bc');
  core(ctx, 640, bottom - 19, 'YOUR CORE', state.hp, 30, '#9deaff');
  panel(ctx, 117, rows[state.lamp.row] - 22, 83, 44, '#0c1827', '#7ecfe5', 5);
  write(ctx, `${state.lamp.lumens} LM`, 158, rows[state.lamp.row], { color: '#e3fbff', align: 'center', size: 19 });
}
