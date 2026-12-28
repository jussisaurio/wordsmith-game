import {workshop} from './venice-workshop.js'
import {sizeTrait} from './venice-physics.js'
import {museumBoat} from './venice-museum.js'
import {ceiling} from './venice-ground.js'
import {progress,place,actor,canal,dock,ship,splash,shore,glass,prop,
 ink,slate,wine,red,oak,copper,gold,ivory,blue,deep,spray,teal,mint,tau} from './venice-film-stage.js'
import {parcel,reunion} from './venice-birthday.js'
import {flood} from './venice-accidents.js'
import {dive} from './venice-dive.js'
import {tools} from './works-art.js'
import {steamer} from './steamer-art.js'
import {veniceWord} from './venice-items.js'

export const durations={cutRing:1.6,installRing:1.5,fitRing:2.6,wreck:16,ride:5,board:4.4,load:4,sail:11,scout:8,home:8,dive:6,ascend:6,
 parcel:6.5,reunion:5,flood:4,ending:2.5}

function vortex(c,t){
 const {r,oval}=tools(c)
 const gather=progress(t,0,3.8),sink=progress(t,3.4,2)
 r(0,0,240,160,deep)
 const cx=207-87*gather,cy=99-19*gather
 for(let i=0;i<160;i++)r((i*73+260-t*17)%260-12,i*29%160,2+i%13,1,i%4?blue:teal)
 const width=15+123*gather
 for(let i=9;i>0;i--)oval(cx,cy,width*i/9,width*i/16,i%2?blue:deep)
 oval(cx,cy,1+36*gather,1+19*gather,ink)
 for(let i=0;i<340;i++){
  const a=i*.058+t*(1+gather*3),b=width*(.23+.82*i/340)
  r(cx+Math.cos(a)*b,cy+Math.sin(a)*b*.56,1+i%5,1+i%2,i%8?mint:ivory)
 }
 const swing=progress(t,1.5,4)*5.5,distance=(133-51*gather)*(1-sink)
 const x=cx-distance*Math.cos(swing),y=cy+.47*distance*Math.sin(swing)
 if(sink<1){
  ship(c,t*3,x,y+5*Math.sin(t*5),115*(1-sink),.11*Math.sin(t*6)-.45*Math.sin(swing))
  splash(c,(t*2)%1,x,y,62*(1-sink))
 }
 c.globalAlpha=progress(t,4.6,1)
 r(0,0,240,160,'#07152b')
 for(let i=0;i<39;i++){
  const x=i*59%240,y=160-(t*56+i*29)%180
  oval(x,y,1+i%4,2+i%4,teal);oval(x,y+1,1+i%3,1+i%3,deep)
 }
 c.globalAlpha=1
}

function chapel(c,t){
 const {r,oval,line}=tools(c)
 const stone='#ffd3a0',shade='#9b6375'
 r(145,48,95,14,ink);r(147,50,94,10,stone)
 for(let i=0;i<30;i++){
  const w=Math.round(30-Math.sqrt(900-i*i))
  r(145,61+i,14+w,1,shade);r(226-w,61+i,14+w,1,shade)
 }
 for(const x of [145,226]){
  r(x,86,14,14,shade);r(x,58,7,42,stone)
  r(x-1,96,16,5,ink)
 }
 r(174,19,38,31,stone)
 oval(193,33,12,11,slate);r(181,33,25,17,slate)
 r(173,47,40,3,shade)
 for(let i=0;i<19;i++)r(170+i,19-i,47-2*i,1,i<3?wine:red)
 // Empty stairwell behind the bridge.
 oval(193,94,30,9,ink)
 const breakaway=progress(t,7.11,.22)
 if(breakaway<1)for(let i=0;i<5;i++)for(const d of [-1,1]){
  const y=83+2*i
  line(193+d*(20-2*i),y,193+d*10*breakaway,y+11*breakaway,2,shade)
 }
 const crack=progress(t,6.45,.21)
 if(crack){
  for(const d of [-1,1]){
   line(193,61,193+15*d*crack,48,3,ink)
   line(193+15*d,48,193+18*d,26,2,ink)
  }
  for(let i=0;i<8;i++)r(170+i*6,48+progress(t,6.55,.8)*(28+i%3*9),4,4,shade)
 }
 // The winch goes through the shattered stair after the bell.
 const topple=progress(t,6.83,.56)
 if(topple<1)place(c,222-26*topple,43+48*topple**2,1-topple*.6,-4*topple,()=>{
  r(-8,3,17,3,ink)
  oval(0,0,7,7,ink);oval(0,0,5,5,copper);oval(0,0,3,3,ink)
  line(0,0,7,-7,2,gold);r(6,-8,6,3,ink)
 })
 // The museum rebounds clear of the stairwell before the bell hits the water.
 const drop=progress(t,6.63,.69)
 if(drop<1)place(c,193,23+drop*61,1-drop*.5,.34*Math.sin(drop*11),()=>{
  r(-1,0,3,6,oak);oval(0,17,2,2,copper)
  oval(0,10,7,7,gold);r(-7,9,15,7,gold);r(-9,15,19,2,copper)
  r(-4,7,2,7,ivory)
 })
 if(t>6.45){
  line(230,85,224,69,2,ink);line(224,69,228,65,2,ink)
  if(t>6.8)line(228,65,211,49,2,ink)
 }
}

