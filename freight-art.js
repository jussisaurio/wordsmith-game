import {signalLamp} from './signal-art.js'
export function freight(c,t,{switched,lubricated},motion,elapsed,reduce){
 const ink='#1c1c32',dark='#34304a',iron='#535471',steel='#8c98ac',silver='#cfdfdc',
       wood='#81432e',pine='#bb7040',gold='#ffd27b',cream='#fff0c1'
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function disc(x,y,a,color){
  for(let i=-a;i<=a;i++){
   const k=Math.round(Math.sqrt(a*a-i*i))
   r(x-k,y+i,2*k+1,1,color)
  }
 }
 c.save()
 // Ballast and the raised loading apron.
 r(0,0,480,320,dark)
 for(let i=0;i<1300;i++)r(i*131%480,i*47%317,2+i%4,2,i%3?iron:ink)
 for(let x=32;x<448;x+=32)for(let y=x===224?64:128;y<288;y+=32){
  r(x,y,31,31,'#695665');r(x+1,y,29,1,'#a37b71');r(x,y+1,1,29,'#89696b')
  r(x+1,y+1,28,27,'#705a65')
  r(x+4+(x+y)%11,y+3+x*y%23,4,1,'#674f5e')
  r(x+3+(x*y%19),y+5+(x+y)%21,6,1,'#81626a')
 }
 for(const x of [0,448])for(let y=128;y<288;y+=16){
  r(x+2,y,27,15,ink);r(x+2,y,27,12,iron);r(x+3,y,25,2,steel)
 }
 for(let x=32;x<448;x+=32){
  r(x,288,31,14,ink);r(x,288,31,9,iron);r(x,288,31,2,steel)
  r(x+2,289,12,3,'#da9a56')
 }
 // A through track set flush into the planks of the loading apron.
 r(0,158,480,36,ink)
 for(let x=0;x<480;x+=8){
  r(x,159,7,34,wood);r(x,159,1,34,pine)
  for(const y of [162,188])r(x+3,y,2,2,ink)
 }
 for(const y of [165,184]){
  r(0,y-1,480,5,ink);r(0,y,480,3,steel);r(0,y,480,1,silver)
 }
 for(const x of [6,470]){
  r(x-1,157,6,38,ink);r(x,157,4,38,'#fffdf4')
 }
 // Arched portal and the steps back to the station.
 for(let y=0;y<40;y+=10)for(let x=-12;x<214;x+=24){
  const a=x+(y%20?12:0)
  r(a,y,23,9,'#694354');r(a,y,23,1,'#935958')
 }
 for(const [a,color] of [[30,ink],[28,'#937478'],[23,dark],[20,'#100f22']]){
  disc(168,34,a,color);r(168-a,34,2*a+1,7,color)
 }
 r(163,4,10,10,'#c0987e')
 r(216,0,48,128,ink)
 for(let y=0;y<64;y+=8){
  r(224,y,32,5,'#926d65');r(224,y,32,1,'#e3ac78')
 }
 for(const x of [217,257]){
  r(x,0,6,126,iron);r(x,0,2,124,steel)
  for(const y of [2,60,117]){
   r(x-1,y,8,7,ink);r(x,y,6,4,pine);r(x,y,6,1,gold)
  }
 }
 // Rails fan out behind the moving blades.
 const rail=(x,main)=>60+(main?-26:23)*Math.min(1,Math.max(0,(x-44)/96))**1.4
 for(const main of [true,false]){
  for(let x=4;x<170;x+=10){
   r(x,rail(x,main)-14,5,29,ink);r(x,rail(x,main)-13,4,26,'#774a42')
  }
 }
 for(const main of [!switched,switched]){
  const live=main===switched
  for(let x=live?0:52;x<=170;x++){
   const y=rail(x,main)+(live?0:(main?-1:1)*Math.max(0,4-(x-52)/8))
   for(const a of [y-9,y+9]){
    r(x,a-2,1,6,ink);r(x,a-1,1,3,live?silver:iron);r(x,a-1,1,1,live?cream:steel)
   }
  }
 }
 for(const y of [74,92]){
  r(161,y-3,24,7,ink);r(161,y-2,23,2,steel);r(159,y-5,4,10,ink)
 }
 r(166,60,12,39,ink);r(168,62,8,34,'#c34537')
 for(let y=62;y<96;y+=12)r(168,y,8,6,cream)
 // Throw rod, signal lamp and cast-iron lever stand.
 r(61,62,4,45,ink);r(62,62,1,45,steel)
 r(61,104,50,5,ink);r(62,105,50,1,steel)
 r(91,119,45,6,ink);r(93,118,39,4,iron);r(93,118,39,1,steel)
 r(102,105,21,13,ink);r(104,107,17,11,iron)
 r(109,80,7,25,ink)
 signalLamp(c,112,86,switched)
 const u=Math.min(1,elapsed/.65)
 const shake=!reduce&&motion==='jam'&&u<1?Math.sin(u*19)*(1-u)*.3:0
 const sign=(switched?1:-1)*(!reduce&&motion==='throw'?-Math.cos(u*Math.PI):1)+shake
 for(let j=0;j<25;j++)r(109+sign*j*.72,108-j,7,6,ink)
 for(let j=0;j<25;j++)r(111+sign*j*.72,108-j,3,3,silver)
 const grip=112+sign*17
 r(grip-5,76,11,15,ink);r(grip-3,78,7,11,pine);r(grip-3,78,6,8,gold);r(grip-2,79,2,5,cream)
 disc(112,108,10,ink);disc(112,108,8,lubricated?steel:wood)
 disc(112,108,6,lubricated?silver:'#c76030');disc(112,108,4,ink)
 r(110,106,5,5,lubricated?gold:pine);r(110,106,4,1,cream)
 if(!lubricated)for(const [x,y] of [[106,103],[116,102],[117,111],[105,110],[111,114]]){
  r(x,y,3,3,'#9b4126');r(x,y,2,1,'#ff9943')
 }
 if(!lubricated){
  disc(112,108,3,steel);disc(112,108,2,ink)
  if(motion==='jam'&&u<1)for(let i=0;i<6;i++)r(100+i*4,111+(reduce?4:Math.round(u*14)),2,2,i%2?pine:gold)
 }
 if(!reduce&&motion==='oil'&&u<1){
  const y=88+Math.round(20*Math.min(1,u*2))
  disc(112,y,4,ink);disc(111,y-1,2,gold)
  if(u>.5)for(const d of [-1,1]){
   const x=112+d*Math.round(u*14)
   r(x-1,106,3,1,cream);r(x,105,1,3,cream)
  }
 }
 // A boxcar with a sliding door and a pair of flanged wheels.
 r(264,0,216,84,ink)
 for(const x of [301,441]){
  disc(x,74,16,ink);disc(x,74,13,steel);disc(x,74,11,dark);disc(x,74,5,ink);disc(x,74,3,iron)
 }
 r(264,89,216,4,ink);r(264,89,216,1,silver)
 for(let y=4;y<68;y+=7){
  r(269,y,211,6,'#903e3c');r(269,y,211,1,'#b85642')
 }
 r(325,4,82,63,dark)
 for(let x=329;x<405;x+=6)r(x,5,5,60,'#653442')
 for(const x of [269,320,405,468]){
  r(x,0,6,70,ink);r(x,0,4,68,iron)
  for(let y=6;y<68;y+=14)r(x+1,y,2,2,steel)
 }
 for(const y of [0,64]){r(264,y,216,6,ink);r(264,y,216,2,steel)}
 r(352,33,27,6,ink);r(353,34,24,2,steel)
 // Packing case.
 r(334,92,68,36,ink);r(336,94,64,16,'#e29a50')
 for(let y=94;y<110;y+=5)r(336,y,64,1,gold)
 r(336,111,64,15,wood)
 for(let x=338;x<400;x+=8)r(x,112,7,13,pine)
 for(const x of [341,390]){
  r(x,94,5,32,ink);r(x,94,4,30,iron);r(x+1,113,2,2,silver)
 }
 for(let j=0;j<39;j++)r(348+j,123-j*.31,2,3,'#e09a57')
 c.restore()
}
