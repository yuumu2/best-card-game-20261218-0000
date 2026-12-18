import {ctx,box,text,path,gem,card} from './card_renderer.js'
import {label} from './optical_primitives.js'
import {cyan,red,gold,white,ink,colors} from './suit_tokens.js'
import {slot} from './plan_formatter.js'
const point=i=>[328+208*(i%4),226+174*Math.floor(i/4)]
export function background(){
  const grad=ctx.createRadialGradient(640,325,25,640,325,760)
  grad.addColorStop(0,'#203653')
  grad.addColorStop(.58,'#0d1931')
  grad.addColorStop(1,'#040716')
  ctx.fillStyle=grad
  ctx.fillRect(0,0,1280,720)
  for(let i=-18;i<22;i++){
    path([[i*68,0],[i*68+720,720]],'#819bff0c')
    path([[i*68,0],[i*68-720,720]],'#819bff0c')
  }
  for(let i=0;i<200;i++)box(i*157%1280,i*i*71%720,2,2,'#80f6ff32',null,1)
}
function beam(l,t,loss){
  const enemy=l.owner==='foe',color=enemy?red:l.id>1?gold:cyan
  const a=l.from===-1?[125,400]:l.from===8?[1155,400]:point(l.from)
  const b=l.i===null?[l.d===1?1070:210,a[1]]:l.i<0?[a[0],137]:l.i>=8?[a[0],498]:point(l.i)
  ctx.save()
  ctx.shadowColor=color
  ctx.shadowBlur=16
  if(enemy){ctx.setLineDash([12,8]);ctx.lineDashOffset=-t/45}
  path([a,b],color+'38',15)
  path([a,b],color,loss&&enemy?9:5)
  if(!enemy){
    path([a,b],white,2)
    if(t){
      const f=(t/1150+l.hop*.17)%1
      const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f
      box(x-4,y-4,8,8,white,color,4)
    }
  }
  ctx.restore()
}
function pill(x,y,str,color,w=108){
  box(x-w/2,y-18,w,36,ink,color,16,1.5)
  text(str,x,y,26,color,w-10,800)
}
export function table(g,r,t,amount){
  box(212,144,856,337,'#050f2180','#557396',20)
  for(let i=0;i<8;i++){
    const [x,y]=point(i),c=g.board[i]
    if(c)card(c,x,y,false,g.sel===i,slot(i))
    else{
      box(x-91,y-70,182,140,'#0e193170',g.pick>=0&&i>=4?gold:'#385273',12)
      text(slot(i),x,y-46,16,'#7395bb')
      text('+',x,y,36,'#537399')
    }
  }
  const lines=[...r.a.lines,...r.b.lines]
  lines.slice(0,Math.ceil(lines.length*amount)).forEach(l=>beam(l,t,g.mode==='loss'))
  if(g.busy&&amount<1)return
  // Restore inscriptions where vertical rays cross the edge of a lens.
  for(const l of lines){
    if(l.d%2)continue
    for(const i of [l.from,l.i]){
      const c=g.board[i]
      if(!c)continue
      const [x,y]=point(i)
      const top=(i===l.from)===(l.d===0)
      const yy=y+(top?-51:51)
      box(x-53,yy-11,106,22,ink,null,5)
      text(top?c.name:c.tier===3?'CRACKED':label(c),x,yy,top?17:15,top?white:colors[c.suit],101)
    }
  }
  for(const l of lines){
    if(l.i<0&&l.i!==null)pill(point(l.from)[0],140,''+l.n,cyan,60)
    if(l.i>=8&&g.mode!=='loss')pill(point(l.from)[0],485,''+l.n,red,60)
  }
  // The space between two lenses is centred 104 px from either socket.
  // Stack the operator and overload in one pill on the outgoing segment.
  const marked=new Set()
  for(const l of r.a.lines){
    if(l.from<4||l.from>=8||marked.has(l.from))continue
    const c=g.board[l.from]
    if(!c)continue
    const surge=r.a.hot.has(l.from),amp=c.op==='amplify'
    if(!surge&&!amp)continue
    marked.add(l.from)
    const [x,y]=point(l.from)
    const px=x+(l.d===3?-104:l.d===1?104:0)
    const py=y+(l.d===0?-87:l.d===2?86:0)
    if(surge&&amp){
      box(px-47,py-31,94,62,ink,gold,14,1.5)
      text('+'+c.power,px,py-14,26,cyan,82)
      text('SURGE +4',px,py+13,18,gold,82)
    }else pill(px,py,surge?'SURGE +4':'+'+c.power,surge?gold:cyan,surge?100:52)
  }
  for(const s of g.intent){
    const x=point(s.from)[0]
    if(r.cancel.includes(s)){
      ctx.save()
      ctx.setLineDash([7,6])
      path([[x,227],[x,310]],red,4)
      ctx.restore()
      box(x-98,295,196,35,ink,red,12)
      text('SHATTER - CANCELLED',x,313,15,red,184)
    }else if(r.b.lines.some(l=>l.from===s.from))pill(x,313,s.n+' DMG',red,134)
  }
  const split=r.a.lines.find(l=>l.id>=1+Number(g.vent))
  if(split&&!g.intent.some(s=>s.from===split.from%4))pill(point(split.from)[0],313,split.n+'+'+split.n,gold,92)
  for(const e of r.b.events.filter(e=>e.text.includes('GUARD'))){
    const [x,y]=point(e.i)
    ctx.beginPath()
    ctx.arc(x,y,48,.2,Math.PI-.2)
    ctx.strokeStyle='#489fff'
    ctx.lineWidth=5
    ctx.stroke()
    pill(x-104,y,e.text,'#74baff',98)
  }
  for(const i of r.b.hot){
    if(marked.has(i))continue
    const [x,y]=point(i)
    pill(x+104,y,'SURGE +4',gold,96)
  }
  const special=[...r.a.events,...r.b.events].filter(e=>!e.text.includes('GUARD')&&e.text!=='SHATTER'&&e.text!=='SURGE +4')
  for(const e of special){
    const [x,y]=point(e.i)
    box(x-48,y+71,96,26,ink,gold,8)
    text(e.text,x,y+84,16,gold,90)
  }
  if(g.mode==='loss'){
    const x=point(r.b.lines.find(l=>l.i>=8)?.from??5)[0]
    gem(x,492,0,22)
    for(let j=0;j<10;j++){
      const a=j*2.4
      path([[x,493],[x+Math.cos(a)*35,493+Math.sin(a)*20],[x+Math.cos(a+.2)*62,493+Math.sin(a)*32]],red,2)
    }
  }
}
