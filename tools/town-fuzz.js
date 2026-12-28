import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {checkpointRoute} from '../town-checkpoints.js'
import {TownSession} from '../town-interactions.js'
import {homophone} from '../gramophone.js'
import {sources,sites,exits,floor,canPlace} from '../town-map.js'
import {square,pack,towing} from '../town-world.js'
import {pairChoices,pickupId,choices} from '../town-engine.js'
import {bindInventory,drive,reference} from './town-replay.js'
import {routeFor,cinemaRoute} from './town-paths.js'

const letters=words=>words.join('').replace(/[^A-Z]/g,'').split('').sort().join('')
// A preloaded slide and a later photograph account for the same blank plate.
const materials=word=>({BATTER:'BUTTERFLOUR',SLIDE:'GLASSPLATE'})[word]??word.replace('OMELETTE','EGGONION')
const stock=Object.values(sources).flatMap(Object.values).map(materials)
const original=letters(stock)
const pick=(rng,arr)=>arr[Math.floor(rng()*arr.length)]
function random(seed){
 let x=seed>>>0
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}

function fail(code,detail){
 const error=new Error(detail)
 error.code=code
 throw error
}

// Independent win contract. Do not derive expected results from the same
// predicates that authorize a handoff, crossing, or recipe in the game.
export function checkTown(s){
 if(!floor(s.room,s.pos))fail('position',s.room+' '+s.pos)
 if(s.room==='island'&&(!s.awake||s.journey))fail('crossing','Crossed without a crew')
 if(s.baked&&!s.milled)fail('bake','Baked without milling')
 const cake=s.world.at(square('island',sites.island.table))
 if(s.ending||cake?.word==='CAKE'){
  if(!s.ending||s.ending!=='CAKE'||cake?.word!=='CAKE'||!s.baked||!s.awake)
   fail('delivery','Invalid handoff of '+(s.ending||cake?.word))
 }
 const destination=s.departed?'ship':s.room==='coast'?'lighthouse':s.room==='rocks'?'rocks':null
 if(destination){
  const slide=s.world.at(square('cinema',sites.cinema.projector))
  if(slide?.word!=='SLIDE'||slide.subject!==destination)fail('wrong-train',s.room+' via '+slide?.subject)
  if(!s.ending||!s.tints)fail('departure','Travelled without a wedding or a colour source')
  if(!s.departed&&!s.returnStop)fail('one-way','No return from '+s.room)
 }
 const all=s.world.all()
 const balance=[]
 const carried=all.filter(i=>i.at===pack).map(i=>JSON.stringify([i.word,i.subject]))
 if(new Set(carried).size!==carried.length)fail('duplicate-pack',carried.join(', '))
 for(const item of all){
  if(item.at!==pack&&s.world.at(item.at)!==item)fail('alias',item.word)
  if(item.at.startsWith('inside:')&&!all.some(parent=>s.world.child(parent)===item))fail('orphan',item.word)
  if(item.at===towing&&!s.world.child(item))fail('empty-tow',item.word)
  if(item.at===pack&&item.word==='CAKE')fail('weight','Carried the full cake without a vehicle')
  // Reverse only the irreversible physical transformations. Spelling
  // transitions must conserve the letters even for unfamiliar compounds.
  balance.push(materials(item.word))
 }
 const additions=s.baked?['CAKE']:s.milled?['FLOUR']:[]
 for(const [addr,source] of s.bindings){
  // An emptied counter records a spent payment even after the player
  // has split or transformed the stock they received.
  const trade=source.f.handover
  if(trade?.keepPayment===false&&sources[source.room]?.[source.n]===trade.stock&&!s.world.at(addr))
   balance.push(trade.price)
  const gift=source.f.gift
  if(gift?.room!==source.room)continue
  const word=gift.word,count=source.drawn??0
  if(!Number.isSafeInteger(count)||count<0)fail('supply',addr)
  if(count)additions.push(word.repeat(count))
  if(count&&gift.price)balance.push(gift.price.repeat(count))
 }
 for(const [input,count] of Object.entries(s.transcriptions??{})){
  const output=homophone(input)
  if(!output||!Number.isSafeInteger(count)||count<=0)fail('transcription',input)
  balance.push(input.repeat(count))
  additions.push(output.repeat(count))
 }
 for(const [input,count] of Object.entries(s.extractions??{})){
  const output=s.world.catalog.props(input).extract?.product
  if(!output||!Number.isSafeInteger(count)||count<=0)fail('extraction',input)
  balance.push(input.repeat(count))
  additions.push(output.repeat(count))
 }
 const tints=s.tints??0
 if(!Number.isSafeInteger(tints)||tints<0||tints>(s.extractions?.ROSE??0))fail('tint','Invalid dye consumption')
 if(tints)balance.push('DYE'.repeat(tints))
 for(const [word,count] of Object.entries(s.meals??{})){
  if(!s.world.catalog.has(word,'meal')||!Number.isSafeInteger(count)||count<=0)fail('meal',word)
  balance.push(materials(word).repeat(count))
  const garnish=s.world.catalog.props(word).garnish
  if(garnish)additions.push(garnish.repeat(count))
 }
 const expected=additions.length?letters([...stock,...additions]):original
 if(s.baked)balance.push('BUTTER')
 if(letters(balance)!==expected)fail('conservation',all.map(i=>i.word+(i.subject?'['+i.subject+']':'')+'@'+i.at).join(' '))
}

