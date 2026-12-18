import {operate,exits} from './optical_primitives.js'
import {seal} from './convergence_seals.js'
const step=[-4,1,4,-1]
function trace(board,owner,sources,broken=new Set()){
  const foe=owner==='foe',seen=new Map(),hit=new Set(),hot=new Set()
  const lines=[],events=[],queue=[]
  let serial=0,guard=0,kiln=0,flux=0,up=0,down=0,max=0
  for(const s of sources)queue.push({...s,id:serial++,path:[]})
  while(queue.length){
    const {from,i,d,n,id,path,suit,piercing=false}=queue.shift()
    max=Math.max(max,n)
    lines.push({from,i,d,n,owner,id,hop:path.length})
    if(i<0){up+=n;continue}
    if(i>=8){down+=n;continue}
    if((d===1&&i%4===0&&from>=0)||(d===3&&i%4===3&&from<8))continue
    if(path.includes(i)){
      events.push({i,text:'BURST +4'})
      max=Math.max(max,n+4)
      continue
    }
    if(path.length>=8)continue
    const c=broken.has(i)?null:board[i]
    let value=n,dirs=[d]
    const first=seen.get(i),joined=first&&first.id!==id
    if(!first)seen.set(i,{id,suit})
    if(joined){
      const bonus=seal(first.suit,suit)
      value+=bonus.bonus
      events.push({i,text:bonus.name+' +'+bonus.bonus})
    }
    let carry=piercing
    if(c){
      if(i<4)carry=false
      dirs=exits(c,d)
      if(!foe){hit.add(i);kiln+=c.suit===2?2:1}
      if(i<4&&value>c.tol){
        broken.add(i)
        // Pierce preserves the shattering ray, then expires even on an intact foe.
        if(!piercing)value-=c.tol
        events.push({i,text:'SHATTER'})
      }else{
        if(i>=4&&value>c.tol){
          hot.add(i)
          value+=4
          events.push({i,text:'SURGE +4'})
        }
        if(c.op==='pierce')carry=true
        value=operate(c,value,joined)
        if(foe&&i>=4&&c.suit===1&&['guard','absorb'].includes(c.op)){
          guard+=c.power
          value=Math.max(0,value-c.power)
          events.push({i,text:'+'+c.power+' GUARD',remaining:value})
        }
        if(!foe&&c.op==='kiln')kiln+=c.power
        if(!foe&&c.op==='flux')flux+=c.power
      }
    }
    if(value>0)for(const dir of dirs){
      const nextId=dirs.length>1?serial++:id
      max=Math.max(max,value)
      const side=(dir===1&&i%4===3)||(dir===3&&i%4===0)
      if(side)lines.push({from:i,i:null,d:dir,n:value,owner,id:nextId,hop:path.length+1})
      else queue.push({from:i,i:i+step[dir],d:dir,n:value,id:nextId,
        path:[...path,i],piercing:carry,suit:c?.suit??suit})
    }
  }
  return {hit,hot,broken,guard,kiln,flux,up,down,max,lines,events}
}
export function solve(g){
  const {board,lamp,intent}=g
  const sources=[{from:-1,i:4,d:1,n:lamp.n,suit:lamp.suit}]
  if(g.vent)sources.push({from:8,i:7,d:3,n:lamp.n,suit:lamp.suit})
  const a=trace(board,'player',sources)
  const live=intent.filter(s=>!a.broken.has(s.from)&&a.up<g.enemy)
  const b=trace(board,'foe',live,new Set(a.broken))
  const guard=b.guard+lamp.guard
  return {a,b,guard,damage:a.up+b.up,take:a.down+Math.max(0,b.down-guard),
    max:Math.max(a.max,b.max),cancel:intent.filter(s=>a.broken.has(s.from))}
}
