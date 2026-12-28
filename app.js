import {boardHint,wordHint} from './hints.js'
import {slide,areas,flash,highlights,wordBoard} from './gestures.js'
import {crossword,levels,dailyWords} from './words.js'
import {generate} from './generate.js'
import {games,conflicts,solved,percent} from './puzzles.js'
const local=!document.documentElement.hasAttribute('data-server')
const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog')
const names={queens:'Queens',sudoku:'Mini Sudoku',words:'Kreuzworträtsel'}
const icons={
  arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
  trophy:'M6 4h12v5a6 6 0 0 1-12 0ZM6 6H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v5m-4 1h8',
  star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 9',erase:'M3 13 14 2l8 8-11 11H9Zm5-5 8 8M9 21h13',
  check:'M4 12l5 5L20 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  calendar:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18'
}
const icon=k=>`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const crown=`<svg viewBox="0 0 40 40" width="72%" height="72%" aria-hidden="true"><path fill="currentColor" d="M4 12l9 6 7-12 7 12 9-6-4 16H8Zm4 18h24v4H8Z"/><g fill="currentColor"><circle cx="4" cy="11" r="3"/><circle cx="36" cy="11" r="3"/><circle cx="20" cy="6" r="3"/></g></svg>`
function art(q){
  const tiles=q?['#9262eb','#fff6fe','#9262eb','#fff6fe','#9262eb','#fff6fe','#9262eb','#fff6fe','#9262eb']:['#fcfff9','#28ae91','#28ae91','#fcfff9']
  const s=q?43:62,n=q?3:2
  return `<svg class="art" aria-hidden="true" viewBox="0 0 220 210">
  <ellipse cx="112" cy="182" rx="76" ry="11" fill="#252041" opacity=".09"/>
  <g fill="${q?'#8f61ea':'#169b80'}"><path d="M29 36q2 15 14 16-12 2-14 16-2-14-14-16 12-1 14-16M191 121q1 10 10 12-9 1-10 12-2-11-11-12 9-2 11-12"/><circle cx="186" cy="41" r="4"/><circle cx="21" cy="144" r="3"/></g>
  <g transform="${q?'translate(22 106) rotate(-13) scale(1 .60) skewX(15)':'translate(62 28) rotate(13)'}">
  ${tiles.map((fill,i)=>`<g transform="translate(${i%n*s} ${Math.floor(i/n)*s})"><rect y="8" width="${s-2}" height="${s-2}" rx="9" fill="${q?'#6741b9':'#127668'}"/><rect width="${s-2}" height="${s-2}" rx="9" fill="${fill}" stroke="#ffffff70" stroke-width="2"/>${q?'':`<text x="30" y="46" text-anchor="middle" font-size="46" font-weight="900" fill="${i===0||i===3?'#19554c':'white'}">${[3,1,6,2][i]}</text>`}</g>`).join('')}</g>
  ${q?`<defs><linearGradient id="gold" x2=".37" y2="1"><stop stop-color="#fff68a"/><stop offset=".6" stop-color="#ffce39"/><stop offset="1" stop-color="#ff9e1d"/></linearGradient></defs>
  <g transform="rotate(-10 110 86)" stroke="#ae591b" stroke-width="3.5" stroke-linejoin="round">
  <path fill="url(#gold)" d="M52 56 85 77 110 32 135 77 168 56 154 126Q110 140 66 126Z"/>
  <path fill="#ed881a" stroke="none" d="M60 69 83 117 67 114ZM158 74 148 116 127 119Z"/>
  <rect x="64" y="112" width="92" height="19" rx="9" fill="url(#gold)"/>
  <path fill="#fff394" stroke="none" d="M70 115h74l-70 5Z"/>
  <path fill="#9155dc" d="M110 76l11 14-11 14-11-14Z"/>
  ${[[52,56],[110,32],[168,56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="url(#gold)"/><circle cx="${x-3}" cy="${y-3}" r="3" stroke="none" fill="#fff9ce"/>`).join('')}</g>`:''}</svg>`
}
const settings={queens:true,sudoku:true,size:9}
try{Object.assign(settings,JSON.parse(localStorage.getItem('tdc.preferences')))}catch{}
function saveSettings(){
  try{localStorage.setItem('tdc.preferences',JSON.stringify(settings))}catch{}
}
function preferences(){
  popup(`<h2>Einstellungen</h2>${['queens','sudoku'].map(k=>`<fieldset><legend>${names[k]}</legend>
  <label><input type="checkbox" id="pref-${k}" ${settings[k]?'checked':''}> Randanimation</label>
  <p>${k==='queens'?'Nur vollständige Farbgebiete mit einer Krone und Kreuzen in allen übrigen Feldern leuchten kurz auf.':'Bei vollständigen Zeilen, Spalten und Blöcken.'}</p></fieldset>`).join('')}
  <form method="dialog"><button class="primary">Fertig</button></form>`)
  for(const k of ['queens','sudoku'])$('#pref-'+k).onchange=e=>{settings[k]=e.target.checked;saveSettings()}
}
function sizes(){
  popup(`<h2>Queens üben</h2><p>Wähle die Größe für eine Runde ohne Wertung. Das Tagesrätsel bleibt bei 7 × 7.</p>
    <div class="sizes">${Array.from({length:8},(_,i)=>`<button data-size="${i+5}" class="${settings.size===i+5?'active':''}">${i+5} × ${i+5}</button>`).join('')}</div>
    <form method="dialog"><button class="primary">Schließen</button></form>`)
  dialog.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{
    settings.size=+b.dataset.size;saveSettings();dialog.close();start('queens',settings.size)
  })
}
const wordArt=`<svg class="art" viewBox="0 0 220 210" aria-hidden="true">
<ellipse cx="110" cy="183" rx="66" ry="9" fill="#b6723825"/>
<g transform="rotate(-10 110 100)">${['A','H','A','A','N','E'].map((l,i)=>{
  const x=i<3?30+i*53:83,y=[59,59,59,6,112,165][i]*.89
  return `<g transform="translate(${x} ${y})"><rect y="6" width="49" height="43" rx="9" fill="#c27036"/><rect width="49" height="43" rx="9" fill="${i===1?'#e88133':'#fffaf1'}"/><text x="24" y="33" text-anchor="middle" fill="${i===1?'white':'#834324'}" font-size="31" font-weight="bold">${l}</text></g>`
}).join('')}</g></svg>`
let groups,completed
let puzzle,state,period='daily',game,values,selected,historyList,timer,offset,practice,busy=false,toast
const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
function error(msg){
  const el=$('[role=alert]')
  ;(dialog.open?dialog:document.body).append(el)
  el.textContent=msg;el.hidden=false;clearTimeout(toast);toast=setTimeout(()=>el.hidden=true,4000)
}
async function request(action='state',data){
  try{
    let result
    if(local)result=(await import('./local.js')).localRequest(action,data)
    else{
      const res=await fetch('/api/'+action,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
      result=await res.json()
    }
    if(result.error){error(result.error);return false}
    state=result;offset=state.now-Date.now()
    $('#score').innerHTML=icon('star')+(state.all.find(r=>r.me)?.score||0)+' Pkt.'
    $('#profile').innerHTML=icon('user')
    return true
  }catch{error(local?'Bitte Browserspeicher für die Game Box erlauben.':'Verbindung fehlgeschlagen. Bitte erneut versuchen.');return false}
}
function popup(html){
  document.body.append($('[role=alert]'))
  dialog.innerHTML=html
  dialog.showModal()
}
function wordLevels(){
  popup(`<h2>Kreuzworträtsel üben</h2><p>Wähle deine Startstufe. Nach jeder Runde kannst du direkt zur nächsten Stufe wechseln.</p>
    <div class="levels">${levels.map((name,i)=>`<button data-level="${i+1}"><b>${name}</b><span>${i+5} Buchstaben · ${3+2*i} Wörter</span></button>`).join('')}</div>
    <form method="dialog" class="row"><button id="example">Beispiel · AHANE</button><button>Schließen</button></form>`)
  dialog.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{
    dialog.close();start('words',+b.dataset.level)
  })
  $('#example').onclick=e=>{e.preventDefault();dialog.close();start('words','example')}
}
function lobby(){
  game=null;clearInterval(timer)
  const date=new Date(state.day+'T12:00:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})
  main.innerHTML=`<section class="heading"><button id="settings" aria-label="Einstellungen"><svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="white" stroke-width="2"><path d="M2 6h20M2 12h20M2 18h20"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg><span>Einstellungen</span></button><div>${icon('calendar')}${date}</div><h1>Deine Tagesrätsel</h1></section>
  <div class="cards">${Object.keys(names).map(k=>{
    const run=state.runs[k],q=k==='queens'
    return `<div class="slot"><button class="card ${k}" data-game="${k}">${k==='words'?wordArt:art(q)}<small>${k==='words'?dailyWords(state.day).words.length+' Wörter':q?'7 × 7':'6 × 6'}</small><strong>${names[k]}</strong>
    <span>${run?.points!=null?'+'+run.points+' Punkte · '+time(run.seconds):q?'Setze 7 Kronen.':k==='words'?'Verbinde die Buchstaben.':'Fülle alle Felder.'}</span>
    <b>${run?.points!=null?'Üben':run?'Weiter':'Spielen'} ${icon('arrow')}</b></button>${q?'<button class="extra" id="sizes">Üben · 5×5 bis 12×12</button>':k==='words'?'<button class="extra" id="levels">Üben · 4 Stufen</button>':''}</div>`
  }).join('')}</div>
  <section class="ranking"><div class="row"><h2>${icon('trophy')}${local?'Punkte':'Rangliste'}</h2><div class="tabs"><button id="daily">Heute</button><button id="all">Gesamt</button></div></div>
  ${local?'<p class="labels">Deine Punkte sind nur in diesem Browser gespeichert.</p>':''}<div id="list"></div></section><button class="help" id="rules">${icon('info')}Wie funktioniert die Wertung?</button>`
  $('#settings').onclick=preferences
  $('#sizes').onclick=sizes
  $('#levels').onclick=wordLevels
  document.querySelectorAll('.card').forEach(b=>b.onclick=()=>b.dataset.game==='words'&&state.runs.words?.points!=null?wordLevels():start(b.dataset.game))
  for(const key of ['daily','all'])$('#'+key).onclick=()=>{period=key;rank()}
  rank()
  $('#rules').onclick=()=>popup(`<h2>Punkte & Rangliste</h2><p>Jedes Tagesrätsel startet mit 1.000 Punkten. Pro Sekunde geht ein Punkt ab, mindestens 500 bleiben vor Tippabzügen. Die Zeit läuft auch beim Verlassen weiter.</p><p>Nach dem ersten Tipp erhältst du 50 % deiner Punkte, nach dem zweiten 25 %. Ab dem dritten Tipp gibt es für dieses Rätsel 0 Punkte. Die Anzahl bleibt auch nach dem Zurücknehmen erhalten.</p><p>Nur der erste Abschluss zählt. Danach kannst du neue Rätsel ohne Wertung üben. Alle drei Spiele zusammen ergeben bis zu 3.000 Punkte am Tag. Die Gesamtwertung addiert alle Tage. Bei Gleichstand teilt ihr euch den Platz.</p><p>Neue Rätsel täglich um Mitternacht (Berlin).</p><form method="dialog"><button class="primary">Verstanden</button></form>`)
}
function rank(){
  for(const k of ['daily','all'])$('#'+k).classList.toggle('active',k===period)
  if(local){
    const r=state[period][0]
    $('#list').innerHTML=`<div class="row mine" style="padding:12px"><b>${r.name}</b><span>${r.count} gelöst</span><b>${r.score} Pkt.</b></div>`
    return
  }
  const rows=state[period].slice()
  if(!rows.some(r=>r.me))rows.push({name:state.name,me:true,count:0,score:0,place:'–'})
  $('#list').innerHTML=`<div class="entry labels"><span>Platz</span><span>Spieler</span><span>Gelöst</span><span>Punkte</span></div>`+rows.map(r=>`<div class="entry ${r.me?'mine':''}"><b>${r.place}</b><div><i>${r.name[0].toUpperCase()}</i>${r.name}${r.me?'<small>Du</small>':''}</div><span>${r.count}</span><b>${r.score}</b></div>`).join('')
}
const key=()=>[state.id,state.day,game].join('-')
const elapsed=()=>Math.max(0,Math.floor((Date.now()+offset-state.runs[game].started)/1000))
async function start(k,mode){
  if(busy)return
  busy=true
  const ok=mode||await request('start',{day:state.day,game:k})
  busy=false
  if(!ok)return
  revealed=[];practiceHints=0
  game=k;practice=!!mode||state.runs[k].points!=null
  const q=k==='queens',n=q&&mode?mode:games[k]
  let p
  if(!practice)p=state.puzzles[k]
  else if(mode==='example')p=crossword(0)
  else{
    const size=k==='words'?mode:n
    for(let i=0;i<8;i++){
      p=generate(k,String(Math.random()),size)
      if(JSON.stringify(p.regions||p.words||p.given)!==JSON.stringify(puzzle?.regions||puzzle?.words||puzzle?.given))break
    }
  }
  puzzle=p
  historyList=[];selected=null
  values=p.given.slice()
  try{if(!practice){const saved=JSON.parse(localStorage.getItem(key()));if(Array.isArray(saved)&&saved.length===values.length&&saved.every((v,i)=>k==='words'?v===''||v===p.words[i]:Number.isInteger(v)))values=saved}}catch{}
  main.innerHTML=`<section class="play ${game}"><div class="row"><button id="leave" aria-label="Zurück">${icon('back')}</button><h2>${names[k]}</h2><b id="timer"></b></div>
    <div id="bodyGame"><p>${q?'Eine Krone pro Zeile, Spalte und Farbe. Kronen dürfen sich auch diagonal nicht berühren.':'Die Zahlen 1 bis 6 müssen in jeder Zeile, Spalte und jedem 2 × 3-Block genau einmal vorkommen.'}</p>
    <div id="grid" style="--n:${n}"></div>
    ${q?'<p class="hint">Wischen setzt Kreuze · Tippen → × → Krone → leer</p>':'<div id="digits">'+[1,2,3,4,5,6].map(x=>'<button>'+x+'</button>').join('')+'</div>'}
    <div class="controls"><button id="undo">${icon('undo')}Zurücknehmen</button><button id="erase">${icon('erase')}${q?'Kreuze löschen':'Löschen'}</button></div><div id="status" aria-live="polite"></div></div></section>`
  $('#leave').onclick=goHome
  function tick(){$('#timer').innerHTML=practice?'Übung':icon('clock')+time(elapsed())}
  tick();timer=setInterval(tick,500);window.scrollTo(0,0)
  if(k==='words'){
    if(!practice)try{
      const saved=JSON.parse(localStorage.getItem(key()+'-letters'))
      if(Array.isArray(saved))revealed=saved.filter(Number.isInteger)
    }catch{}
    refreshLetters=wordBoard($('#bodyGame'),p,values,()=>{
      saveBoard()
      updateHint()
      if(solved(game,p,values))finish()
    },revealed)
    addHint()
    if(solved(game,p,values))finish()
    return
  }
  addHint()
  completed=null
  groups=areas(n,p.regions)
  const colors=['#c7aeff','#ffcd88','#84dbcc','#ffaab9','#94c7ff','#f9ed89','#d4eaa7','#e3b295','#ec99e9','#bfc4da','#50b8dc','#b5de55']
  values.forEach((v,i)=>{
    const b=document.createElement('button')
    b.className='cell';b.dataset.index=i
    if(q)b.style.background=colors[p.regions[i]]
    if(i%n&& (q?p.regions[i]!==p.regions[i-1]:i%3===0))b.style.borderLeft='2px solid #25213a'
    if(i>=n&&(q?p.regions[i]!==p.regions[i-n]:i%12<n))b.style.borderTop='2px solid #25213a'
    b.onclick=e=>{
      if(busy||(q&&e.detail!==0))return
      selected=i
      if(q)edit(values[i]===0?-1:values[i]===-1?1:0)
      else draw()
    }
    $('#grid').append(b)
  })
  document.querySelectorAll('#digits button').forEach(b=>b.onclick=()=>edit(+b.textContent))
  $('#undo').onclick=()=>{if(!busy&&historyList.length){values=historyList.pop();draw()}}
  $('#erase').onclick=()=>{
    if(!q)return edit(0)
    if(!busy&&values.includes(-1)){historyList.push(values);values=values.map(v=>Math.max(0,v));draw()}
  }
  if(q){
    let first,drag,changed
    function mark(i){
      if(values[i]!==0)return
      if(!changed)historyList.push(values.slice())
      changed=true;values[i]=-1
      const cell=$('#grid').children[i]
      cell.textContent='×'
    }
    slide($('#grid'),'.cell',i=>{
      if(busy||dialog.open)return false
      first=i;drag=false;changed=false
    },i=>{
      if(!drag&&i!==first){drag=true;mark(first)}
      if(drag)mark(i)
    },cancel=>{
      if(cancel&&changed)values=historyList.pop()
      if(drag)draw()
      else if(!cancel){selected=first;edit(values[first]===0?-1:values[first]===-1?1:0)}
    })
  }
  draw()
}
function edit(x){
  if(busy||selected===null||puzzle.given[selected]||values[selected]===x)return
  historyList.push(values.slice())
  values[selected]=x
  draw()
}
let revealed,refreshLetters,practiceHints
const usedHints=()=>practice?practiceHints:(state.runs[game].hints??0)
function addHint(){
  $('.controls').insertAdjacentHTML('beforeend','<button id="hint"></button>')
  $('#hint').onclick=askHint
  updateHint()
}
function updateHint(){
  const count=usedHints()
  $('#hint').innerHTML='Tipp<small>'+(practice?'Übung':'→ '+percent(count+1)+' %')+'</small>'
  $('#hint').disabled=solved(game,puzzle,values)||(game==='words'&&wordHint(puzzle,values,revealed)==null)
}
function askHint(){
  if(busy)return
  const hint=game==='words'?wordHint(puzzle,values,revealed):boardHint(game,puzzle,values,selected)
  if(hint==null)return
  const count=usedHints()
  const description=game==='words'?'Ein verdeckter Buchstabe wird aufgedeckt.':
    game==='queens'?(hint.value===1?'Eine Krone wird richtig gesetzt.':'Eine falsch gesetzte Krone wird durch ein Kreuz ersetzt.'):
    values[hint.index]?'Eine falsche Zahl wird korrigiert.':'Eine passende Zahl wird eingesetzt.'
  if(practice||count>=3)return applyHint(hint,count)
  popup(`<h2>Tipp ${count+1}</h2><p>${description}</p>
    <p>${count===2?'Für dieses Tagesrätsel erhältst du danach <b>0 Punkte</b>.':'Danach erhältst du <b>'+percent(count+1)+' %</b> der erspielten Punkte.'} Der Abzug bleibt auch beim Zurücknehmen bestehen.</p>
    <form method="dialog" class="row"><button>Abbrechen</button><button type="button" class="primary" id="accept">Tipp nutzen</button></form>`)
  $('#accept').onclick=()=>{dialog.close();applyHint(hint,count)}
}
async function applyHint(hint,count){
  if(busy)return
  if(practice)practiceHints++
  else{
    busy=true
    main.inert=true
    const ok=await request('hint',{day:state.day,game,expected:count})
    main.inert=false
    busy=false
    if(!ok)return
  }
  if(game==='words'){
    revealed.push(hint)
    if(!practice)try{localStorage.setItem(key()+'-letters',JSON.stringify(revealed))}catch{}
    refreshLetters()
    updateHint()
  }else{
    selected=hint.index
    edit(hint.value)
    const cell=$('#grid').children[hint.index]
    cell.classList.add('hinted')
    setTimeout(()=>cell.classList.remove('hinted'),2000)
  }
}
function saveBoard(){
  if(!practice)try{localStorage.setItem(key(),JSON.stringify(values))}catch{}
}
function draw(){
  const q=game==='queens',p=puzzle,bad=conflicts(game,p.regions,values),n=p.size||games[game]
  saveBoard()
  updateHint()
  const next=groups.map(group=>{
    if(group.some(i=>bad.has(i)||values[i]===0))return false
    return !q||group.some(i=>values[i]===1)
  })
  let flashed=false
  if(completed&&settings[game]&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const i of highlights(completed,next,n,q)){
      flash($('#grid'),groups[i],n,q&&i>=2*n)
      flashed=true
    }
  }
  completed=next
  document.querySelectorAll('.cell').forEach((b,i)=>{
    const v=values[i]
    b.innerHTML=q?(v===1?crown:v?'×':''):v||''
    b.classList.toggle('given',!!p.given[i])
    b.classList.toggle('selected',!q&&i===selected)
    b.classList.toggle('bad',bad.has(i))
    b.setAttribute('aria-label',`Zeile ${Math.floor(i/n)+1}, Spalte ${i%n+1}, ${q?'Region '+(p.regions[i]+1)+', '+(v===1?'Krone':v?'Kreuz':'leer'):v||'leer'}`)
  })
  $('#undo').disabled=!historyList.length
  $('#erase').disabled=q?!values.includes(-1):!values[selected]||!!p.given[selected]
  $('#status').textContent=bad.size?'Die rot markierten Felder widersprechen sich.':''
  if(solved(game,p,values))finish(flashed)
}
async function finish(flashed=false){
  if(busy)return
  busy=true
  const ok=practice||await request('finish',{day:state.day,game,values})
  if(flashed===true)await new Promise(resolve=>setTimeout(resolve,game==='queens'?330:480))
  busy=false
  if(!ok){
    $('#status').innerHTML='<button class="primary">Erneut senden</button>'
    $('#status button').onclick=finish
    return
  }
  clearInterval(timer)
  const run=state.runs[game]
  const next=game==='words'?Math.min(puzzle.level+1,levels.length):game==='queens'?puzzle.size||7:'practice'
  const note=game==='words'?'Weiter mit '+levels[next-1]+' · '+(2*next+1)+' Wörter':'Das nächste Rätsel ist eine Übungsrunde.'
  popup(`<h2>${icon('trophy')}Geschafft!</h2><p>${practice?'Übungsrunde gelöst.':names[game]+' in '+time(run.seconds)+' gelöst. Du erhältst <b>'+run.points+' Punkte</b>.'+(run.hints?' ('+run.hints+' '+(run.hints===1?'Tipp':'Tipps')+' · '+percent(run.hints)+' %)':'')}</p>
    <p>${note} <br>Deine Tageswertung bleibt erhalten.</p>
    <form method="dialog" class="win"><button class="primary" value="next">Nächstes Spiel ${icon('arrow')}</button><button value="menu">Hauptmenü</button></form>`)
  dialog.returnValue=''
  dialog.onclose=()=>{
    dialog.onclose=null
    if(dialog.returnValue==='next')start(game,next)
    else lobby()
  }
}
document.addEventListener('keydown',e=>{
  if(game!=='sudoku'||dialog.open)return
  if(/^[1-6]$/.test(e.key))edit(+e.key)
  if(['Delete','Backspace'].includes(e.key))edit(0)
})
async function goHome(){
  if(busy)return
  busy=true
  clearInterval(timer)
  await request()
  busy=false
  if(state)lobby()
}
$('#home').onclick=goHome
$('#score').onclick=async()=>{if(busy)return;period='all';await goHome();$('.ranking')?.scrollIntoView()}
$('#profile').onclick=()=>{
  if(!state||busy)return
  popup(`<h2>Dein Profil</h2><form><label>${local?'Spielername':'Öffentlicher Spielername'}<input required minlength="2" maxlength="18" value="${state.name}"></label>
  <p>${local?'Wenn du die Websitedaten löschst, gehen deine Punkte verloren.':'Deine Punkte sind mit dem Cookie in diesem Browser verbunden. Wenn du es löschst, verlierst du den Zugriff auf dein Profil.'}</p>
  <div class="row"><button type="button">Abbrechen</button><button class="primary">Speichern</button></div></form>`)
  $('dialog button').onclick=()=>dialog.close()
  $('dialog form').onsubmit=async e=>{
    e.preventDefault()
    const old=state.day
    if(await request('name',{name:$('input').value})){
      dialog.close()
      if(!game||state.day!==old)lobby()
    }
  }
}
goHome()
