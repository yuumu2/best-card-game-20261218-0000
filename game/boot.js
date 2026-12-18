import {verify} from './invariants_check.js'
import {preset} from './screenshot_presets.js'
import {solve} from './refract_solver.js'
import {controls} from './input_controller.js'
import {background,table} from './table_renderer.js'
import {hud,censusBar} from './hud_renderer.js'
import {title,codex} from './title_codex_ui.js'
import {overlay} from './run_overlays.js'
import {progress} from './pulse_animator.js'
verify()
const g=preset(location.search)
controls(document.querySelector('canvas'),g)
function frame(t){
  background()
  if(g.mode==='codex')codex(g)
  else{
    const r=g.result??solve(g)
    table(g,r,g.still?0:t,progress(g,t))
    hud(g,r)
    if(g.mode==='title')title(g)
    else if(g.mode!=='build')overlay(g,r)
  }
  censusBar()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
