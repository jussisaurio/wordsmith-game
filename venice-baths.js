import {scenes} from './venice-lines.js'
import {heat} from './venice-race.js'
import {prize} from './venice-rules.js'
import {veniceActor,veniceWord} from './venice-items.js'
import {tools} from './works-art.js'
import {isBoard,rooms} from './venice-map.js'
import {basinBounds} from './venice-streets.js'

const ink='#201934',slate='#486184',sand='#e0b29b',white='#fff7d6',gold='#ffd46a',
 teal='#227782',mint='#82ffe0',foam='#e5ffef',wine='#822c57'
const progress=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)))

function basin({r}){
 const {left:x,top:y,right,bottom}=basinBounds,w=right-x,h=bottom-y
 r(x,y,w,h,ink)
 for(let i=2;i<w-3;i+=12)for(const edge of [y+2,bottom-12]){
  r(x+i,edge,11,10,sand);r(x+i,edge,11,2,white)
  r(x+i,edge+8,11,2,slate);r(x+i+4,edge+3,3,3,i%24===2?teal:wine)
 }
 for(const edge of [x+2,right-10])for(let i=13;i<h-13;i+=12){
  r(edge,y+i,8,11,sand);r(edge,y+i,8,2,white)
 }
 r(x+11,y+13,w-22,h-26,'#185579')
 r(x+13,y+18,w-26,h-34,teal)
 r(x+15,y+20,w-30,h-40,'#24b1ad')
 for(const edge of [x+13,right-26])for(const lane of [195,226]){
  r(edge,lane-2,14,4,teal);r(edge+6,lane-9,3,18,teal)
 }
 // Starting blocks flank the starting line.
 for(const lane of [176,240]){
  r(210,lane+7,34,11,ink);r(211,lane+8,32,8,slate)
  r(210,lane+5,34,8,sand);r(211,lane+5,31,2,white)
 }
}

function footstool({r,oval}){
 // The bow sits off to one side, clear of Ida's heels.
 r(223,251,31,15,ink);r(225,252,27,12,'#cf573e')
 r(221,249,35,7,ink);r(222,250,33,4,'#ff8360');r(223,250,31,1,white)
 r(228,250,6,14,wine);r(229,250,4,14,gold);r(229,250,1,14,white)
 for(const x of [226,235]){
  oval(x,257,5,4,ink);oval(x,257,4,3,gold);oval(x,257,2,1,wine)
 }
 r(228,255,5,5,ink);r(229,256,3,3,white)
}

function ripples({r},t){
 for(let i=0;i<62;i++){
  const dy=i*13%59-29,w=Math.sqrt(1-(dy/31)**2)*73
  const x=128+Math.sin(i*17)*w+3*Math.sin(t*2+i)
  r(x,210+dy,2+i%8,1,i%3?'#5adbd0':mint)
  if(i%8===0)r(x+1,209+dy,2,2,foam)
 }
 for(let x=51;x<211;x+=8){
  const y=210+Math.sin(x*.2+t*3)
  r(x,y,6,2,ink);r(x,y-1,6,2,x%16===3?'#f75b47':white)
 }
}

function starter({r,oval},t,u){
 oval(303,220,15,4,ink);oval(303,219,13,3,slate);oval(303,217,9,3,gold)
 r(292,193,5,25,ink);r(293,194,2,22,gold)
 oval(294,193,3,3,ink);oval(294,193,2,2,gold)
 const drop=progress(u,.01,.09)-progress(u,.88,1)
 for(let i=0;i<22;i++){
  const y=194+Math.sin(t*5-i*.25)*1.5+drop*10
  r(296+i,y,1,15,ink)
  if(i===21)continue
  for(let j=0;j<3;j++)r(296+i,y+1+j*4,1,4,(Math.floor(i/5)+j)%2?white:'#e73939')
 }
}

