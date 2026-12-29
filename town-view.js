import {threshold} from './threshold-art.js'
import {printPixels} from './pixel-type.js'
import {pixelGrid} from './pixel-grid.js'
import {drawRebuff} from './rejection.js'
import {distantLight} from './landmark-art.js'
import {titles} from './town-lines.js'
import {boulevard} from './boulevard-art.js'
import {museum} from './museum-art.js'
import {hotel,handOffPress} from './hotel-art.js'
import {rocks} from './rocks-art.js'
import {coast} from './coast-art.js'
import {cameraState,projection} from './railway-photo.js'
import {carriage} from './carriage-art.js'
import {allotment} from './allotment-art.js'
import {freight} from './freight-art.js'
import {visitor,silverRoom,running,clockRunning,clockState,switched,lubricated} from './rail-story.js'
import {works} from './works-art.js'
import {monochrome} from './monochrome.js'
import {cinema,cinemaScreen} from './cinema-art.js'
import {tent,darkroom} from './darkroom-art.js'
import {turntable,recordArt} from './record-art.js'
import {negative} from './negative-art.js'
import {grass} from './sword-grass.js'
import {itemLabel} from './town-lines.js'
import {drawSwing,drawGrass,drawClippings} from './sword-art.js'
import {replacement,substituted,playerIdentity} from './wedding-cast.js'
import {celebration,woodshed,hearthShelf} from './town-furniture.js'
import {valley} from './valley-ground.js'
import {interior} from './town-inside.js'
import {riverside,ferry,water} from './mill-ground.js'
import {paint,paintPlayer} from './room-art.js'
import {drawWord} from './town-art.js'
import {drawItem} from './item-art.js'
import {person} from './town-people.js'
import {effect,confetti} from './town-fx.js'
import {names,exits,sites,siteAt,canPlace,floor,furniture} from './town-map.js'
import {anchor,center,shapeAt,sceneryHit,ferryBerths} from './town-geometry.js'
export {anchor,center}
import {millArt} from './process-art.js'
import {bakeryArt} from './bakery-art.js'
import {suppliedItem,active,matePose,pickupWord,outletItem,tileItem,beeTarget,loaded,contents,measure,canPreviewPlacement} from './town-engine.js'

const labels={
 pumpkin:'Prize pumpkin',tomato:'Tomato',aubergines:'Soil',onions:'Soil',
 lightTable:'Double exposure',advert:'Railway poster',
 crank:'Lighthouse crank',shutter:'Camera',back:'Plate holder',setting:'Counter',supper:'Dining table',points:'Track switch',model:'Model railway',cutaway:'Camera',posters:'Cinema posters',crate:'Crate',drinks:'Drinks trolley',cocktail:'Table',barTop:'Bar',valet:'Table',board:'Cutting board',bedside:'Nightstand',regulator:'Signal clock',cab:'Cab',projector:'Projector',coatHook:'Coat rack',gramophone:'Fauxnograph',millerPrint:'Photograph',gardenerPrint:'Photograph',axle:'Mill shaft',oven:'Oven',chute:'Flour chute',spring:'Fountain',hive:'Hive',bed:'Guest bed',table:'Cake stand',boat:'Ferry',freight:'Cargo deck',keeper:'Innkeeper',mate:'First mate'}
