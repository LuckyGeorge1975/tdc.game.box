import {boards} from './boards.js'
import {dailyWords} from './words.js'
import {peers} from './puzzles.js'
function random(seed){
  let s=1
  for(const ch of seed)s=Math.imul(s,31)+ch.charCodeAt(0)
  return n=>{
    s=(Math.imul(s,1664525)+1013904223)>>>0
    return Math.floor(s/4294967296*n)
  }
}
function shuffle(a,r){
  for(let i=a.length-1;i>0;i--){
    const j=r(i+1)
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
const range=n=>Array.from({length:n},(_,i)=>i)
const cells=range(36)
const neighbors=cells.map(i=>cells.filter(j=>peers('sudoku',i,j)))
export function fill(board,r,solutions=[]){
  let at,choices
  for(const i of cells)if(!board[i]){
    const options=[1,2,3,4,5,6].filter(x=>!neighbors[i].some(j=>board[j]===x))
    if(!options.length)return solutions
    if(!choices||options.length<choices.length){at=i;choices=options}
  }
  if(!choices)solutions.push(board.slice())
  else for(const x of r?shuffle(choices,r):choices){
    board[at]=x
    fill(board,r,solutions)
    board[at]=0
    if(solutions.length>=(r?1:2))break
  }
  return solutions
}
const layouts=[]
function place(a){
  if(a.length===7)layouts.push(a)
  else for(let i=a.length*7;i<a.length*7+7;i++)
    if(!a.some(j=>peers('queens',i,j)))place([...a,i])
}
place([])
export function queensSolutions(regions){
  return layouts.filter(a=>new Set(a.map(i=>regions[i])).size===7)
}
export function generate(game,key,size=7){
  const r=random(game+key)
  if(game==='words'){
    const p=dailyWords(key,size)
    for(let i=0;i<32;i++){
      shuffle(p.letters,r)
      const ring=p.letters.join('').repeat(2)
      if(!p.words.some(w=>ring.includes(w)))break
    }
    return p
  }
  if(game==='sudoku'){
    const [given]=fill(Array(36).fill(0),r)
    for(const i of shuffle(cells.slice(),r)){
      const old=given[i]
      given[i]=0
      if(fill(given).length!==1)given[i]=old
      if(given.filter(Boolean).length===14)break
    }
    return {given}
  }
  if(size!==7){
    const pool=boards[size],board=pool[r(pool.length)]
    const colors=shuffle(range(size),r)
    const flip=r(2),turn=r(4)
    const regions=range(size*size).map(i=>{
      let x=i%size,y=Math.floor(i/size)
      if(flip)x=size-1-x
      for(let j=0;j<turn;j++)[x,y]=[size-1-y,x]
      return colors[parseInt(board[y*size+x],12)]
    })
    return {size,regions,given:Array(size*size).fill(0)}
  }
  // Grow connected regions from a legal placement, then verify uniqueness.
  for(;;){
    const regions=Array(49).fill(-1)
    const frontier=[]
    function claim(i,color){
      regions[i]=color
      for(const j of [i-7,i+7,i-1,i+1])
        if(regions[j]===-1&&Math.abs(i%7-j%7)<=1)frontier.push([j,color])
    }
    layouts[r(layouts.length)].forEach(claim)
    while(frontier.length){
      const [i,c]=frontier.splice(r(frontier.length),1)[0]
      if(regions[i]===-1)claim(i,c)
    }
    if(queensSolutions(regions).length===1)return {regions,given:Array(49).fill(0)}
  }
}
