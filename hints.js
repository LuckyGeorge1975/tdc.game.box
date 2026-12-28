import {fill} from './generate.js'
import {solutions} from './solver.js'

// Return one correction or safe move, using the original puzzle even after a mistake.
export function boardHint(game,p,values,selected){
  if(game==='queens'){
    const [positions]=solutions(p.regions)
    const wrong=values.findIndex((v,i)=>v===1&&!positions.includes(i))
    if(wrong!==-1)return {index:wrong,value:-1}
    const index=positions.find(i=>values[i]!==1)
    if(index!=null)return {index,value:1}
  }else if(game==='sudoku'){
    const [answer]=fill(p.given.slice())
    const wrong=values.findIndex((v,i)=>v!==0&&v!==answer[i])
    const index=wrong!==-1?wrong:values[selected]===0?selected:values.indexOf(0)
    if(index!==-1)return {index,value:answer[index]}
  }
}

// Prefer intersections and never spend a hint on a letter that is already visible.
export function wordHint(p,values,revealed){
  const shown=new Set(revealed),counts=new Map()
  p.paths.forEach((path,i)=>path.forEach(([x,y])=>{
    const key=y*p.width+x
    if(values[i])shown.add(key)
    counts.set(key,(counts.get(key)||0)+1)
  }))
  return [...counts.keys()].filter(k=>!shown.has(k)).sort((a,b)=>counts.get(b)-counts.get(a))[0]
}
