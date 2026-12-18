import {random,shuffle} from './seeded_rng.js'
import {lamps} from './lamp_lenses.js'
import {player} from './cards_player.js'
import {roster} from './foe_roster.js'
import {intent} from './foe_telegraph.js'
export function run(seed,lens=0){
  const deck=[30,0,15,1,45,4,31,16,46,2,32,15,0,30,1,49,7,18,33,50,8,20,35,47].map((b,uid)=>({...player(b),uid}))
  return {seed,rng:random(seed),deck,lamp:lamps[lens],index:0,score:0,turns:0,max:0}
}
export function draw(g){
  while(g.hand.length<5){
    if(!g.pile.length){
      if(!g.discard.length)break
      g.pile=shuffle(g.discard,g.rng)
      g.discard=[]
    }
    g.hand.push(g.pile.pop())
  }
  g.intent=intent(g)
}
export function battle(g){
  const foe=roster[g.index]
  const top=foe.deck.map(c=>({...c,tol:c.tol+(foe.passive==='Ward'?foe.act:0)}))
  Object.assign(g,{mode:'build',autopsy:false,foe,enemy:foe.hp,hp:30,turn:1,flux:3+g.lamp.flux,kiln:0,
    ready:false,vent:false,board:top.concat(Array(4).fill(null)),hand:[],pile:shuffle(g.deck,g.rng),
    discard:[],pick:-1,sel:-1,swap:false,result:null})
  draw(g)
  return g
}
export function rewards(g){
  const card=player(Math.floor(g.rng()*60)),lens=lamps[(+g.lamp.id.slice(1)+1+Math.floor(g.rng()*11))%12]
  const target=shuffle(g.deck,g.rng).find(c=>c.tier<2)
  g.offers=[
    {name:card.name,suit:card.suit,line:'Add '+card.op+' to deck',get:()=>g.deck.push({...card,uid:g.deck.length})},
    {name:lens.name,suit:lens.suit,line:'Equip '+lens.n+' lumen lamp',get:()=>g.lamp=lens},
    {name:'Forge',suit:target?.suit??3,line:target?target.name+' +1 cut':'Gain 100 score',
      get:()=>target?Object.assign(target,player(target.b,target.tier+1)):g.score+=100}
  ]
}
export function advance(g,i){
  g.offers[i]?.get()
  if(++g.index===36)g.mode='complete'
  else battle(g)
}
