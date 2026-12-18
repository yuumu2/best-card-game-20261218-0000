import { foeBlueprints } from './cards_foe.js';

const encounters = [
  ['Wick Keeper',12,0,0], ['Flint Widow',13,1,3], ['Ash Surveyor',15,2,6], ['The Rime Smith',18,3,9],
  ['Wax Saint',16,4,12], ['Copper Vicar',18,5,15], ['Moth Warden',19,6,18], ['Cinder Bailiff',22,7,21],
  ['Ochre Pilgrim',20,8,24], ['Soot Oracle',22,9,27], ['The Lantern Duke',26,10,30], ['Furnace Regent',30,11,33],
  ['Salt Cartographer',22,0,5], ['Shale Collector',24,1,8], ['Blind Engraver',25,2,11], ['Violet Reliquary',29,3,14],
  ['Gilded Diver',26,4,17], ['Glass Inquisitor',18,5,0], ['Nacre Harpist',29,6,23], ['The Brass Eel',34,7,26],
  ['Mirror Shepherd',31,8,29], ['Opal Undertaker',34,9,32], ['The Hollow Curator',40,10,35], ['The Obsidian Crown',48,11,38],
  ['Dawn Harvester',32,0,13], ['Sable Florist',34,1,16], ['Vitreous Hound',36,2,19], ['Aureate Judge',41,3,22],
  ['Prism Widow',37,4,25], ['The Green Meteor',40,5,28], ['Noon Cartel',42,6,31], ['The Sundial Giant',46,7,34],
  ['Red Meridian',44,8,37], ['Zenith Anatomist',46,9,40], ['The White Eclipse',53,10,43], ['The Last Lighthouse',60,11,46],
];

export const foes = encounters.map(([name, hp, script, start], index) => {
  const act = Math.floor(index / 12) + 1;
  const rank = script >= 10 ? 'boss' : [3, 5, 7].includes(script) ? 'elite' : 'common';
  const passives = [
    { name: 'Focused', detail: '+1 intent lumen', power: () => 1 },
    { name: 'Escalating', detail: '+1 intent lumen each turn, up to +3', power: (turn) => Math.min(3, turn - 1) },
    { name: 'Alternating', detail: '+1 intent lumen on odd turns', power: (turn) => turn % 2 },
  ];
  const passive = passives[index % passives.length];
  const deck = Array.from({ length: 4 }, (_, slot) => foeBlueprints[(start + slot) % foeBlueprints.length].forms[
    Number(rank === 'boss' || (rank === 'elite' && slot === 3))
  ].id);
  return { id: `foe-${index + 1}`, index, name, hp, act, rank, script, passive, deck };
});
