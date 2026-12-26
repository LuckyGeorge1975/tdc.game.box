// Each entry gives the word, starting column, starting row and horizontal flag.
const layouts=[
  [
    [["STERN",0,2,1],["ERST",3,1,0],["REST",0,0,0]],
    [["RIESE",0,0,1],["EIER",2,0,0],["REIS",0,0,0]],
    [["RENTE",0,3,1],["ENTE",4,0,0],["ERNTE",0,0,1]],
    [["AMPEL",0,4,1],["LAMPE",3,0,0],["MALE",1,0,1]],
    [["TRAUM",0,2,1],["RAUM",3,0,0],["RAT",0,0,0]],
    [["WIESE",0,4,1],["WIE",4,2,0],["WEISE",2,0,0]],
    [["AHNEN",0,0,1],["NAH",2,0,0],["NAHE",0,2,1]],
    [["GELB",0,2,1],["GEL",2,0,0],["LAGE",0,0,0]],
    [["RAUTE",0,3,1],["TRAU",2,0,0],["RATE",0,0,1]],
    [["KORN",0,3,1],["KRONE",3,0,0],["KERN",1,1,1]],
    [["SEIT",1,3,1],["LISTE",4,0,0],["STEIL",0,0,1]],
    [["NEBEL",0,4,1],["LEBEN",0,0,0],["EBEN",0,1,1]],
    [["BEINE",0,2,1],["BIENE",1,0,0],["EBEN",0,0,1]],
    [["HIRTE",0,2,1],["REH",2,2,0],["TIER",4,0,0]],
  ],
  [
    [["GARTEN",0,2,1],["ENG",5,1,0],["GAR",1,1,0],["RAT",3,0,0],["ARG",2,0,1]],
    [["KARTEN",0,1,1],["KERN",4,0,0],["ARTEN",0,3,1],["RATE",2,1,0],["KRAN",0,1,0]],
    [["HEIMAT",0,2,1],["AMT",5,0,0],["THEMA",1,0,1],["MATHE",5,1,1],["HAI",2,0,0]],
    [["START",0,3,1],["TARTE",3,1,0],["TEST",0,1,1],["STAR",0,3,0],["REST",1,0,0]],
    [["TRAUBE",2,0,1],["TREU",2,0,0],["ABER",4,0,0],["BRUT",6,0,0],["BAUER",0,3,1]],
    [["SEITEN",0,2,1],["EIS",0,0,0],["IST",3,0,0],["EISEN",2,0,1],["EINS",5,0,0]],
    [["STERN",0,3,1],["ERST",1,0,0],["ERSTE",0,1,1],["ERNTE",4,1,0],["ENTE",2,3,0]],
    [["STURM",0,3,1],["ERST",0,1,0],["TURM",4,0,0],["REST",1,0,1],["MUT",2,2,0]],
    [["RIESEN",0,3,1],["SEIN",5,0,0],["REISEN",1,1,1],["INS",3,1,0],["REIS",1,1,0]],
    [["STIEL",0,1,1],["EILE",2,0,0],["ESEL",0,0,0],["EIS",2,3,1],["LISTE",4,1,0]],
    [["TIERE",0,0,1],["RENTE",3,0,0],["ENTE",0,4,1],["ERNTE",1,2,0],["EIER",1,6,1]],
    [["TIERE",0,1,1],["TIER",0,1,0],["REITER",0,4,1],["TEE",4,0,0],["TEER",4,0,1]],
    [["STERN",0,5,1],["ROSEN",2,2,0],["ERNST",0,2,0],["ROST",2,2,1],["ROTEN",5,0,0]],
    [["TORTE",0,4,1],["SORTE",4,0,0],["ERST",0,1,0],["REST",2,0,1],["ORT",3,2,1]],
  ],
  [
    [["STIER",0,5,1],["STEG",1,4,0],["GERN",1,7,1],["SINGE",3,1,0],["REIS",0,1,1],["INS",3,2,1],["ERST",5,0,0]],
    [["GARTEN",0,4,1],["ENG",0,2,0],["STAR",2,1,0],["STERN",5,0,0],["TAGE",2,2,1],["GAST",3,0,1],["RANG",5,3,1]],
    [["RIESEN",2,2,1],["TEER",4,1,0],["STERNE",1,4,1],["RIESE",6,0,0],["ERSTE",2,1,0],["ERST",5,0,1],["TEE",0,1,1]],
    [["STRAND",2,3,1],["RAD",5,2,0],["ERST",2,1,0],["DEN",1,1,1],["RAT",0,4,1],["SAND",7,0,0],["RASEN",5,0,1]],
    [["MEISTER",0,0,1],["TEE",4,0,0],["SEITE",0,2,1],["EIER",1,0,0],["REST",6,0,0],["TIERE",6,3,1],["EIMER",6,1,1]],
    [["GERSTE",0,2,1],["TEE",1,0,0],["STIER",0,0,1],["EIS",3,0,0],["SEE",5,1,0],["SEITE",5,1,1],["ERST",5,3,1]],
    [["KARTEN",0,5,1],["AST",1,5,0],["STERN",0,7,1],["KERN",4,4,0],["STAR",2,2,0],["NASE",0,2,1],["TANK",0,0,0]],
    [["TEILEN",2,1,1],["EIN",3,1,0],["LEINE",0,3,1],["SEIT",6,0,0],["TEILE",0,0,0],["TEE",6,3,1],["NEST",8,2,0]],
    [["RASEN",3,2,1],["RAND",7,0,0],["NASE",5,0,0],["DER",3,0,0],["DEN",3,0,1],["REDE",0,1,1],["SEE",1,0,0]],
    [["STEINE",0,2,1],["DIE",5,0,0],["SEIDE",3,0,0],["DIENST",1,4,1],["INS",0,0,0],["IST",5,1,1],["TEE",7,1,0]],
    [["RIESEN",0,2,1],["INS",5,1,0],["EIER",2,0,0],["DREI",0,0,1],["DIR",0,0,0],["SEE",5,3,1],["REDE",7,0,0]],
  ],
  [
    [["STERNE",0,4,1],["NIE",4,4,0],["REITEN",0,6,1],["TEER",1,4,0],["TEE",3,6,0],["TEST",2,8,1],["TIER",3,1,0],["SEITE",0,1,1],["IST",0,0,0]],
    [["GARTEN",4,4,1],["ARG",6,3,0],["TAGE",4,2,0],["RASEN",8,1,0],["STERN",5,1,1],["REST",1,2,1],["TARTE",0,5,1],["AST",0,3,0],["STEG",2,0,0]],
    [["ARTEN",0,3,1],["START",0,1,0],["STARK",0,1,1],["KARTEN",2,0,0],["KANTE",4,1,0],["TANTE",0,5,1],["AKTE",1,5,0],["TAKT",3,5,0],["NEST",0,8,1]],
    [["REISEN",0,4,1],["NIE",4,2,0],["STEINE",0,2,1],["TEE",1,2,0],["SEIT",3,4,0],["SEITEN",0,7,1],["REIS",0,4,0],["SEE",2,0,0],["ESSEN",0,0,1]],
    [["STERN",0,0,1],["RASEN",3,0,0],["STRAND",0,0,0],["AST",2,2,1],["DAS",0,5,1],["NEST",3,4,1],["RENTE",6,1,0],["ARTEN",5,1,1],["ERNST",8,1,0]],
    [["REITEN",2,2,1],["EIN",6,2,0],["STERNE",2,4,1],["REST",2,2,0],["HEITER",4,0,0],["SEHEN",2,0,1],["EIS",7,4,0],["NEST",5,6,1],["NIE",0,3,1]],
    [["STEINE",1,2,1],["TEE",2,2,0],["REISEN",1,4,1],["STERNE",6,0,0],["RIESEN",4,1,0],["LEINE",1,6,1],["INS",1,0,0],["EINS",0,0,1],["IST",5,0,1]],
    [["STERNE",5,1,1],["STEG",5,1,0],["ERNST",5,3,1],["REST",8,1,0],["GAST",2,2,1],["TAGE",3,1,0],["RATE",0,4,1],["STAR",0,1,0],["SEE",10,0,0]],
    [["WETTER",2,3,1],["WER",2,3,0],["WIRT",0,5,1],["TIERE",6,1,0],["WEITE",4,0,0],["WELT",3,1,1],["TEER",5,5,1],["WIE",0,5,0],["ERLE",7,5,0]],
    [["STEINE",1,2,1],["SEE",3,1,0],["ENGE",5,1,0],["EISEN",1,0,0],["RENTE",4,4,1],["ERSTE",8,0,0],["TIERE",6,0,1],["ERNTE",10,0,0],["INS",0,4,1]],
    [["STARK",2,1,1],["KERN",6,1,0],["RATEN",2,4,1],["STERN",2,1,0],["ENTE",5,4,0],["ANKER",2,7,1],["RAT",4,0,0],["TEE",0,3,1],["STERNE",0,2,0]],
    [["GARTEN",0,5,1],["GAR",2,3,0],["REGEN",0,3,1],["RENTE",4,1,0],["REDE",1,0,0],["ERDE",0,0,1],["RAT",4,1,1],["TAGE",6,1,0],["REGENT",0,3,0]],
    [["RIESEN",0,4,1],["INS",3,2,0],["REITEN",1,2,1],["DREI",1,1,0],["STEINE",5,0,0],["REISE",2,0,1],["EIN",2,4,0],["ERNTE",0,6,1],["EIS",5,5,1]],
    [["REITEN",3,5,1],["TEE",7,3,0],["HEITER",4,3,1],["EHRE",4,2,0],["TIERE",9,0,0],["DREI",6,0,0],["RINDE",3,0,1],["ERNTE",0,2,1],["RENTE",0,1,0]],
  ],
]
export const levels=['Leicht','Mittel','Schwer','Profi']

export function crossword(level,index=0){
  const pool=layouts[level-1]
  const entries=level===0?[['AHA',0,1,1],['AHNE',1,0,0]]:pool[index%pool.length]
  const words=[],letters=[],paths=[]
  let width=0,height=0
  for(const [word,x,y,horizontal] of entries){
    words.push(word)
    const available=letters.slice()
    paths.push([...word].map((letter,i)=>{
      const pos=available.indexOf(letter)
      if(pos===-1)letters.push(letter)
      else available.splice(pos,1)
      const col=x+(horizontal?i:0),row=y+(horizontal?0:i)
      width=Math.max(width,col+1)
      height=Math.max(height,row+1)
      return [col,row]
    }))
  }
  return {level,words,letters,paths,width,height,given:words.map(()=>'')}
}

export function dailyWords(key,level){
  const date=Date.parse(key+'T00:00:00Z')
  if(Number.isFinite(date)){
    const day=Math.floor(date/86400000)
    return crossword(day%4+1,Math.floor(day/4))
  }
  const difficulty=level>=1&&level<=4?level:1
  return crossword(difficulty,Math.floor(Number(key)*layouts[difficulty-1].length))
}
