import {venicePerson} from './venice-people.js'
import {tools} from './works-art.js'

const ink='#201932',brass='#e59044',gold='#ffd77b',cream='#fff0c7',wake='#79daca'
const locals=['pilot','master','porter','postmistress','gilder']

// Keep traffic in the canals and behind the counters. The full-size people
// on the walkable grid are the ones you can talk to.
export function cityLife(c,room,t){
 const {r,line,oval}=tools(c)
 const wave=(phase=0)=>Math.sin(t*2+phase)
 function local(x,y,i,hat=false){
  c.save()
  c.translate(Math.round(x)-10,Math.round(y+wave(i))-20)
  c.scale(.625,.625)
  venicePerson(c,locals[i%locals.length],t+i*.67,false,hat)
  c.restore()
 }
 function canal(left,right,y,phase,foreground=false){
  // Row between the piles. Allow room for the full sweep of the oars
  // and wake on both legs, including the instant the gondola turns.
  const half=(right-left)/2,range=half-47
  const x=Math.round(left+half+range*Math.sin((18*t+phase)/range))
  y+=Math.round(wave(phase))
  for(let i=0;i<5;i++)r(x-46+i*15,y+2+i%3,11,1,wake)
  if(foreground){
   local(x-20,y-5,0,true);local(x+10,y-4,phase%4+1)
   line(x-21,y-20,x-34+wave()*9,y+3,2,brass)
  }else{
   local(x+17,y-5,phase%4+1)
   gondolier(x-7,y,phase,false)
  }
  for(let i=-34;i<=34;i++){
   const h=Math.round((i/34)**6*9)
   r(x+i,y-7-h,1,8,ink);r(x+i,y-6-h,1,1,gold);r(x+i,y-3-h,1,2,'#aa403b')
  }
  r(x+33,y-22,2,8,gold);r(x+32,y-23,5,3,cream)
  if(!foreground)gondolier(x-7,y,phase,true)
 }
 function gondolier(u,y,phase,oars){
  // One striped gondolier, an entire rowing eight.
  const coral='#fb7565',red='#d52d44'
  if(!oars){
   oval(u,y-20,8,7,ink);oval(u,y-20,7,6,coral)
   for(const a of [-1,4]){
    oval(u+a,y-20,2,2,cream);r(u+a,y-20,2,2,ink)
   }
   r(u-10,y-26,21,2,ink);r(u-9,y-27,19,2,gold)
   r(u-6,y-31,13,5,ink);r(u-5,y-30,11,3,gold);r(u-5,y-28,11,2,red)
   line(u-6,y-28,u-15,y-24+wave(phase),2,red)
   line(u-6,y-28,u-13,y-29,2,red)
   r(u-6,y-15,13,10,ink)
   for(let i=0;i<3;i++)r(u-5,y-14+i*3,11,2,cream)
  }
  for(const d of [-1,1])for(let i=0;i<4;i++){
   const hand=u+d*(5+i*5),grip=y-11-i%2*2
   if(!oars){
    line(u+4*d,y-13,hand,grip+1,3,'#af3751')
    line(u+4*d,y-14,hand,grip,2,coral)
    continue
   }
   const swing=3*t+phase-.12*d*i
   const tip=hand+d*(3+i*2)+6*Math.sin(swing),water=y+2+2*Math.cos(swing)
   line(hand-1,grip,tip-1,water,3,ink)
   line(hand,grip,tip,water,1,gold)
   line(tip-1,water-3,tip-1,water,3,brass)
   oval(hand,grip,2,1,coral)
   if(water>y+2)r(tip-3,water+1,6,1,wake)
  }
 }
 if(room==='quay'||room==='bridge'){
  if(room==='quay')canal(29,208,120,125)
  else canal(294,451,118,161)
  canal(29,200,313,181,true);canal(277,450,313,92,true)
 }
 if(room==='baths')canal(298,463,114,97)
 if(room==='glassworks'){
  local(166,124,2,true)
  const radius=4+Math.round(3*(1+wave()))
  line(165,117,112,106,2,ink)
  oval(111,106,radius,radius,'#da412a');oval(110,105,radius-2,radius-2,gold)
  r(108,103,3,2,cream)
  for(const [x,i] of [[308,1],[369,0],[426,3]]){
   local(x,124,i)
   const y=103+wave(i)*6
   line(x,y+12,x+16,y,2,ink);oval(x+17,y,5,6,'#397394');oval(x+17,y,4,5,wake);r(x+15,y-4,2,3,cream)
  }
 }
 if(room==='palace'){
  for(const [start,count] of [[20,3],[295,6]]){
   for(let i=0;i<count;i++){
    const x=start+i*26,y=123+(i%2)*3
    local(x,y-2*wave(x),i,i===1||i===4)
    if(i%2===0){
     const u=x+10+wave(x)*4
     line(x+8,y-7,u,y-24,1,gold);r(u,y-24,8,6,'#b52f55');r(u+2,y-22,4,2,gold)
    }
   }
   r(start-13,120,count*26+1,6,ink);r(start-13,121,count*26+1,3,brass);r(start-13,121,count*26+1,1,gold)
  }
 }
}
