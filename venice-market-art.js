import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'
import {venicePerson} from './venice-people.js'
import {tide} from './venice-reef.js'

const ink='#201934',night='#143057',blue='#215475',lagoon='#269497',mint='#84e7cf',
 cream='#fff3c0',gold='#ffd46d',orange='#e68b40',rust='#a64937',wine='#712941',
 red='#e34447',pink='#ff8871',ice='#d4f4e3'
let background

function fish({r,oval,line},x,y,back,belly){
 for(let i=0;i<5;i++)r(x+6+i,y-i,1,1+2*i,ink)
 for(let i=1;i<4;i++)r(x+6+i,y-i+1,1,2*i-1,back)
 line(x-1,y-3,x+3,y-5,2,ink)
 oval(x,y,7,4,ink);oval(x,y,6,3,back);oval(x,y+1,5,2,belly)
 r(x-4,y-2,3,3,cream);r(x-4,y-1,2,2,ink);r(x,y,3,1,back)
}

function pearl({r,oval},x,y,a){
 oval(x,y,a,a,ink);oval(x,y,a-1,a-1,'#b999cf');oval(x,y-1,a-2,a-2,ice)
 r(x-1,y-2,2,2,'#fff')
}

function paint(c){
 const p=tools(c),{r,line,oval,glow}=p
 let seed=844
 const roll=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
 function band(x,y,w,...colors){
  colors.forEach((col,i)=>r(x,y+i,w,1,col))
 }
 // Lit windows and domes seen through the gap between the stalls.
 r(0,0,480,100,night)
 glow(245,80,190,'#47e3c9')
 for(const [x,y,a] of [[48,42,19],[186,19,14],[217,34,11],[264,36,19],[296,40,9],[454,52,19]]){
  r(x-1,y-a-8,3,11,blue);oval(x,y-a-8,2,2,gold)
  for(const [w,col] of [[a,blue],[a-1,mint],[a-2,lagoon],[a>>1,mint],[(a>>1)-1,lagoon]])oval(x,y,w,a,col)
  r(x-a,y,2*a+1,90-y,blue);band(x-a-2,y,2*a+5,gold,rust,night)
  for(let i=x-a+2;i<x+a;i+=5){r(i,y+4,3,8,night);r(i,y+6,1,6,gold)}
 }
 for(let x=0;x<480;){
  const w=17+roll(14),y=46+roll(17)
  r(x,y,w,91-y,['#4a4564','#884453','#366980'][roll(3)])
  r(x+4,y-6,3,7,night);band(x-1,y,w+2,orange,night)
  for(let a=x+3;a<x+w-3;a+=6)for(let b=y+5;b<86;b+=11){
   oval(a+1,b,2,2,night);r(a-1,b,5,7,night);r(a,b,2,6,roll(3)?gold:blue)
  }
  x+=w
 }
 for(let y=90;y<320;y++)r(0,y,480,1,['#339f9f','#237f90','#196881','#155675','#17476b','#183765'][Math.min(5,(y-90)>>5)])
 glow(108,235,112,'#1de6b96b');glow(368,247,146,'#31f0c55e')
 for(let i=0;i<1750;i++){
  const x=roll(480),y=90+roll(230)
  r(x,y,2+roll(18),1+roll(2),['#76fbd735','#101e4c40','#5bcddd47'][i%3])
 }
 for(const x of [25,118,195,220,263,303,398,433,465]){
  for(let i=0;i<32;i++)r(x+roll(18)-9,91+roll(57),roll(10),1,'#ffde8d88')
 }
 // Stone bridge with an arched opening and stepped parapet.
 for(let i=-65;i<=65;i++){
  const x=244+i,h=Math.abs(i),y=50+Math.floor(h/5)*2
  const bottom=Math.round(101-35*Math.sqrt(Math.max(0,1-(i/50)**2)))
  r(x,y,1,bottom-y,blue);band(x,y,1,cream,orange,wine)
  if(i%5===0)r(x,y+3,1,5,gold)
  band(x,y+8,1,gold,rust,wine);band(x,bottom-5,1,orange,i%7?gold:rust,rust,night,ink)
 }
 for(const x of [214,274]){pearl(p,x,48,5);glow(x,48,18,'#ffb23994')}
 // One scallop valve rises behind each crew. The ribs radiate from the hinge.
 function shell(x,y,a,b,palette){
  for(let i=-a;i<=a;i++)for(let j=0;j<=b+5;j++){
   const u=i/a,v=j/b
   const rib=Math.atan2(u,v)*9
   const d=Math.hypot(u,v)+Math.sin(rib)**2*.048
   if(d>1||Math.abs(u)>.36+v*.92)continue
   const k=d>.984?0:d>.966?5:d>.94?4:d>.91?3:
    Math.min(5,Math.floor(1+d*2.7+Math.sin(2*rib)*1.1))
   r(x+i,y-j,1,1,palette[k])
  }
  for(const sign of [-1,1])for(let i=0;i<26;i++){
   const u=x+sign*(.36*a+i*.92*a/b),v=y-i
   oval(u,v,2,2,ink);oval(u,v,1,1,gold)
  }
  for(let i=-3;i<=3;i++){
   const u=x+a*Math.sin(i*Math.PI/9)*.86,v=y-b*Math.cos(i*Math.PI/9)*.86
   pearl(p,u,v,3)
  }
 }
 shell(107,134,116,126,[ink,wine,'#a0385e','#e45866','#ffa078',cream])
 shell(368,133,104,101,[ink,'#452557','#7d408d','#ba62a7','#ee97a6',cream])
 function pile(x,y,h){
  oval(x,y+2,11,3,lagoon);oval(x,y+2,9,2,night)
  for(let i=-5;i<=5;i++){
   r(x+i,y-h,1,h,ink)
   if(Math.abs(i)<5)for(let j=1;j<h-1;j++)
    r(x+i,y-h+j,1,1,(j+Math.floor(i*.7)+7)%14<7?red:cream)
  }
  r(x+1,y-h,4,h,'#44103661')
  oval(x,y-h,6,3,ink);oval(x,y-h-1,5,2,gold);pearl(p,x,y-h-4,5)
  for(let j=4;j<=10;j+=3)band(x-6,y-j,13,orange,wine)
 }
 // Pontoons and piers. Trim is drawn below the walking surface.
 function pier(x,y,w,h,across){
  r(x,y,w,h+9,ink);r(x,y+h+1,w,6,blue)
  for(let a=x+3;a<x+w;a+=16)r(a,y+h+1,3,6,night)
  band(x,y+h,w,gold,rust,wine);r(x,y+h+9,w,1,mint)
  for(let i=0;i<(across?w:h);i+=8){
   const u=x+(across?i:0),v=y+(across?0:i)
   r(u+1,v+1,across?7:w-1,across?h-1:7,['#b88068','#d59b72','#c58968'][roll(3)])
   r(u+1,v+1,across?7:w-1,1,'#ffedb788')
   for(let j=0;j<4;j++)r(u+2+roll(across?5:w-10),v+2+roll(across?h-10:5),across?1:7,across?7:1,'#642f453a')
   for(const k of [3,(across?h:w)-4])r(u+(across?4:k),v+(across?k:4),1,1,wine)
  }
 }
 pier(32,160,160,32,true);pier(96,192,96,64,true)
 pier(288,160,192,32,true);pier(224,256,32,64,false)
 // A blue and ivory compass mosaic at the junction.
 r(192,160,96,96,blue)
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const x=192+i*16,y=160+j*16
  r(x+1,y+1,15,15,(i+j)%2?'#8eb7b7':'#9abfc2');band(x+1,y+1,15,ice)
  for(let k=0;k<8;k++)r(x+2+roll(10),y+3+roll(12),roll(4)+1,1,'#31587723')
 }
 for(const [a,col] of [[43,blue],[41,cream],[39,'#44969b'],[35,blue],[34,'#b1ceca']])oval(240,208,a,a,col)
 for(let i=0;i<32;i++){
  const angle=i*Math.PI/16,dx=Math.sin(angle),dy=Math.cos(angle)
  oval(240+37*dx,208+37*dy,1,1,cream)
  if(i%4)continue
  const length=i%8?22:34
  for(let j=0;j<length;j++){
   const w=Math.round((length-j)*.22),x=240+j*dx,y=208+j*dy
   line(x+w*dy,y-w*dx,x,y,1,'#568498');line(x,y,x-w*dy,y+w*dx,1,cream)
  }
 }
 oval(240,208,7,7,blue);oval(240,208,6,6,gold);oval(240,208,4,4,orange)
 for(const x of [192,256])band(x,256,32,gold,rust,wine,ink,blue,night,night,ink,mint)
 function counter(x,y,w){
  r(x,y,w,32,ink);r(x+2,y+18,w-4,12,blue)
  for(let i=x+3;i<x+w-4;i+=8){
   r(i,y+18,5,11,lagoon);r(i+1,y+19,1,8,mint)
  }
  band(x,y+14,w,ink,gold,orange,rust,ink)
  band(x,y+29,w,orange,rust,ink)
  r(x+2,y+1,w-4,13,'#83758a')
  for(let i=x+4;i<x+w-4;i+=4)oval(i,y+8,3,4+roll(3),ice)
  for(let i=x+16;i<x+w;i+=32){
   pearl(p,i,y+23,4)
   if(x===320&&i===368)continue
   fish(p,i-3,y+4,blue,mint);fish(p,i,y+11,(i>>5)%2?red:lagoon,cream)
  }
 }
 counter(32,128,160);counter(320,128,96);counter(96,224,96)
 for(const [x,y,h] of [[22,191,42],[86,256,31],[297,222,21],[426,152,30],[214,313,39],[266,313,39],[466,250,39]])pile(x,y,h)
 // Coral framing the near side of the canal.
 for(const [x,y] of [[4,299],[44,318],[77,334],[468,325]]){
  for(let i=0;i<8;i++){
   const u=x+roll(52)-26,v=y-15-roll(35)
   for(const [w,col] of [[7,ink],[5,wine],[3,red],[1,pink]]){
    line(x,y,u,v+10,w,col);line(u,v+10,u,v,w,col)
    if(i%2)line(u,v+10,u+10,v+4,w,col)
   }
   pearl(p,u+2,v,4)
  }
  oval(x,y+5,37,17,ink);oval(x,y,28,11,blue)
  for(let i=0;i<24;i++)oval(x-24+roll(48),y-6+roll(11),5,3,i%2?lagoon:night)
 }
}

