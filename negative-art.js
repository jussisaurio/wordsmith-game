import {develop} from './print-art.js'
import {person} from './town-people.js'
import {platformClock} from './works-art.js'
import {railing} from './gramophone-art.js'
import {center} from './town-geometry.js'
import {exits,gates,furniture} from './town-map.js'
// A silver print. Work in whole pixels, including the edges of the light.
export function negative(c,t=0,clock='empty',clear=false,elapsed=Infinity){
 const ink='#0b102b',night='#182147',blue='#304777',steel='#5077a0',
       ice='#86bfda',silver='#bdf7ff',white='#f3ffff'
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,2*k+1,1,color)
  }
 }
 function glow(x,y,size){
  const g=c.createRadialGradient(x,y,0,x,y,size)
  g.addColorStop(0,'#a9ffffb0')
  g.addColorStop(1,'#93ffff00')
  r(x-size,y-size,size*2,size*2,g)
 }
 function ring(x,y,radius,n,color,size=1){
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n
   r(x+Math.sin(a)*radius,y+Math.cos(a)*radius,size,size,color)
  }
 }
 c.save()
 const sky=c.createLinearGradient(0,0,0,83)
 sky.addColorStop(0,blue)
 sky.addColorStop(1,silver)
 r(0,0,480,100,sky)
 glow(368,39,86)
 for(let i=0;i<34;i++)r(i*71%480,6+i*37%55,9+i*23%56,1+i%3,'#9bdeee60')
 // Far rooftops dissolve into mist.
 for(let i=0;i<28;i++){
  const x=i*18,y=58+i*47%22
  r(x,y,19,40,steel)
  r(x+12,y-9,3,12,steel)
  for(let j=0;j<6;j++)r(x+j,y-j,18-2*j,1,steel)
  r(x+5,y+5,2,4,ice)
 }
 r(0,84,480,24,night)
 for(let x=0;x<480;x+=12){
  r(x,84,2,16,blue)
  r(x,82,3,2,blue)
  r(x,100,6,9,blue)
 }
 for(const y of [87,98,106]){
  r(0,y,480,3,ink)
  r(0,y,480,1,ice)
 }
 // Plume trails left from the stack.
 for(let i=14;i>=0;i--){
  const u=(i+t*.85)%15
  oval(285-7*u,34-4*u+Math.sin(u*2)*3,6+Math.floor(u*1.6),5+Math.floor(u),'#c4faff64')
 }
 // Carriage, cab and boiler
 r(0,44,106,42,ink)
 r(0,39,99,5,night)
 r(0,39,99,1,ice)
 for(let x=1;x<94;x+=18){
  r(x,50,14,19,blue)
  r(x+1,51,12,16,ice)
  r(x+1,55,12,1,blue)
  r(x,73,14,7,night)
 }
 r(113,28,60,55,ink)
 r(107,25,72,5,night)
 r(107,24,72,1,silver)
 for(const x of [119,145]){
  r(x,34,21,28,blue)
  r(x+1,35,19,26,ice)
  r(x+10,35,2,26,night)
  r(x,42,21,2,night)
 }
 oval(141,72,10,5,steel)
 oval(141,72,8,4,night)
 for(const x of [204,239]){
  oval(x,47,10,10,ink)
  r(x-10,46,21,8,ink)
  r(x-6,39,10,1,steel)
 }
 r(277,30,16,27,ink)
 r(274,29,22,6,ink)
 r(274,29,22,1,silver)
 r(288,36,2,14,steel)
 oval(297,66,14,18,ink)
 r(170,48,128,34,ink)
 r(174,49,126,2,steel)
 r(174,52,129,8,blue)
 r(174,54,130,2,ice)
 for(let x=181;x<301;x+=28){
  r(x,48,6,34,ink)
  r(x+1,48,2,31,steel)
  r(x+1,50,2,4,ice)
 }
 r(174,67,133,2,steel)
 r(0,81,324,7,ink)
 r(0,81,324,1,ice)
 for(let x=4;x<324;x+=7)r(x,84,2,1,blue)
 for(let i=0;i<10;i++)r(308+i*2,88+i,13,1,ink)
 for(const x of [21,80,133,176,219,262,292]){
  const a=x<110||x>265?10:17,y=99-a
  oval(x,y,a,a,ink)
  oval(x,y,a-2,a-2,steel)
  oval(x,y,a-3,a-3,night)
  ring(x-1,y-1,a-6,12,blue,3)
  oval(x,y,4,4,steel)
 }
 r(132,85,134,4,ink)
 r(132,85,134,2,ice)
 for(let i=0;i<36;i++)r(316+i*5,61-i,5,6+2*i,'#bbffff22')
 r(308,56,8,16,ink)
 r(313,58,5,12,white)
 glow(317,64,28)
 r(314,59,3,10,white)
 for(let i=0;i<24;i++){
  const x=(i*127+t*6)%510-15
  oval(x,96+Math.sin(i+t)*4,23,4+i%6,'#b4efff28')
 }
 // Wet platform with broken pools of reflected light.
 r(0,110,480,210,night)
 for(let x=0;x<480;x+=32){
  r(x,110,31,8,ice)
  r(x,110,31,2,white)
  r(x,118,31,7,blue)
  r(x+2,119,2,5,steel)
  for(let y=128;y<320;y+=32){
   r(x,y,31,31,'#293f69')
   r(x+1,y,29,1,'#395481')
   r(x,y+1,1,29,blue)
  }
 }
 for(const x of [57,314,371,454]){
  glow(x,118,78)
  for(let i=0;i<52;i++){
   const w=4+i*43%25
   r(x-w/2+i*31%23-11,120+i*3,w,1+i%2,i<17?'#d3ffff42':'#a2edff18')
  }
 }
 for(const [x,y,w] of [[9,267,19],[38,284,25],[465,278,27],[452,136,18],[24,274,19],[59,281,15]]){
  oval(x,y,w,5,steel);oval(x,y-2,w-1,5,ice)
  oval(x-4,y-4,w-6,4,white);oval(x+6,y-3,7,3,silver)
 }
 function post(x,y,h){
  r(x-3,y,7,h,ink)
  r(x-2,y,1,h,steel)
  for(const d of [0,6,h-20,h-16,h-6]){
   r(x-5,y+d,11,4,ink)
   r(x-4,y+d,8,1,steel)
  }
  r(x-8,y+h-3,17,5,ink)
 }
 platformClock(c,t,clock,clear,elapsed)
 // Slatted waiting bench and matching cast-iron plant stand.
 const [standX,standY]=center(furniture.station.plantStand)
 c.save()
 c.translate(standX,standY)
 oval(-48,13,32,3,'#0b102b80')
 oval(0,13,15,2,'#0b102b80')
 // The seat opens north onto the platform. From here we see its back.
 for(const x of [-72,-24,-10,10]){
  r(x-2,4,5,10,ink);r(x-1,5,1,7,steel)
  r(x-4,12,9,2,ink)
 }
 r(-78,-10,61,13,ink)
 for(const y of [-9,-6,-3]){
  r(-77,y,59,2,steel);r(-77,y,59,1,silver)
 }
 for(const x of [-76,-20]){
  r(x-2,-14,5,15,ink);r(x-1,-12,2,10,steel)
  r(x-1,-14,3,2,silver)
 }
 for(const y of [-3,3]){
  r(-76,y,57,6,ink);r(-75,y+1,55,4,blue)
  r(-75,y+1,55,1,ice)
 }
 for(const x of [-72,-24]){
  r(x-2,-5,5,17,ink);r(x-1,-4,2,14,steel)
  oval(x,-5,3,3,ink);oval(x-1,-6,1,1,silver)
  for(const y of [0,6])r(x,y,1,1,white)
 }
 r(-16,-3,32,11,ink);r(-15,-2,30,4,blue)
 r(-15,2,30,3,steel);r(-15,2,30,1,silver);r(-15,5,30,1,blue)
 c.restore()
 // Railings at the near edge.
 for(let x=0;x<480;x+=12){
  if(x>=222&&x<258)continue
  r(x,294,3,26,ink)
  r(x,294,1,26,steel)
  oval(x+1,292,2,3,ink)
 }
 for(const x of [0,258]){
  r(x,297,222,5,ink)
  r(x,297,222,1,ice)
 }
 for(let y=288;y<320;y+=8){
  r(224,y,32,8,ink);r(225,y,30,7,steel);r(225,y,30,1,ice)
 }
 const [edge,level]=center(gates.E)
 const openings=exits('station')
 for(const d of ['E','W']){
  const open=openings.some(exit=>exit.d===d)
  c.save()
  if(d==='W'){c.translate(480,0);c.scale(-1,1)}
  railing(c,edge-6,level,open)
  if(open){
   for(let x=448;x<480;x+=8){
    r(x,level-16,8,32,ink);r(x+1,level-15,6,30,steel);r(x+1,level-15,1,29,ice)
   }
   r(448,level-16,2,32,ice)
   glow(480,level,48,'#a5eaff77')
  }
  c.restore()
 }
 for(const x of [15,465]){
  for(const y of [134,289]){
   post(x,y-62,62)
   r(x-9,y-84,19,22,ink)
   r(x-7,y-82,15,17,white)
   r(x,y-82,1,17,steel)
   for(let i=0;i<8;i++)r(x-11+i,y-84-i,23-i*2,1,ink)
   r(x-1,y-96,3,7,ink)
   glow(x,y-75,34)
  }
 }
 for(let i=0;i<92;i++){
  const x=i*193%480+Math.sin(i+t*.7)*5,y=320-(i*79+t*(3+i%5))%320
  r(x,y,i%6?1:2,1,i%3?white:'#c5fcff99')
 }
 c.restore()
}

// The same original sitting appears in the darkroom and on the ship.
let sitting
export function stationPrint(){
 if(!sitting){
  sitting=new OffscreenCanvas(192,128)
  const q=sitting.getContext('2d')
  q.imageSmoothingEnabled=false
  q.scale(.4,.4)
  negative(q,0,'running',true)
  for(const [kind,x,y,size] of [['master',135,83,4],['kit',226,115,3]]){
   q.save();q.translate(x,y);q.scale(size,size)
   person(q,kind,0)
   q.restore()
  }
  develop(q)
  q.resetTransform()
  q.fillStyle='#ffe7b493'
  for(let i=0;i<80;i++)q.fillRect(1+i*71%190,1+i*i%125,i%3+1,1)
  for(let i=0;i<23;i++)q.fillRect(1+i,100+Math.floor(i*.7),2,1)
 }
 return sitting
}