function randomAction(g,rng){
 const s=g.state,inventory=g.inventory,words=inventory.map(reference),choose=arr=>pick(rng,arr)
 const points=Object.keys(sites[s.room])
 const loose=Object.keys(s.objects[s.room]).map(Number)
 const tiles=[...new Set([...loose,...Object.values(sites[s.room])])].filter(n=>pickupId(s,n))
 const free=[]
 for(let n=0;n<150;n++)if(canPlace(s.room,n))free.push(n)
 const target=()=>choose([...points,...loose,choose(free)])
 const gates=exits(s.room)
 const pool=[['tap',target()],['wait',choose([.1,1,7])]]
 if(gates.length)pool.push(['go',choose(gates).d])
 if(g.offer&&rng()<.65)return ['accept']
 if(tiles.length){
  const n=choose(tiles)
  pool.push(['detach',n],['tap',n],['drag',n,target()])
  if(words.length)pool.push(['collect',n,choose(words)])
 }
 if(words.length){
  const a=choose(words),b=choose(words)
  pool.push(['split',a],['pair',a,b],['use',a,target()])
  // Bias toward actions with affordances but keep invalid guesses above.
  const possible=[]
  for(const w of words){
   const held=s.world.held(w.id)
   if(held&&(s.world.child(held)||inventory.find(i=>i.id===held.id)?.parts))possible.push(['split',w])
   for(const v of words)if(v.id!==w.id)for(const opt of pairChoices(s,w.id,v.id))possible.push(['pair',w,v,opt])
   for(const k of points)for(const opt of choices(s,sites[s.room][k],w.id))if(opt!=='Show'&&opt!=='Talk')possible.push(['use',w,k,opt])
  }
  if(possible.length)for(let i=0;i<5;i++)pool.push(choose(possible))
 }
 return choose(pool)
}

function runner(strict){
 const trace=[],effects=new Set(),rooms=new Set(['mill']),progress=new Set()
 let last
 const g=new TownSession(undefined,event=>{
  if(event.effect)effects.add(event.effect)
  if(event.type==='result')last=event
 })
 const s=g.state
 function step(input){
  if(s.departed)return false
  const action=bindInventory(s,input)
  if(!action)return false
  last=null
  const {room,journey,ending,baking,drive:before}=s
  const progressBefore=s.mill.progress
  const contents=s.world.at(square('bakery',sites.bakery.oven))
  const hotBatch=s.heat&&s.world.child(contents)?.word==='BATTER'
  const ovenAction=room==='bakery'&&action.some(key=>key==='oven'||key===sites.bakery.oven)
  const offer=action[0]==='use'?s.world.carried(action[1].id):null
  const item=s.world.child(offer)||offer
  trace.push(action)
  // Even an unavailable choice can have walked or picked up its source.
  if(!drive(g,action,strict))return false
  rooms.add(s.room)
  checkTown(s)
  if(s.mill.progress>progressBefore&&![before,s.drive].some(w=>w==='FLYWHEEL'||w==='WATERWHEEL'))
   fail('unpowered','Mill ground grain without a working drive')
  if(!baking&&s.baking&&!hotBatch&&!ovenAction)
   fail('remote-bake','Baking started without a hot batch or oven action')
  if(!journey&&s.journey){
   if(room!=='inn')fail('remote-wake','Woke crew from '+room)
   const source=s.world.at(square('inn',s.journey.source))
   if(![source,s.world.child(source)].some(i=>i?.word.includes('HONEY')))
    fail('wake-source','First mate woke without honey at the source')
  }
  if(!ending&&s.ending&&item&&item.word!=='CAKE')fail('gift-override','Offered '+item.word+' instead of a cake')
  if(!ending&&s.ending&&room!=='island')fail('remote-win','Delivered from '+room)
  if(ending&&s.ending!==ending)fail('ending','Lost completed delivery')
  if(last?.result===false&&last.effect!=='reject')fail('feedback','Refusal without rejection feedback')
  for(const k of ['milled','awake','baked','ending','tints','trips','departed'])if(s[k])progress.add(k)
  return true
 }
 return {g,step,trace,effects,rooms,progress}
}

function execute(program,strict){
 const r=runner(strict)
 try{program(r)}
 catch(e){r.issue={code:e.code||'exception',detail:e.message}}
 return r
}
export function replay(actions,{strict=true}={}){
 return execute(r=>{
  for(const [index,a] of actions.entries()){
   if(!r.step(a)&&strict)fail('unavailable','Step '+(index+1)+' unavailable: '+JSON.stringify(a))
  }
 },strict)
}
const replayMutation=actions=>replay(actions,{strict:false})
function shrink(trace,code){
 let best=trace,tries=0
 for(let size=Math.floor(best.length/2);size;size=Math.floor(size/2)){
  for(let i=0;i+size<=best.length&&tries++<120;){
   const candidate=replayMutation([...best.slice(0,i),...best.slice(i+size)])
   if(candidate.issue?.code===code)best=candidate.trace
   else i+=size
  }
 }
 return best
}

