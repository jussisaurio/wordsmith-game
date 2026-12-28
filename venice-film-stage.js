import {paint} from './room-art.js'
import {ceiling} from './venice-ground.js'
import {tools} from './works-art.js'
import {distantLight} from './landmark-art.js'
import {venicePerson} from './venice-people.js'
import {veniceWord} from './venice-items.js'

const ink='#19172f',slate='#34315a',wine='#762439',red='#cc4636',oak='#944536',
 copper='#d87740',gold='#ffd276',ivory='#fff6ca',blue='#22617b',deep='#143858',
 spray='#b7f6e8',teal='#287e84',mint='#55c6bc',tau=2*Math.PI

function progress(t,start,length){
 const p=Math.max(0,Math.min(1,(t-start)/length))
 return p*p*(3-2*p)
}

function place(c,x,y,scale,angle,paint){
 c.save()
 c.translate(Math.round(x),Math.round(y))
 c.rotate(angle)
 c.scale(scale,scale)
 paint()
 c.restore()
}

function actor(c,id,t,x,y,size,angle=0,decorated=true){
 place(c,x,y,size/32,angle,()=>{
  c.translate(-16,-32)
  if(id==='hero')paint(c,id,t,'left')
  else venicePerson(c,id,t,false,decorated)
 })
}

function canal(c,t,horizon){
 const {r,oval,glow}=tools(c)
 r(0,0,240,160,teal)
 for(let i=0;i<20;i++)oval(12*i,0,18,8+i*7%16,ink)
 for(let i=0;i<12;i++){
  const x=i*21-5,y=horizon-20-i*19%26
  r(x,y,21,horizon-y,i%2?wine:oak)
  for(let j=0;j<10;j++)r(x-1+j,y-j,23-2*j,1,slate)
  for(let u=x+3;u<x+20;u+=6)for(let v=y+4;v<horizon-6;v+=11){
   oval(u+1,v,2,2,ink);r(u-1,v,5,7,ink);r(u,v,2,5,(u+v)%4?gold:copper)
  }
  if(i%3===0)glow(x+6,y+5,22,'#ffa93977')
 }
 r(0,horizon-4,240,5,ink)
 r(0,horizon,240,160-horizon,blue)
 r(0,horizon+22,240,160-horizon-22,deep)
 for(let i=0;i<130;i++)r(i*71%240+3*Math.sin(i+t*2),horizon+i*37%(160-horizon),2+i%8,1,i%7?'#55c6bc88':gold)
}

function dock(c,x,y){
 const {r}=tools(c)
 for(let u=x+6;u<240;u+=26){
  r(u,y,7,40,ink);r(u+1,y,2,40,oak)
 }
 r(x,y,240-x,12,ink);r(x+1,y+4,240-x,5,oak)
 for(let u=x;u<240;u+=14)r(u+1,y,13,3,copper)
 r(x,y,240-x,1,gold)
}

// Matching twin stacks and red paddle wheel at the three scales of the voyage.
function ship(c,t,x,y,size,angle=0){
 place(c,x,y,size/80,angle,()=>{
  const {r,oval}=tools(c)
  for(const u of [-21,-7]){
   r(u,-40,8,16,ink);r(u+1,-39,6,14,red)
   r(u-1,-41,10,3,ink);r(u+1,-35,6,3,ivory)
  }
  for(const [u,v,w] of [[-30,-26,39],[-34,-18,52]]){
   r(u-1,v-1,w+2,10,ink);r(u,v,w,9,ivory);r(u-2,v,w+4,2,red)
   for(let i=u+3;i<u+w-4;i+=6)r(i,v+3,4,4,slate)
  }
  for(let i=0;i<8;i++){
   const u=-30+6*i
   r(u,-14,2,2,i%2?ivory:copper)
  }
  for(let i=0;i<11;i++)r(-40+i,-11+i,80-2*i,1,i<2?gold:i<8?ink:wine)
  for(const [w,k] of [[9,ink],[8,copper],[6,gold],[4,copper],[2,ivory]])oval(-2,-7,w,w,k)
  for(let i=0;i<8;i++)oval(-2+7*Math.cos(t+i*tau/8),-7+7*Math.sin(t+i*tau/8),1,1,ivory)
 })
}

function splash(c,t,x,y,width){
 if(t<=0||t>=1)return
 const {r}=tools(c)
 for(let i=0;i<36;i++){
  const a=i*13%37/37
  r(x+width*(a-.5)*(1+t),y-4*t*(1-t)*(6+i*11%21),2+i%4,2,i%3?spray:mint)
 }
}

function shore(c,t,light){
 if(!light){
  canal(c,t,75)
  ceiling(c,t,240)
  return
 }
 const {r,oval,glow}=tools(c)
 for(const [y,color] of [[0,slate],[24,'#675089'],[45,'#ed836b'],[73,gold],[88,blue],[117,deep]])r(0,y,240,160-y,color)
 oval(153,64,18,18,ivory);glow(153,64,40,'#ffb25faa')
 for(let i=0;i<84;i++)r(i*71%240+Math.sin(t*3+i)*3,88+i*29%72,3+i%9,1,i%4?teal:mint)
 place(c,55,89,2,0,()=>distantLight(c,0,0))
}

// Local bottle coordinates. The neck and waterline stay level with the cargo.
function glass(c,open){
 const {r,oval}=tools(c)
 for(const [i,k] of [[0,spray],[2,deep]]){
  oval(19,0,21-i,29-i,k)
  r(-42+i,-29+i,62,59-i*2,k)
  r(28,-16+i,30-i,33-2*i,k)
 }
 r(-39,6,73,11,blue);r(-39,5,95,1,mint)
 r(-36,-25,54,2,ivory);r(-34,24,58,1,mint)
 r(-41,-25,2,51,mint)
 for(const v of [-18,15])r(54,v,8,4,spray)
 if(open<1){
  r(56+10*open,-13-32*open,14,27,red);r(61+10*open,-13-32*open,3,27,gold)
 }
}

export function prop(c,id,t,x,y,size,angle=0){
 place(c,x,y,size/32,angle,()=>{
  c.translate(-16,-16)
  veniceWord(c,id,t)
 })
}

export {progress,place,actor,canal,dock,ship,splash,shore,glass,
 ink,slate,wine,red,oak,copper,gold,ivory,blue,deep,spray,teal,mint,tau}