function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h)}
export {active}
function coverLabel(s,id){
 const prop=replacement(id,substituted(s))
 if(prop)return prop
 if(id==='ned')return titles[id]
 if(id==='bed'&&!s.awake)return 'Sleeping bear'
}
export function inspectable(s,n){
 if(active(s,n)&&!coverLabel(s,siteAt(s.room,n)))return tileItem(s,n)
}
export function identify(s,n,mode){
 const id=siteAt(s.room,n)
 if(!active(s,n))return ''
 const door=exits(s.room).find(e=>e.interior&&e.n===n)
 if(door&&!labels[id])return names[door.to]
 const item=tileItem(s,n),word=item?.word
 const cover=coverLabel(s,id)
 if(cover)return cover
 const part=pickupWord(s,n)
 if(part&&part!==word)return (labels[id]||id)+' · '+part
 if(loaded(s,item))return word+' holds '+measure(contents(s,item))
 if(word)return itemLabel(item)
 if(id==='counter'||id==='dish')return ''
 return labels[id]||titles[id]||id?.slice(0,1).toUpperCase()+id?.slice(1)
}
function cartLoad(s,w,item){
 if(!s.world.catalog.has(w,'cart'))return null
 const material=contents(s,item)?.material
 return material&&!s.world.catalog.props(material).portable?material:null
}
function itemFrame(s,room,n,word){
 const {raise=0}=shapeAt(room,n)||{}
 const size=word==='CAKE'?64:32
 const [x,y]=anchor(room,n)
 return {x,y:y+12-size/2-raise,size}
}
// Both tiles use a 16px origin. The cart's lip is row 6 and the tray
// reaches row 31. Overlap the two outlines by one row.
const cargoFrame=({x,y})=>({x,y:y-24,size:32})
// Use the artwork itself for overhanging pixels. Sample the resting pose
// once so moving parts don't flicker in and out of the pointer target.
const silhouettes=new Map()
function spriteHit(word,{x,y,size},px,py){
 const u=Math.floor((px-Math.round(x))*32/size+16)
 const v=Math.floor((py-Math.round(y))*32/size+16)
 if(u<0||u>=32||v<0||v>=32)return false
 if(typeof OffscreenCanvas==='undefined')return v>=3
 if(!silhouettes.has(word)){
  const c=pixelGrid(new OffscreenCanvas(32,32))
  drawWord(c,word,0)
  silhouettes.set(word,c.getImageData(0,0,32,32).data)
 }
 return silhouettes.get(word)[(v*32+u)*4+3]>64
}
export function hit(s,x,y){
 const room=s.room
 const raw=sceneryHit(room,x,y,n=>active(s,n))
 // Movable sprites are painted over the scenery. Test them in reverse paint order.
 // Oversized movable sprites can project past their tile. Ignore the
 // transparent margin but keep the entire height of stacked cargo clickable.
 for(const [key,word] of Object.entries(s.objects[room]).reverse()){
  const n=+key
  if(shapeAt(room,n)?.boxes)continue
  const frame=itemFrame(s,room,n,word)
  const load=cartLoad(s,word,tileItem(s,n))
  if(load&&spriteHit(load,cargoFrame(frame),x,y))return n
  if(spriteHit(word,frame,x,y))return n
 }
 return raw
}
export function draw(c,s,t,v){
 const voyage=v.voyage
 if(voyage&&t-voyage.time<2.1&&!v.reduceMotion){
  v.carriedSprite=null
  const p=(t-voyage.time)/2.1
  const u=voyage.east?p:1-p
  const progress=u*u*(3-2*u)
  const offset=Math.round(800*progress)
  water(c,t,offset)
  for(const [room,x] of [['quay',-offset],['island',800-offset]]){
   if(Math.abs(x)>=480)continue
   c.save();c.translate(x,0);c.beginPath();c.rect(0,0,480,320);c.clip()
   scene(c,s,t,{},room,true)
   c.restore()
  }
  const start=ferryBerths.quay.left,end=800+ferryBerths.island.left
  const x=Math.round(start+(end-start)*progress)-offset
  ferry(c,t,x,offset)
  crew(c,x,t,s.ending)
  const icon=iconPainter(c,s,t)
  for(const n of Object.values(sites[s.room])){
   if(!shapeAt(s.room,n)?.mobile)continue
   const item=tileItem(s,n)
   if(!item)continue
   const frame=itemFrame(s,s.room,n,item.word)
   icon(item.word,x+frame.x-ferryBerths[s.room].left,frame.y,frame.size,false,item)
  }
  // Walk around the load. The trolley stays on the same planks in both
  // views, regardless of which shore the camera is approaching.
  const player=x+23+Math.round(82*progress)
  const y=176-(s.cargo?Math.round(42*Math.sin(Math.PI*progress)):0)
  paintPlayer(c,player,y,playerIdentity(s).sprite,t,voyage.east?'right':'left',true)
  if(s.cargo)icon(s.cargo,x+deckCart.x,deckCart.y,32,false,s.towed)
  return
 }
 scene(c,s,t,v,s.room,false)
}
function hotelCostume(s,pending,dressing=false){
 const n=sites.veniceEast.ned,room='veniceEast'
 const wearing=dressing||pending?.received==='CLOAK'?{word:'CLOAK'}:tileItem(s,n,room)
 const changed=suppliedItem(s,n,room)==='PANTS'&&pending?.given!=='PANTS'
 return changed?{...wearing,plaid:true}:wearing
}
export function drawPortrait(c,s,id,t,pending){
 c.save()
 c.fillStyle='#284452'
 c.fillRect(0,0,32,32)
 if(id==='hero')paint(c,playerIdentity(s).sprite,t)
 else person(c,id,t,true,substituted(s),id==='ned'?hotelCostume(s,pending):undefined)
 if(silverRoom(s.room)&&!visitor(id))monochrome(c)
 c.restore()
}
function drawActor(c,id,x,y,t,talking,after,clipBottom,costume){
 const flip=id==='mate'?-1:1
 c.save()
 if(clipBottom!=null){c.beginPath();c.rect(0,0,480,clipBottom);c.clip()}
 c.translate(Math.round(x)-flip*16,Math.round(y)-(flip<0?20:17));c.scale(flip,1)
 person(c,id,t,talking,after,costume);c.restore()
}
function crew(c,x,t,after){
 for(const id of ['skipper','mate']){
  const [a,b]=anchor('quay',sites.quay[id])
  const shift=!after&&id==='mate'?Math.round(4*Math.sin(t*16)):0
  drawActor(c,id,x+a-ferryBerths.quay.left+shift,b,t,false,after)
 }
}
function iconPainter(c,s,t){
 function icon(w,x,y,size=32,fx=false,item=null,motion){
  c.save();c.translate(Math.round(x),Math.round(y))
  if(fx){const {dx,dy}=effect(c,w,t,s.world.catalog);c.translate(dx,dy)}
  const cargo=cartLoad(s,w,item)
  c.translate(-size/2,-size/2);c.scale(size/32,size/32);drawItem(c,s,w,t,cargo?null:contents(s,item),motion,item?.subject);c.restore()
  if(motion?.kind==='press'&&motion.operation&&motion.elapsed<1.15){
   const {input,bounce,pieces,escape}=motion.operation
   const age=motion.elapsed
   if(escape){
    const p=age/1.15
    icon(input,x+Math.round(44*p),y-6-Math.abs(Math.sin(p*Math.PI*4))*6,Math.round(22*(1-p*p)))
   }else if(age<.4)icon(input,x,y+5,Math.round(15-18*age))
   else if(bounce||pieces){
    const p=(age-.4)/.75
    const arc=Math.abs(Math.sin(Math.PI*p*(bounce?2:1)))
    for(const [i,part] of (pieces??[input]).entries()){
     const dx=pieces?(i?1:-1)*p*30:0
     icon(part,x+dx,y+4-arc*(bounce?48:26),Math.round(9+15*arc))
    }
   }
  }
  if(cargo){
   const frame=cargoFrame({x,y,size})
   icon(cargo,frame.x,frame.y,frame.size)
  }
 }
 return icon
}
// A wheeled load waits on the cargo lane while its owner addresses the
// crew. Interpolate between tile poses so boarding never flips the load.
const deckCart={x:76,y:176}
function playerCenter(s,n){
 const berth=ferryBerths[s.room]
 const [x,y]=center(n)
 if(!berth)return [x,y]
 // Keep the side walkways inside the rail and leave room for the cart.
 if(n===sites[s.room].boat&&s.cargo)return [berth.left+44,y]
 if(x>=berth.left&&x<berth.left+128&&n%15===berth.approach)
  return [x+(x<berth.left+64?7:-7),y]
 return [x,y]
}
function towPosition(s,n){
 const [x,y]=center(n),berth=ferryBerths[s.room]
 if(berth&&x>=berth.left&&x<berth.left+128)return [berth.left+deckCart.x,deckCart.y]
 const side=x>360||active(s,n+1)?-1:1
 return [x+side*28,y]
}
function scene(c,s,t,v,room,background){
 const items=s.objects[room],sp=sites[room]
 const silver=silverRoom(room),colourLayer=[]
 if(['quay','mill'].includes(room))riverside(c,room,t,false,!background)
 else if(['bakery','inn'].includes(room))interior(c,room,t,room==='bakery'&&s.heat)
 else if(room==='darkroom')darkroom(c,t,s.ending)
 else if(room==='allotment')allotment(c,t)
 else if(room==='boulevard')boulevard(c,t)
 else if(room==='museum'){
  const motion=v.motion?.room===room?v.motion:null
  museum(c,t,motion?.kind,t-motion?.time,v.reduceMotion)
 }
 else if(room==='venice'||room==='veniceEast')hotel(c,t,room==='venice')
 else if(room==='freight'){
  const motion=v.motion?.room===room?v.motion:null
  freight(c,t,{switched:switched(s),lubricated:lubricated(s)},motion?.kind,t-motion?.time,v.reduceMotion)
 }
 else if(room==='works')works(c,t,0,running(s),true)
 else if(room==='diner')carriage(c,t,clockRunning(s))
 else if(room==='rocks')rocks(c,t)
 else if(room==='coast'){
  const motion=v.motion?.room===room&&!v.reduceMotion?v.motion:null
  coast(c,t,cameraState(s),motion?t-motion.time:Infinity,motion?.kind)
 }
 else if(room==='cinema')cinema(c,t,projection(s))
 else if(room==='station'){
  const recoil=!v.reduceMotion&&v.motion?.room===room&&v.motion.kind==='recoil'
  negative(c,t,clockState(s),running(s),recoil?t-v.motion.time:Infinity)
 }
 else valley(c,room,t,!!items[sp.spring])
 if(room==='island'){
  c.save();c.beginPath();c.rect(0,0,127,320);c.clip();water(c,t);c.restore()
  for(let i=0;i<320;i+=10)rect(c,125,i,5,9,'#744230')
  distantLight(c,24,40)
  if(!background)ferry(c,t,ferryBerths[room].left)
 }
 for(const n of grass[room]??[]){
  if(!items[n])drawGrass(c,...center(n),n,s.mown?.[room]?.has(n))
 }
 if(sp.studio!=null)tent(c,...center(sp.studio),t)
 if(room==='mill')millArt(c,s,t)
 const box=(x,y,w,h,color)=>rect(c,x,y,w,h,color)
 const icon=iconPainter(c,s,t)
 function glint(x,y,i){
  if(substituted(s))return
  const phase=(t*.68+i*.137)%1
  const k=Math.round(Math.max(0,Math.sin(phase*Math.PI*2))*3)
  box(x-1,y-1,3,3,silver?'#1c1c1c9a':'#2119349a');box(x-k,y,2*k+1,1,silver?'#eee':'#ffe593');box(x,y-k,1,2*k+1,silver?'#fff':'#fffada')
 }
 function stand(n){
  const [x,y]=center(n)
  box(x-15,y,30,11,'#3b1f32');box(x-12,y,24,7,'#905238')
  box(x-18,y-6,36,9,'#522c34');box(x-16,y-5,32,5,'#e2944c')
 }
 if(room==='bakery'){
  const [ox,oy]=center(sp.oven)
  const parts=s.heatingParts||[]
  const occupied=!!items[sp.oven]
  parts.forEach((part,i)=>{
   const x=ox+(occupied?(i?17:-17):(i-(parts.length-1)/2)*23)
   const y=oy-(occupied?18:17)
   box(x-10,y+8,20,3,'#4e2c34')
   box(x-10,y+8,20,1,'#95604c')
   icon(part.word,x,y,parts.length===1&&!occupied?32:22,false,part)
  })
  stand(sp.output)
  const [x,y]=center(sp.output)
  box(x-18,y-8,36,6,'#fff2c7');box(x-18,y-3,36,2,'#db8767')
 }
 if(room==='quay'){
  woodshed(box,...center(furniture[room].woodshed))
  celebration(box,...center(furniture[room].celebration))
 }
 if(room==='inn'){
  hearthShelf(box,...center(furniture[room].shelf))
  stand(furniture[room].teaTable)
  const [x,y]=center(sp.bed)
  icon('BED',x,y-9,56,true)
 }
 if(room==='orchard'){const [x,y]=center(sp.hive);icon('HIVE',x,y-10,32)}
 if(room==='island'){
  const [x,y]=center(sp.table)
  stand(sp.table);box(x-22,y-10,44,12,'#fff2c7');box(x-22,y-1,44,2,'#db8767')

 }
 for(const [id,n] of Object.entries(sp)){
  const product=outletItem(s,n,room)
  if(product){
   const [x,y]=anchor(room,n)
   const top=items[n]?y-29:y-3
   icon(product.word,x,top,32,true,product)
   glint(x+11,top-11,n)
  }
  if(!shapeAt(room,n)?.actor)continue
  const [x,y]=anchor(room,n)
  if(shapeAt(room,n).seat){
   for(const a of [-10,7])box(x+a,y,3,12,'#201e2e')
   box(x-13,y-5,26,10,'#201e2e')
   box(x-12,y-4,24,5,'#aa7854');box(x-12,y-4,24,1,'#e8c89f')
  }
  if(background?['mate','skipper'].includes(id):!active(s,n)&&v.talk!==n)continue
  const actor=(dx=0,dy=0,costume)=>drawActor(c,id,x+dx,y+dy,t,(v.speaking??v.talk)===n,substituted(s),shapeAt(room,n).clipBottom,costume)
  const drawPerson=()=>{
   const elapsed=kind=>!v.reduceMotion&&v.motion?.room===room&&v.motion.kind===kind?t-v.motion.time:Infinity
   if(id==='nell')handOffPress(c,...anchor(room,sp.valet),!!items[sp.valet]||!!(v.pendingExchange&&v.talk===n),elapsed('handoff'))
   if(id==='ned'){
    const u=Math.min(1,elapsed('dress')/.56)
    return actor(0,-Math.round(9*Math.sin(Math.PI*u)),hotelCostume(s,v.talk===n?v.pendingExchange:null,u<.5))
   }
   actor()
  }
  if(silver&&visitor(id))colourLayer.push(drawPerson)
  else drawPerson()
 }
 if(sp.gramophone!=null)turntable(c,room,t,!!s.record)
 if(!background)for(const e of exits(room)){
  if(!e.fixture)threshold(c,e.n,e.d)
  else if(e.interior&&active(s,e.n))threshold(c,e.n)
 }
 if(silver){
  const show=room==='cinema'&&projection(s).reel!=='station'
  monochrome(c,show?cinemaScreen:null)
  for(const draw of colourLayer)draw()
 }
 for(const [i,w] of Object.entries(items)){
  const n=+i,[x,y]=anchor(room,n),id=siteAt(room,n)
  if(background&&shapeAt(room,n)?.mobile)continue
  if(room==='bakery'&&s.baking>0&&s.baking<1&&n===s.bakeSource)continue
  if(shapeAt(room,n)?.integrated)continue
  if(id==='hive')icon(w,x+9,y+6,21,false,tileItem(s,n,room))
  else if(id==='axle'||id==='bed')continue
  else if(id!=='spring'){
   const frame=itemFrame(s,room,n,w)
   const lift=v.lift===n&&!v.reduceMotion?Math.round(3*Math.min(1,(t-v.liftStart)*9)):0
   if(lift)box(x-10,y+9,20,3,'#21193477')
   const item=tileItem(s,n,room)
   const motion=!v.reduceMotion&&v.motion?.room===room&&v.motion.n===n&&v.motion.tool===item.id
    ?{kind:v.motion.kind,elapsed:t-v.motion.time,operation:v.motion.operation}:null
   icon(w,frame.x,frame.y-lift,frame.size,true,item,motion)
  }
  glint(x+11,y-18,n)
 }
 if(background)return
 if(room==='bakery')bakeryArt(c,s,t,center)
 if(room==='orchard'){
  const dest=Number(beeTarget(s)??sp.hive),[x,y]=center(dest)
  for(let i=0;i<8;i++){
   const a=x+Math.sin(t*2.7+i*2.4)*(19+i),b=y-8+Math.cos(t*3+i*8)*14
   box(a,b,5,3,'#2c1723');box(a+1,b,2,2,'#ffd43f');box(a,b-2,3,2,'#fff8c7')
  }
 }
 const mate=matePose(s)
 if(mate.phase!=='aboard'&&mate.room===room)drawMate(c,mate,t,v.reduceMotion,icon,box)
 if(v.focus!=null&&v.hover!==v.focus){
  const [a,b]=anchor(room,v.focus)
  box(a-5,b-23,11,2,'#83fad6');box(a-3,b-21,7,2,'#83fad6');box(a-1,b-19,3,2,'#83fad6')
 }
 if(v.hover>=0&&(floor(room,v.hover)||canPlace(room,v.hover)||active(s,v.hover))){
  const [x,y]=anchor(room,v.hover)
  if(v.mode==='place'&&v.word&&canPreviewPlacement(s,v.hover,v.itemId??v.word)){
   const frame=itemFrame(s,room,v.hover,v.word)
   c.save();c.globalAlpha=.6;icon(v.word,frame.x,frame.y,frame.size,false,s.world.byId(v.itemId));c.restore()
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   const color=v.mode==='take'?'#86ffcc':'#ffe49e'
   box(x+15*a,y+15*b,-6*a,-b,color);box(x+15*a,y+15*b,-a,-6*b,color)
  }
 }
 if(v.rebuff)drawRebuff(c,anchor(room,v.rebuff.n),t-v.rebuff.time,v.reduceMotion)
 const wrap=v.wrap!=null
 const f=wrap&&v.reduceMotion ? 1 : Math.min(1,(t-v.last)/(v.stepDuration??.116))
 const [x,y]=playerCenter(s,v.from).map((u,i)=>{
  const end=playerCenter(s,s.pos)[i]
  if(wrap){
   const delta=center(v.wrap)[i]-u
   return Math.round(f<.5?u+delta*3*f:end-delta*3*(1-f))
  }
  return Math.round(u+(end-u)*f)
 })
 v.carriedSprite=null
 if(s.cargo){
  const start=towPosition(s,v.from),end=towPosition(s,s.pos)
  const [cx,cy]=end.map((p,i)=>Math.round(start[i]+(p-start[i])*f))
  v.carriedSprite={id:s.towed.id,x:cx,y:cy}
  icon(s.cargo,cx,cy-(v.overSprite&&!v.reduceMotion?3:0),32,false,s.towed)
 }
 c.save()
 // Keep objects on the player's own tile visible and targetable.
 if(items[s.pos]&&f===1)c.globalAlpha=.38
 if(v.swing)drawSwing(c,x,y,v.swing.face,t,v.swing.progress,v.reduceMotion)
 else{
  paintPlayer(c,x,y,playerIdentity(s).sprite,t,v.face,f<1)
 }
 c.restore()
 for(const {n,start} of v.clippings??[])drawClippings(c,...center(n),n,t-start)
 if(s.ending&&room==='island')confetti(c,t)
 if(sp.gramophone!=null)recordArt(c,s.record,t,v.reduceMotion,x,y,s)
}

