import test from 'node:test'
import assert from 'node:assert/strict'
import {generate,fill,queensSolutions} from './public/generate.js'
import {solved,conflicts} from './public/puzzles.js'

test('daily games are reproducible and uniquely solvable',()=>{
  for(let day=1;day<=20;day++){
    const q=generate('queens',day),s=generate('sudoku',day)
    assert.deepEqual(generate('queens',day),q)
    assert.deepEqual(generate('sudoku',day),s)
    const layouts=queensSolutions(q.regions)
    assert.equal(layouts.length,1)
    assert.ok(solved('queens',q,q.given.map((_,i)=>layouts[0].includes(i)?1:-1)))
    const answers=fill(s.given)
    assert.equal(answers.length,1)
    assert.ok(solved('sudoku',s,answers[0]))
    assert.ok(!solved('sudoku',s,answers[0].map(v=>7-v)))
    assert.ok(!solved('queens',q,q.given))
  }
})
test('diagonal contact and duplicate regions conflict',()=>{
  const regions=Array.from({length:49},(_,i)=>i)
  const v=Array(49).fill(0)
  v[0]=v[8]=1
  assert.equal(conflicts('queens',regions,v).size,2)
  v[8]=0;v[16]=1
  assert.equal(conflicts('queens',regions,v).size,0)
  regions[16]=0
  assert.equal(conflicts('queens',regions,v).size,2)
})

test('ranking rejects invalid solutions and counts the first finish once',async t=>{
  process.env.DB_FILE=':memory:'
  process.env.PORT='0'
  const {server}=await import('./server.js')
  t.after(()=>server.close())
  if(!server.listening)await new Promise(resolve=>server.once('listening',resolve))
  const url='http://127.0.0.1:'+server.address().port+'/api/'
  const res=await fetch(url+'state')
  const cookie=res.headers.get('set-cookie').split(';')[0]
  const {day,puzzles}=await res.json()
  assert.deepEqual(puzzles,{})
  async function send(action,values){
    const response=await fetch(url+action,{method:'POST',headers:{cookie,'content-type':'application/json'},
      body:JSON.stringify({day,game:'sudoku',values})})
    return response.json()
  }
  const start=await send('start')
  assert.ok((await send('finish',[])).error)
  const [values]=fill(start.puzzles.sudoku.given)
  const result=await send('finish',values)
  assert.equal(result.daily[0].count,1)
  assert.equal(result.all[0].score,1000-result.runs.sudoku.seconds)
  assert.deepEqual((await send('finish',values)).all,result.all)
  const other=await (await fetch(url+'state')).json()
  assert.equal(other.all[0].me,0)
  assert.equal(other.all[0].score,result.all[0].score)
})

import {localRequest} from './public/local.js'
test('Pages persists scores locally and ignores duplicate submissions',()=>{
  const storage={getItem(){return this.value??null},setItem(_,v){this.value=v}}
  const {day,puzzles}=localRequest('state',{},storage)
  const data={day,game:'sudoku',values:fill(puzzles.sudoku.given)[0]}
  localRequest('start',data,storage)
  const first=localRequest('finish',data,storage)
  localRequest('finish',data,storage)
  const next=localRequest('state',{},storage)
  assert.equal(next.daily[0].count,1)
  assert.deepEqual(next.all,first.all)
  assert.ok(next.all[0].score>=500)
})

import {boards} from './public/boards.js'
import {solutions} from './scripts/solver.js'
import {crossword} from './public/words.js'
import {areas} from './public/gestures.js'

test('all Queens sizes have connected regions and a unique solution',()=>{
  for(let n=5;n<=12;n++){
    const generated=generate('queens','test',n)
    for(const regions of [generated.regions,...(boards[n]||[]).map(b=>[...b].map(c=>parseInt(c,12)))]){
      const answers=solutions(regions)
      assert.equal(answers.length,1)
      assert.ok(solved('queens',{regions,size:n},regions.map((_,i)=>Number(answers[0].includes(i)))))
      for(const group of areas(n,regions).slice(2*n)){
        const seen=new Set([group[0]])
        for(const i of seen)for(const j of [i-1,i+1,i-n,i+n])
          if(group.includes(j)&&Math.abs(i%n-j%n)<=1)seen.add(j)
        assert.equal(seen.size,group.length)
      }
    }
  }
})
import {highlights} from './public/gestures.js'

test('Queens only outlines simultaneous rows and columns, and always highlights regions',()=>{
  const base=Array(15).fill(0)
  const changed=(...indices)=>base.map((_,i)=>Number(indices.includes(i)))
  assert.deepEqual(highlights(base,changed(1),5,true),[])
  assert.deepEqual(highlights(base,changed(6,7,10),5,true),[10])
  assert.deepEqual(highlights(base,changed(1,6,7,10),5,true),[1,6,7,10])
  assert.deepEqual(highlights(base,changed(1),5,false),[1])
})

test('crosswords are connected, have matching intersections and can be traced',()=>{
  assert.deepEqual(crossword(0).letters,[...'AHANE'])
  for(let level=0;level<=4;level++)for(let index=0;index<14;index++){
    const p=crossword(level,index)
    assert.equal(p.letters.length,level?4+level:5)
    assert.equal(p.words.length,level?1+2*level:2)
    assert.equal(new Set(p.words).size,p.words.length)
    const cells=new Map()
    for(const [i,w] of p.words.entries()){
      const tiles=p.letters.slice()
      let shared=0
      for(const [j,c] of [...w].entries()){
        assert.ok(tiles.includes(c))
        tiles.splice(tiles.indexOf(c),1)
        const key=p.paths[i][j].join(',')
        if(cells.has(key)){
          assert.equal(cells.get(key),c)
          shared++
        }
        cells.set(key,c)
      }
      if(i)assert.ok(shared>0)
    }
    assert.ok(solved('words',p,p.words))
    assert.ok(!solved('words',p,p.words.slice(1)))
  }
})
