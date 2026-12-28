import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {veniceWord,veniceActor} from './venice-items.js'
import {venicePerson} from './venice-people.js'
import {wordActors,combinations,lex,modifiers,isObject,parse} from './venice-words.js'
import {auditVeniceWords} from './tools/venice-audit.js'
import {possibleJoins} from './word-joins.js'

globalThis.OffscreenCanvas=createCanvas
const c=createCanvas(32,32).getContext('2d')
function icon(word,cargo){
 c.clearRect(0,0,32,32)
 veniceWord(c,word,0,cargo)
 const pixels=c.getImageData(0,0,32,32).data
 let ink=0
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]>80)ink++
 assert.ok(ink>=16,word+' has no legible icon')
 return pixels
}
function different(a,b){
 const left=icon(a),right=icon(b)
 let changed=0
 for(let i=0;i<left.length;i+=4){
  let delta=0
  for(let j=0;j<4;j++)delta+=Math.abs(left[i+j]-right[i+j])
  if(delta>=100)changed++
 }
 assert.ok(changed>=50,a+' vs '+b+' changed only '+changed+' pixels')
}
test('new nouns and adjective transformations read in a still at actual slot size',()=>{
 const {words}=auditVeniceWords()
 const bases=[...words].filter(w=>!parse(w).traits.length)
 for(const word of bases){
  icon(word)
  if(!isObject(word))continue
  for(const adj of modifiers){
   const variant=lex.join(adj,word)
   if(variant)different(variant,word)
  }
 }
 different('SUITCASE','CASE')
 different('SUPERGLUE','GLUE')
 different('SUPERGLUE','SUPER')
 different('SUPER QUICK','QUICK')
 different('SUPER QUICK ALBA','QUICK ALBA')
 for(const [word,{host,creature}] of combinations){
  different(word,host)
  different(word,creature)
 }
})
test('concrete words can play different grammatical roles',()=>{
 assert.deepEqual(possibleJoins('GIANT','GOLD',lex.join),['GIANT GOLD','GOLD GIANT'])
 assert.equal(lex.join('MINIATURE','GIANT'),'MINIATURE GIANT')
 assert.equal(lex.join('HIGH','LOW'),undefined)
 assert.equal(lex.join('GOLD','FISH'),'GOLDFISH')
 assert.equal(lex.join('GOLDFISH','BOTTLE'),'GOLDFISH BOTTLE')
})

test('lighthouse pastry, shoes and the prize retain distinct silhouettes when split',()=>{
 for(const word of ['PIE','DISH'])different('PIE DISH',word)
 different('HIGH HEELS','HEELS')
 different('LOW HEELS','HEELS')
 different('GIANT PLASTIC TROPHY','PLASTIC TROPHY')
 different('PLASTIC TROPHY','TROPHY')
 different('PLASTIC TROPHY','PLASTIC')
 different('PLASTIC TROPHY','SILVER TROPHY')
 different('PLASTIC TROPHY','GOLD TROPHY')
})
test('the prize separates into reusable words and an object takes only one finish',()=>{
 assert.deepEqual(lex.split('GIANT PLASTIC TROPHY'),['GIANT','PLASTIC TROPHY'])
 assert.deepEqual(lex.split('PLASTIC TROPHY'),['PLASTIC','TROPHY'])
 assert.deepEqual(possibleJoins('GIANT','PLASTIC',lex.join),['GIANT PLASTIC','PLASTIC GIANT'])
 assert.equal(lex.join('PLASTIC','BOTTLE'),'PLASTIC BOTTLE')
 for(const finish of ['SILVER','GOLD']){
  assert.equal(lex.join('PLASTIC','HIGH '+finish+' HEELS'),undefined)
  assert.equal(lex.join(finish,'GIANT PLASTIC TROPHY'),undefined)
 }
})
test('passenger and pastry appear independently, including on cached finishes',()=>{
 for(const word of ['BOTTLE','GIANT BOTTLE','GOLD BOTTLE','PLASTIC BOTTLE']){
  const states=[{}, {pieLoaded:true}, {linaAboard:true}, {pieLoaded:true,linaAboard:true}]
  const frames=states.map(cargo=>icon(word,cargo))
  for(let i=1;i<frames.length;i++)for(let j=0;j<i;j++)assert.notDeepEqual(frames[i],frames[j])
  assert.deepEqual(icon(word),frames[0])
 }
})

test('the twins share their keeper uniform and have different faces',()=>{
 function portrait(id){
  c.clearRect(0,0,32,32)
  venicePerson(c,id,0)
  return c.getImageData(0,0,32,32).data
 }
 const a=portrait('lina'),b=portrait('keeper')
 let shared=0,different=0
 for(let i=0;i<a.length;i+=4){
  if(!a[i+3]&&!b[i+3])continue
  if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])shared++
  else different++
 }
 assert.ok(shared>different&&different>40)
})

test('living HIGH sprites share an animated ember and smoke',()=>{
 for(const noun of ['ALBA','IDA','FISH','GOLDFISH','GIANT','WALRUS','PELICAN','BEETLE']){
  const word=lex.join('HIGH',noun)
  const frame=icon(word)
  assert.ok(frame.some((n,i)=>i%4===0&&n===237&&frame[i+1]===231&&frame[i+2]===255),word)
  different(word,noun)
 }
})

test('material finishes preserve the native actor silhouette and baseline',()=>{
 const mask=rgba=>rgba.filter((_,i)=>i%4===3)
 for(const [noun,id] of Object.entries(wordActors)){
  for(const speaking of [false,true]){
   c.clearRect(0,0,32,32)
   venicePerson(c,id,0,speaking)
   const native=mask(c.getImageData(0,0,32,32).data)
   for(const finish of ['','SILVER ','PLASTIC ']){
    c.clearRect(0,0,32,32)
    veniceActor(c,finish+noun,0,speaking)
    assert.deepEqual(mask(c.getImageData(0,0,32,32).data),native,finish+noun)
   }
  }
 }
})
