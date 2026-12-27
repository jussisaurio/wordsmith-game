import {loadSize,vessel} from './vessels.js'

// Facts belong to the whole word. Combining two spellings does not blindly
// inherit the capabilities of their parts (e.g. FIREWOOD is fuel).
const facts={
 'GLASS PLATE':{tags:['photoPlate']},'PLATE GLASS':{tags:['photoPlate']},
 SLIDE:{tags:['transparency','photoPlate']},
 PRESS:{tags:['screwPress']},WINEPRESS:{tags:['screwPress']},
 ROSE:{extract:{tool:'screwPress',product:'DYE'},tags:['pigmented']},
 'ROSE WINE':{tags:['pigmented']},'ROSE OIL':{tags:['pigmented']},
 DYE:{tags:['pigmented','tint']},
 OLIVE:{extract:{tool:'screwPress',product:'OIL'}},
 OIL:{tags:['lubricant']},'OLIVE OIL':{tags:['lubricant']},
 SPRING:{tags:['spring']},
 'CLOCK SPRING':{tags:['spring','mainspring']},
 CLOAK:{tags:['outerwear']},
 'BUTTER CRACKER':{tags:['food']},
 'WATER CRACKER':{tags:['food']},
 'HONEY CRACKER':{tags:['food', 'fragrant']},
 'TEA CRACKER':{tags:['food']},
 'HONEY BUTTER':{tags:['food', 'fragrant']},
 'HONEY BUTTER CRACKER':{tags:['food', 'fragrant']},
 'BUTTER TEA':{tags:['food']},
 'HONEY TEA':{tags:['food', 'fragrant']},
 'FLOWER TEA':{tags:['food']},
 'ROCK TEA':{tags:['food']},
 'HONEY WATER':{tags:['food', 'fragrant']},
 'HONEYCOMB CAKE':{tags:['dessert']},
 'CAKE BAR':{tags:['dessert']},
 'FIRECRACKER FLOWER':{tags:['bloom']},
 'TEA FLOWER':{tags:['bloom']},
 'CAKE PAN':{tags:['bakeware']},
 'FIRE BOWL':{tags:['ignition']},
 'FIRE PAN':{tags:['ignition']},
 'WOOD FIRE':{tags:['fuel', 'ignition']},
 'WATER BAR':{tags:['obstacle']},
 CRACKER:{tags:['food']},
 BUTTER:{tags:['food']},
 CAKE:{size:4,portable:false,tags:['dessert','tiered']},
 CUPCAKE:{tags:['dessert']},
 PANCAKE:{tags:['dessert']},
 'HONEY CAKE':{tags:['dessert','fragrant']},
 'ROCK CAKE':{tags:['dessert']},
 TEACAKE:{tags:['dessert']},
 BARBED:{tags:['obstacle']},
 FLOWERBED:{tags:['bloom']},
 HONEY:{tags:['fragrant']},
 HONEYCOMB:{tags:['fragrant']},
 HONEYFLOWER:{tags:['bloom','fragrant']},
 FLOWER:{tags:['bloom']},
 BUTTERCUP:{tags:['bloom']},
 BUTTERFLOWER:{tags:['bloom']},
 CUPFLOWER:{tags:['bloom']},
 'FIRE-WHEEL':{tags:['bloom']},
 'BUTTERFLY FLOWER':{tags:['bloom']},
 'WATER BUTTERCUP':{tags:['bloom']},
 WOOD:{tags:['fuel']},
 FIREWOOD:{tags:['fuel']},
 FIRE:{tags:['ignition']},
 BOWL:{tags:['bakeware']},
 PAN:{tags:['bakeware']},
 WHEELBARROW:{capacity:4,tags:['cart']},
 BATTER:{size:2},
 FLOUR:{size:1}
}

const spelling=word=>typeof word==='string'?word.trim().toUpperCase():''

// Room-specific additions can describe a new tool without modifying how
// containment works or adding a list of supported tool/material pairs.
export function createCatalog(overrides={}){
 const entries=new Map(Object.entries(facts))
 for(const [name,extra] of Object.entries(overrides)){
  const key=spelling(name)
  entries.set(key,{...entries.get(key),...extra})
 }
 const cache=new Map()
 function props(word){
  const key=spelling(word)
  if(!cache.has(key)){
   const spec=entries.get(key)
   cache.set(key,Object.freeze({
    extract:spec?.extract,
    size:spec?.size??loadSize(key)??Infinity,
    capacity:spec?.capacity??vessel(key)?.capacity??0,
    tags:Object.freeze([...(spec?.tags??[])]),
    portable:spec?.portable??true
   }))
  }
  return cache.get(key)
 }
 const has=(word,tag)=>props(word).tags.includes(tag)
 const fits=(container,material)=>props(container).capacity>=props(material).size
 const desserts=Object.freeze([...entries.keys()].filter(w=>has(w,'dessert')&&props(w).portable))
 return {props,has,fits,desserts}
}

export const {props,has,fits,desserts}=createCatalog()
