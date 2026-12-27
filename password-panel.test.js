import test from 'node:test'
import assert from 'node:assert/strict'
import {passwordPanel,readEntry,passwordFromLink} from './password-panel.js'

test('copy sends the exact password or a fresh link and leaves a manual copy on failure',async()=>{
 const nodes=new Map()
 const get=id=>{
  if(!nodes.has(id))nodes.set(id,{showModal(){this.open=true},select(){this.selected=true}})
  return nodes.get(id)
 }
 globalThis.document={querySelector:get}
 globalThis.location={href:'https://example.org/game/?state=hotel#old'}
 const copies=[]
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>copies.push(text)},configurable:true})
 const saved='W1.z_A-8'
 passwordPanel({save:()=>saved})
 get('#getCode').onclick()
 await get('#copyCode').onclick()
 await get('#copyLink').onclick()
 assert.deepEqual(copies,[saved,'https://example.org/game/#password='+saved])
 assert.equal(passwordFromLink(copies[1]),saved)
 assert.equal(readEntry(' '+copies[1]+'\n'),saved)
 delete navigator.clipboard
 await get('#copyLink').onclick()
 assert.equal(get('#code').value,copies[1])
 assert.ok(get('#code').selected)
})
