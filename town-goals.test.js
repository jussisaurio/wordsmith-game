import test from 'node:test'
import assert from 'node:assert/strict'
import {goalReminder} from './town-goals.js'
import {journal} from './town-journal.js'
import {results} from './town-results.js'
import {stationWords} from './gramophone.js'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {pantsRoute} from './tools/town-paths.js'
import {encodePassword,decodePassword} from './password.js'

test('attempting the crossing records the same first mate reminder as asking the skipper',()=>{
 for(const action of [['go','E'],['tap','skipper']]){
  const game=new TownSession(),s=game.state
  assert.ok(drive(game,['go','E']))
  assert.doesNotMatch(goalReminder(s).notes.join(' '),/first mate/)
  assert.ok(drive(game,action))
  assert.equal(s.room,'quay')
  assert.match(goalReminder(s).notes.join(' '),/first mate/)
  assert.deepEqual(goalReminder(decodePassword(encodePassword(s))),goalReminder(s))
 }
})

test('hotel reminders follow meetings and actual exchanges, including a password resume',()=>{
 const game=new TownSession(checkpoint('bar')),s=game.state
 const notes=()=>goalReminder(s).notes.join(' ')
 const play=(...steps)=>{for(const step of steps)assert.ok(drive(game,bindInventory(s,step)),step.join(' '))}
 assert.equal(notes(),'')
 play(['tap','valet'])
 assert.equal(notes(),'')
 play(['tap','nell'])
 assert.match(notes(),/hotel opened first/)
 assert.doesNotMatch(notes(),/pants|PLANTS/i)
 play(...pantsRoute(),['go','E'],['go','E'],['tap','ned'])
 assert.match(notes(),/spare pair of pants/)
 play(['use','PANTS','ned'])
 assert.match(notes(),/signed/)
 assert.doesNotMatch(notes(),/spare/)
 assert.deepEqual(goalReminder(decodePassword(encodePassword(s))),goalReminder(s))
 play(['go','W'],['go','W'],['use','NOTE','nell'])
 assert.match(notes(),/wedding trousers/)
 play(['split','TROUSER PRESS'],['go','E'],['go','E'],['use','TROUSER','ned'])
 assert.equal(notes(),'')
})

test('the conductor reveals current blockers and a completed journey hides them',()=>{
 const game=new TownSession(checkpoint('works'))
 assert.ok(drive(game,['tap','porter']))
 assert.match(goalReminder(game.state).notes.join(' '),/clock|switch/)
 assert.deepEqual(goalReminder(checkpoint('ship')).notes,[])
})

test('saved discoveries stay with their chapter when travelling or starting over',()=>{
 let data='["BAR","CLOCK"]'
 const store={getItem:()=>data,setItem:(k,v)=>{data=v}}
 const book=journal(store)
 assert.equal(book.title,'Marigold Valley')
 assert.deepEqual(book.read().words,['BAR'])
 book.visit('station')
 assert.equal(book.title,'Silver Junction')
 book.record(['CLOAK'])
 assert.deepEqual(book.read(),{words:['CLOAK','CLOCK'],total:stationWords.length,remaining:stationWords.length-2})
 book.visit('inn')
 assert.equal(book.read().total,results.length)
 assert.deepEqual(journal(store).read().words,['BAR'])
})

test('offering an item counts as meeting Tess without hearing the diagnosis',()=>{
 const s=checkpoint('freight'),g=new TownSession(s)
 assert.ok(drive(g,bindInventory(s,['use','OIL','tess'])))
 const resume=decodePassword(encodePassword(s))
 assert.deepEqual(goalReminder(resume).notes,[])
 const replies=[]
 assert.ok(drive(new TownSession(resume,e=>{if(e.result?.lines)replies.push(...e.result.lines)}),['tap','tess']))
 assert.doesNotMatch(replies.join(' '),/rub off/)
 assert.match(replies.join(' '),/switch needs a little oil/)
 assert.match(goalReminder(resume).notes.join(' '),/needs oil/)
})

test('reminders render separate entries across chapters and clear them on boarding',async t=>{
 const {playtestDOM}=await import('./playtest-dom.js')
 const {showReminder}=await import('./inventory-view.js')
 const {Venice}=await import('./venice-engine.js')
 const {document,$}=playtestDOM(),previous=globalThis.document
 globalThis.document=document
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 const s=new Venice()
 s.flags.briefed=true
 showReminder(s.reminder)
 assert.equal($('#promise').textContent,'Get everyone back to the surface.')
 assert.deepEqual($('#leads').children.map(li=>li.textContent),[
  'Find the bear at the palace south of the quay.',
  'Captain Bill came down in a whirlpool too. Find him in the Hall of Gold under Chapel Bridge, north of the quay.',
  'The steamer’s paddle shaft is jammed.'
 ])
 $('#reminder').close()
 s.flags.boarded=true
 showReminder(s.reminder)
 assert.ok($('#leads').hidden)
 assert.equal($('#leads').children.length,0)
 $('#reminder').close()
 const reminder=goalReminder(checkpoint('station'))
 showReminder(reminder)
 assert.equal($('#promise').textContent,reminder.goal)
 assert.deepEqual($('#leads').children.map(li=>li.textContent),reminder.notes)
})
