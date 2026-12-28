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
export {solutions as queensSolutions} from './solver.js'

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
  // Cycle through every layout before repeating a daily board.
  const pool=boards[size]
  const day=/^\d{4}-\d{2}-\d{2}$/.test(key)?Date.parse(key)/86400000:null
  const board=pool[day===null?r(pool.length):((day%pool.length)+pool.length)%pool.length]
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
