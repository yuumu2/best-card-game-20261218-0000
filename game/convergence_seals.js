export const seals=['01','02','03','12','13','23','*'].map((pair,i)=>({
  id:'S'+i,pair,name:['Steam','Solar','Wildfire','Aurora','Tide','Harvest','Prismatic'][i],bonus:i+2
}))
export function seal(a,b){
  return seals.find(s=>s.pair===[a,b].sort().join(''))||seals[6]
}
