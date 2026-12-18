import {enemies} from './cards_foe.js'
const names=[
'Vesper Silt Nacre Brine Kite Lark Aster Mica Dusk Umbra Solstice Helios',
'Rime Thistle Aurum Sylph Pyre Cinder Malachite Onyx Meridian Sable Eclipse Azimuth',
'Argent Echo Tempest Zenith Nocturne Obelisk Nebula Quasar Polaris Aphelion Parallax Infinity'
].join(' ').split(' ')
export const roster=names.map((name,i)=>{
  const act=1+Math.floor(i/12),boss=i%12>=10
  return {name,act,boss,elite:i%12>=6,script:i%12,
    hp:boss?24+12*act:10+act*5+i%12,
    passive:['Fury','Ward','Volley'][i%3],strength:act+i%4,
    deck:Array.from({length:4},(_,j)=>enemies[2*((i+j*13)%48)+Number(boss||act===3&&j%2===0)])}
})
