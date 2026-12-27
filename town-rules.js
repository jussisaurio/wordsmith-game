import {sites,at,stationEntry} from './town-map.js'

// Scenario data. A fixture exposes only the operations and slots declared here.
export const prints={
 millerPrint:'miller',
 gardenerPrint:'gardener'
}
const dining={surface:true,dining:{owner:'chef',leftover:'I see you’ve picked the olive off.',line:'You’ve eaten the lot. I usually get most of it back.'}}
export const fixtures={
 kit:{relocation:{from:'station',after:'sea',to:'freight'}},
 model:{exhibit:'model'},cutaway:{exhibit:'cutaway',commentary:'cutaway'},posters:{exhibit:'posters'},
 groom:{gift:{
  room:'station',word:'ROSE',
  first:'Pip picked out this rose. Here, take it. I bought a dozen in case I crushed mine.',
  again:'Here, have another rose.'
 }},crate:{surface:true},barTop:{surface:true},cocktail:{surface:true},
 nell:{counter:'valet'},
 valet:{handover:{
  owner:'nell',stock:'TROUSER PRESS',motion:'handoff',price:'NOTE',keepPayment:false,
  refusal:'Leave that press alone. I’ve got my ex-husband’s trousers in there.',
  before:['“Nell opened the first Hotel Venice.” Signed, Ned.','I’m framing this.'],
  line:'The press has rusted shut. Take the whole thing. His trousers are in there.'
 }},
 ned:{gift:{
  room:'veniceEast',word:'NOTE',price:'PANTS',
  before:['Pants! Oh, thank heavens.','My ex-wife Nell wants this in writing before she’ll return my wedding trousers.'],
  first:'“Nell opened the first Hotel Venice.” Signed, Ned.',
  after:['I’d still like my wedding trousers back. I’ll trade you my cloak for them.']
 },handover:{
  owner:'ned',stock:'CLOAK',price:'TROUSER',motion:'dress',
  before:['MY TROUSERS! After two hundred years!','…Did Nell remember to iron them?'],
  line:'Here, take my cloak. I won’t be needing it anymore.'
 }},
 points:{service:'lubricant',attendant:'tess'},
 aubergines:{surface:true},onions:{surface:true},
 chef:{counter:'board'},
 board:{surface:true,recipe:{
  owner:'chef',inputs:['EGG','ONION'],product:'OMELETTE',
  line:'An onion omelette. Our first hot breakfast in two hundred years.'
 }},
 drinks:{surface:true},
 bartender:{serve:{source:'drinks',stock:'WINEGLASS',line:'A complimentary glass of wine. Welcome to the Original Hotel Venice.'}},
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
 baker:{recipient:true,blocked:"There’s no room left on my counter.",deliveries:{BUTTER:'counter',FLOUR:'counter',BATTER:'counter'}},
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
export const wedding={finale:true,room:'island',recipient:'pip',arrival:at(5,5),parking:at(5,7),alternatives:['dessert'],blocked:'There’s already something on the cake stand.',table:sites.island.table,distance:2,line:'My cake! You really did bake it yourself!'}
export const commute={rooms:['inn','square','bakery','quay'],start:sites.inn.bed,end:sites.quay.mate,
 sniff:1.55,rise:.65,stride:.105}