function produce({r,oval},x,y,kind){
 oval(x,y+3,13,6,ink);oval(x,y+2,12,5,rust);oval(x,y,13,5,orange);oval(x,y,11,4,wine)
 const [col,shine]=[[red,pink],[orange,gold],[lagoon,mint]][kind]
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
  const a=x-9+i*6+j*3,b=y+1-j*4
  oval(a,b,3,3,ink);oval(a,b,3,2,col);r(a-1,b-2,2,2,shine);r(a,b-4,2,2,mint)
 }
}

// Long arms reach up to cradle the globes or twirl spaghetti.
function vendor(c,p,x,y,id,col,t,cook=false){
 const {r,oval,line}=p
 for(const sign of [-1,1]){
  const h=35+(cook?11:6)*Math.sin(t*1.7+x+sign)
  const u=x+sign*(21+4*Math.cos(x+t)),v=y-h
  for(let i=0;i<=24;i++){
   const f=i/24,a=x+sign*(9+14*Math.sin(f*Math.PI*.85)),b=y-5-f*(h-5)
   oval(a,b,3,3,ink);oval(a,b,2,2,col);if(i%4===0)r(a+sign,b,1,1,cream)
  }
  if(cook){
   const fork=x+sign*35
   line(x+sign*20,v,fork,v,3,ink);line(x+sign*20,v+1,fork,v+1,2,ice)
   for(let j=0;j<7;j++)for(let k=0;k<h;k++){
    r(fork-3+j+Math.sin(k*.42+t*3),v+k,1,1,[orange,gold,cream][j%3])
   }
   for(let j=-3;j<=3;j+=2){
    r(fork-5,v+j,11,2,orange);r(fork-4,v+j,9,1,cream)
   }
   oval(fork,y-2,12,6,ink);oval(fork,y-2,11,5,mint);oval(fork,y-4,10,3,gold)
   r(fork-11,y-1,22,2,ice)
   continue
  }
  for(const [a,color] of [[15,ink],[14,mint],[13,blue],[11,lagoon]])oval(u,v,a,a,color)
  if(id==='porter'){
   oval(u,v,6,4,ink);oval(u,v,5,3,red)
   for(const d of [-1,1]){
    line(u+4*d,v,u+7*d,v-3,2,pink);oval(u+7*d,v-4,2,2,red)
    r(u+2*d,v-4,2,2,cream)
    for(let i=0;i<3;i++)line(u+4*d,v+1+i,u+7*d,v+2+i*2,1,pink)
   }
  }else fish(p,u-2,v+Math.sin(t*3+sign),sign<0?red:blue,sign<0?gold:mint)
  line(u-10,v-5,u-6,v-9,2,ice);r(u+7,v+5,2,2,cream);r(u+5,v+8,1,1,cream)
 }
 c.save();c.translate(x-12,y-19);c.scale(.75,.75);venicePerson(c,id,t,false,false);c.restore()
 if(cook){
  r(x-6,y-23,13,9,ink);r(x-5,y-23,11,8,ice)
  for(const a of [-5,5,0])oval(x+a,y-23+Math.abs(a)/2,5,5,ink)
  for(const a of [-5,5,0])oval(x+a,y-23+Math.abs(a)/2,4,4,'#fff')
  r(x-5,y-17,11,2,red)
 }
}

