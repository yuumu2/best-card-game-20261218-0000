import {text,box,gem} from './card_renderer.js'
import {button} from './hud_renderer.js'
import {red,cyan,gold,white,colors} from './suit_tokens.js'
export function ledger(g){
  return 'SCORE '+g.score.toLocaleString('en-US')+' - TURNS '+g.turns+' - MAX BEAM '+g.max+' - FOE '+(g.index+1)+'/36'
}
export function overlay(g,r){
  if(g.mode==='loss'||g.mode==='complete'){
    const won=g.mode==='complete'
    if(!won){
      box(102,6,1076,127,'#200916','#ac3151',18,2)
      box(109,13,1062,113,'#0000','#65223b',13)
    }
    text(won?'REFRACT   /   36 FOES SHATTERED':'DEFEAT - CORE SHATTERED',640,38,39,won?gold:red)
    text(won?ledger({...g,index:35}):g.autopsy?'CAUSE: F3 x2 - CRACKED P2 REVERSED - 11 DMG vs 3 GUARD - CORE 0/30':
      'CAUSE: '+(r.b.down+r.a.down)+' DMG vs '+r.guard+' GUARD - CORE 0/30',640,83,21,white)
    if(!won)text(g.autopsy?'FIX: ROTATE P2 OR SHATTER F3':'FIX: BEND THE RAY SIDEWAYS OR SHATTER ITS SOURCE',640,115,17,gold)
    button(g,324,566,293,64,'RETRY SEED',cyan)
    button(g,663,566,293,64,'NEW RUN',gold,true)
    text('SEED '+g.seed,640,659,15,white)
    return
  }
  box(112,10,1056,108,'#092d2e','#5dceaa',18)
  text('VICTORY - ACT '+g.foe.act+' '+(g.foe.boss?'BOSS':g.foe.name.toUpperCase())+' SHATTERED',640,46,35,gold)
  text(ledger(g),640,91,20,cyan)
  text('CHOOSE ONE REWARD',640,516,16,gold)
  g.offers.forEach((o,i)=>{
    const x=35+i*316
    box(x,542,300,116,'#101e34',colors[o.suit],12,2)
    gem(x+46,600,o.suit,28)
    text(o.name,x+181,580,22,white,203)
    text(o.line,x+181,620,16,colors[o.suit],212)
  })
  button(g,996,565,250,68,g.index===35?'FINISH':'SKIP - ACT '+(1+Math.floor((g.index+1)/12)),gold)
}
