import {guideMarkdown} from './solution-guide.js'
// Markdown audit of the shipped town. Spellings, supply, transfers and roles
// are live probes. Visual descriptions and design observations are editorial.
import {createCanvas} from '@napi-rs/canvas'
import {pathToFileURL} from 'node:url'
import {townSupply} from './word-fuzz.js'
import {contains,join,splits} from '../engine.js'
import {props} from '../town-catalog.js'
import {drawWord} from '../town-art.js'
import {start,splitParts,pairOutcomes,worldOutcomes} from '../town-engine.js'
import {pack,square} from '../town-world.js'
import {engages,fitsAxle} from '../mill-power.js'
import {fixtures} from '../town-rules.js'
import {talk,isSpeaker} from '../town-lines.js'
import {sites} from '../town-map.js'

const visuals={
 'BAR FLY':'Tipsy patron hiccups foam. Wedding callback if BEDPAN was never made.',
 BARBED:'Barbed wire fence. Portable once picked up.',
 BARROW:'Blinking pig. Cannot carry a load.',
 BEDPAN:'Green fumes. Wedding callback takes priority over BAR FLY.',
 BEDROCK:'Dusty stone mattress.',
 BUTTERCUP:'Yellow flower with pollen. Cannot hold liquid.',
 BUTTERFLOWER:'Pollen. Same lure as BUTTERCUP.',
 BUTTERFLY:'Flutters and trails sparks. Does not lure bees.',
 'BUTTERFLY FLOWER':'Flowers and pollen. No flying insect.',
 CUPCAKE:'Frosted cake. No usable cup.',
 CUPFLOWER:'Flower with pollen. Cannot hold liquid.',
 'FIRE-WHEEL':'Fiery flower with pollen. Neither a rotor nor an igniter.',
 FIREFLY:'Flashing halo, no ignition.',
 FIREWATER:'Sparking liquor bottle, no ignition.',
 FIRECRACKER:'Red paper firecracker with a fuse. Splits into the only FIRE and an edible CRACKER.',
 FIREWOOD:'Uses the only FIRE. Split again to light the oven.',
 FLOWERBED:'Pollen draws the swarm.',
 FLYWHEEL:'Heavy rim. Manually cranked.',
 'HONEY CAKE':'Gold glints. Pip says it is too small.',
 HONEYCOMB:'Gold glints. Rejoining does not summon bees.',
 HONEYFLOWER:'Gold pollen. Both lure types.',
 PANCAKE:'Steaming stack. Cannot hold batter.',
 'ROCK CAKE':'Rocky pastry on a plate.',
 TEACAKE:'Steaming pastry.',
 TEACUP:'Empty porcelain. Storing TEA in CUP shows loose leaves.',
 'WATER BED':'Bobs and splashes.',
 'WATER BUTTERCUP':'Pollen and ripples.',
 WATERWHEEL:'Sprays water. Stream drives it automatically.',
 WHEELBARROW:'Wheeled cart. The pig disappears.'
}
const why={
 BATTERCAKE:'Baking consumes the only BATTER to create CAKE.',
 'PANCAKE BATTER':'PANCAKE already uses CAKE, which consumed the only BATTER.'
}
function render(word){
 const c=createCanvas(32,32).getContext('2d')
 const ok=drawWord(c,word,.3)
 return !!ok&&c.getImageData(0,0,32,32).data.some((v,i)=>i%4===3&&v)
}
function physical(word){
 const {portable,capacity,size,tags}=props(word)
 return [portable?'Portable':'Heavy',Number.isFinite(size)?'size '+size:'no fit',capacity?'holds ≤'+capacity:null,...tags].filter(Boolean).join(', ')
}
function use(word){
 const {tags,capacity}=props(word)
 const roles=[]
 if(tags.includes('obstacle'))roles.push('Blocks walking until picked up')
 if(tags.includes(fixtures.hive.lure))roles.push('Lures bees')
 if(tags.includes(fixtures.bed.lure))roles.push('Wakes mate by scent')
 else if(fixtures.bed.sniff.some(tag=>tags.includes(tag)))roles.push('Mate sniffs and keeps sleeping')
 if(tags.includes('dessert'))roles.push(tags.includes(fixtures.table.receive)?'Completes delivery':'Carries CAKE until split')
 if(tags.includes('cart'))roles.push('Tows CAKE')
 if(tags.includes('fuel'))roles.push('Fuels oven')
 if(fitsAxle(word))roles.push(engages(word)?'Powers mill':'Spins freely')
 if(capacity)roles.push(tags.includes('bakeware')?'Mixes and bakes':'Holds a load, cannot bake')
 const s=start()
 const people=[...new Set(Object.values(sites).flatMap(Object.keys))].filter(isSpeaker)
 const replies=people.filter(id=>talk(s,id,word).lines[0]!==talk(s,id).lines[0]).map(id=>talk(s,id).speaker)
 if(replies.length)roles.push('Reactions from '+replies.join(', '))
 return roles.join('. ')||'Wordplay and animation only'
}
// Propose each join in isolation too. A heavy operand must stay on the ground.
function alternatives(left,right,result){
 const s=start(undefined,{})
 const heavy=[left,right].find(w=>!props(w).portable)
 const held=left===heavy?right:left
 const n=s.pos
 const moves=[[held,pack],[left===held?right:left,heavy?square(s.room,n):pack]]
 if(!s.world.apply(moves))throw Error('Cannot stage '+result)
 const actions=heavy?worldOutcomes(s,n,held):pairOutcomes(s,left,right)
 if(!actions.some(a=>a.verb==='Join'&&a.word===result))throw Error('Join not offered for '+result)
 return actions.filter(a=>a.verb!=='Join').map(a=>a.label||a.verb)
}
export function auditCombinations(supply=townSupply()){
 const {states,capped,words,pairs}=supply
 if(capped)throw Error('Town search truncated')
 const accepted=[...pairs.values()].filter(p=>p.result)
 const seen=new Set(),rows=[],blocked=[]
 for(const {left,right,result} of accepted){
  const key=[left,right].sort().concat(result).join('|')
  if(seen.has(key))continue
  seen.add(key)
  const [a,b]=join(left,right)===result?[left,right]:[right,left]
  const parts=splitParts(result)
  const reverse=pairs.get(b+'|'+a)?.result
  const aliases=['',' ','-'].map(sep=>a+sep+b).filter(w=>w!==result&&contains(w))
  const other=splits(result).filter(p=>p.join('|')!==parts?.join('|'))
  const extra=alternatives(a,b,result)
  rows.push({result,left:a,right:b,join:a+' + '+b,split:parts?.join(' + ')||'None',
   physical:physical(result),gameplay:use(result),screen:render(result)?visuals[result]||'Sprite present':'Missing sprite',
   reverse,aliases,other,extra})
 }
 for(const a of words)for(const b of words){
  const result=join(a,b)
  if(result&&!pairs.has(a+'|'+b))blocked.push({left:a,right:b,result,reason:why[result]||'No simultaneous supply state'})
 }
 rows.sort((a,b)=>a.result.localeCompare(b.result,'en'))
 return {states,words,orderedPairs:pairs.size,accepted:accepted.length,rows,blocked}
}
export function markdown({states,words,orderedPairs,accepted,rows,blocked}){
 const num=n=>n.toLocaleString('en-US')
 const out=[
 '# Town solutions and word combinations','',
 ...guideMarkdown,'## All word joins','',
 '**'+rows.length+' joins** from '+words.length+' available words. The search explored '+num(states)+' supply states, checked '+num(orderedPairs)+' ordered pairs and accepted '+accepted+' directions. It completed without hitting the state limit.','',
 'Each row groups the two input orders when they yield the same result. Join uses dictionary order. Split shows what holding the unloaded word actually returns. A loaded vessel empties first.','',
 'Size is the minimum vessel capacity. “No fit” means the item cannot go inside another vessel. Each vessel holds one item. All five small cakes let you transport the original cake. Pip needs the three-tier CAKE itself, which drops nearby when you split one.','',
 '| Result | Join | Split | Physical properties | Gameplay | On screen |',
 '|---|---|---|---|---|---|',
 ...rows.map(r=>'| '+[r.result,r.join,r.split,r.physical,r.gameplay,r.screen].join(' | ')+' |'),
 '','## Order, ambiguity and transfers','']
 const exceptions=rows.filter(r=>r.reverse!==r.result||r.aliases.length||r.other.length||r.split!==r.join)
 if(!exceptions.length)out.push('Every join also works in reverse spelling order through the town resolver. All split back to their two inputs. There are no additional dictionary splits or suppressed spacing variants for these pairs.')
 for(const r of exceptions)out.push('- '+r.join+' reverses to '+(r.reverse||'nothing')+'. Other spellings include '+(r.aliases.join(', ')||'none')+'. Other splits include '+(r.other.map(p=>p.join(' + ')).join(', ')||'none')+'.')
 out.push('','The following inputs can produce different physical outcomes when paired. Putting an item in a vessel preserves both original items.','')
 for(const r of rows.filter(r=>r.extra.length))out.push('- '+r.join+' can yield '+r.result+' or '+r.extra.join(' or ')+'.')
 out.push('','## Valid spellings whose inputs cannot coexist','',
 '| Result | Join | Supply conflict |','|---|---|---|',...blocked.map(r=>'| '+r.result+' | '+r.left+' + '+r.right+' | '+r.reason+' |'),
 '','## Scope and verification','',
 'The supply search starts with the shipped objects. It allows each mill batch once, mixing FLOUR and BUTTER in bakeware, and baking BATTER with heat. These transformations change which words coexist. They are separate from dictionary joins. Geography, access to guarded objects and the timing of events are outside the search.','',
 'Each listed join also passed a separate action preview with the two empty inputs in isolation. For CAKE the other word was offered to the cake on the ground. A canvas probe checked whether each result drew pixels. Screen descriptions are editorial observations. Character reactions compare the first ordinary line with the first line for the offered word.','',
 'Regenerate with `npm run audit:combinations`.','')
 return out.join('\n')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)process.stdout.write(markdown(auditCombinations()))
