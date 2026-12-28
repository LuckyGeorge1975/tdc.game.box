export const games = {queens:7, sudoku:6, words:0}
export function peers(game,a,b,n=games[game]){
  const x=a%n,y=Math.floor(a/n),u=b%n,v=Math.floor(b/n)
  return x===u || y===v || (game==='queens'
    ? Math.max(Math.abs(x-u),Math.abs(y-v))===1
    : Math.floor(x/3)===Math.floor(u/3)&&Math.floor(y/2)===Math.floor(v/2))
}

export function conflicts(game,regions,values){
  const bad=new Set()
  values.forEach((v,i)=>{
    if(v<=0)return
    for(let j=0;j<i;j++)if(v===values[j]&&(peers(game,i,j,Math.sqrt(values.length))||(game==='queens'&&regions[i]===regions[j]))){
      bad.add(i);bad.add(j)
    }
  })
  return bad
}
export function solved(game,p,v){
  if(game==='words')return Array.isArray(v)&&v.length===p.words.length&&p.words.every((w,i)=>w===v[i])
  const n=p.size||games[game]
  return Array.isArray(v)&&v.length===n*n&&v.every((x,i)=>Number.isInteger(x)&&
    (game==='queens'? x>=-1&&x<=1 : x>=1&&x<=6&&(!p.given[i]||x===p.given[i])))&&
    (game!=='queens'||v.filter(x=>x===1).length===n)&&!conflicts(game,p.regions,v).size
}

export function percent(hints=0){
  return [100,50,25][hints]??0
}
export function pointsFor(seconds,hints=0){
  return Math.floor(Math.max(500,1000-seconds)*percent(hints)/100)
}
