// Search the most constrained remaining region first. Two solutions suffice to reject a board.
export function solutions(regions){
  const n=Math.sqrt(regions.length)
  const groups=Array.from({length:n},()=>[])
  regions.forEach((g,i)=>groups[g].push(i))
  const found=[],cols=Array(n).fill(-1)
  function visit(left,mask){
    if(!left.length){
      found.push(cols.map((x,y)=>y*n+x))
      return
    }
    let candidates,group
    for(const g of left){
      const free=groups[g].filter(i=>{
        const x=i%n,y=Math.floor(i/n)
        return cols[y]<0&&!(mask&(1<<x))&&
          [cols[y-1],cols[y+1]].every(c=>!(c>=0&&Math.abs(c-x)===1))
      })
      if(!free.length)return
      if(!candidates||free.length<candidates.length){candidates=free;group=g}
    }
    for(const i of candidates){
      const y=Math.floor(i/n)
      cols[y]=i%n
      visit(left.filter(g=>g!==group),mask|(1<<(i%n)))
      cols[y]=-1
      if(found.length>1)return
    }
  }
  visit(groups.map((_,i)=>i),0)
  return found
}
