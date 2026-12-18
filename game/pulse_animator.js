export function animate(g,finish){
  if(g.busy)return
  g.busy=performance.now()
  setTimeout(()=>{g.busy=0;finish()},850)
}
export function progress(g,t){
  return g.busy?Math.max(.01,Math.min(1,(t-g.busy)/690)):1
}
