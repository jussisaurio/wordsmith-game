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
 probe('freight',['pair','OLIVE','OIL'],['use','OLIVE OIL','points'],tap('tess'))
 const give=['use','PANTS','ned']
 probe('bar',tap('nell'),...pantsRoute(),...go('EE'),tap('ned'),give,tap('ned'),...go('WW'),['use','NOTE','nell'],...visit('nell'))
 probe('bar',...pantsRoute(),...go('EE'),give,...visit('ned'),...go('WW'),['use','NOTE','nell'],...visit('nell'))
 probe('bar',...pantsRoute(),['use','PANTS','nell'],['use','PANTS','gramophone'],
  ['use','PLANTS','nell'],...go('EE'),['use','PLANTS','ned'],...go('WW'),
  ['use','PLANTS','gramophone'],...go('EE'),give,['use','NOTE','ned'],...go('WW'),['use','NOTE','valet'],tap('nell'))
 probe('diner',tap('board'),['split','SPRING ONION'],...go('WWSW'),['use','ONION','nell'])
 probe('bar',...pressRoute(),tap('cocktail'),['split','WINEGLASS'],...diner,
  ['use','TROUSER PRESS','chef'],['split','TROUSER PRESS'],['use','PRESS','chef'],
  ['pair','PRESS','WINE'],['use','WINEPRESS','chef'],tap('chef'))
 probe('bar',...pressRoute(),['split','TROUSER PRESS'],['use','PRESS',96],tap('barTop'),
  ['use','OLIVE',96],...diner,['use','OLIVE OIL','chef'],['split','OLIVE OIL'],['use','OIL','chef'])
 probe('freight',['pair','OLIVE','OIL'],['use','OLIVE OIL','tess'],['split','OLIVE OIL'],
  ...go('NW'),tap('groom'),['pair','ROSE','OIL'],...go('ES'),['use','ROSE OIL','tess'])

 // Visit the same people before departure and after circling the station.
 for(const name of ['colour','loop']){
  probe(name,...go('S'),...visit('tess'))
  probe(name,...go('WSW'),...visit('nell'),...go('EE'),...visit('ned'),...go('WS'),...visit('graves'))
 }
 for(const name of ['lighthouse','rocks']){
  probe(name,...ride,...go('W'),tap('groom'),tap('mate'),tap('master'))
 }
 probe('lighthouse',...ride,...go('S'),tap('tess'))
 probe('lighthouse',...ride,...go('WS'),...visit('kit'))
 // An empty projector after a successful journey sends the train in circles again.
 probe('lighthouse',...ride,...go('E'),tap('projector'),...go('W'),...ride,tap('porter'))
}
