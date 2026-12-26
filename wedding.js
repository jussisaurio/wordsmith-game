import {wedding} from './town-rules.js'

// Seconds are the automatic pace. A tap cuts to the next beat.
export const ceremony=[
 {duration:3,id:'pip',line:wedding.line,cue:'start'},
 {duration:2,id:'groom',line:'Was there some doubt?'},
 {duration:2,id:'pip',line:'Considerable.'},
 {duration:4,id:'officiant',line:'Pip, do you take this man to be your husband?'},
 {duration:1.6,id:'pip',line:'I do.'},
 {duration:3.6,id:'officiant',line:'And do you promise to love him, in sickness and in…'},
 {duration:2.2,shot:'book',cue:'pause'},
 {duration:2.4,shot:'book',id:'officiant',line:'…wealth.'},
 {duration:1.6,id:'pip',line:'I do.'},
 {duration:2.4,shot:'cheer',cue:'applause'},
 {duration:2.5,shot:'group',id:'photographer',line:'A little closer together.'},
 {duration:2.4,shot:'ears',id:'mate',line:'Can you see both my ears?'},
 {duration:2.4,shot:'posing',id:'photographer',line:'Hold still.'},
 {duration:5,shot:'photo',cue:'flash'},
 {duration:2.7,shot:'changed',id:'pip',line:'Oh, that’s a lovely one of him.'},
 {duration:3.2,shot:'deck',id:'skipper',line:'Come on, lad. Give us a hand with the ropes.'},
 {duration:2.7,shot:'close'},
 {duration:3.3,shot:'chapter'}
]
export const exposure=[
 {duration:2.7,shot:'prints'},
 {duration:3.1,shot:'knock',cue:'knock'},
 {duration:2,shot:'wind',cue:'wind'},
 {duration:2.1,shot:'camera',id:'photographer',line:'Hold still.'},
 {duration:2.2,shot:'caught',cue:'flash'},
 {duration:3.9,shot:'tunnel',cue:'rush'},
 {duration:.8,shot:'arrive'}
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
  if(this.beat?.shot==='photo'&&this.exposure<1)this.time=2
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
