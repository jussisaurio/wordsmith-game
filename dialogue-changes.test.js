import test from 'node:test'
import assert from 'node:assert/strict'
import {dialogueChanges} from './tools/dialogue-changes.js'

test('validate transfers against the scene cue independently of dialogue wording',()=>{
 const trade=exchange=>dialogueChanges(['TROUSER','PRESS'],['CLOAK','PRESS'],{lines:['At last!','Here.'],exchange})
 const cue={given:'TROUSER',received:'CLOAK',page:1}
 assert.deepEqual(trade(cue),{summary:'−TROUSER +CLOAK',invalid:false})
 for(const bad of [undefined,{page:0,received:'CLOAK'},{...cue,page:2},{...cue,received:'PRESS'},{...cue,given:'PRESS'}])
  assert.equal(trade(bad).invalid,true)
 assert.equal(dialogueChanges([],[],{lines:['Here.'],exchange:{page:0,received:'ROSE'}}).invalid,true)
})
