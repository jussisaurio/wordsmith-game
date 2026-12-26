import test from 'node:test'
import assert from 'node:assert/strict'
import {mix,soundtrack,foreground} from './town-mix.js'

test('overlapping effects and voices keep the music down through the last syllable',t=>{
 const track={},voice=new EventTarget(),cue=new EventTarget()
 t.mock.timers.enable({apis:['setInterval']})
 soundtrack(track)
 assert.equal(track.volume,mix.music)
 foreground(voice)
 foreground(cue)
 assert.equal(track.volume,mix.duck)
 cue.dispatchEvent(new Event('ended'))
 t.mock.timers.tick(600)
 assert.equal(track.volume,mix.duck)
 voice.dispatchEvent(new Event('ended'))
 t.mock.timers.tick(250)
 assert.ok(track.volume>mix.duck&&track.volume<mix.music)
 t.mock.timers.tick(250)
 assert.ok(Math.abs(track.volume-mix.music)<1e-6)
})
