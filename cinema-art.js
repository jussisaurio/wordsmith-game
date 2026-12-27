import {coastalPrint} from './coast-art.js'
import {works} from './works-art.js'
export const cinemaScreen={x:120,y:15,w:240,h:127}
const ink='#100e24',brass='#b36843',gold='#ffbd60',cream='#fff2b0'
const black='#132036',dark='#34465e',gray='#67859b',mist='#a3bfcc',paper='#e0f6f5',white='#f6ffff'

function brushes(c,unit=1){
 const r=(x,y,w,h,col)=>{
  c.fillStyle=col
  c.fillRect(Math.round(x/unit),Math.round(y/unit),Math.ceil(w/unit),Math.ceil(h/unit))
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const k=Math.round(a*Math.sqrt(1-j*j/(b+.2)**2))
   r(x-k,y+j,2*k+1,1,col)
  }
 }
 function line(x,y,X,Y,w,col){
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1),d=w>>1
  for(let i=0;i<=n;i++)r(x+(X-x)*i/n-d,y+(Y-y)*i/n-d,w,w,col)
 }
 function glow(x,y,a,col){
  const g=c.createRadialGradient(x,y,0,x,y,a)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  r(x-a,y-a,2*a,2*a,g)
 }
 return {r,oval,line,glow}
}

// The engine faces right. Cut from right to left only while it is offscreen.
export const leaveStation=u=>Math.round(520*u*u)
export const enterStation=u=>-Math.round(360*(1-u)**2)||0
export function reelPosition(frame){
 if(frame<7||frame>=54)return 0
 if(frame<=31)return leaveStation((frame-7)/24)
 return enterStation(Math.max(0,frame-33)/21)
}

// The same shot runs in the carriage window and in the theatre.
export function trainFrame(c,t,offset){
 works(c,t,offset,true)
}

// A hand-tinted reel. The lantern stays centred in the middle carriage window.
export function seaside(c,t){
 const {r,line,oval,glow}=brushes(c)
 r(0,0,240,127,'#303567')
 for(const [y,col] of [[32,'#675089'],[54,'#b55d85'],[68,'#ed836b'],[77,'#ffc177']])r(0,y,240,88-y,col)
 for(let i=0;i<32;i++)r(i*89%240,i*31%51,1,1,paper)
 oval(203,40,17,17,cream);glow(203,40,35,'#ffd68066')
 for(let i=0;i<8;i++)r(i*83%220,53+i*13%23,15+i*2,2,'#ffd7af99')
 for(let i=0;i<120;i++){
  const h=Math.round(i*.19)
  r(i,25-h,1,h*2+1,'#fff9c666')
 }
 for(let y=0;y<53;y++){
  const a=7+Math.floor(y/10)
  r(120-a,32+y,2*a+1,1,ink)
  r(121-a,32+y,2*a-1,1,y%24<12?cream:'#e34538')
  r(120+a-5,32+y,5,1,'#41193755')
 }
 for(const y of [41,65])r(117,y,4,6,ink)
 r(111,17,19,15,ink);r(113,20,15,10,cream)
 r(107,30,27,4,ink);r(119,6,3,10,ink)
 for(let i=0;i<9;i++)r(119-i,10+i,3+2*i,1,ink)
 glow(120,25,26,'#ffec7eee')
 for(const [x,y,a] of [[101,88,15],[133,87,18],[118,83,17],[149,92,13]])oval(x,y,a,9,black)
 for(let j=0;j<4;j++)for(let x=0;x<240;x++){
  const p=x*.13+j*3+t*3
  const y=Math.round(90+j*11+3*Math.sin(p)+2*Math.sin(p*.51))
  r(x,y,1,128-y,['#276887','#205079','#194066','#132343'][j])
  r(x,y,1,Math.sin(p)<-.45?3:1,paper)
  if((x+j*13)%31<13)r(x,y+5,1,1,'#5fbcce')
 }
}

