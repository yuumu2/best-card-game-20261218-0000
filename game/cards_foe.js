const recipes = [
  ['Sighter','ruby','bend',0,'E',12], ['Mirror','sapphire','mirror',7,'S',14], ['Razor','ruby','double',0,'N',4], ['Slag','amber','kiln',1,'W',7],
  ['Mote','jade','temper',2,'S',6], ['Vesper','ruby','amplify',2,'S',6], ['Arc','sapphire','bend',0,'N',7], ['Cairn','amber','split',0,'SW',8],
  ['Palisade','jade','flux',1,'W',7], ['Sliver','ruby','pierce',2,'E',6], ['Rime','sapphire','drain',2,'S',9], ['Cresset','amber','kiln',2,'N',8],
  ['Tallow','jade','temper',3,'S',9], ['Scorch','ruby','amplify',4,'W',8], ['Moonpool','sapphire','mirror',2,'E',10], ['Gleam','amber','split',0,'EN',7],
  ['Yew','jade','converge',3,'S',10], ['Splinter','ruby','double',0,'S',7], ['Moraine','sapphire','deflect',1,'N',10], ['Bellows','amber','kiln',3,'E',8],
  ['Halite','jade','drain',2,'N',11], ['Torchbearer','ruby','pierce',4,'E',9], ['Grotto','sapphire','mirror',3,'S',11], ['Sol','amber','split',0,'NS',9],
  ['Ivy','jade','flux',2,'W',10], ['Rupture','ruby','amplify',5,'S',10], ['Glassfin','sapphire','bend',0,'W',12], ['Nimbus','amber','converge',4,'E',10],
  ['Hemlock','jade','temper',4,'S',11], ['Sunder','ruby','double',0,'E',9], ['Deepwell','sapphire','guard',4,'S',13], ['Bifrost','amber','split',0,'NW',10],
  ['Verdigris','jade','flux',2,'N',12], ['Pyre','ruby','pierce',6,'S',11], ['Reflector','sapphire','mirror',4,'E',13], ['Helix','amber','split',0,'EW',11],
  ['Serrate','jade','converge',5,'W',12], ['Caldera','ruby','double',0,'N',11], ['Drift','sapphire','drain',3,'S',14], ['Diadem','amber','kiln',4,'N',12],
  ['Arbor','jade','temper',5,'E',13], ['Redoubt','ruby','amplify',6,'S',12], ['Nacre','sapphire','deflect',2,'W',15], ['Zenith','amber','split',0,'NE',13],
  ['Skein','jade','converge',6,'N',14], ['Sunfall','ruby','pierce',7,'S',13], ['Oculus','sapphire','mirror',5,'N',16], ['Aster','amber','split',0,'SE',14],
];

export const foeBlueprints = recipes.map(([name, suit, op, value, ports, tolerance]) => {
  const id = `f-${name.toLowerCase()}`;
  const standard = { id: `${id}-s`, name, suit, op, value, ports: [...ports], tolerance, tier: 1 };
  const operator = { split: 'mirror', mirror: 'drain', double: 'pierce', pierce: 'double', amplify: 'mirror' }[op] ?? 'amplify';
  const crownedPorts = operator === 'split' ? [...ports] : [ports[0]];
  const crowned = { ...standard, id: `${id}-c`, op: operator, ports: crownedPorts, value: value + 2, tolerance: tolerance + 3, tier: 2 };
  return { id, forms: [standard, crowned] };
});

export const foeForms = new Map(foeBlueprints.flatMap(({ forms }) => forms.map((form) => [form.id, form])));
