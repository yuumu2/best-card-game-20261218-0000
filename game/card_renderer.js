import {colors,white,cyan,gold,ink} from './suit_tokens.js'
import {label,exits} from './optical_primitives.js'
export const ctx=document.querySelector('canvas').getContext('2d')
export function box(x,y,w,h,fill,stroke,r=10,line=1){
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,r)
  ctx.fillStyle=fill
  ctx.fill()
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
}
export function text(str,x,y,size=16,color=white,width=1200,weight=700){
  ctx.font=weight+' '+size+'px system-ui, sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle=color
  ctx.fillText(str,x,y,width)
}
export function path(points,color,width=1,fill=false){
  ctx.beginPath()
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
  ctx.lineWidth=width
  if(fill){ctx.fillStyle=color;ctx.fill()}
  else {ctx.strokeStyle=color;ctx.stroke()}
}
export function gem(x,y,s,r){
  const col=colors[s],count=[4,32,3,4][s]
  const pts=Array.from({length:count},(_,i)=>{
    const a=(i/count-.25)*Math.PI*2+(s===3?Math.PI/4:0)
    return [x+Math.cos(a)*r,y+Math.sin(a)*r]
  })
  ctx.save()
  ctx.shadowBlur=22
  ctx.shadowColor=col
  path(pts,col,1,true)
  ctx.shadowBlur=0
  const inner=pts.map(([a,b])=>[x+(a-x)*.63,y+(b-y)*.63])
  pts.forEach((p,i)=>{
    const j=(i+1)%count
    path([p,pts[j],inner[j],inner[i]],p[1]<y?'#ffffff77':'#00042e66',1,true)
    path([inner[i],inner[j],[x-r*.14,y+r*.1]],i%2?'#ffffff21':'#15042822',1,true)
  })
  path([...pts,pts[0]],'#ffffffbf',1.5)
  ctx.restore()
}
export function card(c,x,y,hand=false,selected=false,tag=''){
  const w=hand?153:182,h=hand?143:140
  const color=colors[c.suit],crack=c.tier===3
  ctx.save()
  ctx.translate(x,y)
  const grad=ctx.createLinearGradient(0,-70,0,70)
  grad.addColorStop(0,'#10192e')
  grad.addColorStop(.52,crack?'#171522':color+'50')
  grad.addColorStop(1,'#080e20')
  if(selected){ctx.shadowBlur=20;ctx.shadowColor=gold}
  box(-w/2,-h/2,w,h,grad,selected?gold:crack?'#88647a':color,13,selected?4:2)
  ctx.shadowBlur=0
  box(5-w/2,5-h/2,w-10,h-10,'#0000',color+'50',9)
  const arrows=exits(c,1)
  for(const dir of arrows){
    ctx.save()
    ctx.rotate(dir*Math.PI/2)
    const a=dir%2?w/2-14:36
    path([[-6,-a+6],[0,-a],[6,-a+6]],white,2.5)
    ctx.restore()
  }
  gem(0,0,c.suit,hand?28:31)
  // Leave the outer 36 pixels clear for arithmetic on the shared beam.
  // A separate compass leaves the outgoing ports visible under live rays.
  const px=hand?w/2-24:46
  box(px-12,-30,24,24,ink,color,12)
  for(const dir of arrows){
    ctx.save()
    ctx.translate(px,-18)
    ctx.rotate(dir*Math.PI/2)
    path([[0,1],[0,-8]],white,2)
    path([[-4,-4],[0,-8],[4,-4]],white,2)
    ctx.restore()
  }
  if(crack)for(const d of [-1,1]){
    path([[0,-2],[d*24,12],[d*20,21],[d*55,28],[d*74,63]],'#04061a',5)
    path([[0,-2],[d*24,12],[d*20,21],[d*55,28],[d*74,63]],'#f2d9ff',1)
    path([[d*24,12],[d*45,-23],[d*61,-30],[d*70,-66]],'#eacfff',1)
  }
  box(-w/2+7,-63,w-14,25,ink,null,6)
  text(c.name,0,-51,17,white,w-82,800)
  text(tag||c.cost,18-w/2,-51,15,hand?gold:cyan)
  if(c.rank===1){
    box(-65,-35,32,24,ink,gold,6)
    path([[-61,-30],[-55,-24],[-49,-32],[-43,-24],[-37,-30],[-40,-18],[-58,-18]],gold,1,true)
    path([[-58,-15],[-40,-15]],gold,2)
  }
  text('T'+c.tol,w/2-23,-51,13,color)
  box(-w/2+7,38,w-14,25,ink,null,6)
  text(crack?'CRACKED':label(c),0,51,15,crack?'#ffc8e5':color,w-19)
  if(c.tier!=null&&!hand)text(c.cost,46,23,15,gold)
  if(c.tier!=null&&!crack){
    for(let j=0;j<=c.tier;j++)gem(hand?17-w/2:-46,20-j*14,2,5)
  }
  ctx.restore()
}
