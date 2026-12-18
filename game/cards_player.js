const recipes = {
  ruby: [
    ['Cutter','amplify',4,'N',12,2], ['Flint','amplify',2,'N',6,1], ['Furnace','double',0,'N',9,3],
    ['Barb','pierce',3,'E',5,1], ['Ember','amplify',3,'E',6,2], ['Lance','pierce',5,'N',8,3],
    ['Flare','double',0,'E',4,2], ['Needle','pierce',2,'S',5,1], ['Garnet','amplify',5,'N',9,3],
    ['Cinder','kiln',2,'E',6,1], ['Sear','converge',5,'N',7,2], ['Scoria','mirror',2,'W',8,2],
    ['Crucible','double',0,'W',11,3], ['Brand','amplify',6,'S',8,3], ['Inferno','pierce',6,'E',10,3],
  ],
  sapphire: [
    ['Lens','guard',6,'S',12,2], ['Weir','deflect',2,'N',8,2], ['Glacier','mirror',1,'N',9,2],
    ['Ford','guard',3,'E',7,1], ['Rill','drain',2,'E',9,1], ['Foam','guard',4,'S',8,1],
    ['Spire','bend',0,'N',10,2], ['Frost','deflect',3,'W',8,2], ['Tidepool','guard',5,'N',10,2],
    ['Sluice','drain',3,'S',10,1], ['Icefall','mirror',3,'N',11,3], ['Well','guard',8,'S',14,3],
    ['Crest','deflect',4,'N',13,3], ['Undertow','invert',0,'E',9,2], ['Trench','guard',10,'N',16,3],
  ],
  amber: [
    ['Prism','split',0,'NE',8,2], ['Fork','split',0,'SE',6,1], ['Honeycomb','kiln',3,'N',8,2],
    ['Sundial','bend',0,'N',7,1], ['Ochre','kiln',2,'E',6,1], ['Twinray','split',0,'NW',10,3],
    ['Spark','split',0,'EW',7,2], ['Brass','mirror',2,'S',8,2], ['Fossil','converge',4,'N',8,2],
    ['Splice','split',0,'NS',7,2], ['Resin','kiln',4,'S',8,2], ['Corona','split',0,'SW',10,3],
    ['Aurora','converge',6,'E',10,3], ['Lattice','split',0,'EN',11,3], ['Sunstone','kiln',5,'N',12,3],
  ],
  jade: [
    ['Briar','flux',1,'E',7,1], ['Sprout','temper',2,'N',6,1], ['Vine','bend',0,'E',7,1],
    ['Moss','flux',1,'S',8,1], ['Laurel','temper',3,'E',8,2], ['Canopy','converge',4,'N',9,2],
    ['Beryl','mirror',2,'N',10,2], ['Root','temper',4,'W',9,2], ['Fern','flux',2,'E',9,2],
    ['Thorn','pierce',3,'N',10,2], ['Lotus','converge',5,'S',10,2], ['Grove','temper',5,'E',12,3],
    ['Crownleaf','flux',3,'N',12,3], ['Orchard','temper',6,'N',11,3], ['Heartwood','converge',7,'N',13,3],
  ],
};

const invertedFaces = {
  Trench: { op: 'drain', value: 3 },
  Cinder: { op: 'amplify', value: 2 },
  Tidepool: { op: 'deflect', value: 2 },
  Resin: { op: 'mirror', value: 1 },
  Lotus: { op: 'flux', value: 2 },
};

const auxiliaryPorts = {
  'p-cutter-1': { E: { ports: ['S'], op: 'bend' } },
  'p-lens-2': { N: { ports: ['E'], op: 'guard' } },
};

export const directions = 'NESW';
export function rotatePort(port, rotation) {
  return directions[(directions.indexOf(port) + rotation + 4) % 4];
}

export const playerBlueprints = Object.entries(recipes).flatMap(([suit, rows]) => rows.map(
  ([name, op, value, ports, tolerance, cost]) => {
    const id = `p-${name.toLowerCase()}`;
    const base = { name, suit, op, value, cost, blueprint: id };
    return {
      id, name, suit,
      forms: [
        { ...base, id: `${id}-1`, tier: 1, ports: [...ports], tolerance, entries: auxiliaryPorts[`${id}-1`] },
        { ...base, id: `${id}-2`, tier: 2, ports: [...ports].map((p) => rotatePort(p, 1)), tolerance: tolerance + 2, entries: auxiliaryPorts[`${id}-2`] },
        { ...base, id: `${id}-3`, tier: 3, ports: [...ports].map((p) => rotatePort(p, 3)), tolerance: tolerance + 4, value: value + 1 },
        { ...base, ...invertedFaces[name], id: `${id}-cracked`, tier: 0, ports: [...ports].map((p) => rotatePort(p, 2)), tolerance: Math.max(2, tolerance - 2), cracked: true },
      ],
    };
  },
));

export const playerForms = new Map(playerBlueprints.flatMap(({ forms }) => forms.map((form) => [form.id, form])));
export const playerById = new Map(playerBlueprints.map((card) => [card.id, card]));
export const starterCards = ['prism','cutter','lens','briar','flint','sprout','fork','weir','ember','vine','ochre','spire'].map((name) => `p-${name}-1`);
