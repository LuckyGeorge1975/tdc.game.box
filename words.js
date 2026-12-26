const pairs=[
  'AHA AHNE','SEE ESEL','TOR BROT','EIS REISE','HUT HAUT','ROT ORT','TEE ENTE','AST GAST',
  'ARM RAHM','HOF FLOH','OHR ROHR','RAT KART','TAL BLATT','ECK HECKE','HAI HAIN',
  'RAD DRAHT','WEG ZWEIG','REH EHRE','EIN BIENE','TAU AUTO','HENNE ENTE','ROSE SORTE',
  'MAUS SAUM','KERN ANKER','SAND HAND','MOND DOM','BALL LAUB','GELD IGEL','BROT BOOT',
  'NEST STERN','FELD FELS','KORB BROT','FISCH SCHIFF','EULE KEULE','APFEL PFAU','SALZ GLAS',
  'PLAN LAMPE','STERN ERNST','KLEE SEE','DACH HAND','LEBEN NEBEL','NASE HASE','RAD ADER'
]
export function crossword(index){
  const words=pairs[index%pairs.length].split(' ')
  const [a,b]=words
  let x,y,best=Infinity
  for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){
    const d=Math.abs(2*i+1-a.length)+Math.abs(2*j+1-b.length)
    if(a[i]===b[j]&&d<best){best=d;x=i;y=j}
  }
  const letters=[...a]
  for(const c of new Set(b)){
    const count=s=>[...s].filter(ch=>ch===c).length
    for(let i=count(a);i<count(b);i++)letters.push(c)
  }
  return {words,letters,x,y,given:['','']}
}
export function dailyWords(key){
  const date=Date.parse(key+'T00:00:00Z')
  return crossword(Number.isFinite(date)?Math.floor(date/86400000):Math.floor(Number(key)*pairs.length))
}
