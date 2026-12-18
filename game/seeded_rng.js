export function random(seed){
  let x=seed>>>0
  return ()=> (x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296
}
export function shuffle(cards,rng){
  const a=cards.slice()
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