function picture(c,t,{reel,subject,blank}){
 c.save()
 const {x,y,w,h}=cinemaScreen
 if(blank){
  c.fillStyle='#fff';c.fillRect(x,y,w,h)
  c.restore()
  return
 }
 c.beginPath();c.rect(x,y,w,h);c.clip()
 c.fillStyle=ink;c.fillRect(120,15,240,127)
 c.translate(120,0);c.scale(.5,.5)
 if(subject&&subject!=='lighthouse')coastalPrint(c,subject,0,30,480,254)
 else if(subject==='lighthouse'||reel==='sea'){c.translate(0,30);c.scale(2,2);seaside(c,t)}
 else{
  const frame=Math.floor(t*12)%60
  trainFrame(c,t,reelPosition(frame))
 }
 c.restore()
 const {r}=brushes(c)
 const frame=Math.floor(t*12)
 for(let i=0;i<34;i++)r(120+(i*113+frame*41)%240,15+(i*79+frame*17)%125,1,1+i%2,'#ffffff90')
 if(frame%17<4)r(158+frame%3,15,1,127,'#ffffff66')
}

// Two enamel advertisements above matching coach windows.
function carriageWall(c){
 const {r,oval,line}=brushes(c)
 for(const x of [53,427]){
  r(x-53,0,106,150,'#713941')
  for(let i=-52;i<53;i+=13){
   r(x+i,0,2,149,'#412038');r(x+i+2,0,1,149,brass)
  }
  for(const [d,color] of [[0,ink],[2,brass],[4,gold],[5,'#132b37']]){
   r(x-50+d,4+d,101-2*d,77-2*d,color)
  }
  for(const i of [-44,44])for(const y of [10,74])oval(x+i,y,1,1,cream)
  for(const [d,color] of [[0,ink],[2,brass],[4,ink],[7,dark]]){
   r(x-45+d,84+d,91-2*d,63-2*d,color)
  }
  r(x-38,99,77,41,gray);r(x-38,110,77,30,mist)
  for(let i=-38;i<34;i+=14){
   const y=114+(i+x)%9
   r(x+i,y,14,140-y,dark);r(x+i+3,y-9,3,9,dark)
   for(let j=0;j<7;j++)r(x+i+j,y-j,14-2*j,1,dark)
   r(x+i+3,y+3,2,4,mist)
  }
  for(let i=-38;i<39;i+=8)r(x+i,128,1,12,black)
  for(const y of [128,136]){r(x-38,y,77,3,black);r(x-38,y,77,1,mist)}
  for(const i of [-1,1]){
   for(let j=0;j<49;j++){
    const w=10+Math.round(13*Math.abs(j-30)/30)
    for(let k=0;k<w;k++)r(x+i*(38-k),91+j,1,1,['#51132f','#971c39','#d03645','#971c39'][k%4])
   }
   line(x+27*i,121,x+39*i,119,2,gold)
  }
  r(x-2,91,5,49,ink);r(x-1,91,2,49,brass)
  r(x-38,103,77,4,ink);r(x-38,103,77,1,gold)
 }
 c.save()
 c.textAlign='center'
 c.fillStyle=gold
 c.font='bold 15px Georgia, serif'
 for(const [i,title] of ['MAGIC','LANTERN','EXPRESS'].entries())c.fillText(title,53,30+i*18,84)
 c.fillStyle=cream
 c.font='bold 12px Georgia, serif'
 for(const [i,copy] of ['Visit the','places on','screen in','living colour!'].entries())c.fillText(copy,427,25+i*14,84)
 c.restore()
}

