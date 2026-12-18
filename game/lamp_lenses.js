const names='Sunrise Blaze Furnace Lagoon Arctic Deep Honey Citrine Corona Meadow Lotus Verdant'.split(' ')
export const lamps=names.map((name,i)=>({id:'L'+i,name,suit:Math.floor(i/3),n:4+i%3,
  guard:i>=3&&i<6?3:0,kiln:i>=6&&i<9?2:0,flux:i>=9?1:0}))
