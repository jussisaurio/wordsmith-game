import {tileItem,contents} from './town-engine.js'
import {drawWord} from './town-art.js'
import {sites} from './town-map.js'

const flour='#fff9dc',cream='#ffdfa2',ochre='#dd9949',gold='#ffd955'
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>x*x*(3-2*x)

// The animation follows simulation progress so that pausing freezes the bake.
export function bakeryArt(c,s,t,center){
 const p=s.baking
 if(!(p>0&&p<1))return
 const {oven,output}=sites.bakery
 const item=tileItem(s,s.bakeSource,'bakery'),vessel=item?.word
 const [ox,oy]=center(oven),[tx,ty]=center(output)
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,2*k+1,1,color)
  }
 }
 function cake(x,y,size){
  c.save()
  c.translate(Math.round(x-size/2),Math.round(y-size))
  c.scale(size/32,size/32)
  drawWord(c,'CAKE',t)
  c.restore()
 }
 c.save()
 c.imageSmoothingEnabled=false
 // The same vessel stays on the hearth throughout. Its contents rise,
 // turn golden and spring out onto the serving plate.
 if(vessel){
  c.save()
  const shake=Math.round(Math.sin(p*80)*Math.sin(Math.PI*clamp(p/.62)))
  c.translate(ox-16+shake,oy-20)
  drawWord(c,vessel,t,p<.46?contents(s,item):null)
  c.restore()
 }
 if(p>.12&&p<.53){
  const u=ease(clamp((p-.12)/.34))
  const height=Math.round(2+u*7)
  const width=Math.round(6+u*7)
  oval(ox,oy-6-height,width,height,ochre)
  oval(ox-1,oy-7-height,width-2,height-1,cream)
  oval(ox-3,oy-6-height*1.6,Math.round(width*.48),1,flour)
 }
 if(p>=.46){
  const rise=ease(clamp((p-.46)/.18)),u=ease(clamp((p-.64)/.36))
  const x=ox+(tx-ox)*u,y=oy-5+(ty+4-(oy-5))*u
  oval(x,y,14+Math.round(8*u),3,'#28102b44')
  cake(x,y-35*Math.sin(Math.PI*u),Math.round(18+22*rise+16*u))
 }
 for(let i=0;i<7;i++){
  const f=(t*1.6+i*.37)%1
  r(ox-19+(i*23)%40,oy-12-f*42,1,2,f<.65?gold:flour)
 }
 c.restore()
}