// The steward turns the one-length placard over as the first swimmer finishes.
// Times remain visible throughout the exchange, including with reduced motion.
function results(c,{r},times,u){
 const rows=[['ALBA',times.first,'#e5acff'],['IDA',times.second,mint]]
 c.save()
 r(27,46,139,25,ink)
 c.font='bold 12px monospace'
 c.textAlign='left'
 c.textBaseline='top'
 for(const [i,[name,time,color]] of rows.entries()){
  const y=46+i*12,finished=u>=.2+time
  c.fillStyle=color
  c.fillText(name,47,y)
  c.fillStyle=white
  c.fillText(finished?(100*time).toFixed(1)+' s':'--.- s',96,y)
  if(finished&&time===Math.min(times.first,times.second)){
   for(let j=0;j<5;j++)r(35+j,y+3+j,1,9-2*j,gold)
  }
 }
 c.restore()
}

export function baths(c,s,t,v){
 if(s.room!=='baths')return
 const brush=tools(c),{r,line}=brush
 const state=s.v,u=v.race??0
 const times=heat(s)
 basin(brush)
 ripples(brush,t)
 const wrapped=!s.flags.prize||v.upcoming===scenes.sisters||v.dialogue===scenes.sisters&&v.page===0
 if(wrapped)footstool(brush)
 starter(brush,t,u)
 const board=s.tile(rooms.baths.sites.board)?.word
 if(isBoard(board)){
  // Project the plank and its shadow beyond the busy mosaic coping.
  r(142,148,15,29,'#14223c99')
  r(139,144,14,30,ink);r(141,145,10,27,'#c37440')
  r(141,145,2,27,white);r(149,145,2,27,gold)
  r(141,170,10,2,white)
 }
 const finish=.2+Math.min(times.first,times.second)
 const talking=v.dialogue&&[scenes.sisters,scenes.rematch,scenes.ida,scenes.closeRace].includes(v.dialogue)
 if(u>=finish||talking)results(c,brush,times,v.race??1)
 if(!state.race||v.race!=null){
  // The tape tears at the lane of the first finisher.
  const gap=progress(u,finish,finish+.1)
  for(const side of [-1,1]){
   const y=times.second<times.first?225:195
   const end=side<0?177:245
   line(84,end,84-23*gap,y+side*gap*16,3,ink)
   line(85,end,85-23*gap,y+side*gap*16,1,'#ff6165')
  }
 }
 for(const [who,start,lane] of [['alba',176,195],['ida',240,226]]){
  const alba=who==='alba',move=progress(u,.08,.2)-progress(u,.91,1)
  const arrival=.2+(alba?times.first:times.second)
  const stroke=progress(u,.2,arrival)-progress(u,.74,.91)
  const swim=move>0
  // The hand reaches the tape on the clock, then the swimmer glides through.
  const glide=progress(u,arrival,Math.min(.74,arrival+.06))-progress(u,.74,.91)
  const x=240-46*move-93*stroke-17*glide
  const y=swim?start+(lane-start)*move-13*Math.sin(move*Math.PI)+2*Math.sin(u*48):start
  if(!swim&&(alba||!wrapped))for(let i=0;i<3;i++){
   const a=214+4*i,b=start+18+Math.sin(i+t*4)*2
   line(234,start+5,a,b,4,ink);line(235,start+5,a+1,b,2,alba?'#cd80f7':'#52d7ae')
   r(a-1,b+3,7,1,mint)
  }
  c.save()
  if(swim){
   c.beginPath();c.rect(x-20,y-16,40,32-10*move);c.clip()
  }
  c.translate(Math.round(x)-16,Math.round(y)-16)
  const word=s.tile(rooms.baths.sites[who]).word
  veniceActor(c,word,t,v.speaker===who)
  c.restore()
  if(swim){
   const h=y+16-10*move
   r(x-17,h,36,2,mint);r(x-8,h+1,15,1,foam)
   for(let j=0;j<5;j++)r(x+11+j*2,h-4-4*Math.sin(j+u*50),3,2,foam)
   const tip=x-17-5*Math.sin(stroke*6*Math.PI)
   line(x-8,y+5,tip,y+1,4,ink);line(x-8,y+6,tip+1,y+2,2,alba?'#d993f2':'#52d7ae')
  }
 }
 if(!wrapped&&v.dialogue===scenes.sisters){
  c.save()
  c.translate(216,108+Math.round(2*Math.sin(t*4)))
  c.scale(1.5,1.5)
  veniceWord(c,prize,t)
  c.restore()
 }
}