function drawMate(c,{phase,from,to,source,u},t,still,icon,box){
 const [x,y]=center(from)
 if(phase==='run'){
  const [a,b]=center(to)
  const stride=still?0:Math.sin(Math.PI*u)
  const dx=Math.round(x+(a-x)*u),dy=Math.round(y+(b-y)*u)
  box(dx-13,dy+7,26,4,'#29172965')
  c.save();c.translate(dx,dy-9-Math.round(4*stride))
  if(a>x)c.scale(-1,1)
  icon('AWAKE',0,0,40)
  c.restore()
  return
 }
 if(phase==='rise'){
  const lift=still?0:Math.sin(Math.PI*u)
  c.save();c.translate(x,y-20-5*lift);c.scale(-1,1);icon('AWAKE',0,0,44);c.restore()
  box(x-22,y-45,3,9,'#fff5bd');box(x-22,y-34,3,3,'#fff5bd')
  return
 }
 if(phase==='sleep'){
  icon('BEAR',x,y-20,46)
  c.fillStyle='#fff5bd';printPixels(c,'z',x-27,y-40-Math.floor(t*8%14))
  return
 }
 // A pair of scent trails curls from the actual lure toward his nose.
 const [sx,sy]=center(source),sign=sx>x?1:-1
 const sniff=still?0:Math.sin(Math.PI*u*2)**4
 c.save();c.translate(x+sign*sniff*3,y-20-sniff*3)
 if(sign>0)c.scale(-1,1)
 icon('BEAR',0,0,46)
 c.restore()
 for(let i=0;i<2;i++)for(let k=0;k<8;k++){
  const p=(still?.6:u*1.6)-i*.48-k*.045
  if(p<0||p>1)continue
  const curl=Math.sin(p*10+i)*4
  const a=sx+(x+sign*19-sx)*p+curl
  const b=sy-8+(y-sy-9)*p-16*Math.sin(p*Math.PI)
  box(a,b,3,2,k<3?'#fff5bd':'#ffce67b0')
 }
}
