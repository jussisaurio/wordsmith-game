import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'

const ink='#24213c',pine='#17434a',leaf='#36754c',lime='#98b842',hay='#ffd363',
 cream='#fff5bc',brick='#af4133',coral='#f36b39',wood='#79383b'
let plate

function scenery(c){
 const {r,oval,line,glow}=tools(c)
 let seed=762
 const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 const sky=c.createLinearGradient(0,0,0,161)
 for(const [p,col] of [[0,'#103b60'],[.46,'#167595'],[.7,'#5ebbb7'],[.88,'#ffc377'],[1,'#ff8366']])sky.addColorStop(p,col)
 r(0,0,480,166,sky)
 glow(340,126,83,'#ffdd77ce')
 oval(340,126,16,16,'#fff6b8')
 function cloud(x,y,w){
  const lobes=[]
  for(let i=0;i<16;i++){
   const k=i/15
   lobes.push([x+k*w,y-rnd(9)-Math.sin(k*3.14)*w*.12,5+rnd(13)])
  }
  for(const [d,color] of [[0,'#ffefac'],[4,'#ffbf74'],[10,'#ed8469'],[16,'#ba6374']]){
   for(const [u,v,a] of lobes){
    const top=Math.round(v+d-a)
    for(let i=0;i<a*2&&top+i<y;i++){
     const n=Math.round(Math.sqrt(a*a-(i-a)**2))
     r(u-n-d*.4,top+i,n*2+1,1,color)
    }
   }
  }
  for(let i=0;i<7;i++)r(x-20+rnd(w),y+rnd(6),12+rnd(38),2,'#ffbc76')
 }
 cloud(-85,99,110);cloud(449,91,120)
 cloud(-30,132,180);cloud(119,140,80)
 cloud(406,121,125);cloud(378,138,78)
 for(let i=0;i<30;i++)r(rnd(480),110+rnd(33),5+rnd(45),1,'#fff0ae9c')
 // Ridge after ridge, with the last light catching the eastern slopes.
 for(const [y,h,base,sun] of [[145,27,'#856688','#e69579'],[157,29,'#536381','#b27982'],[165,22,'#245672','#587986']]){
  let x=-30,v=y-rnd(h)
  while(x<480){
   const w=28+rnd(62),peak=x+w*(.3+rnd(4)*.1),top=y-h+rnd(h*.7),end=y+rnd(7)
   for(let i=0;i<w;i++){
    const u=x+i,b=Math.max(Math.round(147-Math.abs(340-u)*.55),Math.round((u<peak?v+(top-v)*i/(peak-x):top+(end-top)*(u-peak)/(x+w-peak))+Math.sin(u*.32)*1.6+rnd(2)))
    r(u,b,1,175-b,base)
    if(u>peak)r(u,b,1,1+Math.floor((u-peak)*.4)+rnd(3),sun)
   }
   x+=w;v=end
  }
 }
 for(const [y,col] of [[164,'#53b9b1'],[174,'#2d99a5'],[192,'#197792'],[218,'#145575']])r(0,y,480,320-y,col)
 for(let i=0;i<900;i++){
  const x=rnd(480),y=164+rnd(80)
  r(x,y,2+rnd(15),1,Math.abs(x-350)<(y-138)*.53&&rnd(4)?rnd(2)?hay:cream:rnd(3)?'#9ef2d077':'#153b694a')
 }
 function bush(x,y,w){
  for(const [k,col] of [[0,pine],[3,leaf],[6,'#67983e'],[8,lime]]){
   for(let i=0;i<14;i++)oval(x+rnd(w*2)-w,y-k+rnd(5),3+rnd(5),3+rnd(4),col)
  }
 }
 for(let x=390;x<480;x++){
  const y=176-Math.floor((x-390)*.17)-rnd(4)
  r(x,y,1,177-y,pine)
  if(x>417&&x%4===0){
   const h=rnd(19)
   for(let i=0;i<h;i++)r(x-i*.2,y-h+i,1+Math.floor(i*.4),1,pine)
  }
 }
 function house(x,y,w,h){
  r(x,y,w,h,wood);r(x+1,y+1,w-2,h-2,'#f9b164')
  r(x+w-8,y-10,4,10,wood)
  for(let i=0;i<=w/2;i++){
   r(x-2+i,y-i,w+4-i*2,2,brick)
   r(x+w-i,y-i,3,2,coral)
   if(i<w/2-2)r(x+w*.5-i*.45,y-w*.5+3+i,1+Math.floor(i*.9),1,cream)
  }
  for(let u=x+3;u<x+w-3;u+=6){r(u,y+3,4,6,wood);r(u+1,y+4,2,3,cream)}
 }
 // The village descends in terraces to the harbour wall.
 for(let x=0;x<182;x++){
  const y=141+Math.floor(x*x/680)
  r(x,y,1,205-y,pine);r(x,y,1,6+rnd(7),leaf)
  r(x,203,1,3,'#182f49')
 }
 for(let x=0;x<164;x+=9)bush(x,146+x*x/680,8)
 for(const a of [[4,137,24,16],[29,149,18,14],[108,158,19,14],[123,167,22,17],[149,181,14,13]])house(...a)
 for(let i=0;i<35;i++){
  const w=8+Math.floor(i*.15)
  r(79-w,130+i,2*w+1,1,ink);r(80-w,130+i,2*w-1,1,'#da7c4c');r(79,130+i,w,1,cream)
 }
 for(let i=0;i<14;i++)r(78-i,117+i,3+2*i,1,i<11?brick:wood)
 r(76,152,7,12,wood);r(82,138,3,6,ink)
 for(let x=0;x<150;x+=11)bush(x,170+x*x/820,9)
 for(const a of [[11,168,28,21],[44,174,23,17],[72,182,21,17],[97,184,19,14],[119,190,17,11]])house(...a)
 for(let x=0;x<160;x+=12)bush(x,204,9)
 // Low turf with a sunlit lip, and banks of wildflowers.
 for(let x=0;x<480;x++){
  const y=214+Math.round(4*Math.sin(x*.024)+2*Math.sin(x*.12)+rnd(3))
  r(x,y,1,320-y,pine)
  r(x,y,1,49+rnd(9),leaf);r(x,y,1,29+rnd(6),'#6b9b39')
  r(x,y,1,17+rnd(6),lime);r(x,y,1,3+rnd(5),hay)
 }
 for(let i=0;i<520;i++){
  const x=rnd(480),y=220+rnd(40)
  r(x,y,2+rnd(8),1,y<234?'#ffe87b99':'#376a4399')
 }
 for(let x=0;x<480;x+=12){
  const y=190+Math.min(x,480-x)*.39+rnd(11)+6*Math.sin(x*.05)
  bush(x,y,10)
  r(x-6,y+6,13,100,pine)
 }
 for(let i=0;i<270;i++){
  const x=rnd(480),d=Math.abs(240-x)
  if(d<48)continue
  const y=248+rnd(76)-d*.2
  line(x,y,x+2,y-6,1,leaf);r(x+1,y-4,4,2,lime)
  if(i%3)continue
  oval(x+2,y-7,3,2,[cream,coral,'#f78bad',hay][rnd(4)]);r(x+1,y-8,2,2,hay)
 }
}

