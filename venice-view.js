import {threshold} from './threshold-art.js'
import {meal,feedingPose} from './feeding.js'
import {lairArt} from './venice-lair-art.js'
import {lightArt} from './venice-light-art.js'
import {deckArt} from './venice-deck-art.js'
import {postArt} from './venice-post-art.js'
import {palaceArt} from './venice-palace-art.js'
import {marketArt} from './venice-market-art.js'
import {hallArt} from './venice-hall-art.js'
import {canalArt} from './venice-canal-art.js'
import {tradeArt} from './venice-trade-art.js'
import {baths} from './venice-baths.js'
import {lowerLanding} from './venice-dive.js'
import {veniceFilm,durations} from './venice-film.js'
import {parse} from './venice-words.js'
import {scenes} from './venice-lines.js'
import {cityLife} from './venice-life.js'
import {veniceGround} from './venice-ground.js'
import {galleryBackdrop,galleryActors} from './venice-gallery.js'
import {liftArt,veniceProps} from './venice-props.js'
import {worldSprite,veniceWord,veniceActor} from './venice-items.js'
import {venicePerson} from './venice-people.js'
import {center} from './town-geometry.js'
import {paint} from './room-art.js'
import {tools} from './works-art.js'
import {drawRebuff} from './rejection.js'
import {isBoard,rooms,edge,edges,boarding} from './venice-map.js'

