import {player} from './cards_player.js'
export function change(c,tier){
  return {...player(c.b,tier),rot:c.rot,uid:c.uid}
}
export function temper(g,{a,b}){
  g.kiln=Math.min(12,g.kiln+a.kiln+g.lamp.kiln)
  for(const i of b.broken)g.board[i]=null
  for(let i=4;i<8;i++){
    const c=g.board[i]
    if(!c)continue
    if(a.hot.has(i)||b.hot.has(i)){
      g.board[i]=c.tier===3?null:change(c,3)
      if(!g.board[i])g.discard.push(g.deck[c.uid])
    }else if(a.hit.has(i)&&c.tier<2)g.board[i]=change(c,c.tier+1)
  }
}
