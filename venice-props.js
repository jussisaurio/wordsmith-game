import {museumBoat} from './venice-museum.js'
import {flaskLayout} from './venice-map.js'
import {height,scale} from './venice-physics.js'
import {has,parse} from './venice-words.js'
import {giant,gilding,divingBell} from './venice-rules.js'
import {venicePerson} from './venice-people.js'
import {tools} from './works-art.js'

const ink='#201934',deep='#14304b',blue='#244867',jade='#287e84',mint='#84e1cb',
 wine='#712941',red='#bc3c45',bronze='#a65539',amber='#ed9846',gold='#ffd979',ivory='#fff4bf',
 plum='#664361',shade='#9c6772',stone='#d48e79',sand='#f8c298',glass='#baffef'

function ripples({r},x,y,w,t){
 for(let i=0;i<15;i++){
  r(x+i*29%(w-8)+Math.sin(i+t*2)*3,y+i*7%5,3+i%7,1,i%4?mint:glass)
 }
}

export function liner({r,oval,line},x,y,t,word){
 const gilded=word.includes('GOLD')
 const dark=gilded?bronze:ink,paint=gilded?gold:red,wall=gilded?amber:ivory
 if(!gilded)for(let i=0;i<11;i++){
  const u=(i+t*1.6)%11
  oval(x+52-u*3,y-66-u*2+Math.sin(u+t)*2,4+Math.floor(u*.6),4+Math.floor(u*.3),'#66506b85')
 }
 for(const a of [x+31,x+54]){
  r(a,y-61,13,28,ink);r(a+2,y-58,9,24,paint);r(a+2,y-57,2,20,amber)
  r(a+2,y-52,9,5,ivory);r(a-1,y-63,15,4,ink);r(a,y-62,13,1,wall)
 }
 line(x+76,y-39,x+94,y-60,1,dark);line(x+94,y-60,x+117,y-24,1,dark)
 r(x+93,y-63,2,48,dark);oval(x+94,y-64,2,2,gold)
 for(let j=0;j<12;j++)r(x+95+j,y-61+Math.sin(j*.5+t*4),1,7-Math.floor(j/2),paint)
 for(const [a,b,w] of [[x+22,y-42,55],[x+15,y-29,71]]){
  r(a,b,w,15,ink);r(a+2,b+2,w-4,12,wall)
  r(a-2,b-2,w+4,4,ink);r(a-1,b-1,w+2,2,paint)
  for(let i=5;i<w-5;i+=8){
   r(a+i,b+4,5,8,dark);r(a+i+1,b+5,3,4,gilded?gold:blue);r(a+i+1,b+5,1,2,ivory)
  }
 }
 for(const i of [1,9,87,95,103,111,119])r(x+i,y-24,2,10,dark)
 r(x,y-25,122,2,dark);r(x,y-25,122,1,gold)
 for(let j=0;j<17;j++){
  const d=Math.floor(j*.8)
  r(x+d,y-16+j,124-d*2,1,j===0||j===16?ink:j<4?gold:j>12?paint:dark)
 }
 for(let i=12;i<114;i+=9)oval(x+i,y-8,1,1,gold)
 for(const [a,color] of [[15,ink],[13,bronze],[11,gold],[8,amber],[5,dark],[3,gold]])oval(x+60,y-10,a,a,color)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  r(x+59+10*Math.cos(a),y-11+10*Math.sin(a),2,2,ivory)
 }
}

function model({r,oval},x,y,gilded){
 r(x-12,y-1,25,3,ink);r(x-10,y+2,21,2,gilded?amber:wine)
 r(x-8,y-6,13,6,ink);r(x-7,y-5,11,4,gilded?gold:ivory)
 for(const a of [-6,-1]){
  r(x+a,y-11,4,6,ink);r(x+a+1,y-10,2,4,gilded?gold:red)
  r(x+a,y-4,2,2,ink)
 }
 oval(x,y+1,3,3,bronze);oval(x,y,2,2,gold);r(x,y,1,1,ink)
}

