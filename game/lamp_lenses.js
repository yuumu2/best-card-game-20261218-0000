export const lamps = [
  { id: 'lamp-hearth', name: 'Hearth', suit: 'ruby', lumens: 4, row: 1, flux: 3 },
  { id: 'lamp-pilot', name: 'Pilot', suit: 'sapphire', lumens: 3, row: 1, flux: 4 },
  { id: 'lamp-solstice', name: 'Solstice', suit: 'amber', lumens: 4, row: 1, flux: 4 },
  { id: 'lamp-torch', name: 'Torch', suit: 'ruby', lumens: 5, row: 1, flux: 3 },
  { id: 'lamp-flare', name: 'Flare', suit: 'ruby', lumens: 6, row: 0, flux: 3 },
  { id: 'lamp-tide', name: 'Tide', suit: 'sapphire', lumens: 2, row: 1, flux: 4 },
  { id: 'lamp-ice', name: 'Icewick', suit: 'sapphire', lumens: 3, row: 0, flux: 4 },
  { id: 'lamp-wick', name: 'Honeywick', suit: 'amber', lumens: 5, row: 0, flux: 3 },
  { id: 'lamp-beacon', name: 'Beacon', suit: 'amber', lumens: 6, row: 1, flux: 3 },
  { id: 'lamp-seed', name: 'Seedlight', suit: 'jade', lumens: 2, row: 1, flux: 3 },
  { id: 'lamp-bower', name: 'Bower', suit: 'jade', lumens: 4, row: 0, flux: 3 },
  { id: 'lamp-canopy', name: 'Canopy', suit: 'jade', lumens: 5, row: 1, flux: 4 },
];

export const starterLamps = lamps.slice(0, 3);
export const ventPort = { x: 4, y: 1, dir: 'W' };
