import test from 'node:test'
import assert from 'node:assert/strict'
import {book} from '../dialogue.js'
import {script} from './script.js'
import {editHistory} from './history.js'
import {mergeDraft} from './merge.js'

test('undo and redo operate on a whole shared beat across structural changes',()=>{
 const draft=structuredClone(book),edits=editHistory()
 const where='venice/scenes/early'
 const pages=()=>script(draft)
 const lines=key=>pages().find(p=>p.key===key).lines
 const first=lines(where)[0]
 const original=first.text
 edits.edit(first,where,0,()=>first.insert('hero'),1)
 const reply=lines(where)[1],group={}
 edits.edit(reply,where,1,()=>{reply.text='Can'},1,group)
 edits.edit(reply,where,1,()=>{reply.text='Can you swim?'},1,group)
 const other='venice/scenes/honour'
 assert.equal(lines(other)[1].text,'Can you swim?')
 edits.edit(reply,where,1,()=>reply.remove(),0)
 assert.equal(lines(other)[0].text,original)
 assert.deepEqual(edits.undo(),{page:where,index:1})
 assert.equal(lines(other)[1].text,'Can you swim?')
 edits.undo()
 assert.equal(lines(other)[1].text,'')
 edits.undo()
 assert.deepEqual(draft,book)
 assert.equal(edits.canUndo,false)
 assert.deepEqual(edits.redo(),{page:where,index:1})
 edits.redo()
 assert.equal(lines(other)[1].text,'Can you swim?')
 const updated=lines(other)[1]
 edits.edit(updated,other,1,()=>updated.revoice('groom'))
 assert.equal(edits.canRedo,false)
 assert.equal(lines(where)[1].id,'groom')
 edits.clear()
 assert.equal(edits.undo(),undefined)
})

test('rebase preserves unsaved follow-up edits without restoring outdated lines from a second tab',()=>{
 const base={one:'a',two:'b',three:'c'}
 const snapshot={...base,one:'local'}
 const persisted=mergeDraft(base,snapshot,{...base,two:'remote'})
 const draft={...snapshot,one:'local again',three:'still typing'}
 assert.deepEqual(mergeDraft(snapshot,draft,persisted),{one:'local again',two:'remote',three:'still typing'})
 assert.throws(()=>mergeDraft(snapshot,{...draft,two:'racing'},persisted),/Conflicting/)
})