const setpieces=new Set(['steamer','landing','dock','deckhouse','bridge','bell','secured','museum','haul','gauge'])
function sprite(c,x,y,draw){
 c.save();c.translate(Math.round(x)-16,Math.round(y)-16);draw();c.restore()
}
// Paired striped piles mark every side crossing, including the interior galleries.
function sideBridges(c,room){
 const {r,oval}=tools(c)
 for(const dir of ['W','E']){
  if(!room[dir])continue
  c.save()
  if(dir==='E'){c.translate(480,0);c.scale(-1,1)}
  r(0,157,32,39,'#221831')
  for(let i=0;i<32;i+=8){
   r(i,160,7,32,'#bc744b')
   r(i,160,2,32,'#eead6a')
   for(const y of [162,188])r(i+3,y,2,2,'#674253')
  }
  for(const y of [159,195]){
   r(0,y-3,33,5,'#211731');r(0,y-2,33,2,'#ffc677')
  }
  for(const y of [159,212]){
   r(17,y-18,11,21,'#211731');r(19,y-17,7,19,'#fff6ca')
   for(let j=0;j<7;j++)for(const k of [0,8])r(19+j,y-13+k-(j>>1),1,4,'#c7364e')
   oval(22,y-18,6,4,'#211731');oval(22,y-18,4,3,'#ec9046');r(20,y-20,4,2,'#fff6ca')
  }
  c.restore()
 }
}
const interiors={lair:lairArt,light:lightArt,deck:deckArt,post:postArt,palace:palaceArt,market:marketArt,hall:hallArt}
export function drawVenice(c,s,t,v){
 const {room}=s,sites=rooms[room].sites,state=s.v
 c.save()
 if(v.reduced)t=0
 c.imageSmoothingEnabled=false
 if(v.inspection){
  const {actor,drawing}=v.inspection
  const {r,line,oval}=tools(c)
  if(drawing){
   interiors[room]?.(c,t,state)
   r(0,0,480,320,'#241738db')
   r(134,42,216,225,'#1c1029');r(130,38,216,225,'#eed699')
   for(const [a,col] of [[85,'#543535'],[81,'#f8e6ab'],[69,'#553c37'],[67,'#edd294'],[40,'#553c37'],[36,'#edd294']])oval(238,145,a,a,col)
   line(242,59,256,77,4,'#542c38');line(256,77,248,91,4,'#542c38')
   for(let i=0;i<9;i++){
    const a=2*Math.PI*i/9
    oval(238+54*Math.cos(a),145+54*Math.sin(a),12,8,'#765148')
   }
   for(const x of [154,322])r(x,225,2,20,'#542c38')
   r(154,237,170,2,'#542c38')
  }else deckArt(c,t,{...state,repaired:false,ring:false})
  if(actor)sprite(c,drawing?365:207,drawing?196:174,()=>venicePerson(c,actor,t,true,true))
  sprite(c,drawing?110:260,drawing?193:175,()=>paint(c,'hero',t,'up',false))
  c.restore()
  return
 }
 if(state.boarded){
  const scene=state.loaded?'load':'board'
  veniceFilm(c,scene,durations[scene]+t%30,state)
  c.restore()
  return
 }
 if(interiors[room])interiors[room](c,t,state)
 else{
  veniceGround(c,room,t)
  const detail=room==='quay'||room==='bridge'?canalArt:tradeArt
  detail(c,room,t,state)
 }
 sideBridges(c,rooms[room])
 galleryBackdrop(c,s,t,v)
 if(v.refit)state.refit=v.fraction
 if(room==='hall')lowerLanding(c,t,state)
 if(v.drift)state.drift=v.fraction*v.fraction*(3-2*v.fraction)
 if(v.strain)state.strain=v.fraction
 if(v.lifter&&!v.reduced)state.lift=v.refit?Math.max(0,v.fraction*2-1):v.fraction
 veniceProps(c,room,t,state)
 const {r,oval}=tools(c)
 cityLife(c,room,t)
 if(room==='baths')baths(c,s,t,v)
 for(const [d,n] of Object.entries(edges))if(edge(room,n))threshold(c,n,d)
 for(const [id,d] of Object.entries(boarding))if(sites[id]!=null&&s.isPassage(sites[id]))threshold(c,sites[id],d)
 const drawables=[]
 const drawn=galleryActors(c,s,t,v,drawables)
 const audience=[scenes.honour,scenes.early,scenes.abdicate].includes(v.dialogue)
 if(audience)drawables.push([208,272,()=>venicePerson(c,'groom',t)])
 for(const [id,n] of Object.entries(sites)){
  if(drawn.has(id)||id==='porter'&&v.lifter==='GIANT'&&!v.reduced||id==='alba'||id==='ida')continue
  const actor=audience&&id==='mate'?'king':s.actor(id),item=s.tile(n)
  const [x,y]=center(n)
  if(actor&&!(item&&parse(item.word).traits.length)){
   const waiting=actor==='king'&&[scenes.honour,scenes.early].includes(v.dialogue)&&v.page<3
   const who=waiting?'mate':actor
   drawables.push([x,y,()=>{
    if(who==='saurus'&&v.x>=x){c.translate(32,0);c.scale(-1,1)}
    const eating=who==='saurus'&&v.exchange?feedingPose(v.fraction*meal.end):null
    venicePerson(c,who,t,v.speaker===who,true,eating)
   }])
  }
 }
 for(const item of s.world.all()){
  if(!item.at.startsWith('tile:'+room+':'))continue
  const n=Number(item.at.split(':')[2]),id=s.site(n)
  if(drawn.has(id)||setpieces.has(id)||s.actor(id)&&!parse(item.word).traits.length)continue
  if(id==='alba'||id==='ida')continue
  const [x,y]=center(n)
  if(s.actor(id)){
   drawables.push([x,y,()=>veniceActor(c,item.word,t,v.speaker===s.actor(id))])
  }else if(id==='board'&&isBoard(item.word)){
   sprite(c,x,y+14,()=>{
    c.translate(32,0);c.rotate(Math.PI/2);worldSprite(c,item.word,t,state)
   })

  }else drawables.push([x,y,()=>worldSprite(c,item.word,t,state)])
 }
 liftArt(c,s,t,v,drawables)
 drawables.push([v.x,v.y,()=>paint(c,'hero',t,v.face,v.moving)])
 for(const [x,y,draw] of drawables.sort((a,b)=>a[1]-b[1])){
  oval(x,y+12,12,3,'#21173155')
  sprite(c,x,y,draw)
 }
 if(v.exchange&&sites.saurus!=null){
  const [a,b]=center(sites.saurus)
  const at=v.fraction*meal.end,side=v.x>=a?1:-1
  const mouth=a+side*10
  if(at<meal.bites[0]||at>=meal.spit){
   const out=at>=meal.spit
   const u=out?(at-meal.spit)/(meal.end-meal.spit):1-at/meal.bites[0]
   const x=mouth+(v.x-mouth)*u,y=b+(v.y-b)*u-(out?42:22)*Math.sin(u*Math.PI)
   sprite(c,x,y,()=>{
    c.translate(16,16);c.scale(.3+.7*u,.3+.7*u);c.translate(-16,-16)
    veniceWord(c,out?v.exchange.to:v.exchange.from,t)
   })
  }
  for(const bite of [...meal.bites,meal.burp]){
   const u=(at-bite)/.22
   if(u<0||u>1)continue
   for(let i=0;i<4;i++){
    const x=mouth+side*u*(9+i*3),y=b-3-u*i*6
    if(bite===meal.burp){
     oval(x,y,3,3,'#b9ffeb');oval(x,y,2,2,'#218d70')
    }else r(x,y,2,2,'#ffec80')
   }
  }
 }
 const n=v.hover
 if(n>=0&&(s.site(n)||s.surface(n)||s.walkable(n)||edge(room,n))){
  const [x,y]=center(n),color=s.chosen?'#ffeb8f':'#a1ffd6'
  for(const a of [-1,1])for(const b of [-1,1]){
   r(x+15*a,y+15*b,-6*a,-b,color);r(x+15*a,y+15*b,-a,-6*b,color)
  }
 }
 if(v.rebuff)drawRebuff(c,center(v.rebuff.n),v.now-v.rebuff.time,v.reduced)
 c.restore()
}
