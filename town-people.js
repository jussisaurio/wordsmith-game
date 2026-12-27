import {pixelSprite} from './pixel-sprite.js'
import {replacement} from './wedding-cast.js'
import {pear,broom,photographer} from './wedding-art.js'
import {sprite} from './inn-art.js'
import {junctionCostume} from './junction-people.js'

// The town cast shares the courier's 32px grid, dark edges, and warm upper light.
// Skin, hair and cloth swatches are ordered from shadow to highlight.
const ink='#201b31', plum='#493047', leather='#803d2e', chestnut='#b96132',
 brass='#cc8135',gold='#ffd063',cream='#fff0bb',white='#fffbec',
 slate='#405069',blue='#899cb4',silver='#c4d6db',pine='#153c43',green='#137064',
 mint='#50c599',wine='#902f42',red='#df453e',peach='#ff9480'
const honey=['#bd6050','#f3965e','#ffd18b'], bronze=['#853f35','#c46b42','#f2a765'],
 umber=['#693130','#9e503d','#d28251'], fair=['#cc6650','#ffa67d','#ffdaab']
const grey=[slate,blue,silver], auburn=[leather,chestnut,brass], dark=[ink,plum,'#925653'],
 black=[ink,'#363048','#605173'], linen=[blue,silver,white], teal=[pine,green,mint]