function wave(c,x,y,h){
 const {oval}=tools(c)
 for(let i=0;i<10;i++){
  const v=y-h*(1-i/10)**2
  oval(x-i*4,v,8,4,spray);oval(x-i*4,v+5,9,6,mint)
 }
}

function wreck(c,seconds){
 if(seconds<6.85)return vortex(c,seconds)
 const t=seconds-5.2
 const {r,line,oval}=tools(c)
 canal(c,t,72)
 ceiling(c,t,240)
 chapel(c,t)
 const rise=progress(t,1.8,.66)
 const mouth=1-progress(t,2.4,.69)
 if(mouth)for(let i=5;i>0;i--)oval(38,95,9*i*mouth,3*i*mouth,i===1?ink:i%2?spray:teal)
 c.save()
 c.beginPath();c.rect(0,0,85,96);c.clip()
 ship(c,t,37,142-49*rise-10*Math.sin(rise*Math.PI),78,-.32*Math.sin(rise*Math.PI))
 c.restore()
 splash(c,t-2,39,95,71)
 const surge=progress(t,2.27,1.4)
 if(surge>0&&surge<1)wave(c,48+140*surge,98,22)

 const drift=progress(t,2.9,2.1),swing=progress(t,4.75,1.04),jam=progress(t,7.36,.42)
 const recoil=progress(t,6.45,.29)*(1-jam)
 const x=111+39*drift+43*swing-53*recoil,y=93+30*drift-3*swing-24*jam-24*progress(t,6.18,.32)*(1-progress(t,6.5,.21))
 const rope=progress(t,4.1,.55)
 const slack=progress(t,3.12,.97)
 const endX=76+16*slack+15*rope,endY=80+44*slack-5*rope
 r(74,76+18*slack,6,21-18*slack,oak);r(73,76+18*slack,8,2,gold)
 if(t<3.12)line(76,80,x-27,y-8,2,gold)
 else splash(c,(t-3.12)*2,79,91,16)
 // The roof clips the arch, the hull recoils, then lodges above the hole.
 if(t>6.44&&t<7.42){
  if(t<7.11)for(let i=0;i<6;i++)r(180+i*5,85+i%2*4,4,2,copper)
  splash(c,progress(t,7.19,.4),193,90,30)
 }
 place(c,x,y,.75,.26*Math.sin(drift*Math.PI)-.47*Math.sin(swing*Math.PI),()=>museumBoat(tools(c),0,0))
 splash(c,(t-5.41)*1.6,224,102,18)
 splash(c,(t-6.64)*1.4,192,99,53)

 dock(c,46,137)
 // Onlookers recoil as the bow comes towards them.
 for(let i=0;i<4;i++){
  const u=177+16*i+55*progress(t,8.7,1.3),v=142-i%2*4-7*Math.sin(Math.PI*drift)
  actor(c,['porter','master','postmistress','porter'][i%4],t,u,v,26,.24*drift)
 }
 const reach=progress(t,3.77,.35)
 const jump=progress(t,3.18,.62),lift=progress(t,7.05,.7),carry=progress(t,7.55,2.55)
 actor(c,'pilot',t,161,142,36,-.18)
 const pass=progress(t,8.25,.41),clothX=148+pass*(carry*179-56)
 if(pass<1){r(clothX,111,17,14,ivory);r(clothX,120,17,3,mint)}
 if(rise>.5)actor(c,'mate',t,62+8*jump+15*reach+carry*179,84+53*jump-33*Math.sin(jump*Math.PI)+47*(1-rise)-lift*22+3*Math.sin(carry*15),29+11*jump,.35*(reach-2*rope+swing))
 if(pass===1){
  r(clothX-18,104,27,5,ivory);r(clothX,104,8,14,ivory);r(clothX,114,8,2,mint)
 }
 if(rise===1){
  const search=progress(t,7.72,.8)-progress(t,9.3,.7)
  const land=progress(t,10,.72)
  if(search<1)actor(c,'captain',t,60-21*search+68*land,84+53*land-28*Math.sin(land*Math.PI),26)
  if(t>7&&t<7.95)count(c,65,46,29)
  actor(c,'groom',t,46+35*land,84+53*land-23*Math.sin(land*Math.PI),23,-.27*land)
 }
 for(const d of [-1,1]){
  const gather=progress(t,6.45,.76)
  actor(c,d===1?'master':'porter',t,137-52*gather+12*d+carry*179,139+3*Math.sin(carry*15),26)
 }
 r(102,118,10,19,ink);r(104,120,4,16,copper)
 oval(107,117,9,3,gold);oval(107,119,9,2,oak)
 if(t>10.23){
  line(151,123,136,104,4,mint);line(136,104,122,104,3,ivory)
  for(let i=0;i<3;i++){
   const u=99-40*(t-10.23)+i*21
   oval(u,12+i*4,5,3,i%2?copper:gold);r(u+5,9+i*4,3,5,copper);r(u-3,11+i*4,1,1,ink)
  }
 }
 if(t>=3.12)line(x-29,y-8,endX,endY,2,gold)
 if(reach===1){
  if(lift<.1)line(endX,endY,92,124,3,gold)
  oval(92,124,4,4,oak)
  if(rope>.6)for(let i=0;i<3;i++)r(100,125+i*4,14,2,gold)
 }
}

