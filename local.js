import {generate} from './generate.js'
import {solved,pointsFor} from './puzzles.js'

const storageKey='tdc.game.box.v1'
const validName=/^[\p{L}\p{N} _.-]{2,18}$/u
const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'})
let puzzles, puzzleDay

export function localRequest(action,data={},storage=localStorage){
  const now=Date.now(),day=calendar.format(new Date(now))
  const profile=JSON.parse(storage.getItem(storageKey))||{name:'Gast',days:{}}
  const runs=profile.days[day]??={}
  if(puzzleDay!==day){
    puzzles={queens:generate('queens',day),sudoku:generate('sudoku',day),words:generate('words',day)}
    puzzleDay=day
  }
  if(action==='name'){
    const name=data.name.trim()
    if(!validName.test(name))return {error:'Bitte 2 bis 18 Buchstaben, Zahlen, Leerzeichen oder . _ - verwenden.'}
    profile.name=name
  }
  if(action==='start'||action==='finish'||action==='hint'){
    if(day!==data.day)return {error:'Neuer Spieltag! Bitte neu laden.'}
    const game=data.game
    if(action==='start')runs[game]??={started:now}
    else if(action==='hint'){
      const run=runs[game]
      if(!run||run.points!=null||(run.hints??0)!==data.expected)return {error:'Spielstand geändert. Bitte neu laden.'}
      run.hints=data.expected+1
    }else{
      const run=runs[game]
      if(!run||!solved(game,puzzles[game],data.values))return {error:'Prüfe deine Lösung.'}
      if(run.points==null){
        run.seconds=Math.max(0,Math.floor((now-run.started)/1000))
        run.points=pointsFor(run.seconds,run.hints)
      }
    }
  }
  storage.setItem(storageKey,JSON.stringify(profile))
  const name=validName.test(profile.name)?profile.name:'Gast'
  function totals(days){
    const scores=days.flatMap(day=>Object.values(day)).map(r=>r.points).filter(Number.isInteger)
    return [{name,me:true,count:scores.length,score:scores.reduce((a,b)=>a+b,0),place:'–'}]
  }
  return {id:'tdc.game.box',name,now,day,runs,puzzles,daily:totals([runs]),all:totals(Object.values(profile.days))}
}
