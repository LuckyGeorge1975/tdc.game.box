// Rebalance connected, unique layouts offline. Pass a size to build only that pool.
import {boards} from '../public/boards.js'
import {solutions} from '../public/solver.js'

function balance(n,source,seed){
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const cells=[...source].map(c=>parseInt(c,12))
  const size=Array(n).fill(0)
  for(const c of cells)size[c]++
  const neighbors=cells.map((_,i)=>[i-1,i+1,i-n,i+n].filter(j=>
    j>=0&&j<n*n&&Math.abs(i%n-j%n)<=1))
  const edges=neighbors.flatMap((list,i)=>list.map(j=>[i,j]))
  const min=Math.ceil(n/2),max=Math.floor(n*1.5)
  const penalty=s=>(s-n)**2+5*Math.max(0,min-s,s-max)**2
  let best=Infinity,layout
  const steps=n<=7?1200:600
  for(let k=0;k<steps;k++){
    const [i,j]=edges[Math.floor(random()*edges.length)]
    const a=cells[i],b=cells[j]
    if(a===b||size[a]===1)continue
    // Prefer comparable sizes and short borders, allowing temporary setbacks.
    const border=neighbors[i].reduce((d,v)=>d+(cells[v]===a)-(cells[v]===b),0)
    const delta=penalty(size[a]-1)+penalty(size[b]+1)-penalty(size[a])-penalty(size[b])+border
    const temperature=1+12*(1-k/steps)
    if(delta>0&&random()>Math.exp(-delta/temperature))continue
    cells[i]=b
    const seen=new Set([cells.indexOf(a)])
    for(const u of seen)for(const v of neighbors[u])if(cells[v]===a)seen.add(v)
    // A transfer can move the crowns, but it must preserve uniqueness.
    if(seen.size!==size[a]-1||solutions(cells).length!==1){cells[i]=a;continue}
    size[a]--;size[b]++
    const score=size.reduce((s,x)=>s+penalty(x),0)
    if(score<best&&size.every(x=>x>=min&&x<=max)){
      best=score
      layout=cells.map(c=>c.toString(12)).join('')
    }
  }
  return layout
}

const result={}
for(const n of process.argv[2]?[Number(process.argv[2])]:Object.keys(boards).map(Number)){
  const pool=new Set(),answers=new Set()
  const target=n===7?128:24
  for(let i=0;i<target*12&&pool.size<target;i++){
    const source=boards[n][i%boards[n].length]
    const layout=balance(n,source,n*10000+i)
    if(!layout)continue
    const answer=solutions([...layout].map(c=>parseInt(c,12)))[0].join(',')
    if(answers.has(answer)&&i<target)continue
    pool.add(layout)
    answers.add(answer)
  }
  if(pool.size<target)throw Error('Insufficient layouts for '+n)
  console.error(n,pool.size,answers.size)
  result[n]=[...pool]
}
console.log('export const boards = '+JSON.stringify(result,null,2))