export function marketArt(c,t=0){
 if(!background){
  background=new OffscreenCanvas(480,320)
  paint(pixelGrid(background))
 }
 c.drawImage(background,0,0)
 const p=tools(c),{r,oval}=p
 tide(c,t,'market')
 for(let j=0;j<58;j++){
  const x=(j*67+Math.round(4*Math.sin(j+t*2)))%480,y=270+j*13%49
  if(x<192||x>285)r(x,y,2+j%10,1,'#97ffea78')
 }
 vendor(c,p,68,122,'pilot',mint,t)
 vendor(c,p,149,122,'porter','#698fed',t)
 vendor(c,p,368,114,'pilot',mint,t)
 for(const [x,y,k] of [[40,123,1],[101,122,0],[124,124,1],[181,124,2],[325,122,2],[409,121,0]])produce(p,x,y,k)
 // The pasta kitchen floats beside the pier.
 const y=275+Math.round(2*Math.sin(t*2))
 oval(372,y+8,68,5,night);oval(372,y+9,60,2,lagoon)
 vendor(c,p,372,y-7,'master',pink,t,true)
 produce(p,319,y-11,1);produce(p,425,y-12,0)
 for(let i=-66;i<=66;i++){
  const h=Math.round((i/66)**6*19)
  r(372+i,y-5-h,1,15-Math.floor(h/2),ink);r(372+i,y-4-h,1,1,gold);r(372+i,y-2-h,1,2,red)
 }
 pearl(p,438,y-24,4)
}
