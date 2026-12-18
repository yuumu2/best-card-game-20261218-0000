export const optics = {
  bend:    { label: 'BEND', apply: (n) => ({ n }) },
  amplify: { label: 'AMPLIFY', apply: (n, a) => ({ n: n + a }) },
  double:  { label: 'DOUBLE', apply: (n) => ({ n: n * 2 }) },
  pierce:  { label: 'PIERCE', apply: (n, a) => ({ n: n + a }) },
  split:   { label: 'SPLIT', apply: (n) => ({ n, split: true }) },
  drain:   { label: 'DRAIN', apply: (n, a) => ({ n: Math.max(0, n - a) }) },
  guard:   { label: 'GUARD', apply: (n, a, owner) => {
    const guard = owner === 'foe' ? Math.min(n, a) : 0;
    return { n: n - guard, guard };
  } },
  kiln:    { label: 'KILN', apply: (n, a) => ({ n, kiln: a }) },
  flux:    { label: 'FLUX', apply: (n, a) => ({ n, flux: a }) },
  invert:  { label: 'INVERT', apply: (n) => ({ n, invert: true }) },
  mirror:  { label: 'MIRROR', apply: (n, a) => ({ n: n + a }) },
  converge:{ label: 'CONVERGE', apply: (n, a, owner, crossed) => ({ n: n + (crossed ? a : 0) }) },
  temper:  { label: 'TEMPER', apply: (n, a) => ({ n: n + Math.min(a, n) }) },
  deflect: { label: 'DEFLECT', apply: (n, a, owner) => owner === 'foe' ? { n, guard: a, deflect: true } : { n } },
};

export function effectLine(form) {
  const { op, value, ports } = form;
  const descriptions = {
    amplify: `+${value} lumens`, double: '×2 lumens', pierce: `+${value} lumens before the next tile`,
    split: 'Copy the beam into two exits', drain: `−${value} lumens`, guard: `Convert up to ${value} incoming lumens to Guard`,
    kiln: `+${value} Kiln on your pulse`, flux: `+${value} Flux next turn`, mirror: `Reflect · +${value} lumens`,
    converge: `+${value} lumens on a crossing`, temper: `Gain up to ${value} lumens`,
    deflect: `Return enemy light · +${value} Guard`, invert: `Reverse the exit`, bend: `Route light ${ports[0]}`,
  };
  return descriptions[op];
}
