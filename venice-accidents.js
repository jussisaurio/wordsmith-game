import {tools} from './works-art.js'
import {progress,place,actor,canal,ship,splash,
 ink,copper,gold,ivory,deep,spray,teal,mint,red} from './venice-film-stage.js'

function chair(c,x,y,a){
 place(c,x,y,1,a,()=>{
  const {line,r}=tools(c)
  line(-7,-12,-2,0,4,red);line(-5,-12,0,0,2,ivory)
  line(-3,0,6,0,2,red)
  for(const d of [-1,1])line(-5*d,0,6*d,6,2,gold)
 })
}

export function flood(c,t){
 const {r,oval,line}=tools(c)
 canal(c,t,65)
 for(let i=0;i<7;i++)oval(5,i*24,25+i%2*10,26,ink)
 const dip=progress(t,.27,1.15)-progress(t,1.72,.87)
 const x=127-15*dip,y=108+11*dip,angle=.34*dip
 const towX=x+74*Math.cos(angle)+17*Math.sin(angle),towY=y+74*Math.sin(angle)-17*Math.cos(angle)
 // Postmistress pulls down on the bow, then hoists it clear.
 actor(c,'postmistress',t,towX+6,towY+13,50,.17-.68*dip)
 line(towX,towY,towX+5,towY-11,3,gold)
 place(c,x,y,1,angle,()=>{
  ship(c,t,0,0,156)
  r(42,-23,24,4,ink)
  for(let i=0;i<4;i++)r(43+i*4,-22+i,8,1,copper)
 })
 for(let i=0;i<60;i++){
  const u=i*4,v=112+Math.sin(i/3+t*6)*2
  r(u,v,4,54,deep);r(u,v,4,1,i%4?teal:mint)
 }
 splash(c,progress(t,.72,.72),191,111,40)
 if(dip>.5)for(let i=0;i<12;i++){
  const p=(t*2+i/12)%1
  oval(204-p*41,113-11*Math.sin(p*Math.PI),3,2,i%3?mint:spray)
 }
 const pull=progress(t,2.77,.93)
 actor(c,'captain',t,x-21,y-59,32,.31*dip)
 actor(c,'groom',t,x+32,y-23+14*dip,33,.52*(1-pull))
 for(let i=0;i<2;i++){
  const fall=progress(t,.78+i*.18,.69)
  const u=x+47+i*16+24*fall*(1-pull)
  const v=y-29+dip*21+fall*(1-pull)*(149-y-21*dip)-24*Math.sin(pull*Math.PI)
  if(t>2.48)line(x+36,y-36,u,v,1,ivory)
  chair(c,u,v,(1-pull)*fall*4)
 }
}
