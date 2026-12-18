import { directions, rotatePort } from './cards_player.js';
import { crossingSeal } from './convergence_seals.js';
import { optics } from './optical_primitives.js';
import { ventPort } from './lamp_lenses.js';

export const MAX_HOPS = 8;
const vectors = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };

export function solve({ board, sources, owner }) {
  const events = [];
  const hits = new Set();
  const shattered = new Set();
  const overloaded = new Set();
  const arrivals = new Map();
  const sealed = new Set();
  const queue = sources.map((source, id) => ({ ...source, id, root: source.slot, path: [], hops: 0 }));
  let nextId = queue.length;
  let playerDamage = 0;
  let foeDamage = 0;
  let guard = 0;
  let kiln = 0;
  let flux = 0;
  let maxBeam = 0;

  for (const ray of queue) {
    if (ray.n <= 0 || ray.hops >= MAX_HOPS) continue;
    const [dx, dy] = vectors[ray.dir];
    const x = ray.x + dx;
    const y = ray.y + dy;
    const event = { from: [ray.x, ray.y], to: [x, y], n: ray.n, id: ray.id, root: ray.root, hop: ray.hops, owner, blue: ray.blue };
    events.push(event);
    let n = ray.n;
    maxBeam = Math.max(maxBeam, n);
    if (y < 0) { foeDamage += n; continue; }
    if (y > 1) { playerDamage += n; continue; }
    if (x < 0 || x > 3) continue;

    const slot = y * 4 + x;
    event.slot = slot;
    const card = board[slot];
    const advance = (dir, lumens, changes = {}) => queue.push({ ...ray, x, y, dir, n: lumens, hops: ray.hops + 1, ...changes });
    if (!card || shattered.has(slot)) { advance(ray.dir, n); continue; }
    const { form, rotation = 0 } = card;
    if (ray.path.includes(slot)) {
      event.effect = 'RESONANCE +4';
      event.out = n + 4;
      maxBeam = Math.max(maxBeam, event.out);
      continue;
    }
    const path = [...ray.path, slot];
    const entry = rotatePort(ray.dir, 2 - rotation);
    const route = form.entries?.[entry] ?? form;
    const ports = route.ports.map((port) => rotatePort(port, rotation));
    const port = ports[0];
    hits.add(slot);
    if (owner === 'player') kiln += form.suit === 'amber' ? 2 : 1;
    if (y === 0 && owner === 'player' && n > form.tolerance) {
      shattered.add(slot);
      event.effect = `SHATTER >${form.tolerance}`;
      event.out = n - form.tolerance;
      advance(port, event.out, { path, suit: form.suit });
      continue;
    }
    if (y === 1 && n > form.tolerance) {
      overloaded.add(slot);
      n += 4;
      event.effect = 'SURGE +4';
    }

    const previous = arrivals.get(slot);
    const crossed = previous && previous.id !== ray.id && !sealed.has(slot);
    if (!previous) arrivals.set(slot, { id: ray.id, suit: ray.suit ?? form.suit });
    if (crossed) {
      sealed.add(slot);
      const seal = crossingSeal(previous.suit, ray.suit ?? form.suit);
      n += seal.lumens;
      guard += seal.guard ?? 0;
      kiln += seal.kiln ?? 0;
      flux += seal.flux ?? 0;
      event.seal = seal.name;
    }

    const opticalOwner = y === 0 && owner === 'foe' ? 'player' : owner;
    const result = optics[route.op].apply(n, route.value ?? form.value, opticalOwner, crossed);
    event.operator = route.op;
    event.guard = result.guard;
    event.out = result.n;
    event.split = result.split;
    guard += result.guard ?? 0;
    kiln += result.kiln ?? 0;
    flux += result.flux ?? 0;
    maxBeam = Math.max(maxBeam, result.n);
    const routing = result.deflect ? [rotatePort(ray.dir, 2)] : result.split ? ports : [result.invert ? rotatePort(port, 2) : port];
    for (const dir of routing) {
      advance(dir, result.n, { id: routing.length > 1 ? nextId++ : ray.id, path, suit: form.suit, blue: ray.blue || Boolean(result.guard) });
    }
  }

  return { events, hits, shattered, overloaded, playerDamage: Math.max(0, playerDamage - guard), rawDamage: playerDamage, foeDamage, guard, kiln, flux, maxBeam };
}

export function lampSources(lamp, vent) {
  const sources = [{ x: -1, y: lamp.row, dir: 'E', n: lamp.lumens, suit: lamp.suit }];
  if (vent) sources.push({ ...ventPort, n: lamp.lumens, suit: lamp.suit });
  return sources;
}

export function validPort(port) {
  return port.length === 1 && directions.includes(port);
}
