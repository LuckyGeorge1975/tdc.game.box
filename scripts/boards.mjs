import {solutions} from '../public/solver.js'
const random=n=>Math.floor(Math.random()*n)
function build(n){
  const left=Array.from({length:n},(_,i)=>i),cols=[]
  while(left.length){
    const choices=left.filter(x=>!cols.length||Math.abs(x-cols.at(-1))>1)
    if(!choices.length)return
    const x=choices[random(choices.length)]
    cols.push(x);left.splice(left.indexOf(x),1)
  }
  const board=Array(n*n).fill(-1),frontier=[],sizes=Array(n).fill(0)
  const limit=cols.map(()=>Math.random()<0.78?1+random(4):n*n)
  function grow(i,c){
    board[i]=c;sizes[c]++
    for(const j of [i-1,i+1,i-n,i+n])if(board[j]===-1&&Math.abs(i%n-j%n)<=1)frontier.push([j,c])
  }
  cols.forEach((x,y)=>grow(y*n+x,y))
  while(frontier.length){
    const [i,c]=frontier.splice(random(frontier.length),1)[0]
    if(board[i]===-1&&sizes[c]<limit[c])grow(i,c)
  }
  if(sizes.filter(x=>x===1).length>3||board.includes(-1)||solutions(board).length!==1)return
  return board.map(x=>x.toString(12)).join('')
}
const result={}
for(const n of [5,6,8,9,10,11,12]){
  const set=new Set()
  for(let i=0;i<300000&&set.size<24;i++){
    const b=build(n)
    if(b)set.add(b)
  }
  console.error(n,set.size)
  result[n]=Array.from(set)
}
console.log('export const boards = '+JSON.stringify(result,null,2))
