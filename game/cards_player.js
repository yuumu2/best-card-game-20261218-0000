import {graph} from './optical_primitives.js'
const names=[
'Cutter Flare Pike Fang Torch Thorn Ember Lance Nova Spark Edge Comet Thornfire Needle Sun',
'Lens Tide Pool Halo Frost Ripple Shell Wave Bubble Well Rain Iris Mist Orbit Moon',
'Prism Honey Dawn Flute Arc Hive Torchlight Sunfall Fork Sparkle Gleam Crown Veil Dew Ray',
'Gate Moss Fern Root Briar Grove Pine Slip Bloom Ivy Leaf Seed Oak Bough Spring'
].map(s=>s.split(' '))
const actions=[
'amplify pierce amplify converge amplify pierce bend90 amplify invert amplify pierce drain amplify split amplify',
'guard bend90 guard mirror absorb guard bend-90 guard straight guard mirror guard absorb guard guard',
'split kiln split bend90 split kiln split straight split kiln split converge split invert kiln',
'flux straight flux converge flux bend-90 flux amplify flux mirror flux kiln flux split flux'
].map(s=>s.split(' '))
export const players=Array.from({length:240},(_,id)=>{
  const b=id>>2,tier=id%4,suit=Math.floor(b/15),k=b%15,broken=tier===3
  const op=actions[suit][k],cut=broken?0:tier
  const power=[4,6,1,1][suit]+cut+k%3
  const ports=graph(op,broken)
  const baseTolerance=({15:12,18:11,40:11,42:12})[b]??(6+k%5)
  return {id:'P'+id,b,tier,suit,name:names[suit][k],op,power,ports,
    cost:1+k%3,tol:baseTolerance+cut*2,rot:0}
})
export const player=(b,t=0)=>({...players[b*4+t]})
