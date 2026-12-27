// Inputs are player operations. No teleportation, item injection or stage flags.
// A baseline is also a source of reachable intermediate states for mutations.
export function pantsRoute(){
 return [
  ['go','E'],['go','N'],['go','W'],['tap','aubergines'],['split','EGGPLANTS'],
  ['use','EGG','aubergines'],['go','E'],['go','S'],['go','W'],
  ['use','PLANTS','gramophone']
 ]
}

export function pressRoute(){
 return [
  ...pantsRoute(),['go','E'],['go','E'],['use','PANTS','ned'],
  ['go','W'],['go','W'],['use','NOTE','valet']
 ]
}

export function cloakRoute(){
 return [
  ...pressRoute(),['split','TROUSER PRESS'],['go','E'],['go','E'],
  ['use','TROUSER','ned'],['go','W'],['go','W']
 ]
}

export function cinemaRoute(){
 return [
  ['go','W'],['go','S'],['go','W'],['tap','studio'],['tap','lightTable'],
  ['tap','groom'],['go','S'],['go','W'],...cloakRoute(),['use','CLOAK','gramophone'],
  ['use','PRESS',96],['use','ROSE',96],['go','E'],['go','N'],
  ['go','E'],['go','E'],['use','DYE','projector']
 ]
}

export function routeFor(index,{collectExtras=true}={}){
 const path=[]
 const add=(...args)=>path.push(args)
 const go=(...directions)=>directions.forEach(d=>add('go',d))
 const tap=n=>add('tap',n), split=w=>add('split',w)
 const use=(w,n)=>add('use',w,n),join=(a,b)=>add('pair',a,b,'Join')
 const stream=index%2===1, scent=Math.floor(index/2)%3
 const dessert=[null,'PAN','CUP','TEA','ROCK'][Math.floor(index/6)%5]
 tap('WHEELBARROW');split('WHEELBARROW')
 if(stream){
  go('S');tap('spring');go('N');join('WATER','WHEEL');use('WATERWHEEL','axle')
 }else{
  go('W');tap('BUTTERFLY');split('BUTTERFLY');go('E')
  join('FLY','WHEEL');use('FLYWHEEL','axle');tap('axle')
 }
 add('wait',7);tap('chute');add('detach','axle')
 split(stream?'WATERWHEEL':'FLYWHEEL')
 if(!dessert)join('WHEEL','BARROW')
 go('W')
 if(stream){tap('BUTTERFLY');split('BUTTERFLY')}
 if(collectExtras||dessert==='ROCK')tap('ROCK')
 go('S')
 if(collectExtras||dessert==='PAN')tap('PAN')
 if(collectExtras||dessert==='TEA'||dessert==='CUP'){tap('TEACUP');split('TEACUP')}
 go('E');tap('FLOWERBED');split('FLOWERBED')
 if(!stream)tap('spring')
 go('N','W');use('FLOWER','hive');tap('hive')
 const lure=['HONEYCOMB','HONEY','HONEYFLOWER'][scent]
 if(scent)split('HONEYCOMB')
 if(scent===2){tap('FLOWER');join('HONEY','FLOWER')}
 go('S');use(lure,'bed')
 go('E','E')
 const [a,b]=stream?['BUTTER','FLOUR']:['FLOUR','BUTTER']
 use(a,'counter');use(b,'counter');tap('counter');use('BOWL','oven')
 go('N');tap('WOOD');tap('FIRECRACKER');split('FIRECRACKER');go('S')
 for(const part of stream?['FIRE','WOOD']:['WOOD','FIRE'])use(part,'oven')
 add('wait',4);use(dessert||'WHEELBARROW','output')
 go('N');go('E')
 if(dessert){
  const snack={PAN:'PANCAKE',CUP:'CUPCAKE',TEA:'TEACAKE',ROCK:'ROCK CAKE'}[dessert]
  use(snack,'pip');split(snack)
 }
 tap('table')
 return path
}
