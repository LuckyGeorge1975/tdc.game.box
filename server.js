import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import {generate} from './public/generate.js'
import {games,solved,pointsFor} from './public/puzzles.js'

const db=new DatabaseSync(process.env.DB_FILE||'scores.sqlite')
db.exec(`CREATE TABLE IF NOT EXISTS players(id INTEGER PRIMARY KEY, token TEXT UNIQUE, name TEXT);
CREATE TABLE IF NOT EXISTS runs(player INTEGER, day TEXT, game TEXT, started INTEGER, seconds INTEGER, points INTEGER,
PRIMARY KEY(player,day,game));`)
if(!db.prepare('PRAGMA table_info(runs)').all().some(col=>col.name==='hints')){
  db.exec('ALTER TABLE runs ADD COLUMN hints INTEGER NOT NULL DEFAULT 0')
}
const assets=new Map(['hints.js','solver.js','index.html','app.js','style.css','puzzles.js','generate.js','boards.js','words.js','gestures.js'].map(file=>
  ['/'+file,readFileSync(new URL('./public/'+file,import.meta.url))]))
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'})
let today, puzzles
function api(req,res,path,body){
  const day=date.format(new Date())
  if(day!==today){
    puzzles={queens:generate('queens',day),sudoku:generate('sudoku',day),words:generate('words',day)}
    today=day
  }
  const token=req.headers.cookie?.match(/(?:^|; *)box=([a-f0-9-]+)/)?.[1]
  let user=token&&db.prepare('SELECT * FROM players WHERE token=?').get(token)
  if(!user){
    if(req.method!=='GET')return {error:'Profil abgelaufen. Bitte neu laden.'}
    const key=randomUUID()
    const id=db.prepare('INSERT INTO players(token) VALUES(?)').run(key).lastInsertRowid
    user={id}
    res.setHeader('Set-Cookie','box='+key+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000'+(req.headers['x-forwarded-proto']==='https'?'; Secure':''))
  }
  const {id}=user
  if(path==='/api/name'){
    const name=String(body.name||'').trim()
    if(!/^[\p{L}\p{N} _.-]{2,18}$/u.test(name))return {error:'Bitte 2 bis 18 Zeichen aus Buchstaben, Zahlen, Leerzeichen oder . _ - verwenden.'}
    db.prepare('UPDATE players SET name=? WHERE id=?').run(name,id)
    user.name=name
  }else if(path!=='/api/state'){
    const {game,values}=body
    if(!Object.hasOwn(games,game)||body.day!==day)return {error:'Neuer Spieltag! Bitte neu laden.'}
    if(path==='/api/start'){
      db.prepare('INSERT OR IGNORE INTO runs(player,day,game,started) VALUES(?,?,?,?)').run(id,day,game,Date.now())
    }else if(path==='/api/hint'){
      const changed=db.prepare(`UPDATE runs SET hints=hints+1
        WHERE player=? AND day=? AND game=? AND points IS NULL AND hints=?`)
        .run(id,day,game,body.expected).changes
      if(!changed)return {error:'Spielstand geändert. Bitte neu laden.'}
    }else if(path==='/api/finish'){
      const run=db.prepare('SELECT * FROM runs WHERE player=? AND day=? AND game=?').get(id,day,game)
      if(!run||!solved(game,puzzles[game],values))return {error:'Prüfe deine Lösung.'}
      const seconds=Math.floor((Date.now()-run.started)/1000)
      db.prepare('UPDATE runs SET seconds=?,points=? WHERE player=? AND day=? AND game=? AND points IS NULL')
        .run(seconds,pointsFor(seconds,run.hints),id,day,game)
    }else return {error:'Unbekannte Aktion'}
  }
  function ranking(period){
    return db.prepare(`WITH totals AS (
      SELECT player, SUM(points) AS score, COUNT(*) AS count FROM runs
      WHERE points IS NOT NULL AND (?='' OR day=?) GROUP BY player
    ), ranked AS (SELECT *, RANK() OVER(ORDER BY score DESC) AS place FROM totals)
    SELECT place, COALESCE(name,'Gast '||player) AS name, score, count, player=? AS me
    FROM ranked JOIN players ON players.id=player WHERE place<=50 OR player=? ORDER BY place,player`).all(period,period,id,id)
  }
  const runs=Object.fromEntries(db.prepare('SELECT game,started,seconds,points,hints FROM runs WHERE player=? AND day=?').all(id,day).map(r=>[r.game,r]))
  const visible=Object.fromEntries(Object.keys(runs).map(k=>[k,puzzles[k]]))
  return {id,name:user.name||'Gast '+id,day,now:Date.now(),puzzles:visible,runs,
    daily:ranking(day),all:ranking('')}
}
// Static copies use browser storage. Only the Node host provides the API.
assets.set('/index.html',assets.get('/index.html').toString().replace('<html ', '<html data-server '))

export const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
  const path=req.url==='/'?'/index.html':req.url
  if(assets.has(path)){
    res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript'})[path.split('.').pop()]+'; charset=utf-8')
    return res.end(assets.get(path))
  }
  if(!path.startsWith('/api/')||(path==='/api/state'?req.method!=='GET':req.method!=='POST'||req.headers['content-type']!=='application/json')){
    res.writeHead(404);return res.end()
  }
  res.setHeader('Content-Type','application/json')
  try{
    let data=''
    req.setEncoding('utf8')
    for await(const part of req){data+=part;if(data.length>4096)throw Error('size')}
    res.end(JSON.stringify(api(req,res,path,JSON.parse(data||'{}'))))
  }catch(e){console.error(e);res.writeHead(400);res.end(JSON.stringify({error:'Anfrage fehlgeschlagen.'}))}
}).listen(Number(process.env.PORT||3000),'0.0.0.0')
