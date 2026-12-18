import {graph} from './optical_primitives.js'
const names='Mirror Viper Warden Beacon Arch Spire Quill Fang Needle Bell Talon Mask'.split(' ')
const standard='mirror amplify straight pierce drain bend90 invert amplify converge bend-90 straight split'.split(' ')
export const enemies=Array.from({length:96},(_,i)=>{
  const b=i>>1,k=b%12,suit=Math.floor(b/12),rank=i%2
  const op=rank?['pierce','mirror','amplify','drain'][k%4]:standard[k]
  const ports=graph(op)
  const baseTolerance=k===10?6:k===2?3:3+k%5
  return {id:'F'+i,b,rank,suit,name:names[k],ports,op,power:1+k+suit+rank*2,
    tol:baseTolerance+suit+rank*3,rot:0}
})
