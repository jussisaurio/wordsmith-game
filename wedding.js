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
 {duration:2.4,shot:'book',id:'officiant',line:'…and otherwise?'},
 {duration:1.6,id:'pip',line:'I do.'},
 {duration:2.4,shot:'cheer',cue:'applause'},
 {duration:2.5,shot:'group',id:'photographer',line:'A little closer together.'},
 {duration:2.4,shot:'squeeze',id:'mate',line:'Can you see both my ears?'},
 {duration:1.7,shot:'squeeze',id:'photographer',line:'Hold still.'},
 {duration:5,shot:'photo',cue:'flash'},
 {duration:2.7,shot:'changed',id:'pip',line:'Thank you for the cake.'},
 {duration:3,shot:'changed',id:'pip',line:'I knew I could count on you.',cue:'rattle'},
 {duration:3.2,shot:'deck',id:'skipper',line:'Come on, lad. Give us a hand with the ropes.'},
 {duration:2.3,shot:'deck'},
 {duration:3.3,shot:'chapter'}
]
export class Wedding {
 constructor(cake,preview=false){
  this.cake=cake
  this.index=preview?-1:0
  this.time=0
 }
 get beat(){return this.index<0?{shot:'ready',duration:Infinity}:ceremony[this.index]}
 get exposure(){return Math.min(1,this.time/2)}
 skip(){this.index=ceremony.length}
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
