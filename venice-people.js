import {neighbours} from './venice-streets.js'
import {pixelSprite} from './pixel-sprite.js'
import {paint} from './room-art.js'
import {person} from './town-people.js'

const ink='#201b31', navy='#20345b', blue='#365c90', sky='#71a9ce', silver='#abc6d4',
 white='#fffbec', cream='#fff0bb', brass='#bf6f30', gold='#ffcd4c', wine='#842946',
 red='#e34441', peach='#ff9680', plum='#52334e', brown='#904536', tan='#d07b48'
const lagoon={
 master:['#692756','#af3980','#e85a97','#ffb49e'],
 pilot:['#106075','#109995','#52d7ae','#cdf7b2'],
 postmistress:['#8e2846','#da403e','#ff784c','#ffbe72'],
 porter:['#343979','#465db5','#698fed','#89dfff'],
 gilder:['#542986','#8e46b9','#cb78e7','#ffc8e8']
}

export const venicePerson=pixelSprite(function(c,id,t=0,talking=false,decorated=true,eating=null){
 if(id==='hero')return paint(c,id,t)
 if(id==='groom'||id==='mate')return person(c,id,t,talking)
 const phase=id.charCodeAt(1)*.8+id.length
 const blink=(t+phase)%3.9<.13, voice=talking&&Math.sin(t*23)>.05
 const lift=Number(Math.sin(t*2.7+phase)>.4)
 const wave=Number(Math.sin(t*(talking?8:3)+phase)>.15)*(talking?3:1)
 c.save()
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(x,y,color)=>r(x,y,1,1,color)
 const oval=(x,y,w,h,color)=>{
  r(x+2,y,w-4,h,color)
  r(x+1,y+1,w-2,h-2,color)
  r(x,y+2,w,h-4,color)
 }
 const puff=(x,y,w,h,color)=>{
  oval(x,y,w,h,ink)
  oval(x+1,y+1,w-2,h-2,color)
 }
 const eye=(x,y)=>{
  r(x,y+1,3,1,ink)
  if(!blink){r(x,y,2,3,ink);dot(x,y,white)}
 }
 function cap(x,y){
  puff(x,y,17,7,silver)
  r(x+2,y+1,12,2,white)
  r(x+1,y+4,15,4,ink);r(x+2,y+4,13,2,navy)
  r(x+2,y+6,13,1,gold);r(x-1,y+7,15,1,ink)
  r(x+6,y+2,5,4,navy);r(x+8,y+2,1,3,gold);r(x+7,y+4,3,1,gold)
 }
 if(id==='king'){
  person(c,'mate',t,talking)
  const y=1+Math.round(Math.sin(t*(talking?3:14)))
  r(4,y+3,13,6,ink);r(5,y+4,11,4,brass);r(5,y+4,11,2,gold)
  for(const x of [4,9,14]){
   const top=y+Number(x!==9)
   r(x,top,3,5,ink);r(x+1,top+1,1,5,gold);dot(x+1,top+1,cream)
   r(x+1,y+6,1,1,red)
  }
  r(5,y+7,11,1,gold);r(9,y+5,3,2,wine);dot(10,y+5,peach)
 }else{
  r(5,28,22,2,'rgba(24,16,39,.32)');r(8,30,16,1,'rgba(24,16,39,.25)')
  if(id==='saurus')saurus()
  else if(id==='lina')officer(false,true)
  else if(neighbours[id])octopus(lagoon[neighbours[id][4]])
  else if(lagoon[id])octopus(lagoon[id])
  else if(id==='bill')pelican()
  else if(id==='walrus')walrus()
  else if(id==='dot')beetle()
  else officer(id==='captain')
 }
 c.restore()

 function saurus(){
  // An impatient diner in bottle-green scales and a burgundy waistcoat.
  const coral='#fb8264',scale='#218d70',leaf='#68cd78',lime='#b5ed83'
  for(let j=0;j<9;j++){
   puff(19+j,21-j/2,10-j/2,7-j/3,scale)
  }
  for(const x of [9,18])puff(x,24,7,6,leaf)
  const swell=eating?.puff??0
  puff(8-swell,12,17+2*swell,15,wine);r(12,17,7,8,cream)
  for(const x of [10,17])r(x,18,5,3,red)
  for(let i=0;i<4;i++)puff(14+i*3,2+i*3,5,6,coral)
  c.translate(0,-(eating?.lift??lift))
  puff(6,3,17,15,scale);oval(7,4,13,11,leaf)
  puff(0,10,19,8,leaf);r(2,11,12,2,lime)
  for(const x of [3,7])r(x,12,2,1,scale)
  const jaw=eating?.jaw??Number(voice)*2
  puff(3,15,15,4+jaw,cream)
  r(4,15,12,1+jaw,ink)
  if(jaw>2)r(5,14+jaw,8,2,red)
  for(const x of [6,10,14])r(x,15,2,2,white)
  for(const x of [5,13]){
   puff(x,6,8,7,brass);r(x+1,7,6,5,cream);eye(x+2,8)
   r(x+1,5,6,1,ink)
  }
  r(12,8,2,1,brass)
  puff(7,0,13,5,brown);r(4,3,17,2,ink);r(9,2,10,1,coral)
  // Checkered bib and raised cutlery.
  r(8,21,14,7,white)
  for(let i=0;i<6;i++)r(9+i*2,22+(i%2)*2,2,2,red)
  for(const x of [3,26]){
   puff(x-2,22,6,5,leaf)
   r(x,16-wave,2,10+wave,ink);r(x,17-wave,1,7+wave,white)
  }
  for(const x of [1,3,5])r(x,13-wave,1,5,white)
  r(1,17-wave,5,2,silver)
  r(25,11-wave,3,9,silver);r(25,13-wave,1,7,white)
 }
 function octopus([dark,mid,light,shine]){
  // Two waving tips, two trailing curls and four short arms under the mantle.
  for(const side of [0,1]){
   c.save()
   if(side){c.translate(32,0);c.scale(-1,1)}
   const y=15-(side?wave:lift)
   puff(0,y,6,7,dark);r(0,y+3,4,20-y,ink)
   r(1,y+2,3,20-y,mid);r(2,y+1,2,3,light);dot(4,y+2,cream)
   puff(1,20,11,6,mid);r(2,y+4,2,22-y-4,light)
   r(5,22,5,1,light);r(3,20,2,3,mid)
   puff(1,25,11,5,dark);r(3,26,6,2,light);dot(3,27,shine)
   c.restore()
  }
  for(const x of [5,21,10,16]){
   const y=x===10||x===16?23:22
   puff(x,y,6,8,mid);r(x+1,y+2,2,4,light);dot(x+1,y+5,shine)
   dot(x+3,y+6,cream)
  }
  c.translate(0,-lift)
  puff(8,5,16,19,dark);puff(6,8,20,14,dark);oval(8,7,16,16,dark)
  oval(7,8,18,13,mid);oval(8,7,15,12,light)
  for(const [x,y] of [[22,12],[23,15],[8,17],[21,18]])r(x,y,2,1,shine)
  const formal=id==='master', post=id==='postmistress', work=id==='porter'
  for(const x of [9,16]){
   const y=work?13:12
   puff(x,y,6,7,white)
   r(x+1,y+4,4,2,silver)
   if(blink)r(x,y+3,6,1,ink)
   else {r(x+(post?3:1),y+2,2,3,ink);dot(x+(post?3:1),y+2,white)}
   if(work||formal)r(x+(x===9?-1:2),y,5,formal?1:2,ink)
   if(post){r(x+4,y,3,1,ink);dot(x+6,y-1,ink)}
  }
  puff(12,18,6,5,dark);r(13,19,4,1,shine)
  r(14,20,2,voice?2:1,ink)
  if(!decorated)return
  if(neighbours[id]){
   if(id==='bruna'){
    puff(7,1,18,9,brass);r(9,2,14,4,cream);r(8,6,16,2,wine)
    puff(2,7,28,5,gold);r(4,8,24,1,cream)
    // A brass museum badge on Bruna's wet lapel.
    puff(9,21,14,6,navy);r(12,22,8,3,brass);r(13,22,6,2,gold);dot(14,22,white)
   }else if(id==='beppe'){
    for(const [x,y] of [[6,3],[18,3],[12,1]])puff(x,y,9,8,white)
    r(9,5,14,6,ink);r(10,4,12,5,white);r(10,8,12,2,silver)
    puff(9,22,14,8,white);r(11,23,9,2,red);r(14,24,3,3,wine)
   }else if(id==='pia'){
    // Smoked visor, leather bib and quilted gauntlets.
    puff(5,9,22,10,brass);r(7,11,18,6,navy)
    for(const x of [8,17]){
     r(x,11,7,5,blue);r(x+1,12,2,2,sky)
     if(!blink)r(x+4,13,2,3,ink)
    }
    puff(10,22,12,8,brown);r(11,23,9,1,tan)
    for(const x of [0,25]){puff(x,14-wave,7,9,brass);r(x+1,19-wave,5,2,tan)}
   }else if(id==='ida'||id==='alba'){
    r(5,13,22,3,ink)
    for(const x of [7,16]){
     puff(x,10,9,9,sky);r(x+1,12,7,3,blue);r(x+2,12,2,2,white)
     if(!blink)r(x+4,13,2,4,ink)
    }
    puff(7,3,18,7,light);r(9,7,14,2,cream)
    if(id==='ida'){
     r(11,21,3,4,red);r(17,21,3,4,red)
     puff(12,23,7,7,brass);r(14,24,3,4,gold);dot(14,24,white)
    }else{
     r(12,4,7,5,wine);r(14,4,3,5,peach)
    }
   }else if(id==='ada'){
    puff(9,21,14,9,white);r(11,22,10,3,tan);r(14,26,6,2,brown)
    puff(6,4,20,6,wine);r(9,5,12,2,cream);r(23,6,4,4,red)
   }else{
    for(const [x,y] of [[21,2],[24,5],[21,8],[18,5]])puff(x,y,6,6,cream)
    puff(21,5,6,6,gold)
    for(let i=0;i<5;i++)puff(7+4*i,21+(i===2?2:0),4,4,cream)
   }
   return
  }
  if(formal){
   for(let x=6;x<26;x+=3){r(x,22,3,3,silver);r(x,22,2,2,white)}
   r(14,23,4,4,brass);r(15,23,2,3,gold);dot(15,24,white)
   puff(7,4,18,7,wine);r(10,5,11,2,red);r(8,9,16,1,gold)
   for(let i=0;i<5;i++){r(18+i,6-i,6,2,navy);r(19+i,6-i,4,1,sky)}
   r(17,5,4,4,brass);r(18,6,2,2,cream)
  }else if(post){
   puff(5,3,19,8,navy);r(8,4,12,2,blue);r(6,9,14,2,ink)
   r(11,5,7,4,white);r(13,6,3,1,brass);dot(14,7,brass)
   r(6,9,13,1,gold)
   puff(20,19,8,8,brown);r(21,21,6,2,tan);r(23,22,2,2,gold)
  }else if(work){
   puff(7,3,19,8,brass);oval(8,4,16,5,gold)
   r(13,3,5,6,brass);r(14,3,2,6,cream)
   r(5,8,22,3,ink);r(6,9,20,1,gold)
  }else if(id==='gilder'){
   puff(6,3,19,7,plum);r(9,4,13,2,wine);r(18,2,3,2,ink)
   for(const [x,y] of [[8,7],[20,10],[22,16],[5,21],[17,25]]){
    r(x,y,3,2,brass);r(x,y,2,2,gold);dot(x,y,white);dot(x+1,y+2,gold)
   }
  }else{
   r(4,4,5,2,red);r(3,3,3,2,wine)
   puff(8,3,16,7,silver);r(10,4,11,2,white)
   r(9,7,14,3,navy);r(9,8,14,1,blue);r(13,7,3,2,gold)
   r(9,22,4,2,red);r(17,22,5,2,red);r(13,23,4,3,wine)
  }
 }
 function officer(captain,lina=false){
  for(const x of [10,17]){r(x,23,5,7,ink);r(x,27,3,1,blue)}
  c.translate(0,-lift)
  const coat=captain?navy:brass, trim=captain?blue:gold
  puff(5,16,22,10,coat);puff(8,17,16,10,coat)
  r(10,19,10,6,trim);r(14,19,2,7,coat)
  for(const x of [5,23]){
   r(x,21,4,1,gold);r(x+1,23,2,2,tan)
   for(const y of [21,24])r(x===5?11:17,y,2,1,cream)
  }
  if(lina){
   puff(18,9,10,16,silver);r(24,12,2,9,white);r(20,21,6,2,wine)
  }else if(captain){
   puff(19,6,10,12,plum);r(24,9,2,5,brown);r(23,15,3,1,gold)
  }
  puff(7,5,17,15,captain?brown:silver)
  oval(9,7,12,11,captain?tan:peach);r(10,10,9,4,captain?'#f9b979':cream)
  eye(10,12);eye(17,12)
  if(captain){
   r(9,11,4,1,ink);r(17,11,4,1,ink);r(13,16,4,voice?2:1,wine)
   r(20,10,3,5,plum);r(21,15,2,2,gold)
   cap(6,2)
  }else{
   if(lina){
    r(19,10,3,5,silver);r(21,15,2,2,gold)
    r(13,16,4,voice?2:1,wine);r(9,18,12,2,wine);r(12,19,3,5,red)
   }else{
    puff(8,15,14,7,silver);r(10,16,10,2,white);r(13,15,4,2,tan)
    r(13,18,4,voice?2:1,plum);r(11,20,3,1,white)
   }
   puff(7,3,17,8,wine);r(10,4,11,2,red);r(7,8,17,2,red)
   for(let x=9;x<24;x+=3)r(x,8,1,2,peach)
  }
 }
 function pelican(){
  for(const x of [13,21]){r(x-2,24,6,6,ink);r(x-1,27,4,2,brass)}
  c.translate(0,-lift)
  puff(11,13,18,14,silver);oval(12,15,13,10,white)
  puff(19,15-wave,11,10,navy);r(21,17-wave,7,2,blue);r(22,21-wave,6,1,gold)
  puff(10,6,14,13,white);cap(9,2)
  eye(13,11);r(17,11,3,2,silver)
  puff(1,14,17,9,brass);oval(4,16,12,6,peach)
  r(2,14,16,2,gold);r(3,14,10,1,cream)
  r(2,16,15,voice?3:1,ink);dot(6,15,brown)
 }
 function walrus(){
  puff(11,24,11,6,brown);r(13,27,6,1,tan)
  c.translate(0,-lift)
  puff(5,10,23,17,brown);oval(9,14,15,11,tan)
  puff(1,11-wave,7,12,brown);puff(25,11+wave,6,11,brown)
  puff(6,4,20,16,brown);oval(8,5,16,12,tan)
  r(10,6,7,1,peach);eye(10,9);eye(19,9)
  r(8,8,5,1,cream);r(19,8,5,1,cream)
  r(14,17,4,voice?4:2,ink)
  for(const x of [9,20]){
   r(x,15,4,8,ink);r(x+1,16,2,6,cream);r(x+1,22,1,2,white)
  }
  for(const x of [6,15]){
   puff(x,12,11,7,silver);r(x+2,13,7,3,cream)
   for(let i=2;i<10;i+=2)r(x+i,15,1,4,white)
  }
  r(13,12,6,3,ink);r(14,12,3,1,plum)
 }
 function beetle(){
  for(const x of [10,18]){r(x,23,3,6,ink);r(x-1,28,5,2,ink)}
  c.translate(0,-lift)
  puff(5,12,22,15,wine);oval(6,14,18,10,red)
  for(const x of [7,21]){
   r(x,17,3,3,ink);r(x,22,3,2,ink)
   r(x-3,19,9,2,ink);r(x-4,20,2,4,navy);r(x+4,20,2,4,navy)
  }
  puff(9,14,14,13,navy);r(11,18,9,2,blue)
  if(decorated){  r(13,18,5,4,red);puff(12,20,7,7,brass);r(14,21,3,4,gold);dot(14,22,white)}
  puff(8,6,16,13,navy)
  for(const x of [10,17]){
   oval(x,10,5,6,white);eye(x+1,12)
  }
  r(14,16,4,voice?2:1,peach)
  cap(7,2)
  for(const x of [4,25]){
   r(x,5,2,6,ink);r(x===4?5:22,10,5,2,ink)
   puff(x-2,2,6,6,navy);dot(x,3,sky)
  }
  r(22,16-wave,6,2,ink);r(26,12-wave,2,6,ink);r(25,13-wave,4,1,gold)
 }
})