// The captain's hand tally.
function count(c,x,y,n){
 const {r}=tools(c)
 const digits=['111101101101111','010110010010111','111001111100111','111001111001111',
  '101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111']
 r(x-12,y-9,24,18,ink);r(x-11,y-8,22,16,gold);r(x-10,y-7,20,14,slate)
 for(const [j,d] of [...String(n)].entries())for(let i=0;i<15;i++)
  if(digits[d][i]==='1')r(x-7+j*8+i%3*2,y-5+Math.floor(i/3)*2,2,2,ivory)
}

function ride(c,t){
 const {r,oval,line,glow}=tools(c)
 r(0,0,240,160,ink)
 for(let x=0;x<260;x+=48){
  oval(x,44,23,36,slate);r(x-23,44,46,70,slate)
  oval(x,49,19,32,deep);r(x-19,49,38,61,deep)
  r(x-3,26,6,9,gold);glow(x,31,24,'#feac5677')
  r(x+20,26,8,66,oak);r(x+22,26,2,64,gold)
  for(const y of [26,76])r(x+16,y,16,5,copper)
 }
 for(const [y,k] of [[82,gold],[85,oak],[92,blue],[118,deep]])r(0,y,240,160-y,k)
 oval(120,126,126,31,teal);oval(120,126,120,28,blue)
 for(let i=0;i<94;i++)r(i*71%240+Math.sin(i+t*2)*4,95+i*23%59,4+i%6,1,i%4?teal:mint)
 const grow=progress(t,.1,.79),lap=progress(t,1.02,3.8)*tau
 const x=120+66*Math.sin(lap),y=107+17*Math.cos(lap),size=34+82*grow+16*Math.cos(lap)
 if(lap>0&&lap<tau)for(let i=0;i<27;i++){
  const a=lap-i*.05
  line(120+66*Math.sin(a),110+17*Math.cos(a)+i%4,125+66*Math.sin(a),110+17*Math.cos(a)+i%4,2,i%3?mint:spray)
 }
 place(c,x,y,size/32,-.17*Math.sin(lap),()=>{
  if(Math.cos(lap)<0)c.scale(-1,1)
  c.translate(-16,-18)
  veniceWord(c,'LIFEBOAT',t)
 })
 const d=Math.cos(lap)<0?-1:1
 actor(c,'bill',t,x-d*size*.18,y+3,size*.58,-d*.61*Math.sin(lap/2))
 actor(c,'dot',t,x+d*size*.23,y,size*.27,d*.22)
 splash(c,(t*3)%1,x-d*size*.29,y+11,28*Math.sin(lap/2))
}

