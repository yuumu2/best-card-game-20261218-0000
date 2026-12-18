import { seededRng } from './seeded_rng.js';

export const PULSE_MS = 760;

export function animatePulse(draw, finish) {
  let start;
  function frame(now) {
    start ??= now;
    const t = Math.min(1, (now - start) / PULSE_MS);
    draw(Math.max(.001, t));
    if (t < 1) requestAnimationFrame(frame);
    else finish();
  }
  requestAnimationFrame(frame);
}

export function drawShards(ctx, slots, layout, progress, seed) {
  if (progress < .35) return;
  const rng = seededRng(`${seed}/shards`);
  ctx.save();
  ctx.globalAlpha = Math.max(.14, 1 - progress);
  ctx.fillStyle = '#ffd9e4';
  for (const slot of slots) {
    const cx = 315 + (slot % 4) * 215;
    const cy = layout.rows[Math.floor(slot / 4)];
    for (let i = 0; i < 18; i++) {
      const theta = rng() * Math.PI * 2;
      const radius = rng() * 87 * progress;
      const x = cx + Math.cos(theta) * radius;
      const y = cy + Math.sin(theta) * radius;
      const size = 2 + rng() * 5;
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size, y + size * .4);
      ctx.lineTo(x - size * .45, y + size);
      ctx.fill();
    }
  }
  ctx.restore();
}
