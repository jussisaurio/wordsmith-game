import {tools} from './works-art.js'
import {clockTower,distantLight} from './landmark-art.js'
import {person} from './town-people.js'
import {paint} from './room-art.js'

const ink='#19172f',navy='#302953',cedar='#ac5337',copper='#d87740',
 brass='#ed9b47',gold='#ffd276',ivory='#fff6ca',red='#cc4636',wine='#762439'

// Follow the twin funnels from the lighthouse to the old town waterfront.
export function steamer(c,t,u,speaker,docked=false){
 const {r,oval,glow}=tools(c)
 const travel=u*u*(3-2*u)
 for(const [y,color] of [[0,'#303567'],[49,'#675089'],[84,'#b55d85'],[118,'#ed836b'],[140,'#ffc177'],[174,'#276887'],[197,'#205079'],[226,'#194066'],[265,'#132343']])r(0,y,480,320-y,color)
 for(let i=0;i<55;i++)r(i*89%480,i*31%80,1+i%2,1,ivory)
 const sun=370-130*travel
 oval(sun,109,33,33,ivory);glow(sun,109,78,'#ffd68088')
 for(let i=0;i<22;i++)r(i*83%550-50*travel,96+i*13%65,15+i*2,2,'#ffd7af78')
 for(let i=0;i<330;i++){
  const x=i*109%480+5*Math.sin(i+t*2)
  r(x,175+i*31%145,3+i%15,1,Math.abs(x-sun)<18+i%16?gold:'#73cceb75')
 }
 c.save();c.translate(Math.round(400*(1-travel)),0)
 c.scale(3,3)
 distantLight(c,-116,58)
 clockTower(c,122,60)
 c.restore()
 c.save();c.translate(Math.round(400*(1-travel)),0)
 for(const [x,y,w] of [[236,126,40],[266,106,35],[292,133,36],[399,122,38],[431,101,44],[462,119,42]]){
  r(x,y,w,180-y,ink);r(x+3,y,w-6,176-y,cedar)
  for(let i=0;i<w/2;i++)r(x+i,y-i,w-2*i,2,navy)
  for(let a=x+6;a<x+w-7;a+=11)for(let b=y+5;b<165;b+=17){
   r(a,b,7,11,ink);r(a+1,b+1,4,8,(a+b)%3?gold:brass)
  }
 }
 for(let x=225;x<480;x+=26){
  r(x,177,9,26,ink);r(x+2,177,2,24,cedar);r(x,206,12,2,'#9ccdd3')
 }
 r(221,173,259,10,ink);r(221,174,259,3,brass)
 c.restore()

 // The passengers stay aboard as the shoreline comes into view.
 c.save();c.translate(87-Math.round(travel*72),Math.round(2*Math.sin(t*2)))
 for(let i=0;i<16;i++)oval(106-i*7,115-i*3+Math.sin(i+t)*3,5+i,4+i/2,'#49355a99')
 for(let i=0;i<42;i++)r(i,224+i,302-i*2,1,i<6?gold:i>32?wine:ink)
 for(const x of [72,124]){
  r(x,116,29,53,ink);r(x-3,114,35,7,ink)
  r(x+3,122,23,44,red);r(x+3,134,23,9,ivory)
 }
 for(const [x,y,w] of [[38,166,135],[25,195,163]]){
  r(x-4,y-4,w+8,33,ink);r(x,y,w,26,ivory);r(x-5,y-4,w+10,3,red)
  for(let j=6;j<w-15;j+=19)r(x+j,y+4,13,16,navy)
 }
 for(const [x,id] of [[168,'groom'],[207,'hero'],[250,'mate']]){
  c.save();c.translate(x,177);c.scale(1.5,1.5)
  if(id==='hero')paint(c,id,t,'right')
  else person(c,id,t,speaker===id)
  c.restore()
 }
 for(let x=181;x<301;x+=22)r(x,209,3,16,ink)
 r(175,208,126,4,ink);r(175,208,126,1,gold)
 for(const [size,k] of [[33,ink],[30,cedar],[23,gold],[19,copper],[11,ink],[7,brass]])oval(141,237,size,size,k)
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5+(docked?0:t)
  oval(141+26*Math.cos(a),237+26*Math.sin(a),2,2,ivory)
 }
 if(!docked)for(let i=0;i<29;i++)r(34+i*37%230,265+i%7,9+i%9,2,i%3?'#73cceb':ivory)
 c.restore()
 if(docked)landing(c,t)
}

function landing(c,t){
 const {r,line,oval}=tools(c)
 // The mail boat lies alongside a timber landing. A gangway meets the bow.
 for(let x=352;x<480;x+=37){
  r(x,219,10,78,ink);r(x+2,230,3,58,cedar)
  r(x,294,16,2,'#73cceb')
 }
 r(342,212,138,20,ink);r(343,216,137,9,cedar)
 for(let x=344;x<480;x+=16)r(x,210,14,6,brass)
 line(298,224,351,213,6,ink);line(298,222,351,211,2,gold)
 for(let x=303;x<351;x+=14)r(x,199-Math.round((x-303)/5),2,23,ink)
 line(302,199,347,190,3,cedar)
 for(const x of [348,462]){
  r(x,147,6,66,ink);r(x+2,150,2,58,cedar)
  oval(x+3,145,5,5,gold)
 }
 r(346,149,124,20,ink);r(348,151,120,2,gold)
 for(const [x,y] of [[425,188],[449,188],[438,165]]){
  r(x,y,25,24,ink);r(x+2,y+2,21,19,cedar)
  line(x+3,y+3,x+20,y+19,3,brass);line(x+20,y+3,x+3,y+19,3,brass)
 }
 for(const x of [369,397]){
  oval(x,204,11,8,ink);oval(x,202,9,8,ivory)
  r(x-4,191,8,4,brass);r(x-4,195,8,2,wine);r(x-7,201,14,3,red)
 }
 for(let i=0;i<9;i++)r(348+i*15,241+Math.round(Math.sin(t+i)*4),7,1,'#73cceb')
}
