import {neighbours,districts,surfaces} from './venice-streets.js'
import {attached,height,scale} from './venice-physics.js'
import {at} from './town-map.js'
import {square} from './town-world.js'
import {chapterGrid,edges,entries} from './chapter-grid.js'
export {edges,entries}
export const boarding={steamer:'N',landing:'E'}
export const rooms={
 quay:{name:'Venice · Grand Canal',W:'baths',E:'post',N:'bridge',S:'palace',sites:{
  pilot:at(3,4),groom:at(5,6),captain:at(9,5),steamer:at(10,4),dock:at(12,4),mateHome:at(9,7)}},
 bridge:{name:'Chapel Bridge',W:'market',S:'quay',sites:{
  bridge:at(2,3),deckhouse:at(4,3),bell:at(5,4),secured:at(6,4),museum:at(7,3),haul:at(9,4),
  porter:at(8,6)}},
 palace:{name:'Palazzo Reale',E:'glassworks',N:'quay',sites:{master:at(6,4),mate:at(5,5),gilder:at(9,5),heels:at(11,4)}},
 post:{name:'Bottle Post',W:'quay',S:'glassworks',sites:{postmistress:at(9,5),gauge:at(11,3)}},
 baths:{name:'Municipal Baths',N:'market',E:'quay',sites:{board:at(4,4),flag:at(9,6)}},
 market:{name:'Rialto Fish Market',W:'lair',E:'bridge',S:'baths',sites:{starfish:at(3,4),tank:at(11,4)}},
 glassworks:{name:'Murano Glassworks',N:'post',W:'palace',sites:{amalgam:at(6,4),pie:at(4,5),bottle:at(10,4)}},
 deck:{name:'Steamer · Promenade Deck',S:'quay',sites:{shaft:at(7,4),wool:at(5,4),horn:at(10,4),case:at(3,4),glue:at(3,6)}},
 hall:{name:'Hall of Gold',S:'bridge',sites:{veraHall:at(4,5),pelican:at(4,4),launch:at(2,5),walrus:at(10,4),dot:at(5,4),attendant:at(8,8),rope:at(6,8)}},
 lair:{name:'Lair of The Saurus',E:'market',sites:{saurus:at(6,5),skull:at(9,7)}},
 light:{name:'Outer Light',S:'post',sites:{meal:at(5,4),cutter:at(9,4),landing:at(10,5),skipper:at(9,7),linaLight:at(6,5),keeper:at(8,5)}}
}
export const labels={shaft:'Paddle shaft',cutter:'Ring cutter',landing:'Steamer',saurus:'The Saurus',hero:'Wordsmith',mate:'First mate',king:'His Majesty',master:'Master of Ceremonies',pilot:'Harbour pilot',captain:'Captain',groom:'Groom',gilder:'Royal gilder',porter:'Porter',keeper:'Tino',postmistress:'Postmistress',bill:'Captain Bill',dot:'Coxswain Dot',walrus:'Walrus',haul:'Salvage line',dock:'Mooring',gauge:'Postal passage',bell:'Flooded stairwell',rope:'Signal cord',flag:'Starter’s flag'}
export const stock={wool:'STEEL WOOL',meal:'MEATBALLS',skull:'SKULL',amalgam:'MERCURY THERMOMETER',starfish:'STARFISH',alba:'ALBA',ida:'IDA',pie:"PIE DISH",steamer:'STEAMER',bridge:'LOW BRIDGE',deckhouse:'DECKHOUSE',bell:'BELL',heels:'HIGH HEELS',horn:'AIR HORN',board:'SPRINGBOARD',tank:'AQUARIUM',case:'SUITCASE',glue:'SUPERGLUE',pelican:'GOLD PELICAN',walrus:'GOLD WALRUS',bottle:'BOTTLE'}
for(const [id,[room,x,y,name]] of Object.entries(neighbours)){
 rooms[room].sites[id]=at(x,y)
 labels[id]=name
}

// Site IDs name positions, while actors retain their identities when moving.
// Word-bound characters such as Captain Bill are resolved from the actual item.
const residents=new Map(['saurus','pilot','master','postmistress','keeper','gilder',
 ...Object.keys(neighbours)].map(id=>[id,()=>id]))