export function fuzzTown({seed=12345,runs=120,steps=24}={}){
 const stats={seed,runs,steps,actions:0,rooms:[],effects:[],milestones:{},baselines:0,mutationWins:0,findings:[]}
 const rooms=new Set(),effects=new Set(),failures=new Map()
 const weddingSteps=routeFor(1,{collectExtras:false}).length
 const tails=[
  {path:cinemaRoute(),arrived:s=>s.room==='cinema'},
  ...Object.entries({
   loop:s=>s.trips>0&&s.room==='works'&&!s.departed,
   lighthouse:s=>s.room==='coast',
   rocks:s=>s.room==='rocks',
   ship:s=>s.departed
  }).map(([name,arrived])=>({path:checkpointRoute(name).slice(weddingSteps),arrived}))
 ]
 for(let i=0;i<30+runs;i++){
  const rng=random(Math.imul(seed+i,0x9e3779b1)),path=routeFor(i)
  const base=i<30,tail=tails[i%tails.length],visitCinema=tail===tails[0]
  path.push(...tail.path)
  const r=execute(r=>{
   if(base){
    for(const action of path)if(!r.step(action))fail('baseline','Unavailable action '+JSON.stringify(action))
    if(!r.g.state.ending)fail('baseline','Known route did not finish')
    if(visitCinema&&!r.g.state.world.held('CLOCK'))fail('baseline','The hotel exchange never produced a clock')
    if(visitCinema&&r.g.state.world.at(square('cinema',sites.cinema.projector))?.subject!=='lighthouse')
     fail('baseline','The projected slide was never tinted')
    const s=r.g.state
    if(!tail.arrived(s))
     fail('baseline','Unexpected railway destination '+s.room)
   }else{
    // Random walks, mutated walkthroughs and deep suffixes. Every prefix
    // starts from the actual spawn, never an edited checkpoint.
    const cut=i%4===0?0:Math.floor(rng()*path.length)
    for(const action of path.slice(0,cut))r.step(action)
    const suffix=path.slice(cut)
    if(i%4===1){
     switch(Math.floor(rng()*4)){
      case 0:suffix.shift();break
      case 1:suffix.unshift(suffix[0]);break
      case 2:if(suffix.length>1)suffix.unshift(suffix.splice(1,1)[0]);break
      case 3:r.step(randomAction(r.g,rng));break
     }
     for(const action of suffix)r.step(action)
    }else for(let n=0;n<steps&&!r.g.state.departed;n++){
     if(suffix.length&&i%4!==0&&rng()<.4){
      if(rng()<.15)suffix.shift()
      if(suffix.length)r.step(suffix.shift())
     }else r.step(randomAction(r.g,rng))
    }

   }
  },base)
  if(base&&!r.issue)stats.baselines++
  if(!base&&r.g.state.ending&&!r.issue)stats.mutationWins++
  for(const name of r.rooms)rooms.add(name)
  for(const name of r.effects)effects.add(name)
  for(const k of r.progress)stats.milestones[k]=(stats.milestones[k]||0)+1
  stats.actions+=r.trace.length
  if(r.issue){
   const key=r.issue.code
   if(!failures.has(key))failures.set(key,{...r.issue,index:i,count:0,trace:r.trace})
   const record=failures.get(key)
   record.count++
   if(r.trace.length<record.trace.length)Object.assign(record,{index:i,trace:r.trace,detail:r.issue.detail})
  }
 }
 for(const issue of failures.values()){
  if(issue.code!=='baseline'){
   issue.trace=shrink(issue.trace,issue.code)
   issue.detail=replayMutation(issue.trace).issue.detail
  }
  stats.findings.push(issue)
 }
 stats.rooms=[...rooms].sort();stats.effects=[...effects].sort()
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {values}=parseArgs({options:{seed:{type:'string'},runs:{type:'string'},steps:{type:'string'},replay:{type:'string'},json:{type:'boolean'}}})
 if(values.replay){
  const r=replayMutation(JSON.parse(readFileSync(values.replay,'utf8')))
  console.log(JSON.stringify({issue:r.issue,room:r.g.state.room,actions:r.trace.length,progress:[...r.progress]}))
  if(r.issue)process.exitCode=1
 }else{
  const args={}
  for(const k of ['seed','runs','steps'])if(values[k]!=null){
   const n=Number(values[k])
   if(!Number.isSafeInteger(n)||n<(k==='seed'?0:1))throw Error('Invalid '+k)
   args[k]=n
  }
  const result=fuzzTown(args)
  console.log(JSON.stringify(result,null,values.json?0:2))
  if(result.findings.length)process.exitCode=1
 }
}
