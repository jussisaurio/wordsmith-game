import test from 'node:test'
import assert from 'node:assert/strict'
import {cutscenes,filmLines} from './tools/cutscene-audit.js'
import {firstContacts,evidenceComplete} from './tools/review-contact.js'
import {scenes as veniceScenes,lines} from './venice-lines.js'
import {labels} from './venice-map.js'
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
 assert.ok(cards.some(({card})=>card.script==='pilot.repeat'))
 for(const bad of [['unknown','Hello'],['pilot',' '],['mate','undefined']])
  assert.throws(()=>veniceScripts({test:[bad]}))
})

test('the static review includes each distinct Venice NPC reply across flag combinations',()=>{
 const flags=['awakeBill','awakeWalrus','honoured','clearBridge','clearBell','abdicated','dotRide','scouted','boarded','loaded','repeat']
 const scripts=veniceScripts({})
 assert.equal(new Set(scripts.map(({card})=>card.script)).size,scripts.length)
 const cards=scripts.map(({card})=>JSON.stringify([card.id,card.lines]))
 const expected=new Set()
 function include(state){
  for(const id of Object.keys(labels)){
   const reply=lines(id,state)
   if(reply.length)expected.add(JSON.stringify([id,reply]))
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
 assert.deepEqual(new Set(cards),expected)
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
