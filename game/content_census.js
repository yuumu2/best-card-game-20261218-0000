import { playerForms } from './cards_player.js';
import { foeForms } from './cards_foe.js';
import { lamps } from './lamp_lenses.js';
import { seals } from './convergence_seals.js';
import { foes } from './foe_roster.js';

const player = playerForms.size;
const foe = foeForms.size;
export const census = { player, foe, lamps: lamps.length, seals: seals.length,
  forms: player + foe + lamps.length + seals.length, foes: foes.length, acts: new Set(foes.map(({ act }) => act)).size };
export const censusLine = `${census.forms} COUNTABLE FORMS · ${player} PLAYER · ${foe} FOE · ${census.lamps} LAMPS · ${census.seals} SEALS   ·   ${census.foes} FOES · ${census.acts} ACTS`;
