import {gramophone,gate,picture,token} from './gramophone-art.js'
import {anchor} from './town-geometry.js'
import {sites} from './town-map.js'
import {drawWord} from './town-art.js'

export function fixtures(c,t,full,open,playing){
 const pos=id=>anchor('station',sites.station[id])
 const [x,y]=pos('photograph')
 c.fillStyle='#0c1429';c.fillRect(x-19,y,4,36);c.fillRect(x+15,y,4,36)
 picture(c,x,y,full)
 gramophone(c,...pos('gramophone'),t,playing)
 gate(c,...pos('exitGate'),t,open)
}

function drawing(c,word,t){
 if(token(c,word,t))return
 const ink='#201a32',white='#ffffdd',blue='#71ddfa',gold='#ffd07c'
 function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,k){
  r(x+2,y,w-4,h,k);r(x,y+2,w,h-4,k)
 }
 switch(word){
  case 'HARE':
   oval(2,19,9,9,white);oval(6,14,18,14,'#dc9c61')
   for(const x of [13,20]){oval(x,1,6,16,'#fce5af');r(x+2,4,2,9,'#fe9784')}
   oval(13,11,16,12,white);r(22,14,3,3,ink);r(28,18,3,2,'#ee6d71')
   r(17,26,10,3,white);break
  case 'HAIR':
   r(13,17,6,11,'#cc8752');r(9,27,15,2,gold)
   oval(8,6,16,17,'#ffeabd')
   for(const x of [2,22])for(let i=0;i<4;i++){oval(x,7+i*5,9,9,'#bc4a32');r(x+1,8+i*5,6,2,gold)}
   oval(5,2,22,10,'#ed763c');r(9,4,12,2,gold);r(10,9,7,5,'#bc4a32');break
  case 'LEEK':
   for(let j=0;j<20;j++){
    r(4+j,26-j,5,4,j>10?'#69bf62':white)
    if(j>11){r(16,26-j,4,5,'#55e582');r(4+j,15,5,4,'#3a9d60')}
   }
   oval(3,22,9,8,white);r(23,5,5,4,'#81ea76');break
  case 'LEAK':
   r(1,6,30,9,'#819dbe');r(1,7,30,2,white)
   for(const x of [4,23])r(x,4,5,13,'#c7eafa')
   r(14,12,4,5,ink);r(16,14,2,6,blue)
   oval(14,18+Math.floor(t*13)%8,5,6,blue);r(15,20+Math.floor(t*13)%8,1,2,white);break
  case 'KNIGHT':
   oval(8,7,16,16,'#bdcfed');r(6,13,20,7,'#708eaf')
   for(let x=10;x<24;x+=3)r(x,14,1,5,ink)
   r(15,2,4,6,gold);oval(6,1,13,5,'#ff5653');r(5,3,4,6,'#ef4e54')
   oval(3,22,26,7,'#91aace');r(14,22,4,7,gold);break
  case 'NIGHT':
   oval(4,4,22,23,gold);oval(11,2,20,19,'#192340')
   for(const [x,y] of [[22,7],[27,16],[4,2]]){r(x,y,5,1,white);r(x+2,y-2,1,5,white)}
   break
  default: drawWord(c,word,t)
 }
}

export function recordArt(c,disc,t,reduce){
 if(!disc)return
 const pair=disc.tracks[disc.index]
 const hit=disc.side?disc.time-1.15:disc.time
 c.save()
 c.translate(78,100)
 const bounce=reduce?0:Math.max(0,1-hit*3)
 c.translate(0,-Math.round(6*bounce))
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 box(-46,-36,92,70,'#0c1022');box(-44,-34,88,66,'#efc485')
 box(-42,-32,84,62,'#192340');box(-5,33,10,4,'#efc485');box(-2,37,4,3,'#efc485')
 c.save();c.translate(-21,-31);c.scale(1.32,1.32);drawing(c,pair[disc.side],t);c.restore()
 c.textAlign='center';c.font='bold 15px monospace'
 c.fillStyle=disc.side?'#9dffe0':'#ffebc1';c.fillText(pair[disc.side],0,25)
 if(disc.side)for(let i=0;i<6;i++){
  const x=i%2?34:-34,y=-23+(i%3)*16
  box(x-2,y,5,1,'#ffebc1');box(x,y-2,1,5,'#ffebc1')
 }
 c.restore()
}