export function landscape(c,t=0,reduce=false){
 if(!plate){
  plate=new OffscreenCanvas(480,320)
  scenery(pixelGrid(plate))
 }
 c.drawImage(plate,0,0)
 if(reduce)t=0
 const {r,line,oval}=tools(c)
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.63+t*.45,u=Math.cos(a),v=Math.sin(a)
  for(let j=2;j<31;j++){
   const x=79+j*u,y=132+j*v
   if(j>10)line(x,y,x-5*v,y+5*u,2,j%6?cream:'#d58946')
   r(x,y,2,2,wood)
  }
 }
 oval(80,133,4,4,ink);oval(80,133,2,2,hay)
 for(const [x,y] of [[280,115],[302,105],[315,117]]){
  for(const d of [-1,1])line(x,y,x+5*d,y-2+2*Math.sin(t*3+x),1,ink)
 }
 const y=188+Math.round(Math.sin(t*2))
 for(let i=0;i<6;i++)oval(377+i*5,y-18-i*2+Math.sin(i+t),2+i,2+Math.floor(i*.5),'#ffe9b284')
 r(374,y-17,5,11,ink);r(374,y-15,5,4,coral)
 r(362,y-10,31,9,cream);r(360,y-11,34,2,wood)
 for(let i=0;i<6;i++)r(364+i*5,y-8,3,4,ink)
 for(let i=0;i<6;i++)r(351+i,y-2+i,49-i*2,1,i===0?brick:ink)
 oval(381,y,5,5,wood);oval(381,y,3,3,hay);oval(381,y,1,1,brick)
 for(let i=0;i<10;i++)r(353+i*6+Math.sin(i+t*2)*3,y+4+i%3,6,1,cream)
}
