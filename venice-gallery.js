import {tools} from './works-art.js'
import {venicePerson} from './venice-people.js'
import {rooms} from './venice-map.js'
import {scenes} from './venice-lines.js'
import {pixelSprite} from './pixel-sprite.js'
import {center} from './town-geometry.js'

const ink='#201934',navy='#25365c',blue='#456ca0',silver='#a7cadd',white='#fffeea',
 brass='#a65631',amber='#ee9235',gold='#ffd45a',cream='#fff0ad',wine='#822844',
 red='#e74444',coral='#ff8055',foam='#a1f2e1',teal='#2c9094'

function crown({r},x,y){
 r(x-5,y,11,5,ink);r(x-4,y+1,9,3,amber)
 for(const i of [-4,0,4]){
  const h=i?2:3
  r(x+i-1,y-h,3,h+1,ink);r(x+i,y-h+1,1,h+1,gold)
  r(x+i,y-h+1,1,1,cream)
 }
 r(x-4,y+1,9,1,gold);r(x,y+2,1,1,wine)
}

function coxswain(c,t,talking){
 venicePerson(c,'dot',t,talking)
 crown(tools(c),15,3)
}

// Bill's folded wing cradles the model. The other holds the pose of a dip.
function captain(c,cast,carrying,t,reach,talking){
 const p=tools(c),{r,oval,line}=p
 const down=cast?amber:silver,light=cast?gold:white,coat=cast?brass:navy,trim=cast?gold:blue
 function puff(x,y,w,h,col){
  oval(x,y,w,h,ink);oval(x,y,w-1,h-1,col)
 }
 r(12,21,4,9,ink);r(13,23,2,6,amber)
 puff(16,29,5,2,amber);r(13,28,5,1,gold)
 line(10,21,5,24,4,ink);line(10,22,6,24,2,amber)
 puff(5,24,3,2,gold)
 line(16,16,27,reach,6,ink);line(17,17,28,reach+1,4,down)
 line(18,17,28,reach+1,2,light)
 r(26,reach+1,2,4,coat);r(27,reach+1,1,4,gold)
 puff(14,18,10,8,coat);oval(17,19,5,5,trim)
 r(17,17,2,4,cream);r(16,21,4,2,gold)
 puff(15,10,7,7,down);oval(16,9,5,6,light)
 r(17,8,3,4,ink);r(18,8,1,1,cream)
 puff(23,14,8,4,amber);oval(23,14,6,2,cast?gold:coral)
 r(16,12,16,1,ink);r(17,12,13,1,gold);r(18,12,6,1,cream)
 r(16,13,15,talking&&Math.sin(t*23)>0?3:1,ink)
 r(7,5,16,3,ink);r(9,5,11,1,gold)
 crown(p,14,1)
 if(carrying){
  r(0,15,12,4,ink);r(1,16,9,1,cream);r(2,17,9,2,amber)
  r(1,13,3,3,ink);r(2,14,1,2,gold)
 }
 puff(9,18,6,5,trim)
 for(let i=0;i<3;i++)line(5+i*2,17,9+i*2,20,1,down)
 r(5,15,8,2,gold);r(6,15,4,1,cream)
}

export function rescueMosaic(c){
 const p=tools(c),{r,line,oval}=p
 c.save();c.translate(318,27)
 for(const [d,color] of [ink,brass,gold,ink,amber,ink,navy].entries())r(d,d,126-2*d,74-2*d,color)
 for(let i=0;i<28;i++){
  const x=8+i*4
  line(x,9+i%7,x-5,16+i%7,1,'#80bcdc88')
  for(const y of [2,70])r(x,y,2,2,i%2?wine:cream)
 }
 for(const x of [17,103]){
  oval(x,47,11,13,teal);oval(x+3,39,9,7,foam)
  oval(x+6,44,8,8,navy);oval(x+10,39,2,2,white)
 }
 c.save();c.translate(29,17);captain(c,false,false,0,18,false);c.restore()
 c.save();c.translate(62,23);c.scale(.75,.75);coxswain(c,0,false);c.restore()
 for(const [a,col] of [[9,ink],[8,gold],[6,brass],[5,navy]])oval(83,42,a,a,col)
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4
  line(83,42,83+11*Math.cos(angle),42+11*Math.sin(angle),1,gold)
 }
 oval(83,42,2,2,cream)
 for(let j=0;j<17;j++){
  const left=21+Math.floor(j/2),right=108-j
  r(left,47+j,right-left,1,j===0||j===4?ink:j<4?cream:j<11?red:wine)
 }
 for(const x of [39,69]){
  oval(x,53,6,6,ink);oval(x,53,5,5,red)
  r(x-1,48,3,11,white);r(x-5,52,11,3,white);oval(x,53,2,2,ink)
 }
 for(let x=6;x<120;x++){
  const y=60+Math.round(3*Math.sin(x*.31))
  r(x,y,1,68-y,teal);r(x,y,1,2,foam)
 }
 for(let x=6;x<120;x+=3)for(let y=6;y<68;y+=3){
  r(x,y,2,2,(x*7+y*13)%17<5?'#fff5b422':'#12163828')
 }
 c.restore()
}

