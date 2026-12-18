const scripts=[
 [0,1,1],[1,2,1],[3,-1,1],[2,1,2],[0,3,1],[1,1,2],
 [2,-1,1],[0,2,2],[3,1,2],[1,3,2],[2,1,3],[3,-1,3]
]
export function counter(from,suit,base,multiplier=1,bonus=0){
  return {from,i:from+4,d:2,suit,n:base*multiplier+bonus,multiplier}
}
export function intent(g){
  const {foe,turn,board}=g
  const [start,stride,count]=scripts[foe.script]
  const shots=[]
  for(let j=0;j<4&&shots.length<count+Number(foe.passive==='Volley'&&turn%3===0);j++){
    const from=(start+stride*turn+j+64)%4
    if(board[from])shots.push(counter(from,board[from].suit,2+foe.strength,
      foe.boss&&turn%4===0?2:1,foe.passive==='Fury'?turn-1:0))
  }
  return shots
}
