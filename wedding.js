import {book,speech,timedTurns} from './dialogue.js'
const script=book.village.wedding

// Seconds are the automatic pace. A tap cuts to the next beat.
export const ceremony=[
 {duration:3,...speech(script[0]),cue:'start'},
 {duration:2,...speech(script[1])},
 {duration:2,...speech(script[2])},
 {duration:3,...speech(script[3])},
 {duration:1.6,...speech(script[4])},
 {duration:4,...speech(script[5])},
 {duration:1.6,...speech(script[6])},
 {duration:2.4,shot:'cheer',cue:'applause'},
 {duration:2.5,shot:'group',...speech(script[7])},
 {duration:2.4,shot:'ears',...speech(script[8])},
 {duration:2.4,shot:'posing',...speech(script[9])},
 {duration:5,shot:'photo',revealIdentity:true,cue:'flash',stops:[2]},
 {duration:1.9,shot:'startled'},
 {duration:2.7,shot:'changed',...speech(script[10])},
 {duration:3,shot:'changed',...speech(script[11])},
 {duration:3.2,shot:'deck',...speech(script[12])},
 {duration:2.7,shot:'close'}
].flatMap(timedTurns)
export const exposure=[
 {duration:1.6,shot:'inspect'},
 {duration:3.1,shot:'moving'},
 {duration:3.9,shot:'tunnel',revealIdentity:true,cue:'rush'},
 {duration:3.2,shot:'arrive',...speech(script[13])},
 {duration:3.4,shot:'arrive',...speech(script[14])}
].flatMap(timedTurns)
export class Sequence {
 constructor(beats,preview=false){
  this.beats=beats
  this.index=preview?-1:0
  this.time=0
 }
 get beat(){return this.index<0?{shot:'ready',duration:Infinity}:this.beats[this.index]}
 get exposure(){return Math.min(1,this.time/2)}
 get shotProgress(){return this.beat.continuation?1:Math.min(1,this.time/this.beat.duration)}
 skip(){this.index=this.beats.length}
 next(){
  const stop=this.beat?.stops?.find(seconds=>seconds>this.time)
  if(stop!==undefined)this.time=stop
  else this.advance()
 }
 advance(){
  if(!this.beat)return
  this.index++
  this.time=0
 }
 tick(dt){
  this.time+=dt
  if(this.beat&&this.time>=this.beat.duration){this.advance();return true}
  return false
 }
}
export class Title extends Sequence {
 constructor(identity){
  super([{shot:'title',duration:Infinity}])
  this.identity=identity
 }
}
export class Wedding extends Sequence {
 constructor(cake,preview=false){
  super(ceremony,preview)
  this.cake=cake
 }
}
export class Exposure extends Sequence {
 constructor(subject,portrait=false,origin=69){
  super(portrait?[{duration:3.5,shot:'portrait'}]:exposure)
  this.subject=subject
  this.origin=origin
 }
}