export function worktable(c,x,y){
 const {r,oval,line}=tools(c)
 c.save();c.translate(x,y)
 oval(32,28,31,3,'#20193466')
 for(const u of [4,55]){
  r(u,16,5,14,ink);r(u+1,19,3,9,brass);r(u+1,22,3,2,gold)
 }
 r(1,8,62,14,ink);r(2,9,60,11,brass);r(2,10,60,7,amber)
 r(10,12,24,17,ink);r(11,13,22,15,teal);r(12,13,3,14,foam)
 for(let i=12;i<33;i+=3)r(i,25,2,1,cream)
 // Handwheel, spool and presser foot of the sewing machine.
 r(5,14,25,2,ink);r(7,4,19,6,ink);r(20,6,6,9,ink)
 r(8,6,2,8,ink);r(9,10,1,4,white);r(8,5,14,1,gold)
 r(13,0,6,4,ink);r(14,1,4,2,red)
 for(const [a,col] of [[5,ink],[4,gold],[3,navy],[1,cream]])oval(26,7,a,a,col)
 for(const [i,col] of [red,teal,white].entries()){
  const u=35+i*6
  r(u,6,5,8,ink);r(u+1,7,3,5,col);r(u,7,5,1,cream)
 }
 line(36,16,53,19,2,gold)
 for(let i=0;i<8;i++)r(36+i*2,16+i/3,1,1,ink)
 // The two portraits inside the folded dance card.
 r(49,0,15,14,ink);r(50,1,13,12,cream);r(56,1,1,12,amber)
 oval(53,6,2,3,coral);r(51,3,2,2,white);r(54,5,1,2,ink)
 oval(60,5,2,3,white);r(58,3,4,1,navy);r(59,5,1,1,ink);r(57,6,4,2,amber)
 r(51,10,4,1,wine);r(58,10,4,1,wine)
 c.restore()
}

function bench({r},x,y){
 for(const d of [-12,9]){
  r(x+d,y+8,4,7,ink);r(x+d+1,y+9,2,5,brass)
 }
 r(x-16,y,32,12,ink);r(x-15,y+1,30,9,brass)
 r(x-15,y+1,30,6,amber);r(x-15,y+7,30,1,gold)
 for(let i=-13;i<15;i+=5)r(x+i,y+9,2,1,cream)
}

// Pia's brass template stands behind the dish. Its bore is narrower than
// the plate, with the same rivets and turned rim as the postal passage.
function pastryBench(c){
 const p=tools(c),{r,oval}=p
 const [x,y]=center(rooms.glassworks.sites.pie)
 bench(p,x,y+1)
 for(const d of [-10,6]){
  r(x+d,y-4,5,10,ink);r(x+d+1,y-3,3,8,brass);r(x+d+1,y-3,1,8,gold)
 }
 for(const [a,col] of [[11,ink],[10,brass],[9,gold],[7,ink],[6,navy]])oval(x,y-8,a,a,col)
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4
  oval(x+9*Math.cos(angle),y-8+9*Math.sin(angle),1,1,i%2?brass:cream)
 }
}

export function galleryBackdrop(c,s){
 if(s.room==='glassworks')return pastryBench(c)
 if(s.room!=='palace')return
 const {r,oval}=tools(c)
 const [x,y]=center(rooms.palace.sites.heels)
 r(x-16,y-16,32,30,ink);r(x-14,y-14,28,26,'#9bdbca')
 oval(x,y+11,15,4,ink);oval(x,y+10,14,4,gold);oval(x,y+10,13,3,wine)
 for(const i of [-10,-5,0,5,10])r(x+i,y+14,1,1,cream)
}

