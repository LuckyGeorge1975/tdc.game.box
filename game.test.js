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
