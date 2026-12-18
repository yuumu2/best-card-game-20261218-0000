import {ctx,box,text,card,gem} from './card_renderer.js'
import {cyan,gold,red,ink,white} from './suit_tokens.js'
import {exits} from './optical_primitives.js'
import {plan} from './plan_formatter.js'
import {footer} from './content_census.js'
export function button(g,x,y,w,h,str,color=cyan,solid=false){
  const over=g.mouse&&g.mouse[0]>=x&&g.mouse[0]<=x+w&&g.mouse[1]>=y&&g.mouse[1]<=y+h
  box(x,y,w,h,solid?color:over?'#264362':'#101c34',color,9,over?3:1.5)
  text(str,x+w/2,y+h/2,solid?22:17,solid?ink:color,w-14,850)
}
export function censusBar(){
  box(0,688,1280,32,'#050918',null,0)
  text(footer,640,704,14,'#a6bdd8')
}
export function hud(g,r){
  const build=g.mode==='build'
  if(build){
    text('R E F R A C T',143,38,30,white,248,900)
    text('ACT '+g.foe.act+'   /   '+(g.index+1)+' OF 36     ·     '+g.foe.name.toUpperCase()+'   /   '+g.foe.passive.toUpperCase(),640,37,19,gold,660)
    text('TURN '+g.turn+'    ·    SCORE '+g.score,1120,37,17,white)
    box(206,69,868,53,'#0a172c','#368498',13)
    text(plan(g,r),640,95,26,cyan,836,800)
  }
  for(const [x,name,hp,total,col] of [[108,'FOE CORE',g.enemy,g.foe.hp,red],[1172,'YOUR CORE',g.hp,30,cyan]]){
    text(name,x,175,16,col)
    text(hp+'/'+total,x,211,32,white)
    box(x-73,238,146,7,'#233654')
    if(hp)box(x-73,238,146*hp/total,7,col)
  }
  ctx.save()
  ctx.translate(108,399)
  for(let j=0;j<48;j++){
    ctx.rotate(Math.PI/24)
    ctx.fillStyle=j%4?'#5a739b':gold
    ctx.fillRect(-1,64,2,j%4?3:9)
  }
  ctx.restore()
  text('SOURCE LAMP',108,305,15,gold)
  gem(108,399,g.lamp.suit,52)
  text(g.lamp.n,108,400,32,white)
  text(g.lamp.name.toUpperCase(),108,485,15,gold)
  text('FLUX   '+g.flux,1172,301,22,cyan)
  text('KILN   '+g.kiln+'/12',1172,343,18,gold)
  for(let j=0;j<12;j++)box(1090+j*14,363,10,13,j<g.kiln?gold:'#374563',null,2)
  if(!build){
    text('GUARD   '+r.guard,1172,418,17,'#85bcff')
    return
  }
  const info=g.pick>=0?g.hand[g.pick]:g.board[g.sel]
  const hint=g.swap?'PICK SECOND SLOT':g.pick>=0?'PLACE IN P1–P4':g.ready?'KILN READY':'PICK A CARD'
  if(info){
    const dirs=['↑','→','↓','←']
    const route=exits(info,1).map(d=>dirs[d]).join('')
    text(info.name+'   '+route,108,267,17,white,183)
  }
  button(g,1086,390,172,37,g.sel>=4&&g.board[g.sel]?(g.deck[g.board[g.sel].uid]?.tier===2?'MAX CUT':'FORGE'):'FORGE LENS',g.ready?gold:'#7990aa')
  button(g,1086,437,172,37,g.vent?'VENT ACTIVE':'VENT',g.ready?gold:'#7990aa')
  box(12,504,1256,176,'#080e20de','#2b4563',18)
  for(let j=2;j>=0;j--)box(31+j*3,532-j*3,121,88,'#101e34','#426283',9)
  text('DECK '+g.pile.length,94,559,18,cyan)
  text('DISCARD '+g.discard.length,94,595,15,white)
  text(hint,94,646,13,gold,146)
  g.hand.forEach((c,i)=>card(c,250+i*167,593-(g.pick===i?10:0),true,g.pick===i))
  button(g,1015,521,231,39,'ROTATE  1')
  button(g,1015,568,231,37,g.swap?'PICK SLOT':'SWAP  1',gold)
  button(g,1015,614,231,52,'PULSE',cyan,true)
}
