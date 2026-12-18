export const slot=i=>(i<4?'F':'P')+(i%4+1)
export function plan(g,r){
  const split=r.a.lines.find(l=>l.id>=1+Number(g.vent))
  const shattered=[...r.a.broken].map(slot).join('/')
  return ['PLAN: '+(split?'SPLIT '+split.n+'+'+split.n:'LIGHT '+g.lamp.n),
    shattered&&shattered+' SHATTER','CORE '+g.enemy+'-'+r.damage,'YOU TAKE '+r.take].filter(Boolean).join(' - ')
}
