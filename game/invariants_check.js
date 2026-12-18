import {library} from './content_census.js'
import {ops,graph} from './optical_primitives.js'
import {roster} from './foe_roster.js'
function check(ok,msg){if(!ok)throw Error('REFRACT '+msg)}
import {census} from './content_census.js'
export function verify(){
  check(census.join()==='240,96,12,7,36,3'&&library.length===355,'census')
  check(new Set(library.map(c=>c.id)).size===355,'IDs')
  check(roster.filter(f=>f.boss).length===6&&roster.every(f=>f.deck.length===4),'roster')
  for(let i=0;i<240;i+=4){
    const cuts=library.slice(i,i+4)
    check(cuts.every((c,t)=>c.b===i/4&&c.tier===t),'cut sequence '+i)
    check(cuts[3].tol<cuts[1].tol&&cuts[3].power===cuts[0].power,'cracked stats '+i)
    check((cuts[0].ports[0][0]+2)%4===cuts[3].ports[0][0],'fracture '+i)
  }
  const signatures=new Map()
  for(const c of library.slice(0,336)){
    check(ops.includes(c.op)&&c.ports.length===4&&c.ports.every(p=>p.length&&p.every(d=>[0,1,2,3].includes(d))),c.id)
    check(JSON.stringify(c.ports)===JSON.stringify(graph(c.op,c.tier===3)), 'routing '+c.id)
    const scaled=['amplify','flux','drain','guard','kiln','converge','absorb'].includes(c.op)
    const key=JSON.stringify([c.ports,c.op,scaled?c.power:0,c.suit,c.tol,c.cost,c.rank])
    if(c.rank){
      const base=library[240+2*c.b]
      check(base.op!==c.op&&base.tol!==c.tol,'crowned '+c.id)
    }
    check(!signatures.has(key),c.id+' duplicates '+signatures.get(key))
    signatures.set(key,c.id)
  }
  console.info('REFRACT verified',census)
}