function flask(p,v){
 const {r,oval}=p,{big,a,y,x,width,neck}=flaskLayout(v.bottle)
 const edge=v.bottle.includes('GOLD')?gold:mint
 for(const [d,color] of [[1,ink],[0,edge],[-1,jade],[-2,blue]]){
  for(const u of [x,x+width])oval(u,y,a+d,a+d,color)
  r(x,y-a-d,width,2*(a+d)+1,color)
  r(x+width,y-Math.round(a/3)-d,neck,Math.round(a/3)*2+1+d*2,color)
 }
 r(x+width+neck-3,y-Math.round(a/3)-2,4,Math.round(a/3)*2+5,edge)
 r(x,y-a+1,width,1,glass);r(x+2,y-a+3,a,1,glass)
 r(x-2,y+a-2,width+4,1,edge)
 if(v.loaded){
  if(big)model(p,x+2*a,y+3,v.steamer.includes('GOLD'))
  else{
   r(x+3,y,11,2,amber);r(x+5,y-1,6,1,ivory)
   for(const a of [5,8])r(x+a,y-3,1,2,red)
   r(x+7,y,2,2,gold)
   r(x+width+neck,y-2,4,5,red)
  }
 }
}

function quay(p,t,v,c){
 const {r,oval,line}=p
 const bob=Math.round(Math.sin(2*t))-height(v.steamer)*9
 if(!v.loaded&&!v.landed){
  if(scale(v.steamer)<1){
   ripples(p,350,121,28,t)
  }else{
   c.save()
   if(scale(v.steamer)>1){
    c.translate(365,118);c.scale(1.38,1.38);c.translate(-365,-118)
   }
   liner(p,322,118+bob,t,v.steamer)
   c.restore()
   ripples(p,337,121+bob,98,t)
  }
 }
 // The planked gangway stays on its hinges when the ship leaves.
 oval(337,156,20,3,'#21152f77')
 for(let j=0;j<9;j++){
  const x=339-j*2,y=105+j*6
  r(x,y,24,7,ink);r(x+1,y,22,5,bronze);r(x+1,y,22,2,amber)
  if(j%2===0)for(const u of [x,x+22])r(u,y-10,2,14,ink)
 }
 for(const x of [339,361]){
  line(x,94,x-16,142,3,ink);line(x,94,x-16,142,1,gold)
 }
 if(!v.loaded&&scale(v.steamer)<1)model(p,365,117+bob,v.steamer.includes('GOLD'))
 oval(400,150,13,4,'#29173780')
 r(394,133,12,17,ink);r(396,135,6,14,bronze)
 oval(400,133,9,4,ink);oval(400,132,7,3,amber)
 for(let i=0;i<3;i++)r(393,138+i*3,14,2,gold)
 if(v.docked||v.loaded)flask(p,v)
}

function chapel({r,oval,line},word,t){
 const parapet=92-13*height(word)-18*Math.sign(scale(word)-1)
 const top=parapet-21
 // Reflected light in the channel separates the hull from the piers.
 for(let j=top;j<128;j++){
  r(81,j,126,1,j<95?'#a1f3cf':j<103?'#62dcca':j<113?'#389da6':'#216386')
  const u=Math.round(Math.sin(t*2+j)*3)
  for(let i=0;i<5;i++)r(86+u+(i*29+j*17)%105,j,4+j%7,1,j%3?'#1b778255':'#d6ffeecc')
 }
 // Individual stone courses run down to the intrados.
 for(let i=-80;i<80;i++){
  const d=Math.abs(i),x=144+i
  const bottom=d>=63?128:Math.min(128,Math.round(top+23*(1-Math.sqrt(1-(i/63)**2))))
  const y=parapet-45+Math.floor(d/5)
  r(x,y,1,bottom-y,ink)
  for(let j=y;j<bottom-10;){
   const k=Math.floor(j/8)
   const color=j%8===0||((x+k*9)%21===0)?shade:j%8===1?sand:(k+Math.floor((x+k*9)/21))%3?stone:'#eaa381'
   const h=Math.min(bottom-10-j,j%8<2?1:8-j%8)
   r(x,j,1,h,color);j+=h
  }
  r(x,bottom-12,1,10,shade);r(x,bottom-11,1,6,sand)
  r(x,y-4,1,8,ink);r(x,y-3,1,4,sand);r(x,y+2,1,1,bronze)
  r(x,y-20,1,5,ink);r(x,y-19,1,2,ivory)
  if(i%8===0){
   r(x,y-15,4,12,plum);r(x,y-15,2,11,sand);oval(x+1,y-10,2,3,stone)
  }
 }
 for(let i=1;i<14;i++){
  const a=i*Math.PI/14
  line(144+63*Math.cos(a),top+21-23*Math.sin(a),144+69*Math.cos(a),top+17-28*Math.sin(a),1,shade)
 }
 for(const x of [65,207]){
  r(x,parapet-27,16,155-parapet,ink)
  for(let j=parapet-25;j<126;j+=10){
   r(x+1,j,14,Math.min(9,127-j),shade);r(x+2,j,10,Math.min(8,127-j),stone);r(x+2,j,10,1,sand)
  }
  r(x-1,parapet-30,18,6,plum);r(x,parapet-30,16,3,ivory)
  oval(x+7,parapet-37,7,7,bronze);oval(x+6,parapet-39,5,5,gold)
  r(x+4,parapet-42,3,3,ivory)
 }
 r(136,parapet-46,16,16,plum);r(138,parapet-45,12,14,sand)
 oval(144,parapet-38,5,5,bronze);oval(144,parapet-39,4,4,gold)
 for(const [a,b,u,v] of [[83,4,78,11],[78,11,82,16],[82,16,77,24],[81,16,87,18]])line(a,parapet-29+b,u,parapet-29+v,1,ink)
}

