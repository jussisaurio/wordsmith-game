import {pantsStyles} from '../junction-pants.js'
import {pantsRoute,pressRoute} from './town-paths.js'
import {checkpoint} from '../town-checkpoints.js'
import {encodePassword} from '../password.js'

const go=dirs=>[...dirs].map(dir=>['go',dir])
const tap=id=>['tap',id]
const visit=id=>[tap(id),tap(id)]
const ride=[tap('porter'),['accept']]
const diner=[...go('ENE'),tap('cab')]

export function railProbes(branch){
 const probe=(name,...actions)=>branch(name,encodePassword(checkpoint(name)),actions,true)
 probe('bar',tap('valet'),...go('EE'),tap('ned'),...go('WW'),tap('nell'),tap('valet'),...go('EE'),tap('ned'))
 probe('bar',...pressRoute(),['split','TROUSER PRESS'],...go('EE'),['use','TROUSER','ned'],...visit('ned'))
 probe('freight',['use','OIL','tess'],tap('tess'))
 probe('freight',['pair','OLIVE','OIL'],['use','OLIVE OIL','points'],tap('tess'))
 for(const [word,style] of Object.entries(pantsStyles)){
  const trip=[tap('aubergines'),['split','EGGPLANTS'],tap('onions')]
  if(style!=='SPRING ONION')trip.push(['split','SPRING ONION'])
  trip.push(...go('E'))
  if(style==='ROSE')trip.push(tap('groom'))
  if(['PLATE','OMELETTE'].includes(style)){
   trip.push(...go('E'),tap('cab'))
   if(style==='PLATE')trip.push(tap('supper'))
   else trip.push(['use','EGG','chef'],['use','ONION','chef'],tap('board'))
   trip.push(...go('WW'))
  }
  trip.push(...go('SW'),['use','PLANTS','gramophone'])
  if(style==='OLIVE')trip.push(tap('barTop'))
  trip.push(...go('EE'))
  if(['GLASS','WINE','SWINE'].includes(style))trip.push(tap('drinks'),['split','WINEGLASS'])
  if(style==='SWINE')trip.push(...go('WW'),['use','WINE','gramophone'],...go('EE'))
  trip.push(['pair',style,'PANTS'])
  for(const intro of [[],[tap('ned')]])probe('allotment',...trip,...intro,['use',word,'ned'],['split',word],['use','PANTS','ned'])
 }
 const wrongSpring=[['use','SPRING','regulator'],...go('E'),...visit('porter')]
 probe('spring',...wrongSpring,...go('W'),tap('regulator'),...go('E'),tap('porter'))
 probe('loop',...go('W'),tap('regulator'),['split','CLOCK SPRING'],...wrongSpring)
 const give=['use','PANTS','ned']
 probe('bar',tap('nell'),...pantsRoute(),...go('EE'),tap('ned'),give,tap('ned'),...go('WW'),['use','NOTE','nell'],...visit('nell'))
 probe('bar',...pantsRoute(),...go('EE'),give,...visit('ned'),...go('WW'),['use','NOTE','nell'],...visit('nell'))
 probe('bar',...pantsRoute(),['use','PANTS','nell'],['use','PANTS','gramophone'],
  ['use','PLANTS','nell'],...go('EE'),['use','PLANTS','ned'],...go('WW'),
  ['use','PLANTS','gramophone'],...go('EE'),give,['use','NOTE','ned'],...go('WW'),['use','NOTE','valet'],tap('nell'))
 probe('allotment',tap('pumpkin'),tap('tomato'),tap('grower'))
 probe('allotment',tap('tomato'),tap('grower'),tap('pumpkin'))
 probe('allotment',...visit('grower'),...visit('pumpkin'),...visit('tomato'))
 probe('allotment',tap('onions'),['split','SPRING ONION'],...go('ESW'),['use','ONION','nell'],tap('nell'))
 const breakfast=[tap('aubergines'),['split','EGGPLANTS'],tap('onions'),['split','SPRING ONION'],...go('EE'),tap('cab')]
 probe('allotment',...breakfast,['use','EGG','chef'],['use','ONION','chef'])
 probe('allotment',...breakfast,['use','EGG','chef'],['use','ONION','chef'],tap('board'),...go('WWSW'),tap('barTop'),['pair','OLIVE','OMELETTE'],...diner,['use','OLIVE OMELETTE','setting'])
 probe('allotment',...breakfast,['use','ONION','chef'],['use','EGG','chef'])
 probe('allotment',...breakfast,['use','EGG','chef'],['use','ONION','board'],tap('board'),
  ['use','OMELETTE','chef'],['use','OMELETTE','setting'])
 probe('bar',...pressRoute(),...go('EE'),tap('drinks'),['split','WINEGLASS'],...go('WNE'),tap('cab'),
  ['use','TROUSER PRESS','chef'],['split','TROUSER PRESS'],['use','PRESS','chef'],
  ['pair','PRESS','WINE'],['use','WINEPRESS','chef'],tap('chef'))
 probe('bar',...pressRoute(),['split','TROUSER PRESS'],['use','PRESS',96],tap('barTop'),
  ['use','OLIVE',96],...diner,['use','OLIVE OIL','chef'],['split','OLIVE OIL'],['use','OIL','chef'])
 probe('freight',['pair','OLIVE','OIL'],['use','OLIVE OIL','tess'],['split','OLIVE OIL'],
  ...go('NW'),tap('groom'),['pair','ROSE','OIL'],...go('ES'),['use','ROSE OIL','tess'])

 // Visit the same people before departure and after circling the station.
 for(const name of ['colour','loop']){
  probe(name,...go('S'),...visit('tess'))
  probe(name,...go('E'),...visit('projectionist'),tap('projector'),tap('projectionist'),['use','SLIDE','projector'],...(name==='colour'?[['use','DYE','projector']]:[]),...visit('projectionist'))
  probe(name,...go('WSW'),...visit('nell'),...go('EE'),...visit('ned'),...go('WS'),...visit('graves'))
 }
 for(const name of ['lighthouse','rocks']){
  probe(name,...ride,...go('W'),tap('groom'),tap('mate'))
 }
 probe('cinema',tap('projector'),tap('projectionist'))
 for(const before of [[],[tap('projectionist'),tap('projector')]]){
  probe('hotel',tap('drinks'),['split','WINEGLASS'],...go('WNE'),tap('cab'),tap('supper'),
   ['pair','GLASS','PLATE'],...go('WE'),...before,['use','GLASS PLATE','projector'],
   ...visit('projectionist'),tap('projector'),tap('projectionist'),['use','SLIDE','projector'],tap('projectionist'))
 }
 probe('lighthouse',...ride,...go('E'),...visit('projectionist'),tap('projectionist'))
 probe('lighthouse',...ride,...go('W'),tap('regulator'),...go('E'),tap('porter'))
 probe('lighthouse',...ride,...go('S'),tap('tess'))
 probe('lighthouse',...ride,...go('S'),...visit('kit'))
 probe('station',...visit('kit'))
 probe('colour',...go('W'),tap('kit'))
 probe('loop',...go('W'),tap('kit'))
 // An empty projector after a successful journey sends the train in circles again.
 probe('lighthouse',...ride,...go('E'),tap('projector'),...go('W'),...ride,tap('porter'))
 probe('hotel',...visit('bartender'))
 probe('hotel',tap('drinks'),...visit('bartender'))
}
