import {run,battle,advance} from './run_progression.js'
import {play,rotate,select,fireKiln,pulse} from './battle_engine.js'
import {animate} from './pulse_animator.js'
import {unlock,chime} from './sound_synth.js'
import {lamps} from './lamp_lenses.js'
import {starts} from './title_codex_ui.js'
export function controls(canvas,g){
  const pos=e=>{
    const b=canvas.getBoundingClientRect()
    return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]
  }
  canvas.onpointermove=e=>g.mouse=pos(e)
  const start=(seed=g.seed)=>Object.assign(g,battle(run(seed,g.startLens??0)))
  const fire=()=>{chime(440);animate(g,()=>{pulse(g);chime(g.mode==='loss'?165:880)})}
  function action(x,y,key){
    if(g.busy)return
    unlock(g)
    chime(660)
    const inside=(a,b,w,h)=>x>=a&&x<=a+w&&y>=b&&y<=b+h
    if(g.mode==='title'){
      if(inside(790,20,310,51)||key==='Enter')start()
      else if(inside(790,81,310,40)||key==='c'){g.mode='codex';g.page=0}
      else starts.forEach((id,i)=>{
        if(inside(204+300*i,548,272,62)){g.startLens=id;g.lamp=lamps[id]}
      })
      return
    }
    if(g.mode==='codex'){
      if(inside(62,601,220,56)||key==='ArrowLeft')g.page=(g.page+29)%30
      if(inside(998,601,220,56)||key==='ArrowRight')g.page=(g.page+1)%30
      if(inside(478,601,324,56)||key==='Escape')g.mode='title'
      return
    }
    if(g.mode==='win'){
      for(let i=0;i<3;i++)if(inside(35+i*316,542,300,116)||key===String(i+1))return advance(g,i)
      if(inside(996,565,250,68)||key==='Enter')advance(g,-1)
      return
    }
    if(g.mode!=='build'){
      if(inside(324,566,293,64)||key==='Enter')start()
      if(inside(663,566,293,64)||key==='n')start((g.seed+1)>>>0)
      return
    }
    if(inside(1015,614,231,52)||key===' ')return fire()
    if(inside(1015,521,231,39)||key==='r')return rotate(g)
    if(inside(1015,568,231,37)||key==='s'){
      g.swap=!g.swap
      g.pick=-1
      if(g.sel<4)g.sel=-1
      return
    }
    if(inside(1086,390,172,37)||key==='f')return fireKiln(g,false)
    if(inside(1086,437,172,37)||key==='v')return fireKiln(g,true)
    for(let j=0;j<g.hand.length;j++)if(inside(173+j*167,511,154,154)||key===String(j+1)){
      g.pick=g.pick===j?-1:j
      g.sel=-1
      g.swap=false
      return
    }
    for(let j=0;j<8;j++)if(inside(237+j%4*208,156+174*Math.floor(j/4),182,140)||key==='uiopjkl;'[j])return select(g,j)
    if(key==='Escape'){g.pick=g.sel=-1;g.swap=false}
  }
  canvas.onpointerdown=e=>action(...pos(e))
  window.onkeydown=e=>{
    if(e.repeat)return
    if(e.key===' ')e.preventDefault()
    action(-1,-1,e.key.length===1?e.key.toLowerCase():e.key)
  }
}