function stair(p,t,v,c){
 const {r,oval,line}=p
 r(151,115,49,45,ink)
 r(153,116,45,42,deep)
 for(const a of [153,193]){
  r(a,118,5,39,stone)
  for(const b of [119,151]){
   r(a-1,b,7,8,ink);r(a,b+1,5,6,bronze);oval(a+2,b,3,2,gold)
  }
  r(a+1,120,3,32,bronze);r(a+1,120,1,32,gold)
 }
 for(let j=0;j<6;j++){
  const x=158+j,y=154-j*5,w=35-j*2
  r(x,y,w,5,ink);r(x+1,y,w-2,4,j<3?shade:blue)
  r(x,y,w,2,j<2?ivory:j<4?sand:jade)
  r(x+3,y+1,w-6,1,j<2?sand:j<4?stone:mint)
 }
 if(!v.clearBridge)return
 const u=v.lift??Number(!!v.clearBell)
 if(u){
  ripples(p,160,137,32,t)
  // The thinner red cord disappears into the well separately from the hoist.
  line(168,140,155,126,3,ink);line(169,140,156,126,1,red)
  oval(156,126,3,3,ink);oval(156,126,2,2,gold)
 }
 const x=176+Math.round(32*u),y=141+Math.round(2*u-31*Math.sin(Math.PI*u))-height(v.bell)*8
 const cast=has(v.bell,gilding),fit=parse(v.bell).base==='DIVING BELL'?(v.refit??1):0
 if(u<1)for(const [size,color] of [[3,ink],[1,gold]]){
  line(x,y-11,x,111,size,color);line(x,111,304,125,size,color)
 }
 c.save()
 const factor=scale(v.bell)>1?1.35:scale(v.bell)<1 ? .6:1
 c.translate(x,y);c.scale(factor,factor);c.translate(-x,-y)
 oval(x,y-11,4,5,ink);oval(x,y-11,2,3,amber)
 const seat=Math.min(1,Math.max(0,(fit-.3)*4))
 oval(x,y+12-seat*2,3+Math.round(seat*5),3-Math.round(seat),ink)
 oval(x,y+12-seat*2,2+Math.round(seat*5),2-Math.round(seat),seat?red:bronze)
 for(let j=-10;j<=10;j++){
  const w=Math.min(13,Math.floor(8+j*j/20+(j>6?3:0)-(j<0?j*j/10:0)))
  r(x-w,y+j,2*w+1,1,ink)
  if(j===-10||j===10)continue
  r(x-w+1,y+j,w*2-1,1,j===5||j===8?gold:cast?amber:bronze)
  r(x-w+2,y+j,w+2,1,cast?gold:amber);r(x-w+3,y+j,2,1,ivory)
  if(j<=10-fit*60){
   const crack=x+Math.floor((j+10)/3)%3+Math.floor(j/4)
   r(crack,y+j,3,1,ink);r(crack+3,y+j,1,1,gold)
  }
 }
 if(fit>.48)for(const a of [-4,5]){
  const radius=Math.min(4,Math.ceil((fit-.48)*22))
  for(const [d,color] of [[0,ink],[1,gold],[2,deep],[3,mint]])if(radius>=d)oval(x+a,y-1,radius-d,radius-d,color)
 }
 c.restore()
 if(fit>.64){
  for(let i=0;i<Math.min(83,(fit-.64)*240);i++){
   const h=y-7+(141-y)*i/83-8*Math.sin(i/7)
   r(x+6+i,h,3,4,ink);r(x+6+i,h+1,2,2,mint)
  }
 }
 if(u===1){
  for(const a of [-1,1]){
   r(x+a*12-4,152,8,5,ink);r(x+a*12-3,153,6,2,bronze)
  }
 }
 if(!u){
  r(160,115,32,37,'#11789444')
  ripples(p,160,150,32,t)
 }
}

