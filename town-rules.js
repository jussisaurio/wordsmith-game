import {book} from './dialogue.js'
import {sites,at,stationEntry} from './town-map.js'

// Scenario data. A fixture exposes only the operations and slots declared here.
export const prints={
 millerPrint:'miller',
 gardenerPrint:'gardener'
}
const dining={surface:true,dining:{owner:'chef',leftover:book.junction.trades.chef.leftover,line:book.junction.trades.chef.line}}
export const fixtures={
 kit:{relocation:{from:'station',after:'sea',to:'freight'}},
 model:{exhibit:'model'},cutaway:{exhibit:'cutaway',commentary:'cutaway'},posters:{exhibit:'posters'},
 groom:{gift:{
  room:'station',word:'ROSE',
  first:book.junction.trades.groom.first,
  again:book.junction.trades.groom.again
 }},crate:{surface:true},barTop:{surface:true},cocktail:{surface:true},
 nell:{counter:'valet'},
 valet:{handover:{
  owner:'nell',stock:'TROUSER PRESS',motion:'handoff',price:'NOTE',keepPayment:false,
  refusal:book.junction.trades.nell.refusal,
  before:book.junction.trades.nell.before,
  line:book.junction.trades.nell.line
 }},
 ned:{gift:{
  room:'veniceEast',word:'NOTE',price:'PANTS',
  before:book.junction.trades.ned.before,
  first:book.junction.trades.ned.first,
  after:book.junction.trades.ned.after
 },handover:{
  owner:'ned',stock:'CLOAK',price:'TROUSER',motion:'dress',
  before:book.junction.trades.nedCloak.before,
  line:book.junction.trades.nedCloak.line
 }},
 points:{service:'lubricant',attendant:'tess'},
 aubergines:{surface:true},onions:{surface:true},
 chef:{counter:'board'},
 board:{surface:true,recipe:{
  owner:'chef',inputs:['EGG','ONION'],product:'OMELETTE',
  line:book.junction.trades.omelette.line
 }},
 drinks:{surface:true},
 bartender:{serve:{source:'drinks',stock:'WINEGLASS',line:book.junction.trades.bartender.line}},
 bedside:{surface:true},
 regulator:{support:'spring',drive:'mainspring',stall:'recoil'},
 coatHook:{support:'outerwear'},
 back:{support:'photoPlate'},
 crank:{beacon:['rocks','ship']},shutter:{camera:true,input:'back'},setting:dining,
 supper:dining,
 projector:{support:'photoPlate',initialSubject:'monochrome',onInstall:'projectionist'},
 cab:{door:true},
 porter:{departure:true},
 gramophone:{phonograph:true},

 axle:{mount:'rotor',operate:true},
 chute:{material:'FLOUR',outlet:'grain',support:'container'},
 spring:{reservoir:'WATER'},
 dish:{surface:true},
 counter:{support:'container',surface:true},
 oven:{support:'bakeware',ports:['fuel','ignition']},
 baker:{recipient:true,blocked:book.village.trades.baker.blocked,deliveries:{BUTTER:'counter',FLOUR:'counter',BATTER:'counter'}},
 output:{output:true},
 bed:{lure:'fragrant',sniff:['food','dessert'],radius:3,wake:true},
 hive:{lure:'bloom',radius:6,guard:true},
 studio:{door:true},
 advert:{exposure:'advert'},
 lightTable:{afterWedding:true,crossing:{to:'station',spawn:stationEntry,sequence:'exposure'}},
 millerPrint:{exposure:prints.millerPrint},
 gardenerPrint:{exposure:prints.gardenerPrint},
 boat:{passage:true,speaker:'skipper',deck:['freight']},
 freight:{surface:true,parking:true},
 mate:{requiresCrew:true},
 pip:{receive:'tiered'},
 table:{surface:true,receive:'tiered',final:true}
}
export const mill={room:'mill',input:sites.mill.axle,outlet:sites.mill.chute,slot:'grain',product:'FLOUR'}
export const mixtures=[{inputs:['FLOUR','BUTTER'],vessel:'bakeware',product:'BATTER'}]
export const kitchen={
 room:'bakery',work:sites.bakery.oven,output:sites.bakery.output,
 stations:[sites.bakery.counter,sites.bakery.dish,sites.bakery.oven,at(5,3)],
 grain:mill.product,supply:'BUTTER',input:'BATTER',cookware:'bakeware',product:'CAKE',seconds:2.5
}
export const production={mills:[mill],kitchens:[kitchen]}
export const wedding={finale:true,room:'island',recipient:'pip',arrival:at(5,5),parking:at(5,7),alternatives:['dessert'],blocked:book.village.trades.pip.blocked,table:sites.island.table,distance:2,line:book.village.wedding[0][1]}
export const commute={rooms:['inn','square','bakery','quay'],start:sites.inn.bed,end:sites.quay.mate,
 sniff:1.55,rise:.65,stride:.105}