// Bow at left. The Wordsmith can reach the glass over the forward rail.
function passengers(c,t,x,y,size,state,boarding=5,landing=0){
 const {line,r}=tools(c)
 place(c,x,y,size/80,0,()=>{
  c.save();c.scale(-1,1);ship(c,t*3,0,0,80);c.restore()
  actor(c,'captain',t,22,-26,15)
  const company=['hero','groom','mate']
  if(!state.linaHome)company.unshift('lina')
  for(const [j,id] of company.entries()){
   const i=j+3-company.length
   const walk=progress(boarding,.08+(2-i)*.64,1.78)
   const u=-25+10*i
   const leave=id==='lina'?landing:0
   const x=u+(71-12*i-u)*(1-walk)-24*leave
   const y=-11-3*Math.abs(Math.sin((walk-leave)*Math.PI*6))
   actor(c,id,t,x,y,15)
   if(id==='groom'&&state.pieLoaded)prop(c,'PIE DISH',t,x+5-59*landing,y-3-18*Math.sin(Math.PI*landing),13)
   if(id==='lina')r(x+3,y-6,5,5,oak)
  }
  for(let i=-37;i<-8;i+=6)r(i,-15,1,5,ink)
  line(-37,-15,-9,-15,1,gold)
 })
}

function board(c,t,state){
 const {line}=tools(c)
 shore(c,t,false)
 dock(c,181,108)
 line(142,109,184,109,5,ink);line(142,108,184,108,2,gold)
 passengers(c,t,84,131,158,state,t)
 if(t>.55)count(c,127,30,27+Number(t>1.2)+Number(t>1.93)+Number(t>2.65)+Number(t>3.32&&!state.linaHome))
}

function cargo(c,t,solo,state,x=-22){
 if(!solo)return passengers(c,t,x,7,34,state)
 actor(c,'hero',t,x,9,23)
 if(state.linaAboard){
  actor(c,'lina',t,x+15,9,22)
  const {r}=tools(c)
  r(x+18,0,8,7,oak);r(x+18,1,8,1,gold)
  r(x+11,-2,3,6,ivory);r(x+12,-1,1,1,ink);r(x+12,1,1,1,ink)
 }
 if(state.pieLoaded)prop(c,'PIE DISH',t,x+(state.linaAboard?30:14),1,19)
}

function load(c,t,state){
 const tiny=progress(t,.36,1.1),enter=progress(t,1.72,1.94)
 const {line}=tools(c)
 shore(c,t,false)
 const pan=progress(t,.85,.85)
 const bx=-98+163*pan
 if(pan<1)dock(c,181+59*pan,108)
 place(c,bx,100,1.45,0,()=>glass(c,1))
 const x=84+99*pan-150*enter
 passengers(c,t,x,131-21*tiny,158-109*tiny,state)
 if(enter>.95)line(11,102,5,95,2,gold)
 transfer(c,sizeTrait(state.steamer)??'MINIATURE',progress(t,.02,.66),24,79,67,108)
 splash(c,tiny,x,132-21*tiny,70)
}

function crossing(c,t,solo,home,state){
 const {r,line,oval,glow}=tools(c)
 r(0,0,240,160,deep)
 glow(130,73,112,'#2094a5aa')
 if(home){c.translate(240,0);c.scale(-1,1)}
 for(let i=0;i<30;i++){
  const u=(i*17+490-117*t)%255-8
  for(const v of [0,160])oval(u,v+12*Math.sin(u/34+t*3),17,19+i%17,ink)
  oval(u,(i*39+233-55*t)%177,2,2,blue)
  r(u-1,(i*39+233-55*t)%177-1,2,1,spray)
 }
 const x=16+t*59,y=80+9*Math.sin(t*3)
 place(c,x,y,1,0,()=>{
  glass(c,0)
  if(state.parcel)prop(c,state.returning?'DISH':'PIE DISH',t,0,-4,34)
  else cargo(c,t,solo,state,solo?-16:0)
  line(66,0,87,-12,1,gold)
  actor(c,'postmistress',t,107,17,56,.41)
 })
}

