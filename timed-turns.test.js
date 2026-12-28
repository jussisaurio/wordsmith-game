import test from 'node:test'
import assert from 'node:assert/strict'
import {speech,timedTurns} from './dialogue.js'
import {Sequence} from './wedding.js'
import {Departure} from './departure.js'

test('added wedding lines keep the shot without replaying its opening cue or motion',()=>{
 const first={duration:3,cue:'start',...speech(['pip',{text:'Cake!',after:[['hero','Here.'],['pip','Oh!']]}])}
 const cheer={shot:'cheer',duration:2.4,cue:'applause'}
 const film=new Sequence([first,cheer].flatMap(timedTurns),true)
 film.next()
 assert.deepEqual(film.beat,{duration:3,cue:'start',id:'pip',line:'Cake!'})
 film.tick(3)
 assert.equal(film.beat.id,'hero')
 assert.equal(film.beat.line,'Here.')
 assert.equal(film.beat.cue,undefined)
 assert.equal(film.shotProgress,1)
 film.next()
 assert.equal(film.beat.id,'pip')
 assert.equal(film.beat.line,'Oh!')
 film.tick(film.beat.duration)
 assert.equal(film.beat,cheer)
})

test('the first arrival plays edited speakers before the family exchange and can be skipped',()=>{
 const firstLook={id:'porter',duration:4,line:{text:'Land!',speaker:'mate',after:[['hero','Where?']]}}
 const pier={beam:'rocks'}
 const film=new Departure({route:'sea',pier,family:true,firstLook})
 while(film.beat&&film.beat.shot!=='pier')film.next()
 assert.deepEqual(film.beat,{shot:'pier',pier,duration:4,id:'mate',line:'Land!'})
 film.next()
 assert.equal(film.beat.pier,pier)
 assert.equal(film.beat.shot,'pier')
 assert.equal(film.beat.id,'hero')
 assert.equal(film.beat.line,'Where?')
 assert.equal(film.shotProgress,1)
 film.next()
 assert.equal(film.beat.shot,'tickets')
 film.skip()
 assert.equal(film.beat,undefined)
})
