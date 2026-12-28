import test from 'node:test'
import assert from 'node:assert/strict'
import {profileFor,reviewStatus} from './tools/review-cast.js'
import {ceremony,exposure} from './wedding.js'

test('character briefs include films, exhibit commentators and the player',()=>{
 for(const {id,line} of [...ceremony,...exposure])if(line)assert.ok(profileFor({id}).voice)
 assert.equal(profileFor({id:'nell',room:'venice'}),profileFor({id:'nell',room:'station'}))
 assert.notEqual(profileFor({id:'mate',room:'venice-chapter'}),profileFor({id:'mate',room:'station'}))
 assert.equal(profileFor({id:'player'}).character,'Pip’s sibling')
 for(const [id,speaker] of Object.entries({gull:'groom',cutaway:'graves',portrait:'graves',nedPhoto:'ned',nellPhoto:'nell'}))
  assert.equal(profileFor({id,source:'passengers.'+id}),profileFor({id:speaker,room:'station'}))
 assert.throws(()=>profileFor({id:'understudy'}),/Missing character brief/)
})

test('the visitors have different knowledge on each side of the flash',()=>{
 assert.equal(profileFor({id:'mate',speaker:'PEAR'}).character,'Pear')
 assert.equal(profileFor({id:'groom',speaker:'BROOM'}).character,'Broom')
 for(const id of ['mate','groom']){
  const here=profileFor({id,room:'wedding'})
  for(const room of ['exposure','station','departure-loop','rocks'])assert.notEqual(profileFor({id,room}),here)
 }
})

test('legacy and new verdicts both reopen when their brief changes',()=>{
 const profile=profileFor({id:'pip'})
 const card={revision:'a',profile}
 const old={revision:'a',verdict:'pass'}
 assert.equal(reviewStatus(card,old,profile),'pass')
 assert.equal(reviewStatus(card,{...old,profile}),'pass')
 const changed={...card,profile:{...profile,wants:'Go home.'}}
 assert.equal(reviewStatus(changed,old,profile),'stale')
 assert.equal(reviewStatus(changed,{...old,profile}),'stale')
 assert.equal(reviewStatus({...card,revision:'b'},old,profile),'stale')
})

import {firstContacts,evidenceComplete} from './tools/review-contact.js'
test('a direct meeting cannot sign off a prop-first scene with identical text',()=>{
 const card={id:'host',examples:['tap host','tap desk','tap host','use PEN desk'].map((action,i)=>({
  before:String(i),after:'x',route:'foyer → '+action
 }))}
 card.contacts=firstContacts(card,key=>({conversations:key==='3'?{desk:{voice:'host'}}:{}}))
 assert.deepEqual(card.contacts.map(c=>c.kind),['talk','prop'])
 const row={cause:'A guest approached',inference:'Find the owner',risk:'May mistake the price for a request'}
 assert.equal(evidenceComplete(card,{'tap host':row}),false)
 assert.equal(evidenceComplete(card,{'tap host':row,'tap desk':row}),true)
 assert.equal(evidenceComplete(card,{'tap host':row,'tap desk':{cause:'fine'}}),false)
})
