import {wedding} from './town-rules.js'

// Seconds are the automatic pace. A tap cuts to the next beat.
export const ceremony=[
 {duration:3,id:'pip',line:wedding.line,cue:'start'},
 {duration:2,id:'groom',line:'Was there some doubt?'},
 {duration:2,id:'pip',line:'Considerable.'},
 {duration:3,id:'officiant',line:'Do you take Pip to be your wife?'},
 {duration:1.6,id:'groom',line:'I do.'},
 {duration:4,id:'officiant',line:'Pip, do you take this man to be your husband?'},
 {duration:1.6,id:'pip',line:'I do.'},
 {duration:2.4,shot:'cheer',cue:'applause'},
 {duration:2.5,shot:'group',id:'photographer',line:'A little closer together.'},
 {duration:2.4,shot:'ears',id:'mate',line:'Can you see both my ears?'},
 {duration:2.4,shot:'posing',id:'photographer',line:'Hold still.'},
 {duration:5,shot:'photo',revealIdentity:true,cue:'flash',stops:[2]},
 {duration:1.9,shot:'startled'},
 {duration:2.7,shot:'changed',id:'pip',line:'Oh, look at him. Isn’t he handsome?'},
 {duration:3,shot:'changed',id:'pip',line:'Will you pick up the pictures? I want to send one to Mum.'},
 {duration:3.2,shot:'deck',id:'skipper',line:'Come on, lad. Give us a hand with the ropes.'},
 {duration:2.7,shot:'close'}
]
export const exposure=[
 {duration:1.6,shot:'inspect'},
 {duration:3.1,shot:'moving'},
 {duration:3.9,shot:'tunnel',revealIdentity:true,cue:'rush'},
 {duration:3.2,shot:'arrive',id:'groom',line:'Pip? Where’s Pip?'},
 {duration:3.4,shot:'arrive',id:'mate',line:'Let’s get out of here. We’ve got a wedding to get back to.'}
]
export class Sequence {
 constructor(beats,preview=false){
  this.beats=beats
  this.index=preview?-1:0
  this.time=0
 }
 get beat(){return this.index<0?{shot:'ready',duration:Infinity}:this.beats[this.index]}
 get exposure(){return Math.min(1,this.time/2)}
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
