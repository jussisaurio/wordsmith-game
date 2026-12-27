import {checkpoint} from '../town-checkpoints.js'
import {TownSession} from '../town-interactions.js'
import {encodePassword} from '../password.js'
import {replies} from '../town-lines.js'
import {at} from '../town-map.js'

const go=dirs=>[...dirs].map(d=>['go',d])
const tap=id=>['tap',id]
const use=(word,id,choice)=>choice?['use',word,id,choice]:['use',word,id]
const split=word=>['split',word]
const join=(a,b)=>['pair',a,b,'Join']

export function villageProbes(branch){
 const probe=(name,state)=>{
  const code=encodePassword(state)
  return (...actions)=>branch(name,code,actions,true)
 }
 const start=probe('start',new TownSession().state)
 const bakery=probe('bakery',checkpoint('bakery'))
 const quay=probe('quay',checkpoint('quay'))
 const wheel=[tap('WHEELBARROW'),split('WHEELBARROW')]
 const fire=[tap('FIRECRACKER'),split('FIRECRACKER')]
 const flower=[tap('FLOWERBED'),split('FLOWERBED')]
 start(...wheel,use('WHEEL','axle'),tap('miller'),tap('axle'),tap('miller'))
 start(...wheel,...go('E'),tap('skipper'),...fire,...go('W'),join('FIRE','WHEEL'),use('FIRE-WHEEL','miller'),split('FIRE-WHEEL'),...go('W'),use('FIRE','gardener'))
 start(...go('W'),tap('BUTTERFLY'),...go('SE'),...flower,...go('E'),use('BUTTERFLY','baker'),use('FLOWER','baker'),join('BUTTERFLY','FLOWER'),...go('WNW'),use('BUTTERFLY FLOWER','gardener'))
 start(...go('W'),tap('BUTTERFLY'),split('BUTTERFLY'),...go('S'),use('BUTTER','bed'),['wait',3],tap('keeper'))
 bakery(...go('WW'),['wait',10],tap('keeper'),tap('HONEYCOMB'),split('HONEYCOMB'),...go('N'),tap('FLOWER'),tap('gardener'),use('COMB','gardener'),use('HONEY','gardener'),...go('EE'),tap('skipper'),tap('skipper'),use('COMB','mate'),use('HONEY','mate'),...go('E'),tap('skipper'),tap('pip'),tap('pip'),use('COMB','groom'),use('FLOWER','pip'),use('WHEELBARROW','pip'))
 bakery(...go('WW'),tap('TEACUP'),split('TEACUP'),join('BUTTER','CUP'),...go('EENE'),use('BUTTERCUP','pip'))
 bakery(...go('WW'),tap('PAN'),join('BED','PAN'),use('BEDPAN','keeper'),...go('EE'),use('BEDPAN','baker'),...go('NE'),use('BEDPAN','pip'))
 bakery(...go('WWN'),tap('ROCK'),join('BED','ROCK'),...go('S'),use('BEDROCK','keeper'))
 bakery(join('WATER','BED'),...go('WW'),use('WATER BED','keeper'),...go('EEN'),use('WATER BED','skipper'))
 const bar=[split('WHEELBARROW'),split('BARROW')]
 bakery(...bar,join('BAR','FLY'),...go('WW'),use('BAR FLY','keeper'),...go('EEN'),use('BAR FLY','skipper'),use('ROW','skipper'))
 bakery(...go('N'),...fire,join('FIRE','WATER'),...go('S'),use('FIREWATER','baker'),...go('WW'),use('FIREWATER','keeper'),...go('EEN'),use('FIREWATER','skipper'),...go('E'),use('FIREWATER','groom'))
 quay(use('WHEELBARROW',at(5,5)),tap('skipper'),...go('S'),tap('baker'))

 // Collect the extra ingredient before baking, then cross with a small dessert.
 const bake=[use('FLOUR','counter'),use('BUTTER','counter'),tap('counter'),use('BOWL','oven'),...go('N'),tap('WOOD'),...fire,...go('S'),use('WOOD','oven'),use('FIRE','oven'),['wait',4]]
 const tea=[...go('WW'),tap('TEACUP'),split('TEACUP'),...go('EE')]
 const pan=[...go('WW'),tap('PAN'),...go('EE')]
 const honey=[...go('WW'),tap('HONEYCOMB'),...go('EE')]
 for(const [prep,word,dessert,choice] of [
  [tea,'CUP','CUPCAKE'],[tea,'TEA','TEACAKE'],[pan,'PAN','PANCAKE'],
  [[...go('WWN'),tap('ROCK'),...go('SEE')],'ROCK','ROCK CAKE'],
  [bar,'BAR','CAKE BAR'],[pan,'PAN','CAKE PAN','Join#1'],
  [honey,'HONEYCOMB','HONEYCOMB CAKE'],[[...honey,split('HONEYCOMB')],'HONEY','HONEY CAKE']
 ]){
  const show=id=>replies[id][dessert]?[use(dessert,id)]:[]
  bakery(...prep,...bake,use(word,'output',choice),...show('baker'),...go('N'),...show('mate'),...go('E'),...show('groom'),use(dessert,'pip'))
 }
}