const cast={
 bartender:{skin:umber,hair:black,coat:linen,width:20},
 grower:{skin:bronze,hair:grey,coat:teal,width:19,skirt:true},
 chef:{skin:honey,hair:black,coat:linen,width:22},
 tess:{skin:umber,hair:auburn,coat:[slate,blue,silver],width:18},
 mike:{skin:bronze,hair:black,coat:[pine,green,mint],width:18},
 porter:{skin:umber,hair:black,coat:[wine,'#ac3949',peach],width:17},
 nell:{skin:fair,hair:auburn,coat:teal,width:19,skirt:true},
 ned:{skin:honey,hair:dark,coat:[leather,chestnut,gold],width:17},
 kit:{skin:umber,hair:black,coat:teal,width:14},
 projectionist:{skin:bronze,hair:grey,coat:[wine,red,peach],width:17},
 graves:{skin:fair,hair:black,coat:black,width:16},
 miller:{skin:honey,hair:grey,coat:[leather,brass,gold],width:18},
 baker:{skin:umber,hair:dark,coat:[wine,red,peach],width:21,skirt:true},
 skipper:{skin:bronze,hair:grey,coat:[ink,slate,blue],width:19},
 pip:{skin:honey,hair:auburn,coat:linen,width:16,skirt:true},
 keeper:{skin:bronze,hair:dark,coat:teal,width:18,skirt:true},
 groom:{skin:umber,hair:black,coat:[ink,'#304361','#527291'],width:16},
 gardener:{skin:honey,hair:auburn,coat:['#36523c','#75913c','#bcce5e'],width:17},
 crowd:{skin:fair,hair:dark,coat:[wine,'#bd5565',peach],width:16}
}
export const person=pixelSprite(personPixels)
function personPixels(c,kind,t=0,talking=false,after=false,costume){
 if(kind==='photographer')return photographer(c,t,talking)
 const prop=replacement(kind,after)
 if(prop==='PEAR')return pear(c)
 if(prop==='BROOM')return broom(c)
 guest(c,kind,t,talking,costume)
}
function guest(c,kind,t,talking,costume){
 if(kind==='mate')return sprite(c,'awake',t,talking)
 const {skin,hair,coat,width,skirt}=cast[kind]??cast.crowd
 const phase=kind.length*.4+kind.charCodeAt(0)*.7
 const blink=(t+phase)%3.7<.135
 const voice=talking&&Math.sin(t*23)>.05
 const lift=Math.sin(t*2.7+phase)>.49?1:0
 const wave=talking&&Math.sin(t*7)>.25?2:0
 c.save()
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const d=(x,y,color)=>r(x,y,1,1,color)
 const oval=(x,y,w,h,color)=>{
  r(x+2,y,w-4,h,color)
  r(x+1,y+1,w-2,h-2,color)
  r(x,y+2,w,h-4,color)
 }
 const trim=(x,y,w,h,color,border=ink)=>{
  r(x,y,w,h,border)
  r(x+1,y+1,w-2,h-2,color)
 }
 const puff=(x,y,w,h,color,border=ink)=>{
  oval(x,y,w,h,border);oval(x+1,y+1,w-2,h-2,color)
 }
 const flower=(x,y)=>{
  r(x-1,y-2,3,5,wine);r(x-2,y-1,5,3,red)
  r(x-1,y-1,2,2,peach);d(x,y,gold)
 }
 r(6,28,20,2,'rgba(24,16,39,.32)');r(9,30,14,1,'rgba(24,16,39,.25)')
 if(costume?.word!=='CLOAK')for(const x of [10,17]){
  trim(x,22,5,7,slate)
  trim(x===10?9:x,26,6,4,kind==='groom'?plum:leather)
  r(x,27,3,1,kind==='groom'?blue:brass)
 }
 const left=16-Math.floor(width/2),right=left+width
 if(skirt){
  puff(left-1,19,width+2,10,coat[0])
  r(left+2,23,width-4,4,coat[1])
  for(let i=left+3;i<right-2;i+=4)r(i,24,2,3,coat[2])
 }
 // Breathe from the shoulders so boots stay planted.
 c.translate(0,(kind==='kit'?3:0)-lift)
 if(kind==='pip'){
  puff(5,5,22,21,silver,slate)
  for(const x of [6,24]){r(x,10,2,14,white);d(x,24,blue)}
 }
 puff(left,15,width,12,coat[0])
 oval(left+2,17,width-4,8,coat[1])
 r(left+3,18,width-6,2,coat[2])
 for(const sign of [-1,1]){
  if(sign<0&&costume?.ticket)continue
  const x=sign<0?left-1:right-5,y=17-(sign>0?wave:0)
  trim(x+1,y+4,5,5,skin[1]);r(x+2,y+5,2,2,skin[2])
  puff(x,y,7,7,coat[1]);r(x+2,y+1,3,2,coat[2]);r(x+1,y+5,5,1,coat[0])
 }
 if(kind==='baker'||kind==='keeper'||kind==='miller'){
  const apron=kind==='miller'?cream:white
  for(const x of [11,19])r(x,17,2,5,silver)
  r(11,21,10,5,silver);r(12,21,8,4,apron);r(11,21,10,1,white)
  if(kind==='miller'){
   for(const [x,y] of [[8,19],[9,21],[14,23],[16,24],[23,19],[22,22]])d(x,y,white)
   r(14,24,4,1,brass)
  }else if(kind==='keeper'){
   r(13,23,6,1,green);r(15,18,2,3,gold)
  }else{
   // A scored loaf cradled across the apron.
   puff(9,20,14,7,brass,leather)
   r(11,21,9,2,gold)
   for(const x of [12,15,18]){d(x,21,leather);d(x-1,22,cream)}
  }
 }else if(kind==='pip'){
  oval(10,18,12,9,white)
  r(11,21,10,2,peach);r(15,22,3,4,wine)
  oval(11,21,10,5,green);flower(14,22);flower(18,23);d(16,21,white)
 }else if(kind==='gardener'){
  trim(11,19,10,8,green);r(12,21,8,2,mint)
  for(const x of [11,19]){r(x,17,2,5,pine);d(x,21,gold)}
  r(14,23,4,2,pine)
 }else{
  for(let i=0;i<4;i++)r(12+i,18+i,8-i*2,1,white)
  for(const y of [22,24])d(16,y,gold)
  if(kind==='skipper'){
   for(const x of [12,19])for(const y of [22,24])r(x,y,2,1,gold)
  }else{
   r(13,19,6,2,wine);r(15,19,2,2,red)
   if(kind==='groom'){flower(21,19);d(21,21,mint)}
  }
 }
 // The central face is left clear of cap brims and collars.
 if(kind==='keeper')puff(15,1,10,9,hair[1])
 puff(7,4,18,14,hair[0])
 oval(9,5,14,10,hair[1])
 for(const x of [7,21]){
  trim(x,12,4,4,skin[1]);d(x+1,13,skin[2])
  if(kind==='keeper'||kind==='pip')r(x+1,15,2,2,gold)
 }
 puff(9,7,14,12,skin[1])
 oval(11,8,10,10,skin[2]);r(10,11,12,4,skin[2])
 for(const x of [12,18]){
  r(x-1,10-(talking?1:0),3,1,hair[0])
  if(blink)r(x,13,2,1,ink)
  else{
   const eye=x+(costume?.look??0)
   r(eye,11,2,3,ink);d(eye,11,white)
  }
  r(x===12?10:20,14,2,1,skin[0])
 }
 r(15,14,2,1,skin[1])
 if(kind==='skipper'){
  for(const x of [9,20])r(x,14,3,4,silver)
  oval(10,16,12,6,slate);oval(11,15,10,6,silver)
  r(13,19,3,1,white);r(17,18,2,2,blue)
 }
 if(kind==='miller'||kind==='skipper'){
  for(const sign of [-1,1]){
   const x=sign<0?10:17
   r(x,15,5,3,blue);r(x,15,5,2,white)
   r(sign<0?9:22,16,1,2,silver)
  }
  r(14,14,4,2,skin[1]);r(15,14,2,1,skin[2])
 }
 if(voice){r(14,16,4,2,ink);r(15,17,2,1,red)}
 else r(15,16,2,1,kind==='pip'?wine:plum)
 if(kind==='miller'){
  puff(6,3,19,8,silver);oval(7,4,16,5,cream)
  r(9,8,14,2,brass);r(10,8,10,1,gold);r(10,5,7,1,white)
  r(8,10,3,3,silver);r(21,10,3,3,silver)
 }else if(kind==='baker'){
  for(const [x,y] of [[5,3],[11,1],[18,3]])puff(x,y,9,8,silver)
  oval(7,4,18,5,white);oval(12,2,7,6,white)
  r(8,8,16,2,silver);r(9,8,13,1,white)
 }else if(kind==='skipper'){
  puff(5,2,22,8,blue);oval(7,3,18,5,white)
  r(8,7,16,3,ink);r(10,7,12,1,brass)
  r(13,4,6,4,slate);r(15,4,2,3,gold);r(14,6,4,1,gold)
 }else if(kind==='gardener'){
  puff(8,2,16,8,brass);oval(10,3,12,5,gold);r(9,6,14,2,green)
  trim(3,7,26,3,gold);r(7,8,7,1,cream);flower(22,6)
 }else if(junctionCostume[kind]){
  junctionCostume[kind]({r,d,trim,puff,oval,wave,skin,costume,lift})
 }else{
  oval(8,4,15,6,hair[1]);r(10,5,7,2,hair[2])
  for(let i=0;i<4;i++)r(9+i,10-i,3,2,hair[1])
  r(20,7,3,4,hair[0]);r(18,7,3,2,hair[1])
  if(kind==='pip'){
   oval(9,2,14,5,white);r(10,5,12,2,silver)
   for(const x of [10,14,18,22])d(x,6,white)
   flower(9,7);flower(22,7)
  }else if(kind==='keeper'){
   r(9,4,13,1,mint);flower(22,5)
  }else if(kind==='groom'){
   r(9,3,8,2,ink);r(14,2,5,2,ink);r(11,4,7,1,hair[2])
  }else trim(8,4,16,4,red)
 }
 c.restore()
}
