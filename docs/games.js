// Seeded boards give everyone the same daily puzzle, even across time zones.
function generator(key) {
  let s=1779033703
  for(const c of key) s=Math.imul(s^c.charCodeAt(0),3432918353)
  return n=>{
    s=(Math.imul(1664525,s)+1013904223)>>>0
    return Math.floor(s/4294967296*n)
  }
}
function mixed(list,random) {
  for(let i=list.length-1;i>0;i--){
    const j=random(i+1)
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}
function toggle(mask,cell) {
  for(let i=0;i<9;i++){
    if(Math.abs(i%3-cell%3)+Math.abs(Math.floor(i/3)-Math.floor(cell/3))<=1) mask^=1<<i
  }
  return mask
}
const directions=[-1,-5,5,1]
function slide(start,dir,walls) {
  let at=start
  for(;;){
    const next=at+directions[dir]
    if(next<0||next>=25||walls.includes(next)||Math.abs(next%5-at%5)>1) return at
    at=next
  }
}
function mail(random) {
  // Only choose destinations that are reachable by stopping on them.
  for(let i=0;i<120;i++){
    const cells=mixed(Array.from({length:25},(_,i)=>i),random)
    const walls=cells.slice(0,5), start=cells[5]
    const distance=new Map([[start,0]])
    for(const [at,moves] of distance){
      for(let dir=0;dir<4;dir++){
        const next=slide(at,dir,walls)
        if(!distance.has(next)) distance.set(next,moves+1)
      }
    }
    const targets=[...distance.keys()].filter(v=>distance.get(v)>=4)
    if(targets.length){
      const goal=targets[random(targets.length)]
      return {walls,start,goal,par:distance.get(goal)}
    }
  }
  return {walls:[6,12,18],start:0,goal:24,par:2}
}
function makeGame(id,key) {
  const random=generator(key+'-'+id)
  if(id===0) return mixed([0,1,2,3,4,5,6,7,8],random).slice(0,4+random(3)).reduce(toggle,511)
  if(id===1) return mixed([0,1,2,3,4,5,0,1,2,3,4,5],random)
  return mail(random)
}