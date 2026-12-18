import {solve} from './refract_solver.js'
import {draw,rewards} from './run_progression.js'
import {temper,change} from './kiln_temper.js'
import {lamps} from './lamp_lenses.js'
const FLUX_CAP=9
export function play(g,i){
  const c=g.hand[g.pick],old=g.board[i]
  if(!c||i<4)return
  const cost=Math.max(1,c.cost-Number(!!old))
  if(cost>g.flux)return
  g.flux-=cost
  if(old){
    g.discard.push(g.deck[old.uid])
    g.kiln=Math.min(12,g.kiln+2)
  }
  g.board[i]=g.hand.splice(g.pick,1)[0]
  g.pick=-1
  g.sel=i
}
export function rotate(g){
  const c=g.board[g.sel]
  if(c&&g.flux){
    g.board[g.sel]={...c,rot:(c.rot+1)%4}
    g.flux--
  }
}
export function select(g,i){
  if(g.pick>=0&&i>=4)return play(g,i)
  if(g.swap&&g.sel<4&&i>=4){g.sel=i;return}
  if(g.swap&&g.sel>=4&&i>=4&&g.flux&&g.sel!==i){
    ;[g.board[g.sel],g.board[i]]=[g.board[i],g.board[g.sel]]
    g.flux--
  }
  g.swap=false
  g.pick=-1
  g.sel=i
}
export function fireKiln(g,vent){
  if(!g.ready)return
  const c=g.board[g.sel]
  if(vent)g.vent=true
  else if(c&&g.sel>=4&&g.deck[c.uid].tier<2){
    const base=g.deck[c.uid]
    g.deck[c.uid]=change(base,base.tier+1)
    g.board[g.sel]=change(c,Math.min(2,c.tier+1))
  }else if(c&&g.sel>=4)return
  else g.lamp=lamps[(lamps.indexOf(g.lamp)+1)%12]
  g.ready=false
  g.kiln=0
}
export function pulse(g){
  const r=solve(g)
  g.result=r
  g.turns++
  g.max=Math.max(g.max,r.max)
  g.enemy=Math.max(0,g.enemy-r.damage)
  g.hp=Math.max(0,g.hp-r.take)
  g.score+=r.damage*5+20*r.a.broken.size
  if(!g.enemy){
    g.score+=100
    g.mode='win'
    rewards(g)
  }else if(!g.hp)g.mode='loss'
  else{
    temper(g,r)
    g.turn++
    g.ready=g.kiln===12
    g.vent=g.swap=false
    g.flux=Math.min(FLUX_CAP,3+g.lamp.flux+r.a.flux+Number(g.turn%2===0))
    g.pick=g.sel=-1
    g.discard.push(...g.hand)
    g.hand=[]
    draw(g)
    g.result=null
  }
  return r
}
