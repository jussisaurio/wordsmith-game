import {tools} from './works-art.js'
import {districts} from './venice-streets.js'

// Reefs grow up the wet edges of the islands, below the walking surface.
export function reef(c,room,random){
 const {r,line,oval,glow}=tools(c)
 function garden(x,y,size){
  const n=Math.floor(size/4)
  oval(x,y+3,size,5,'#091e3c');oval(x,y,size-2,5,'#224e61')
  for(let i=0;i<n;i++){
   const u=x+random(size*2)-size,h=6+random(size)
   for(let j=0;j<h;j++){
    const a=u+Math.round(Math.sin(j/6+i)*3)
    r(a-1,y-j,4,2,'#0c354a');r(a,y-j,2,1,i%2?'#218a89':'#267079')
    if(j%5===1)oval(a+(j%2?3:-3),y-j,2,1,'#52b398')
   }
  }
  for(let i=0;i<n;i++){
   const u=x+random(size*2)-size,v=y-random(size)
   const warm=i%2,body=warm?'#b64f67':'#6658a3',tip=warm?'#ffa779':'#e0a7fe'
   line(u,y,u,v,3,body)
   for(const d of [-1,1]){
    line(u,v+5,u+d*5,v,3,body);line(u+d*5,v,u+d*5,v-3,3,body)
    r(u+d*5,v-4,2,3,tip)
   }
   r(u,v-4,3,6,body);r(u,v-5,3,2,tip)
  }
  for(let i=0;i<size;i++){
   const u=x+random(size*2)-size,v=y+random(6)-3
   oval(u,v,3,2,'#102d50');r(u-2,v-2,3,1,i%2?'#538495':'#438594')
   if(i%5===1){glow(u,v,11,'#57fffbb0');r(u,v-2,2,2,'#d4ffee')}
  }
 }
 for(const x of [8,472]){
  garden(x,275,21);garden(x,125,13)
 }
 for(const [kind,x,y,w,h=1] of districts[room]){
  if(kind!=='canal'||!w||w<3)continue
  garden(x*32+(x===1?32:w*32-24),32*(y+h)-5,17)
 }
}
export function tide(c,t,room){
 const {r,oval,line}=tools(c)
 // Through the open roof of the air pocket.
 if(['quay','bridge','market'].includes(room)){
  for(let y=0;y<27;y++){
   r(0,y,480,1,['#0d385a','#104968','#145773','#186780','#20798b','#379594','#49ae9d'][y>>2])
  }
  for(let i=0;i<80;i++){
   const x=(i*67+t*5)%500-10,y=i*11%27
   r(x,y,4+i%9,1,i%3?'#7bfff52d':'#04355940')
  }
  // Wrap only once the entire ray and tail are beyond the viewport.
  const x=500-(t*19+132)%580
  line(x,14,x+49,10+Math.sin(t)*4,1,'#072d4b')
  for(let i=-14;i<=14;i++){
   const wing=Math.round((1-Math.abs(i)/15)**2*(8+Math.sin(t*2)*3))
   r(x+i,11-wing,1,6+2*wing,'#072d4b')
  }
  oval(x-10,14,8,4,'#072d4b');r(x-15,12,2,1,'#bcffeb')
  for(let j=0;j<12;j++){
   const u=(t*25+j*17+233)%530-12,v=5+j*7%16
   oval(u,v,4,2,'#0a3854');line(u-4,v,u-7,v-2,1,'#0a3854');line(u-4,v,u-7,v+2,1,'#0a3854')
  }
  for(let i=0;i<480;i+=2)r(i,26+Math.sin(t*2+i/9),2,2,'#9bfff1bf')
 }
 if(room!=='market')bubbles(c,t)
}
export function bubbles(c,t){
 const {r,oval}=tools(c)
 for(const x of [13,466]){
  for(let j=0;j<7;j++){
   const y=275-(t*12+j*11+x)%74,u=x+4*Math.sin(y*.2+x)
   oval(u,y,2,2,'#6be1e882');oval(u,y,1,1,'#1d5777');r(u-1,y-1,1,1,'#dbfff9')
  }
 }
}
