export const seals = [
  { id: 'seal-sun', name: 'Sun Halo', suits: ['ruby', 'amber'], lumens: 3 },
  { id: 'seal-tide', name: 'Crimson Tide', suits: ['ruby', 'sapphire'], lumens: 2, guard: 2 },
  { id: 'seal-bloom', name: 'Ember Bloom', suits: ['ruby', 'jade'], lumens: 2, flux: 1 },
  { id: 'seal-dawn', name: 'Glass Dawn', suits: ['sapphire', 'amber'], lumens: 1, guard: 3 },
  { id: 'seal-delta', name: 'Jade Delta', suits: ['sapphire', 'jade'], lumens: 1, guard: 2, flux: 1 },
  { id: 'seal-honey', name: 'Honeycomb', suits: ['amber', 'jade'], lumens: 2, kiln: 2 },
  { id: 'seal-prismatic', name: 'Prismatic', suits: [], lumens: 1 },
];

const sealByPair = new Map(seals.filter((seal) => seal.suits.length).map((seal) => [[...seal.suits].sort().join('/'), seal]));

export function crossingSeal(first, second) {
  return sealByPair.get([first, second].sort().join('/')) ?? seals.at(-1);
}
