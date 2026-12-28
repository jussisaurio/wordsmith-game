import test from 'node:test'
import assert from 'node:assert/strict'
import {sceneIndex} from './scene-index.js'
import {book} from '../dialogue.js'
import {script} from '../editor/script.js'

test('editor links skip deleted beats and locate an added turn by its real source',()=>{
 const draft=structuredClone(book)
 const page=()=>script(draft).find(p=>p.key==='venice/scenes/arrival')
 page().lines[1].insert('hero','Test the added turn.')
 page().lines[0].remove()
 const card={key:'abc',script:'arrival.2',id:'hero',lines:['Test the added turn.'],
  context:{indices:[1],route:'ship',timeline:[{file:'a'},{file:'b'}]}}
 const {entries,links,timelines}=sceneIndex(draft,[card])
 const ref='venice/scenes/arrival/2'
 assert.deepEqual(links.abc,[ref])
 assert.equal(entries[ref].end,1)
 assert.equal(timelines.ship[1].file,'b')
 assert.deepEqual(sceneIndex(draft,[{...card,id:'groom'}]).links,{})
})

test('duplicated quotes cannot claim a precise source without a scene identifier',()=>{
 const draft=structuredClone(book)
 const [first,second]=script(draft).find(p=>p.key==='village/opening').lines
 first.text=second.text='Repeated line'
 const card={key:'test',lines:[first.text],id:first.id,examples:[{frames:['abc']}]}
 assert.equal(second.id,first.id)
 assert.deepEqual(sceneIndex(draft,[card]).links,{})
 second.text='A different sentence'
 assert.equal(sceneIndex(draft,[card]).entries['village/opening/0'].frames[0],'abc')
})