function assign(actor,locations){
 for(const [id,present] of Object.entries(locations))
  residents.set(id,flags=>present(flags)?actor:undefined)
}
assign('captain',{captain:f=>!f.landed,skipper:f=>f.landed})
assign('groom',{groom:f=>!f.landed})
assign('king',{mate:f=>!f.abdicated})
assign('mate',{mateHome:f=>f.abdicated&&!f.landed})
assign('lina',{lina:f=>!f.linaAboard&&!f.linaHome,linaLight:f=>!f.linaAboard&&f.linaHome})
assign('vera',{vera:f=>!f.clearBell,veraHall:f=>f.clearBell})
assign('porter',{porter:f=>!f.clearBell,attendant:f=>f.clearBell})
assign('dot',{dot:f=>f.awakeBill})

export function residentAt(id,flags){
 return residents.get(id)?.(flags)
}
const permanent=new Set(['shaft','cutter','gauge','bell','flag','rope'])
export function fixturePresent(id,flags){
 if(id==='haul')return flags.clearBridge&&!flags.clearBell
 if(id==='dock')return !flags.landed
 return permanent.has(id)
}
export const place=(room,id)=>square(room,rooms[room].sites[id])

const counters={}
for(const [room,pieces] of Object.entries(districts)){
 const blocked=rooms[room].obstacles=[],sites=rooms[room].sites
 counters[room]={}
 for(const [kind,x,y,w=1,h=1] of pieces){
  const site=Object.keys(sites).find(id=>surfaces[id]===kind)
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const n=at(x+i,y+j)
   blocked.push(n)
   if(site)counters[room][n]=sites[site]
  }
 }
}
export const {edge,spot,floorTile,route}=chapterGrid(rooms)
// Only empty ground and former loose pickup locations can hold loose items.
// A vacated installation is still a fixture, even when it has no click action.
export const looseFloor=(room,n)=>floorTile(room,n,id=>!Object.hasOwn(stock,id)||attached(stock[id]))
// The flask lies across the bollard. Its neck and body can overhang the paving.
export function flaskLayout(word){
 const size=scale(word),big=size>1,a=big?14:size<1?2:4
 return {big,a,y:(big?140:148)-height(word)*7,x:big?375:394,width:a*4,neck:a*2}
}
function hitFlask(word,x,y){
 const f=flaskLayout(word),dy=Math.abs(y-f.y),end=f.x+f.width
 return Math.hypot(Math.max(f.x-x,0,x-end),dy)<=f.a+1||
  x>=end&&x<=end+f.neck+4&&dy<=Math.round(f.a/3)+2
}
export const isBoard=word=>word===stock.board||word==='DIVING BOARD'
export function hitPort(room,x,y,loose,state={}){
 if(x<0||x>=480||y<0||y>=320)return -1
 const n=at(Math.floor(x/32),Math.floor(y/32)),r=rooms[room],a=r.sites
 if(state.boarded)return state.loaded?
  (x<315&&y>104&&y<296?a.dock:a.steamer):
  (x<326&&y>80&&y<280?a.steamer:a.captain)
 if(room==='light'&&state.landed&&x>=352&&y>=124&&y<=194)return a.landing
 if(room==='bridge'){
  const cx=state.clearBridge?240:144,water=state.clearBridge?120:135
  const dx=Math.abs(x-cx),dy=water-y
  if(dy>0&&((dx<=33&&dy<=48+13*height(state.deckhouse)+12*Math.sign(scale(state.deckhouse)-1))||
     dx<=49&&dy<=24))return state.clearBridge?a.museum:a.deckhouse
  if(x>=151&&x<200&&y>=135&&y<160&&!loose?.(n))return a.bell
  if(x>=60&&x<221&&y<128){
   if(state.clearBell&&y>103&&x>=195)return a.secured
   return a.bridge
  }
 }
 if(room==='baths'){
  if(x>=130&&x<158&&y>=128&&y<174&&isBoard(loose?.(a.board)?.word))return a.board
 }
 if(loose?.(n)||spot(room,n))return n
 if(room==='quay'&&state.docked&&hitFlask(state.bottle,x,y))return a.dock
 if(counters[room][n]!=null)return counters[room][n]
 if(r.N&&x>=224&&x<256&&y<128)return edges.N
 if(r.S&&x>=224&&x<256&&y>=288)return edges.S
 if(room==='quay'&&x>=320&&x<448&&y<128)return a.steamer
 if(room==='post'&&y<128&&x>306&&x<407)return a.gauge
 return n
}
