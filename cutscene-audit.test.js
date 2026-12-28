import test from 'node:test'
import assert from 'node:assert/strict'
import {cutscenes,filmLines} from './tools/cutscene-audit.js'
import {firstContacts,evidenceComplete} from './tools/review-contact.js'
import {scenes as veniceScenes,lines} from './venice-lines.js'
import {labels} from './venice-map.js'
import {turns} from './dialogue-turns.js'
import {book} from './dialogue.js'
import {veniceScripts} from './tools/venice-dialogue.js'

const scenes=new Map(cutscenes().map(scene=>[scene.name,scene]))
test('review covers each spoken film branch and tolerates silent travel',()=>{
 for(const key of ['wedding','exposure','departure-loop','departure-repeat','departure-sea','departure-sea-return','departure-ship','departure-rocks']){
  assert.ok(filmLines(scenes.get(key)).length,key)
 }
 assert.deepEqual(filmLines(scenes.get('departure-home')),[])
 for(const beat of [{line:'No speaker'},{id:'mate',line:''},{id:'unknown',line:'Hello'}]){
  assert.throws(()=>filmLines({name:'departure-test',sequence:{beats:[beat]}}))
 }
})

test('Venice scene pages preserve speaker order and earlier lines, even for repeated text',()=>{
 const cards=veniceScripts()
 for(const [name,sequence] of Object.entries(veniceScenes)){
  const pages=cards.filter(({card})=>card.script.startsWith(name+'.'))
  assert.deepEqual(pages.map(({card})=>[card.id,...card.lines]),sequence)
  pages.forEach(({example},i)=>assert.equal(example.previous.length,i))
 }
 assert.ok(cards.some(({card})=>card.script==='pilot.bearRepeat'))
 for(const bad of [['unknown','Hello'],['pilot',' '],['mate','undefined']])
  assert.throws(()=>veniceScripts({test:[bad]}))
})

test('the static review includes each distinct Venice NPC reply across flag combinations',()=>{
 const flags=['fed','awakeBill','awakeWalrus','honoured','clearBridge','clearBell','abdicated','dotRide','scouted','boarded','loaded','repeat']
 const scripts=veniceScripts({})
 assert.equal(new Set(scripts.map(({card})=>card.script)).size,scripts.length)
 const cards=scripts.flatMap(({card})=>card.lines.map(line=>JSON.stringify([card.id,line])))
 const expected=new Set()
 function include(state){
  for(const id of Object.keys(labels)){
   const reply=lines(id,state)
   for(const value of reply)for(const row of turns(id,value))expected.add(JSON.stringify(row))
  }
 }
 function combinations(keys,state={}){
  for(let mask=0;mask<2**keys.length;mask++)
   include({...state,...Object.fromEntries(keys.map((key,i)=>[key,Boolean(mask&(1<<i))]))})
 }
 combinations(flags)
 for(const race of [undefined,'ida','sisters'])combinations(['repeat','prize'],{race})
 combinations(['repeat','linaHome','pieSent','linaAboard','pieLoaded','boarded'],{clearBridge:true})
 combinations(['repeat'],{clearBridge:true,abdicated:true,awakeBill:true,steamer:'MINIATURE STEAMER'})
 for(const bell of ['BELL','DIVING BELL'])combinations(['repeat'],{clearBridge:true,clearBell:true,bell})
 for(const row of expected)assert.ok(cards.includes(row),row)
 // An omitted flag in the simulated matrix must never omit authored dialogue.
 for(const [id,variants] of Object.entries(book.venice.replies))
  for(const values of Object.values(variants))for(const value of values)
   for(const row of turns(id,value))assert.ok(cards.includes(JSON.stringify(row)),JSON.stringify(row))
})

test('a script or film review needs evidence for what the speaker knows',()=>{
 for(const card of [veniceScripts()[0].card,{film:true,beat:1,examples:[{}]}]){
  card.contacts=firstContacts(card)
  const row={cause:'A visitor',risk:'none',inference:'Concern'}
  const evidence={[card.contacts[0].action]:row}
  assert.equal(evidenceComplete(card,evidence),false)
  row.source='The speaker witnessed the event'
  assert.equal(evidenceComplete(card,evidence),!!card.film)
 }
})
