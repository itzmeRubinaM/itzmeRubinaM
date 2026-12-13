const el=id=>document.getElementById(id)
const board=el('board'),msg=el('msg'),tabs=[...document.querySelectorAll('nav button')]
const names=['Star Switch','Twin Moons','Moon Mail']
const rules=[
  'Light all nine stars. Tap a tile to flip it and its neighbours above, below, left and right.',
  'Find six pairs. Turn over two tiles at a time. Each pair you try counts as one move.',
  'Land the purple courier on the gold star. It slides until a striped block or edge stops it. Use the arrows or tap a tile in the same row or column.'
]
const icons=['☾','♥','◆','✿','☀','♫'],words=['moon','heart','diamond','flower','sun','music']
const day=()=>new Date().toISOString().slice(0,10)
let id,key,mode,tiles,moves,won,lock,timer,first,found,at,best,storage
function openGame(next,seed=day(),daily=true){
  clearTimeout(timer)
  id=next; key=seed; mode=daily
  tiles=makeGame(id,key)
  moves=0; won=false; lock=false; first=-1; found=new Set(); at=tiles.start
  storage='pocket:'+id+':'+key
  best=null
  if(mode) try{best=Number(localStorage.getItem(storage))||null}catch{}
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===id)))
  el('date').textContent=mode?'Daily · '+key:'Practice'
  el('title').textContent=names[id]
  el('help').textContent=rules[id]
  el('arrows').hidden=id!==2
  el('share').hidden=el('copy').hidden=true
  el('share').textContent='Copy result'
  msg.textContent=''
  board.classList.remove('won')
  board.replaceChildren()
  board.style.gridTemplateColumns='repeat('+[3,4,5][id]+',1fr)'
  for(let i=0;i<[9,12,25][id];i++){
    const b=document.createElement('button')
    b.onclick=()=>choose(i)
    board.appendChild(b)
  }
  paint()
}
function paint(second=-1){
  el('meta').textContent=moves+' moves'+(best?' · Best '+best:'')+(id===2?' · Par '+tiles.par:'')
  ;[...board.children].forEach((b,i)=>{
    let look='',symbol='',label=''
    if(id===0){
      const on=tiles&(1<<i)
      look=on?'lit':''; symbol=on?'★':'☆'; label=on?'lit':'off'
    }else if(id===1){
      const face=found.has(i)||i===first||i===second
      look=found.has(i)?'pair':face?'face':''
      symbol=face?icons[tiles[i]]:'?'
      label=face?words[tiles[i]]+(found.has(i)?' matched':''):'hidden'
    }else{
      look=i===at?'ship':tiles.walls.includes(i)?'wall':i===tiles.goal?'goal':''
      symbol=look==='ship'?'✉':look==='goal'?'★':look==='wall'?'':'·'
      label=look||'ice'
    }
    const w=[3,4,5][id]
    b.setAttribute('aria-label','Row '+(1+Math.floor(i/w))+', column '+(1+i%w)+', '+label)
    b.className=look;b.textContent=symbol
    b.disabled=won||look==='wall'||look==='pair'
  })
  for(const b of el('arrows').children) b.disabled=won
}
function finish(){
  won=true
  if(mode&&(!best||moves<best)){
    try{localStorage.setItem(storage,String(moves));best=moves}catch{}
  }
  paint()
  msg.textContent=['All stars lit!','Six pairs found!','Mail delivered!'][id]+' '+moves+' moves.'
  board.classList.add('won')
  el('share').hidden=false
}
function steer(d){
  if(won||id!==2)return
  const next=slide(at,d,tiles.walls)
  if(next===at){msg.textContent='Blocked. Try another direction.';return}
  moves++;at=next
  msg.textContent='Row '+(1+Math.floor(at/5))+', column '+(1+at%5)
  if(at===tiles.goal) finish();else paint()
}
function choose(i){
  if(won||lock)return
  if(id===0){
    moves++;tiles=toggle(tiles,i)
    if(tiles===511) finish();else paint()
  }else if(id===1){
    if(found.has(i)||i===first)return
    if(first<0){first=i;paint();msg.textContent=words[tiles[i]];return}
    moves++
    if(tiles[first]===tiles[i]){
      found.add(i);found.add(first);first=-1
      msg.textContent=found.size/2+' of 6 pairs'
      if(found.size===12)finish();else paint()
    }else{
      lock=true;paint(i);msg.textContent=words[tiles[first]]+' and '+words[tiles[i]]+' · Try again'
      timer=setTimeout(()=>{lock=false;first=-1;paint()},1000)
    }
  }else if(i!==at&&i%5===at%5) steer(i<at?1:2)
  else if(i!==at&&Math.floor(i/5)===Math.floor(at/5)) steer(i<at?0:3)
  else msg.textContent='Pick a direction using the arrows below.'
}
document.addEventListener('keydown',e=>{
  const d=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key)
  if(id===2&&d>=0&&!won&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();steer(d)}
})
tabs.forEach((b,i)=>b.onclick=()=>openGame(i))
;[...el('arrows').children].forEach((b,i)=>b.onclick=()=>steer(i))
el('retry').onclick=()=>openGame(id,key,mode)
el('daily').onclick=()=>openGame(id)
el('new').onclick=()=>openGame(id,String(Date.now()),false)
el('share').onclick=async()=>{
  const text='Pocket Arcade · '+names[id]+' · '+(mode?key:'Practice')+' · '+moves+' moves. Can you beat it? '+location.origin+location.pathname+'?game='+id+'&board='+encodeURIComponent(key)
  try{await navigator.clipboard.writeText(text);el('share').textContent='Copied!'}
  catch{el('copy').hidden=false;el('copy').value=text;el('copy').select()}
}
const params=new URLSearchParams(location.search),seed=params.get('board')
const game=['0','1','2'].includes(params.get('game'))?Number(params.get('game')):0
if(seed&&/^(\d{13}|\d{4}-\d\d-\d\d)$/.test(seed))openGame(game,seed,seed===day())
else openGame(game)
