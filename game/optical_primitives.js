// Directions are travel headings, clockwise from north.
export const ops='split bend90 bend-90 amplify pierce drain guard kiln flux invert mirror converge straight absorb'.split(' ')
export function graph(op,cracked=false){
  const turn={straight:0,amplify:0,pierce:0,bend90:1,'bend-90':-1,invert:2}
  return [0,1,2,3].map(d=>{
    const out=op==='mirror'?[1-d]:op==='split'?[d,d-1]:[d+(turn[op]??0)]
    return out.map(x=>(x+4+(cracked?2:0))%4)
  })
}
export function exits(card,d){
  const r=card.rot||0
  const local=card.ports[(d+4-r)%4]
  // Quarter-turns flip the secondary prism facet. The through port stays open.
  return local.map((x,j)=>(x+r+(j===1&&r%2?2:0))%4)
}
export function operate(c,n,joined){
  switch(c.op){
    case 'amplify':return n+c.power
    case 'converge':return n+(joined?c.power:0)
    case 'drain':return Math.max(0,n-c.power)
    default:return n
  }
}
export function label(c){
  const sign={amplify:'+',absorb:'+',guard:'+',kiln:'+',flux:'+',drain:'−',converge:'+'}[c.op]
  return c.op.toUpperCase()+(sign?' '+sign+c.power:'')
}
