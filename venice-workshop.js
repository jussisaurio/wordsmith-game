import {tools} from './works-art.js'
import {progress,actor,shore,ink,slate,wine,oak,copper,gold,ivory,blue,teal,mint,tau} from './venice-film-stage.js'

// The two halves go around the shaft without removing the paddles.
export function workshop(c,t,id){
 const {r,oval,line}=tools(c)
 const cut=id==='cutRing',fit=id==='fitRing'
 shore(c,t,cut)
 actor(c,cut?'keeper':fit?'lina':'hero',t,50,123,83)
 for(const [y,h,col] of [[108,52,ink],[110,38,oak],[111,3,gold],[120,2,copper],[146,2,copper]])r(0,y,240,h,col)
 const x=150,y=80
 function disk(radius,col){oval(x,y,radius,radius,col)}
 if(cut){
  r(96,72,109,55,ink);r(101,76,99,47,teal)
  for(const [radius,col] of [[46,ink],[43,slate],[36,ink],[33,copper],[31,gold],[23,oak],[22,ink]])disk(radius,col)
  for(let i=0;i<6;i++){
   const a=t*7+i*tau/6
   oval(x+39*Math.cos(a),y+39*Math.sin(a),2,2,ivory)
  }
  const v=progress(t,0,.4)
  r(59,73,53+14*v,12,ink);r(61,75,50+14*v,7,slate);r(62,75,49+14*v,2,mint)
  for(let i=0;i<14;i++){
   const u=(i/14+t*2)%1
   r(117-u*26,77-(23+i%4*7)*u+19*u*u,2,2,i%2?ivory:gold)
  }
  return
 }
 r(87,38,126,97,ink);r(90,41,120,91,wine)
 for(const u of [-1,1])for(const w of [-1,1])oval(x+51*u,85+37*w,4,4,copper)
 disk(41,ink)
 const slide=fit?0:1-progress(t,.1,.88)
 for(const d of [-1,1]){
  c.save()
  c.translate(d*Math.round(36*slide),0)
  c.beginPath();c.rect(x+(d<0?-42:0),y-42,42,84);c.clip()
  for(const [radius,col] of [[40,ink],[38,gold],[36,copper],[33,ink],[31,slate],[29,ink]])disk(radius,col)
  c.restore()
 }
 disk(18,ink);disk(16,teal);disk(13,blue)
 const spin=fit?Math.max(0,t-1.3)*2:0
 for(let i=0;i<12;i++){
  const a=i*tau/12+spin
  const dx=Math.cos(a),dy=Math.sin(a)
  if(i%3===0)line(x,y,x+12*dx,y+12*dy,3,mint)
  if(!fit)continue
  const u=progress(t,i*.08,.38),bx=x+dx*24-104*(1-u),by=y+dy*24-29*Math.sin(Math.PI*u)
  oval(bx,by,6,6,ink);oval(bx,by,5,5,slate);oval(bx-1,by-1,4,4,mint);oval(bx-2,by-2,2,2,ivory)
 }
 disk(5,ink);disk(3,gold)
}