function salvage(p,t,v,c){
 const {r,line,oval}=p
 const tug=Math.round(3*Math.sin((v.strain??0)*30))
 const u=v.drift??Number(!!v.clearBridge)
 const x=Math.round(144+96*u),y=Math.round(135-15*u+u*Math.sin(t*2))
 chapel(p,v.bridge,t)
 stair(p,t,v,c)
 const cabin=35+height(v.deckhouse)*13+Math.sign(scale(v.deckhouse)-1)*12
 museumBoat(p,x,y,cabin,has(v.deckhouse,gilding))
 ripples(p,x-40,y+1,80,t)
 if(u<1){
  // Splintered trim on the roof where it catches the stonework.
  for(const d of [-1,1]){
   const a=x+d*23,b=y-cabin-13
   line(a,b,a+5*d,b-4,2,ink);line(a,b,a+4*d,b-4,1,amber)
  }
  ripples(p,161,137,27,t)
 }

 if(!v.clearBridge||v.clearBell&&v.lift==null&&parse(v.bell).base!==divingBell)return
 // The line loops over a standing sheave and reaches the towpath.
 r(290,151,28,5,ink);r(291,152,26,2,bronze)
 r(300,120,8,32,ink);r(302,121,4,29,bronze)
 for(const [a,color] of [[12,ink],[10,bronze],[8,gold],[6,deep],[2,amber]])oval(304,137,a,a,color)
 if(!v.clearBell){
  const reach=284
  const y=213+(v.strain?tug:0)
  for(const [w,color] of [[4,ink],[2,gold]]){
   line(304,126,315,137,w,color)
   line(315,137,reach,y,w,color)
  }
  for(let i=0;i<5;i++)r(reach-5+i*2,y+2-i,3,3,amber)
 }
 if(parse(v.bell).base===divingBell){
  // Pump with leather hose and a moving piston.
  const push=v.refit==null?0:Math.sin(v.refit*Math.PI*4)*4
  r(279,140,11,15,ink);r(281,141,7,13,bronze);r(282,141,2,12,gold)
  r(283,131+push,3,10-push,ink);r(278,130+push,13,3,ink);r(279,130+push,11,1,red)

 }
}

// Draw the actual helper during the pull, including the borrowed word's
// effect on the porter's body. The pump route has no third character.
export function liftArt(c,s,t,v,drawables){
 if(s.room!=='bridge'||v.lifter!==giant||v.reduced)return
 const rise=Math.sin(v.fraction*Math.PI),x=272,y=208-6*rise
 const {line}=tools(c)
 for(const [w,color] of [[4,ink],[2,gold]])line(315,137,x,y,w,color)
 drawables.push([x,y,()=>{
  const size=1+1.25*rise
  c.save()
  c.translate(16,30);c.scale(size,size);c.translate(-16,-30)
  venicePerson(c,'porter',t)
  c.restore()
 }])
}

function gauge({oval,r},t){
 for(const x of [351,379]){
  r(x,103,7,23,ink);r(x+1,107,4,16,bronze);r(x+1,109,1,12,gold)
 }
 oval(368,106,20,20,ink);oval(368,106,18,18,bronze)
 oval(367,105,17,17,gold);oval(368,106,14,14,bronze)
 oval(368,106,13,13,ink);oval(368,108,11,11,deep)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  oval(368+16*Math.cos(a),106+16*Math.sin(a),1,1,j%3?bronze:ivory)
 }
 for(let i=0;i<4;i++)r(361+i*3+Math.sin(i+t*2)*2,111+i%3*2,4,1,i%2?mint:jade)
}

export function veniceProps(c,room,t,v){
 const p=tools(c)
 if(room==='quay')quay(p,t,v,c)
 if(room==='bridge')salvage(p,t,v,c)
 if(room==='post')gauge(p,t)
}
