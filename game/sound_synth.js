let audio
export function unlock(g){
  if(g.still||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
}
export function chime(hz){
  if(!audio||audio.state!=='running')return
  const t=audio.currentTime
  for(const ratio of [1,2.01,3.9]){
    const o=audio.createOscillator(),a=audio.createGain()
    o.frequency.value=hz*ratio
    a.gain.setValueAtTime(.045/ratio,t)
    a.gain.exponentialRampToValueAtTime(.0001,t+.65)
    o.connect(a).connect(audio.destination)
    o.start(t)
    o.stop(t+.7)
  }
}