function theatre(c){
 const {r,oval,line,glow}=brushes(c)
 r(0,0,480,320,ink)
 for(let y=160;y<288;y+=32)for(let x=y===160?0:32;x<448;x+=32){
  r(x,y,31,31,'#292442');r(x+1,y+1,29,29,'#352946')
  for(const s of [-1,1]){
   line(x+10,y+15,x+15,y+15+s*5,1,'#553851')
   line(x+20,y+15,x+15,y+15+s*5,1,'#553851')
  }
  r(x+14,y+14,3,3,'#654255')
 }
 glow(240,149,176,'#9bdeff3d')
 for(const x of [0,448])for(const y of [160,192,224,256]){
  r(x,y,32,31,'#211731')
  r(x+4,y,24,30,'#4a213c');r(x+6,y,20,28,'#301631')
  r(x+5,y,22,1,brass)
 }
 {
  const x=0
  r(x,160,32,32,'#562034')
  for(const y of [162,188])r(x,y,32,2,gold)
  for(let i=0;i<32;i+=8)r(x+i,165,3,23,'#b44b40')
  glow(0,176,50,'#ffa85e66')
 }
 carriageWall(c)
 for(const side of [0,1]){
  c.save()
  if(side){c.translate(480,0);c.scale(-1,1)}
  for(const d of [0,4,8]){
   r(106+d,4+d,134-d,146-d*2,d===4?brass:ink)
   r(107+d,5+d,133-d,1,gold)
  }
  c.restore()
 }
 r(0,149,480,10,'#57263a');r(0,150,480,2,brass);r(0,156,480,1,gold)
 for(let x=6;x<480;x+=13)r(x,153,3,2,cream)
 // Only the seat backs break the lower edge of the frame.
 for(let x=0;x<480;x+=32){
  r(x,305,32,15,'#471831');r(x+2,306,28,3,brass)
  for(const [d,col] of [[0,ink],[2,'#ee6b59'],[3,'#9c2440'],[5,'#711939']]){
   oval(x+15,298,14-d,9-d,col);r(x+1+d,298,29-2*d,22,col)
  }
  for(const u of [9,15,21]){
   r(x+u,302,1,17,'#551633');r(x+u,301,1,2,'#d7434e')
  }
 }
}

function projector(c,t){
 const {r,oval,line,glow}=brushes(c)
 for(let y=104;y<177;y++){
  const w=Math.round((177-y)*1.48)
  r(226-w,y,2*w,1,y<142?'#fbffff10':'#caf7ff47')
 }
 for(let i=0;i<21;i++){
  const y=176-(t*12+i*37)%34
  r(226+(y-176)*Math.sin(i*81+t*.4),y,1,1,white)
 }
 oval(240,216,47,7,'#100e24aa')
 r(199,195,82,24,ink);r(201,197,78,19,'#713941');r(203,200,74,14,ink)
 r(196,193,88,6,ink);r(198,194,84,2,gold);r(198,196,84,2,brass)
 r(201,215,78,2,brass);r(204,215,72,1,gold)
 for(let x=206;x<277;x+=5)r(x,202,2,11,'#974d42')
 r(204,174,42,19,ink);r(206,176,38,15,dark);r(207,177,36,1,mist)
 r(210,181,17,8,ink)
 for(let x=212;x<226;x+=3)r(x,182,1,6,gray)
 oval(237,185,4,4,ink);oval(237,185,2,2,gold)
 glow(226,168,29,'#c7ffffcc')
 // A backlit slot for transparent slides next to the fixed station film.
 r(252,168,28,25,ink);r(254,170,24,21,brass);r(256,172,20,17,cream)
 r(257,173,18,14,'#a5e5e3');r(254,189,25,2,ink)
 for(const x of [212,238]){
  const y=164,phase=t*4
  for(const [a,col] of [[12,ink],[11,mist],[10,gray],[9,dark],[8,mist],[2,ink],[1,gold]])oval(x,y,a,a,col)
  for(let i=0;i<5;i++){
   const p=i*2*Math.PI/5+phase
   oval(x+Math.sin(p)*6,y+Math.cos(p)*6,2,2,ink)
  }
 }
}

export function cinema(c,t,screen){
 c.save()
 theatre(c)
 picture(c,t,screen)
 projector(c,t)
 if(screen.subject==='lighthouse'&&screen.reel==='station'){
  const {x,y,w,h}=cinemaScreen
  c.globalCompositeOperation='saturation'
  c.fillStyle='#000'
  c.fillRect(x,y,w,h)
 }
 c.restore()
}
