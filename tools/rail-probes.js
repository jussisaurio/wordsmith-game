import {checkpoint} from '../town-checkpoints.js'
import {encodePassword} from '../password.js'

const go=dirs=>[...dirs].map(dir=>['go',dir])
const tap=id=>['tap',id]
const visit=id=>[tap(id),tap(id)]
const ride=[tap('porter'),['accept']]
const diner=[...go('ENE'),tap('cab')]

export function railProbes(branch){
 const probe=(name,...actions)=>branch(name,encodePassword(checkpoint(name)),actions,true)
 probe('diner',tap('board'),['split','SPRING ONION'],...go('WWSW'),['use','ONION','nell'])
 probe('bar',tap('valet'),tap('cocktail'),['split','WINEGLASS'],...diner,
  ['use','TROUSER PRESS','chef'],['split','TROUSER PRESS'],['use','PRESS','chef'],
  ['pair','PRESS','WINE'],['use','WINEPRESS','chef'],tap('chef'))
 probe('bar',tap('valet'),['split','TROUSER PRESS'],['use','PRESS',96],tap('barTop'),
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
 // An empty projector after a successful journey sends the train in circles again.
 probe('lighthouse',...ride,...go('E'),tap('projector'),...go('W'),...ride,tap('porter'))
}
