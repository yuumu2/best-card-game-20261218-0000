import {run,battle} from './run_progression.js'
import {player} from './cards_player.js'
import {enemies} from './cards_foe.js'
import {pulse} from './battle_engine.js'
import {counter} from './foe_telegraph.js'
export function preset(query){
  const params=new URLSearchParams(query)
  const scene=params.get('shot')||'title',seed=Number(params.get('seed')??7341)
  const g=run(seed,scene==='loss'?3:0)
  g.index=scene==='win'?23:scene==='title'?0:19
  battle(g)
  g.still=params.has('shot')
  g.kiln=9
  g.flux=3
  g.hp=22
  g.enemy=18
  g.board=[enemies[24],enemies[38],enemies[0],enemies[30],player(30,1),player(0),player(8,3),player(15)]
  g.intent=[counter(2,0,7),counter(3,1,11)]
  g.discard=g.pile.splice(0,5)
  if(scene==='cover'){
    g.score=2640
    g.turns=21
    g.turn=3
    for(let i=4;i<8;i++){
      const c=g.board[i]
      c.uid=g.deck.length
      g.deck.push({...player(c.b),uid:c.uid})
    }
  }
  if(scene==='title'){
    g.mode='title'
    g.hp=30
    g.enemy=g.foe.hp
    g.intent=[]
    g.board=[enemies[24],enemies[72],null,null,player(30),player(0),null,null]
  }
  if(scene==='win'){
    g.board=[enemies[29],enemies[59],enemies[63],null,player(0,1),player(2),player(7,2),player(18)]
    g.enemy=34
    g.score=2970
    g.turns=23
    pulse(g)
  }
  if(scene==='loss'){
    g.board=[null,enemies[18],enemies[2],null,null,{...player(18,3),rot:1},player(18),null]
    g.hp=8
    g.autopsy=true
    g.intent=[counter(2,0,5,2,1)]
    pulse(g)
  }
  return g
}
