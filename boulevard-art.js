import {type} from './serif-type.js'
// The hotels bought their signs from the same foundry.
export function boulevard(c,t=0){
 const ink='#16172f',shade='#292641',iron='#39405c',lead='#686786',
       brass='#c58151',gold='#ffd379',light='#fff4bf'
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function glow(x,y,radius){
  const g=c.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,'#ffb35066')
  g.addColorStop(1,'#ff8b3800')
  r(x-radius,y-radius,radius*2,radius*2,g)
 }
 c.save()
 // Rain-dark flagstones, with a brass border through the crossing.
 r(0,0,480,320,shade)
 for(let y=0;y<320;y+=32)for(let x=0;x<480;x+=32){
  const street=x===224||y===160
  r(x,y,31,31,street?'#62556b':'#414564')
  r(x+1,y,29,1,street?'#927077':'#5f6080')
  r(x,y+1,1,29,street?'#7b6775':'#515678')
  if(street){
   if(y!==160)for(const d of [2,28])r(x+d,y,1,31,brass)
   if(x!==224)for(const d of [2,28])r(x,y+d,31,1,brass)
  }
 }
 for(let i=0;i<190;i++)r(i*71%480,i*103%320,2+i%8,1,i%3?'#1816342e':'#d7c1af22')
 function lamp(x,y){
  r(x-5,y-4,11,5,ink);r(x-3,y-10,7,9,ink)
  r(x-2,y-46,5,40,ink);r(x-1,y-40,1,32,brass)
  r(x-5,y-45,11,4,ink);r(x-4,y-44,9,1,brass)
  r(x-7,y-59,15,14,ink);r(x-5,y-58,11,11,gold)
  r(x-4,y-58,8,9,light);r(x+1,y-58,1,11,brass)
  for(let i=0;i<5;i++)r(x-9+i*2,y-61-i,19-4*i,1,ink)
  r(x-1,y-68,3,5,ink);glow(x,y-53,29)
 }
 function side(dark,paint,trim){
  // Stucco, deep cornices and shuttered bays.
  r(0,0,216,96,ink);r(0,0,211,85,dark)
  r(0,7,205,64,paint)
  for(let i=0;i<58;i++)r(i*53%198,9+i*31%60,2+i%6,2,dark)
  for(const x of [6,55,104,153]){
   r(x,16,43,47,dark)
   for(const a of [x,x+36])for(let y=20;y<60;y+=4)r(a,y,7,2,trim)
   oval(x+21,24,13,12,ink);r(x+8,24,27,38,ink)
   oval(x+21,24,10,9,brass);r(x+11,24,21,34,brass)
   r(x+12,26,19,30,gold)
   for(let i=0;i<9;i++){
    r(x+11,26+i*2,9-i,2,paint);r(x+23+i,26+i*2,9-i,2,paint)
   }
   r(x+20,15,3,44,shade);r(x+10,23,22,3,shade)
   r(x+10,43,22,2,shade);r(x+6,60,31,4,ink);r(x+6,59,31,2,trim)
  }
  for(const y of [0,70,83]){
   r(0,y,213,6,ink);r(0,y,211,3,trim);r(0,y,211,1,brass)
  }
  for(let y=0;y<83;y+=10){
   r(198,y,15,9,dark);r(199,y,13,7,trim);r(200,y,11,1,brass)
  }
  // Iron fence down the alley to the station.
  for(let y=0;y<96;y+=16){
   r(214,y,8,9,ink);r(215,y,5,4,lead)
  }
  r(216,0,3,96,ink);r(218,0,1,96,lead)
  lamp(207,96)
  // Matching porticoes open onto the side streets.
  for(const y of [96,192]){
   r(0,y,31,y===96?64:96,ink);r(0,y,24,y===96?61:96,dark)
   for(let j=0;j<(y===96?6:9);j++)r(1,y+j*10,19,9,paint)
   r(23,y,3,y===96?61:96,trim)
  }
  c.save();c.translate(0,-50)
  r(0,90,77,5,ink);r(0,90,76,1,brass)
  for(const x of [10,61])r(x,95,3,7,ink)
  for(const [a,b,color] of [[37,25,ink],[35,23,brass],[34,22,gold],[33,21,dark],[30,18,paint]])
   oval(36,121,a,b,color)
  // Two pillows under a heart.
  for(const x of [32,40])oval(x,109,4,4,'#ff7270')
  for(let i=0;i<8;i++)r(29+i,110+i,15-i*2,1,'#ff7270')
  r(30,107,3,2,light)
  r(18,121,37,11,ink)
  for(const x of [21,37])r(x,119,14,5,light)
  r(20,124,33,5,gold)
  for(const x of [17,53]){
   r(x,119,3,16,brass);oval(x+1,118,2,2,gold)
  }
  c.restore()
  for(let i=0;i<10;i++)r(0,153+i*5,12+i*13%19,1,'#ffc07540')
  // Stone balustrade above the museum steps.
  r(0,288,224,32,ink)
  for(let x=0;x<217;x+=16){
   r(x,296,11,24,iron);r(x+1,296,2,24,lead)
   oval(x+5,308,7,5,iron);r(x,306,2,4,lead)
  }
  r(0,288,224,10,shade);r(0,288,224,3,lead);r(0,291,224,2,iron)
  for(const x of [0,96,197]){
   r(x,289,26,31,ink);r(x+2,292,22,28,iron);r(x+5,296,16,24,shade)
   r(x-1,286,28,6,ink);r(x-1,286,28,2,lead)
  }
  lamp(13,284)
 }
 side('#59263d','#9d414b','#d58367')
 c.save();c.translate(480,0);c.scale(-1,1)
 side('#1c374a','#28646c','#68a19a')
 c.restore()
 // Lettering faces the street on both sides, even on the mirrored facade.
 function plaque(x,y,text,added=false){
  const glyphs=[...text].map(ch=>type[ch]??['....'])
  const w=glyphs.reduce((width,g)=>width+g[0].length+2,-2)
  const left=x-Math.floor(w/2)
  const bg=added?gold:ink,fg=added?ink:light
  r(left-10,y-5,w+20,21,ink)
  r(left-9,y-4,w+18,18,brass)
  r(left-8,y-3,w+16,16,bg)
  for(const end of [left-6,left+w+4]){
   r(end,y+3,2,2,fg)
  }
  let pen=left
  for(const glyph of glyphs){
   glyph.forEach((row,j)=>[...row].forEach((pixel,i)=>{
    if(pixel==='#')r(pen+i,y+j,1,1,fg)
   }))
   pen+=glyph[0].length+2
  }
 }
 for(const x of [136,344])plaque(x,73,'HOTEL VENICE')
 plaque(344,54,'ORIGINAL',true)
 for(let y=288;y<320;y+=8){
  r(224,y,32,3,iron);r(224,y,32,1,'#b69082')
 }
 // Reflections break up as the rain drips off the eaves.
 for(const x of [13,207,273,467])for(let i=0;i<15;i++){
  const y=(x<32||x>448?216:97)+i*3
  r(x-8+Math.sin(i*3+t*2)*4,y,4+i*7%16,1,'#ffcb7433')
 }
 oval(304,122,31,4,'#19152c88')
 for(const x of [281,325]){
  r(x,98,3,25,ink);r(x-2,121,7,2,ink)
 }
 for(const y of [98,104,112,115]){
  r(275,y,58,5,ink);r(276,y,56,3,'#894439');r(276,y,56,1,brass)
 }
 c.restore()
}
