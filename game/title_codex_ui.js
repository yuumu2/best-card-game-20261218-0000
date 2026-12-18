import {box,text,gem} from './card_renderer.js'
import {button} from './hud_renderer.js'
import {gold,cyan,white,colors,suits} from './suit_tokens.js'
import {library} from './content_census.js'
import {lamps} from './lamp_lenses.js'
import {label} from './optical_primitives.js'
export const starts=[0,3,6]
export function title(g){
  box(100,8,1080,120,'#071326ed','#345778',20)
  text('R E F R A C T',390,53,72,white,710,950)
  text('BEND, SPLIT & HIJACK LIGHT',390,107,22,cyan)
  button(g,790,20,310,51,'START RUN',gold,true)
  button(g,790,81,310,40,'CODEX: 355 FORMS')
  text('CHOOSE YOUR SOURCE LAMP',640,526,16,gold)
  starts.forEach((id,j)=>{
    const x=204+300*j,l=lamps[id]
    button(g,x,548,272,62,l.name+'   ·   '+['4 LIGHT','3 GUARD','2 KILN'][j],g.lamp===l?gold:cyan)
    gem(x+25,580,l.suit,14)
  })
  text('ACT I    /    THE SANDS          ◆          ACT II    /    THE KILN          ◆          ACT III    /    THE CROWN     ·     36 FOES',640,648,17,white)
}
export function codex(g){
  text('CODEX   /   355 FORMS',640,47,32,gold)
  text('Aim up to strike. Over tolerance, foes shatter and your lenses surge +4, then crack. A second overload destroys them.',640,95,17,white)
  text('Arrows show exits for light moving right. T = tolerance. Gold = cost. Rotate to change the path. Meet two rays to trigger a seal.',640,124,16,cyan)
  library.slice(g.page*12,g.page*12+12).forEach((c,i)=>{
    const x=52+i%3*398,y=158+Math.floor(i/3)*103
    box(x,y,379,93,'#101f37','#385778')
    gem(x+44,y+47,c.suit??2,25)
    text(c.id+'  '+c.name+'  '+(['I','II','III','Cracked'][c.tier]??(c.rank?'Crowned':'')),x+217,y+29,19,white,292)
    text(c.ports?suits[c.suit]+' · T'+c.tol+' · '+label(c):c.pair?'Seal '+c.pair+' +'+c.bonus:c.n+' lumens · '+suits[c.suit],x+217,y+62,17,colors[c.suit]??gold,292)
  })
  button(g,62,601,220,56,'PREVIOUS')
  button(g,998,601,220,56,'NEXT')
  button(g,478,601,324,56,'BACK   /   '+(g.page+1)+' OF 30',gold)
}
