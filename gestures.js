import {levels} from './words.js'
// Interpolate between touch samples so fast swipes also hit intermediate tiles.
export function slide(area,selector,onStart,onVisit,onEnd,hitTest){
  let active,last
  function move(e){
    if(active!==e.pointerId)return
    const dx=e.clientX-last.x,dy=e.clientY-last.y
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6))
    for(let i=1;i<=steps;i++){
      const x=last.x+dx*i/steps,y=last.y+dy*i/steps
      const target=hitTest?hitTest(x,y):document.elementFromPoint(x,y)?.closest(selector)
      if(target&&area.contains(target))onVisit(+target.dataset.index)
    }
    last={x:e.clientX,y:e.clientY}
  }
  area.onpointerdown=e=>{
    const target=e.target.closest(selector)
    if(!target||active!=null||e.button!==0||onStart(+target.dataset.index)===false)return
    active=e.pointerId
    area.setPointerCapture(active)
    last={x:e.clientX,y:e.clientY}
  }
  area.onpointermove=move
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{
    if(active!==e.pointerId)return
    if(e.type==='pointerup')move(e)
    active=null
    onEnd(e.type!=='pointerup')
  }
}

export function areas(n,regions){
  const groups=Array.from({length:3*n},()=>[])
  for(let i=0;i<n*n;i++){
    const x=i%n,y=Math.floor(i/n)
    groups[y].push(i)
    groups[n+x].push(i)
    groups[2*n+(regions?regions[i]:2*Math.floor(y/2)+Math.floor(x/3))].push(i)
  }
  return groups
}
export function highlights(previous,next,n,queens){
  return next.flatMap((v,i)=>v&&!previous[i]&&(!queens||i>=2*n)?[i]:[])
}

export function flash(grid,tiles,n,glow){
  if(glow)for(const i of tiles){
    grid.children[i].animate([
      {filter:'none'},
      {filter:'brightness(1.09) saturate(1.14)',offset:0.38},
      {filter:'none'}
    ],{duration:420})
  }
  let d=''
  for(const i of tiles){
    const x=i%n,y=Math.floor(i/n)
    if(!tiles.includes(i-n))d+='M'+x+' '+y+'h1'
    if(!tiles.includes(i+n))d+='M'+x+' '+(y+1)+'h1'
    if(!x||!tiles.includes(i-1))d+='M'+x+' '+y+'v1'
    if(x===n-1||!tiles.includes(i+1))d+='M'+(x+1)+' '+y+'v1'
  }
  grid.insertAdjacentHTML('beforeend',`<svg class="flash${glow?' region-flash':''}" aria-hidden="true" viewBox="0 0 ${n} ${n}"><path d="${d}" stroke="white" stroke-width="8"/><path d="${d}" stroke="#087253" stroke-width="4"/></svg>`)
  const svg=grid.lastElementChild
  setTimeout(()=>svg.remove(),650)
}

export function wordBoard(container,p,values,done,revealed){
  const count=p.words.length
  container.innerHTML=`<div class="word-info"><strong>${p.level?levels[p.level-1]:'Beispiel'}</strong><span id="progress"></span></div>
    <div id="cross" style="--width:${p.width};--height:${p.height}"></div><div id="guess" aria-live="polite"></div>
    <div id="wheel"><svg viewBox="0 0 100 100"><polyline fill="none" stroke="#ef9846" stroke-width="4"/></svg></div>
    <div class="controls"><button id="resetWord">Verwerfen</button><button id="submitWord">Prüfen</button></div><div id="status"></div>`
  const get=id=>container.querySelector('#'+id)
  const wheel=get('wheel'),cross=get('cross'),guess=get('guess')
  function reveal(){
    get('progress').textContent=values.filter(Boolean).length+' von '+count+' Wörtern'
    const cells=new Map()
    p.paths.forEach((path,i)=>path.forEach(([x,y],j)=>{
      const key=y*p.width+x
      const hint=revealed.includes(key)
      if(!cells.has(key)||values[i])cells.set(key,{x,y,ch:values[i][j]||(hint?p.words[i][j]:''),hint:hint&&!values[i]})
    }))
    cross.innerHTML=Array.from(cells.values(),({x,y,ch,hint})=>
      `<b class="${hint?'clue':ch?'found':''}" style="grid-area:${y+1}/${x+1}">${ch}</b>`).join('')
  }
  const points=p.letters.map((letter,i)=>{
    const angle=2*Math.PI*i/p.letters.length
    const x=50+36*Math.sin(angle),y=50-36*Math.cos(angle)
    wheel.insertAdjacentHTML('beforeend',`<button data-index="${i}" style="left:${x}%;top:${y}%">${letter}</button>`)
    return [x,y]
  })
  let path=[],start,drag
  const word=()=>path.map(i=>p.letters[i]).join('')
  function render(message){
    guess.textContent=message||word()||'Ziehe von Buchstabe zu Buchstabe'
    wheel.querySelector('polyline').setAttribute('points',path.map(i=>points[i].join(',')).join(' '))
    wheel.querySelectorAll('button').forEach((el,i)=>el.classList.toggle('picked',path.includes(i)))
    get('submitWord').disabled=get('resetWord').disabled=!path.length
  }
  function visit(i){
    if(path.at(-2)===i)path.pop()
    else if(!path.includes(i))path.push(i)
    render()
  }
  function submit(){
    const w=word(),idx=p.words.indexOf(w)
    path=[]
    if(idx<0)return render('Versuch es noch einmal.')
    if(values[idx])return render('Schon gefunden!')
    values[idx]=w
    reveal();render(w+' ✓');done()
  }
  // A chord between two keys can graze a third. Use round inner targets during a drag.
  const keys=wheel.querySelectorAll('button')
  let bounds
  function letterAt(x,y){
    const u=(x-bounds.left)*100/bounds.width,v=(y-bounds.top)*100/bounds.height
    const radius=points.length===8?9:11.5
    return keys[points.findIndex(([a,b])=>Math.hypot(u-a,v-b)<=radius)]
  }
  slide(wheel,'button',i=>{
    start=i;drag=false;bounds=wheel.getBoundingClientRect()
  },i=>{
    if(!drag&&i!==start){drag=true;path=[start]}
    if(drag)visit(i)
  },cancel=>{
    if(cancel){path=[];render()}
    else if(drag)submit()
    else visit(start)
  },letterAt)
  wheel.onclick=e=>{if(e.detail===0&&e.target.matches('button'))visit(+e.target.dataset.index)}
  get('resetWord').onclick=()=>{path=[];render()}
  get('submitWord').onclick=submit
  reveal();render()
  return ()=>{path=[];reveal();render('Ein Buchstabe ist aufgedeckt.')}
}
