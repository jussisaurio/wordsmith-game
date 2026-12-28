import test from 'node:test'
import assert from 'node:assert/strict'
import {playtestDOM} from './playtest-dom.js'
import {openChapter} from './chapter-ui.js'
import {ChapterSession} from './chapter-session.js'
import * as map from './venice-map.js'

test('chapter films pause offscreen, yield to each speaker and return to exploration',()=>{
 const {$,document,OffscreenCanvas}=playtestDOM()
 Object.assign(globalThis,{document,OffscreenCanvas,onkeydown:null,onkeyup:null,onblur:null})
 const scenes=[{dialogue:[['mate','A'],['groom','B']]},{end:true,backdrop:'sail'}]
 const portraits=[],frames=[]
 let speech
 class Cast {
  room='quay'
  pos=97
  world={collectedWords:[],createdWords:[]}
  keepExploring(){this.exploring=true}
  history=[{}]
  inventory=[]
  hand=[]
  label(){return ''}
  speaker(id){return {id,speaker:map.labels[id],word:id==='groom'?'SILVER GROOM':undefined}}
  freeSource(){return false}
  action(key){this.history.pop();return {text:key}}
  intro(){return {film:'crossing'}}
  nextScene(){return scenes.shift()}
 }
 const chapter={
  Engine:Cast,durations:{crossing:1,sail:7},
  actor:(c,word)=>portraits.push(word),film:(c,id,t)=>frames.push([id,t]),portrait:(c,id)=>portraits.push(id),draw(){}
 }
 const cancel=Object.assign(()=>{},{rebind(){}})
 const {frame}=openChapter(chapter,null,()=>{},value=>{
  speech=value
  $('#conversation').showModal()
 },cancel)
 assert.equal($('#getCode').hidden,true)
 document.hidden=true
 frame(100,2,true)
 document.hidden=false
 frame(101,.25,true)
 assert.deepEqual(frames,[['crossing',0],['crossing',.25]])
 $('#advance').click()
 frame(102,.1,true)
 assert.deepEqual(speech.lines,['A','B'])
 assert.deepEqual(portraits,['mate'])
 portraits.length=0
 for(const [page,{id,speaker}] of speech.actors.entries()){
  assert.equal(speaker,map.labels[id])
  frame(103,.1,true,id,page)
 }
 assert.deepEqual(portraits,['mate','SILVER GROOM'])
 assert.equal($('#wedding').open,false)
 $('#conversation').close()
 frame(104,.1,true)
 assert.equal($('#advance').textContent,'Keep exploring')
 assert.equal($('#vows').textContent,'End of this playtest')
 assert.deepEqual(frames.at(-1),['sail',7])
 $('#advance').click()
 assert.equal($('#wedding').open,false)
 frame(105,.1,true)
 assert.equal($('#undo').disabled,false)
 $('#undo').click()
 assert.equal($('#undo').disabled,true)
})

test('keyboard steps publish state changes once per step and cross at the room edge',()=>{
 const state={
  room:'quay',pos:map.edges.E-2,walkable:()=>true,freeSource:()=>false,
  onStep(){return {at:this.pos}},visit:n=>({exit:n})
 }
 const changes=[]
 const session=new ChapterSession(state,event=>changes.push(event))
 session.move('E')
 session.tick(.31)
 assert.deepEqual(changes,[{at:map.edges.E-1},{exit:map.edges.E,n:map.edges.E}])
 assert.equal(state.pos,map.edges.E-1)
})

test('feeding animates once and reveals the returned word on landing, immediately with reduced motion',async()=>{
 const {Venice,title}=await import('./venice-engine.js')
 const {drawVenice}=await import('./venice-view.js')
 const {veniceWord}=await import('./venice-items.js')
 const {meal}=await import('./feeding.js')
 for(const matches of [false,true]){
  const {$,document,world,OffscreenCanvas}=playtestDOM()
  Object.assign(globalThis,{document,OffscreenCanvas,onkeydown:null,onkeyup:null,onblur:null})
  globalThis.matchMedia=()=>({matches})
  const s=new Venice(),sounds=[]
  s.travel('lair',82)
  s.visit(map.rooms.lair.sites.skull)
  const cancel=Object.assign(()=>{},{rebind(){}})
  const {frame}=openChapter({title,draw:drawVenice,word:veniceWord},s,e=>sounds.push(e.effect),()=>{},cancel)
  const pack=()=>$('#rack').children.map(b=>b.word)
  assert.deepEqual(pack(),['SKULL'])
  $('#rack').children[0].click()
  const feed=()=>world.onclick({clientX:208,clientY:176})
  feed()
  frame(0,.1,true)
  if(!matches){
   for(const at of [...meal.bites,meal.gulp,meal.burp,meal.spit]){
    frame(at,.1,true)
    assert.deepEqual(pack(),[])
    feed()
   }
   frame(meal.end,.1,true)
  }
  assert.deepEqual(pack(),['CRANIUM'])
  assert.equal(sounds.filter(x=>x==='feast').length,1)
  delete globalThis.matchMedia
 }
})