function transfer(c,word,u,x,y,dx,dy){
 if(u<=0||u>=1)return
 const size=Math.sin(Math.PI*u)
 place(c,x+(dx-x)*u,y+(dy-y)*u-28*size,size,0,()=>{
  c.translate(-16,-16)
  veniceWord(c,word,u)
 })
}

function contact(c,t,solo,restore,state){
 const {line,r,glow}=tools(c)
 r(0,0,240,160,blue)
 for(let i=0;i<8;i++)r(0,i*20,240,9,teal)
 place(c,223,99,4,0,()=>{
  glass(c,1)
  cargo(c,t,solo,state,solo?-30:-22)
  if(!solo)line(-39,1,-41,-3,1,gold)
 })
 const reach=progress(t,0,.24)
 const y=94,x=solo?99:75
 line(x,y,x+(61-x)*reach,y-6*reach,5,ivory)
 if(t>.18){
  const u=progress(t,.18,.52)
  glow(62,y-6,32,'#fff093bf')
  transfer(c,sizeTrait(state.carrier??state.gear)??'GIANT',restore?1-u:u,62,y-6,x,y-9)
 }
}

function voyage(c,t,solo,home,state){
 // Solo travellers first walk in. The crew already moored in the previous shot.
 if(solo&&t<1.2){
  shore(c,t,home)
  dock(c,151,113)
  place(c,65,100,1.45,0,()=>{
   glass(c,1)
   cargo(c,t,true,state,88-118*progress(t,0,1.2))
  })
  return
 }
 if(solo)t-=1.2
 if(t<.75)return contact(c,t,solo,false,state)
 if(t>=1.9&&t<3.65)return crossing(c,t-1.9,solo,home,state)
 if(t>=4.37&&t<5.12)return contact(c,t-4.37,solo,true,state)
 const delivered=t>=3.65
 const big=delivered?progress(t,5.12,.52):1-progress(t,.75,.66)
 const open=delivered?progress(t,3.8,.47):1-progress(t,1.42,.42)
 const exit=progress(t,5.65,solo?1:1.26)
 const clear=solo?0:progress(t,6.91,.73)
 const restore=solo?0:progress(t,7.61,.85)
 const {line}=tools(c)
 shore(c,t,delivered?!home:home)
 const bx=94-29*big-178*clear
 const size=.68+.77*big
 const jetty=151+112*clear
 if(jetty<240)dock(c,jetty,113)
 const receiving=delivered&&!home
 const stepAside=solo&&delivered?progress(t,5.3,.55):0
 actor(c,receiving?'keeper':'postmistress',t,jetty+16+32*big+22*stepAside,113,51,-.27*(1-big))
 if(!big)line(bx+39,90,jetty+4,90,2,gold)
 place(c,bx,100,size,0,()=>{
  glass(c,open)
  if(solo)cargo(c,t,true,state,-30+98*exit)
  else if(!clear){
   cargo(c,t,false,state,-22+104*exit)
   if(!exit)line(-39,1,-41,-3,1,gold)
  }
 })
 if(clear){
  const berth=progress(t,8.48,.93),land=progress(t,9.43,1.3)
  const x=184-67*clear+33*berth
  if(berth){
   place(c,55*berth,0,1,0,()=>{
    c.scale(-1,1)
    dock(c,0,113)
   })
   line(x-72,114,52*berth,114,3,gold)
  }
  passengers(c,t,x,110+26*restore,49+116*restore,state,5,land)
  transfer(c,sizeTrait(state.steamer)??'MINIATURE',progress(t,7.45,.81),108,103,51,70)
  splash(c,restore,x,131,112)
 }
}

export function veniceFilm(c,id,t,state={}){
 c.save()
 c.imageSmoothingEnabled=false
 c.scale(2,2)
 if(['cutRing','installRing','fitRing'].includes(id))workshop(c,t,id)
 else if(id==='wreck')wreck(c,t)
 else if(id==='ride')ride(c,t)
 else if(id==='board')board(c,t,state)
 else if(id==='load')load(c,t,state)
 else if(id==='dive'||id==='ascend')dive(c,t,id==='ascend',state)
 else if(id==='flood')flood(c,t)
 else if(id==='parcel')parcel(c,t,state,crossing)
 else if(id==='reunion')reunion(c,t,state)
 else if(id==='ending')place(c,0,0,.5,0,()=>steamer(c,t,progress(t,0,durations.ending)))
 else voyage(c,t,id!=='sail',id==='home',id==='home'?{}:state)
 c.restore()
}
