export function slotName(slot) {
  return `${slot < 4 ? 'F' : 'P'}${slot % 4 + 1}`;
}

export function formatPlan(state, result) {
  const split = result.pulse.events.find((event) => event.split);
  const broken = [...result.pulse.shattered].map(slotName);
  const after = Math.max(0, state.foeHP - result.foeDamage);
  const lead = split ? `SPLIT ${split.out}+${split.out} → ` : '';
  const shatter = broken.length ? `${broken[0]} SHATTER → ` : '';
  const finish = `CORE ${state.foeHP}→${after} · YOU TAKE ${result.playerDamage}`;
  const full = `PLAN: ${lead}${shatter}${finish}`;
  return full.length <= 55 ? full : `PLAN: ${shatter}${finish}`;
}

export function beamText(event) {
  if (event.effect) return event.effect;
  if (event.guard) return `+${event.guard} GUARD`;
  if (event.split) return `${event.n} → ${event.out}+${event.out}`;
  if (event.seal) return `${event.seal.toUpperCase()} · ${event.out}`;
  if (event.out !== undefined && event.out !== event.n) return `${event.n} → ${event.out}`;
  return `${event.n} LM`;
}