function applause(c,t){
 const {line,oval}=tools(c)
 venicePerson(c,'porter',t)
 for(let i=0;i<4;i++)for(const d of [-1,1]){
  const y=19+i*4,x=16+d*(2+Math.round(6*Math.abs(Math.sin(t*7-i*.2))))
  const side=16+d*(15-i)
  line(side-2,y-2,x-2,y-2,4,ink);line(side-1,y-1,x-1,y-1,2,blue)
  oval(x,y,2,2,ink);oval(x,y,1,1,silver)
 }
}

const dancer=pixelSprite((c,t,talking)=>{
 const {r}=tools(c)
 venicePerson(c,'vera',t,talking)
 // White camellia and pearl choker, repeated in her portrait.
 const lift=Number(Math.sin(t*2.7+'vera'.charCodeAt(1)*.8+4)>.4)
 for(const [u,z] of [[23,4],[26,7],[23,10],[20,7]])r(u-1,z-lift-1,4,4,white)
 r(22,6-lift,4,4,amber);r(22,6-lift,3,2,gold)
 for(let i=0;i<5;i++)r(8+4*i,22-lift+(i===2?2:0),2,2,white)
})

export function galleryActors(c,s,t,v,drawables){
 const skip=new Set()
 if(s.room!=='hall'&&s.room!=='palace')return skip
 if(v.reduced)t=0
 const hall=s.room==='hall',sites=rooms[s.room].sites
 const vera=hall?'veraHall':'vera',word=hall?s.tile(sites.pelican)?.word:''
 const cast=word==='GOLD PELICAN',paired=word==='PELICAN'
 const reunion=hall&&v.dialogue===scenes.wakeBill
 const turn=t*2.7,dip=paired?(v.reduced||reunion&&v.page===0?1:Math.max(0,Math.sin(turn/2))**3):0
 const sway=Math.round(Math.sin(turn)*(hall?5:3)),step=Math.round(2*Math.cos(turn*3))
 function place(id,draw){
  skip.add(id)
  drawables.push([...center(sites[id]),draw])
 }
 if(hall&&(cast||paired))place('pelican',()=>{
  const {r}=tools(c)
  if(paired)c.translate(-Math.round(4*dip),Math.round(3*dip))
  captain(c,cast,!s.flags.awakeBill,t,cast?18:20+Math.round(5*dip),v.speaker==='bill')
  if(cast){
   const x=6+Math.round(2*Math.sin(t*3))
   r(x-2,14,5,1,white);r(x,12,1,5,white)
  }
 })
 if(hall&&s.actor('dot'))place('dot',()=>{
  c.translate(5,8);c.scale(.7,.7);coxswain(c,t,v.speaker==='dot')
 })
 if(reunion&&v.page<2&&s.actor('attendant')==='porter')place('attendant',()=>applause(c,t))
 if(s.actor(vera))place(vera,()=>{
  const {line,oval}=tools(c)
  const x=sway+Math.round(5*dip),y=step-Math.round(4*dip)
  if(hall&&(cast||paired)){
   const hand=paired?28-Math.round(4*dip):28
   const high=paired?-9+Math.round(8*dip):-11
   const elbow=hand+4+Math.round(3*Math.sin(turn)),wrist=3+Math.round(4*dip)
   for(const [w,col] of [[5,ink],[3,red],[1,coral]]){
    const d=w>>1
    line(x+24-d,y+17-d,elbow-d,wrist-d,w,col)
    line(elbow-d,wrist-d,hand-d,high-d,w,col)
   }
   oval(hand,high,3,2,ink);oval(hand,high,2,1,coral)
   for(let i=1;i<4;i++)oval(hand+(elbow-hand)*i/4-1,high+(wrist-high)*i/4,1,0,cream)
  }
  c.translate(16+x,19+y)
  c.rotate(.18*Math.sin(turn)+.85*dip)
  if(!hall&&Math.cos(turn)<0)c.scale(-1,1)
  c.translate(-16,-19)
  dancer(c,t,v.speaker==='vera')
 })
 return skip
}
