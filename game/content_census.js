import {players} from './cards_player.js'
import {enemies} from './cards_foe.js'
import {lamps} from './lamp_lenses.js'
import {seals} from './convergence_seals.js'
import {roster} from './foe_roster.js'
export const library=[...players,...enemies,...lamps,...seals]
export const census=[players.length,enemies.length,lamps.length,seals.length,roster.length,new Set(roster.map(f=>f.act)).size]
const [p,f,l,s,r,a]=census
export const footer=library.length+' COUNTABLE FORMS - '+p+' PLAYER - '+f+' FOE - '+l+' LAMPS - '+s+' SEALS     ·     '+r+' FOES - '+a+' ACTS'
