// Exhaust the small spelling state space rather than sampling random strings.
// Each witness consumes particular tile occurrences. Geography, conversations
// and carrying constraints belong to the separate player-action fuzzer.
import {existsSync, readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {contains, join, splits} from '../engine.js'
import {combination, splitParts, possibleJoins, start, pair, pairOutcomes, interact, worldOutcomes} from '../town-engine.js'
import {pack,square} from '../town-world.js'
import {townSources as sources} from '../town-map.js'
import {mill, mixtures, kitchen, fixtures} from '../town-rules.js'
import {has} from '../town-catalog.js'
import {engages} from '../mill-power.js'

const defaultLists=['/usr/share/dict/web2','/usr/share/dict/web2a']
const normalize=s=>s.trim().replace(/\s+/g,' ').toUpperCase()
const spelling=/^[A-Z]+(?:[ -][A-Z]+)*$/

function evidence(paths){
 const entries=new Map()
 for(const path of paths){
  for(const line of readFileSync(path,'utf8').split('\n')){
   const word=normalize(line)
   if(spelling.test(word)&&!entries.has(word))entries.set(word,path)
  }
 }
 return entries
}

// Enumerate non-spelling transformations separately. For instance, CAKE is
// never added to an inventory that still contains the original BATTER.
function processes({tiles,milled},visit){
 const tool=tag=>tiles.find(word=>has(word,tag))
 if(!milled){
  const rotor=tiles.find(engages)
  if(rotor)visit([], [mill.product], 'mill', [rotor])
 }
 for(const rule of mixtures){
  const vessel=tool(rule.vessel)
  if(vessel&&rule.inputs.every(word=>tiles.includes(word)))visit(rule.inputs,[rule.product],'mix',[vessel])
 }
 const gear=[kitchen.cookware,...fixtures.oven.ports].map(tool)
 if(tiles.includes(kitchen.input)&&gear.every(Boolean))visit([kitchen.input],[kitchen.product],'bake',gear)
}

function search(start,town,limit){
 const root={tiles:[...start].sort(),milled:false}
 const key=node=>Number(node.milled)+'|'+node.tiles.join('|')
 const seen=new Set([key(root)]),queue=[root]
 const parts=new Map(),pairs=new Map(),words=new Set()
 let capped=false
 for(const node of queue){
  const {tiles}=node
  function visit(from,to,action,using){
   const next=tiles.slice()
   for(const word of from){
    const i=next.indexOf(word)
    if(i===-1)return
    next.splice(i,1)
   }
   next.push(...to)
   const state={tiles:next.sort(),milled:node.milled||action==='mill'}
   const id=key(state)
   if(seen.has(id))return
   if(queue.length>=limit){capped=true;return}
   seen.add(id)
   queue.push({...state,parent:node,step:{action,from,to,...(using?{using}:{})}})
  }
  if(town)processes(node,visit)
  for(const [i,left] of tiles.entries()){
   if(i&&tiles[i-1]===left)continue
   words.add(left)
   if(!parts.has(left))parts.set(left,splitParts(left))
   if(parts.get(left))visit([left],parts.get(left),'split')
   for(const [j,right] of tiles.entries()){
    if(i===j||j&&tiles[j-1]===right&&j-1!==i)continue
    const id=left+'|'+right
    if(!pairs.has(id))pairs.set(id,{left,right,result:combination(left,right),results:possibleJoins(left,right),node})
    for(const result of pairs.get(id).results)visit([left,right],[result],'join')
   }
  }
 }
 return {states:seen.size,capped,words:[...words].sort(),pairs}
}

// Canonicalize reversible spelling edits to a bag of unsplittable words.
// Distinct leaves let each spelling use a bit set of ingredients. A pair is
// possible iff its two sets are disjoint in some production phase. A repeated
// leaf or a spelling that changes the leaf bag needs the full inventory BFS.
function leaves(word){
 const parts=splitParts(word)
 return parts?parts.flatMap(leaves):[word]
}
function transition(node,action,from,to,using){
 const tiles=node.tiles.slice()
 for(const word of from){
  const i=tiles.indexOf(word)
  if(i<0)throw Error('Missing witness input '+word)
  tiles.splice(i,1)
 }
 return {tiles:tiles.concat(to).sort(),milled:node.milled||action==='mill',parent:node,
  step:{action,from,to,...(using?{using}:{})}}
}
function unpack(node){
 for(const w of node.tiles){
  const parts=splitParts(w)
  if(parts)return unpack(transition(node,'split',[w],parts))
 }
 return node
}
function assemble(node,words){
 for(const word of words){
  const parts=splitParts(word)
  if(parts)node=transition(assemble(node,parts),'join',parts,[word])
 }
 return node
}
// Partition by the first remaining leaf. Different spellings on the same
// subset count as distinct inventories, different assembly orders do not.
function inventoryCount(terms,mask){
 const byBit=new Map(),memo=new Map([[0n,1]])
 for(const term of terms){
  const low=term.mask&-term.mask
  if(!byBit.has(low))byBit.set(low,[])
  byBit.get(low).push(term.mask)
 }
 function count(rest){
  if(memo.has(rest))return memo.get(rest)
  let total=0
  for(const m of byBit.get(rest&-rest)){
   if((rest&m)===m)total+=count(rest^m)
  }
  if(!Number.isSafeInteger(total))throw Error('Inventory count exceeds safe integer range')
  memo.set(rest,total)
  return total
 }
 return count(mask)
}
// Find one feasible simultaneous set of reusable tools. Tools may serve
// multiple ports. No two different tools can spend the same ingredient.
function toolsFor(terms,predicates,used,chosen=[]){
 if(!predicates.length)return chosen
 const [need,...rest]=predicates
 if(chosen.some(need))return toolsFor(terms,rest,used,chosen)
 for(const {word,mask} of terms){
  if(used&mask||!need(word))continue
  const proof=toolsFor(terms,rest,used|mask,[...chosen,word])
  if(proof)return proof
 }
}
function compressed(start,limit){
 const root=unpack({tiles:[...start].sort(),milled:false})
 const phases=new Map(),pairs=new Map(),words=new Set()
 const enqueue=node=>phases.set(Number(node.milled)+'|'+node.tiles.join('|'),node)
 enqueue(root)
 let states=0
 for(const phase of phases.values()){
  const bits=new Map(phase.tiles.map((w,i)=>[w,1n<<BigInt(i)]))
  if(bits.size!==phase.tiles.length)return
  const terms=phase.tiles.map(word=>({word,mask:bits.get(word)}))
  const present=new Map(bits)
  for(const a of terms){
   words.add(a.word)
   if(words.size>limit)return
   for(const b of terms){
    if(a.mask&b.mask)continue
    for(const [left,right] of [[a.word,b.word],[b.word,a.word]]){
     const key=left+'|'+right
     if(!pairs.has(key)){
      const results=possibleJoins(left,right)
      pairs.set(key,{left,right,result:combination(left,right),results,node:assemble(phase,[left,right])})
     }
     for(const word of pairs.get(key).results){
      const mask=a.mask|b.mask
      if(present.has(word)){
       if(present.get(word)!==mask)return
       continue
      }
      const parts=leaves(word).sort()
      const inputs=phase.tiles.filter(w=>bits.get(w)&mask)
      if(parts.join('|')!==inputs.join('|'))return
      present.set(word,mask)
      terms.push({word,mask})
     }
    }
   }
  }
  states+=inventoryCount(terms,(1n<<BigInt(bits.size))-1n)
  function produce(action,from,to,requirements){
   if(!from.every(w=>present.has(w)))return
   let used=0n
   for(const word of from){
    if(used&present.get(word))return
    used|=present.get(word)
   }
   const using=toolsFor(terms,requirements,used)
   if(!using)return
   const ready=assemble(phase,[...from,...using])
   enqueue(unpack(transition(ready,action,from,[to],using)))
  }
  const tag=t=>w=>has(w,t)
  if(!phase.milled)produce('mill',[],mill.product,[engages])
  for(const rule of mixtures)produce('mix',rule.inputs,rule.product,[tag(rule.vessel)])
  produce('bake',[kitchen.input],kitchen.product,[kitchen.cookware,...fixtures.oven.ports].map(tag))
 }
 return {states,capped:false,words:[...words].sort(),pairs}
}

// Pair-level evidence for the design audit. Reuse the same town search as
// runWordFuzz, without loading external spelling lists or serializing paths.
export function townSupply(limit=30000,layout=sources){
 const start=Object.values(layout).flatMap(Object.values)
 return compressed(start,limit)??search(start,true,limit)
}

function witness(node){
 const path=[]
 for(;node.parent;node=node.parent)path.push(node.step)
 return path.reverse()
}

// Town items remember their construction tree. The same spelling may
// legitimately split two ways. Check the actual committed instance.
function townParts(left,right,result){
 const s=start(undefined,{})
 const [a,b]=s.world.catalog.props(left).portable?[left,right]:[right,left]
 const ground=!s.world.catalog.props(b).portable
 if(!s.world.apply([[a,pack],[b,ground?square(s.room,s.pos):pack]]))return
 const choices=ground?worldOutcomes(s,s.pos,a):pairOutcomes(s,a,b)
 const choice=choices.find(o=>o.verb==='Join'&&o.word===result)
 if(!choice)return
 if(ground)interact(s,s.pos,choice.key,a)
 else pair(s,a,b,choice.key)
 const item=s.world.all().find(it=>it.word===result)
 return item&&splitParts(item)
}

function roundTrip(left,right,result,town){
 const parts=town?townParts(left,right,result):splitParts(result)
 if(!parts||![left+'|'+right,right+'|'+left].includes(parts.join('|'))){
  return {left,right,result,actualSplit:parts??null,possibleSplits:splits(result)}
 }
}

// Optional broad scan has no level-reachability claim. Split attested words at
// each boundary rather than trying all pairs of ~50,000 game spellings.
function generalGaps(entries){
 const gaps=[]
 const present=new Map()
 function known(w){
  if(!present.has(w))present.set(w,contains(w))
  return present.get(w)
 }
 for(const [word,source] of entries){
  if(known(word))continue
  for(let i=1;i<word.length;i++){
   const left=word.slice(0,i)
   if(!known(left))continue
   const right=word.slice(i+Number(word[i]===' '||word[i]==='-'))
   if(known(right)&&!join(left,right))gaps.push({left,right,word,source})
  }
 }
 return gaps
}

export function runWordFuzz({seeds,dict,limit=30000,general=false}={}){
 const town=seeds===undefined
 const start=town?Object.values(sources).flatMap(Object.values):seeds.map(normalize)
 if(!start.length||start.some(w=>!spelling.test(w)))throw Error('Supply English seed words.')
 if(!Number.isSafeInteger(limit)||limit<1)throw Error('The state limit must be a positive integer.')
 const dictionaries=dict==null?defaultLists.filter(existsSync):[dict].flat()
 const entries=evidence(dictionaries)
 const {states,capped,words,pairs}=town?townSupply(limit):search(start,false,limit)
 const gaps=[],roundTrips=[],checked=new Set()
 let accepted=0
 for(const {left,right,result,results,node} of pairs.values()){
  if(results.length)accepted++
  for(const result of results){
   const id=[left,right].sort().join('|')+'|'+result
   if(!checked.has(id)){
    checked.add(id)
    const issue=roundTrip(left,right,result,town)
    if(issue)roundTrips.push({...issue,path:witness(node)})
   }
  }
  // Opposite order may be a different word. Spacing variants of an
  // already playable spelling do not count as additional discoveries.
  if(join(left,right))continue
  for(const sep of ['',' ','-']){
   const word=left+sep+right
   if(entries.has(word)){
    gaps.push({left,right,word,source:entries.get(word),path:witness(node),reverse:result})
    break
   }
  }
 }
 const warnings=[]
 if(!entries.size)warnings.push('No external vocabulary loaded. Use --dict PATH to check missing words.')
 if(capped)warnings.push('State limit reached. Increase --limit for more coverage.')
 const missingSeeds=[...new Set(start.filter(w=>!contains(w)))]
 if(missingSeeds.length)warnings.push('Seed words outside game vocabulary: '+missingSeeds.join(', '))
 return {scope:town?'town pool':'custom pool',start,dictionaries,entries:entries.size,states,capped,
  words,orderedPairs:pairs.size,accepted,gaps,roundTrips,warnings,
  ...(general?{generalGaps:generalGaps(entries)}:{})}
}

function cli(args){
 const dict=[],seeds=[]
 let limit
 for(let i=0;i<args.length;i++){
  const arg=args[i]
  if(arg==='--dict'){
   if(!args[i+1])throw Error('Expected --dict PATH')
   dict.push(args[++i])
  }else if(arg==='--limit')limit=Number(args[++i])
  else if(arg==='--help'){
   console.log('node tools/word-fuzz.js [--dict PATH] [--limit N] [--general] [--json] [WORD ...]')
   return
  }else if(!['--general','--json'].includes(arg)){
   if(arg.startsWith('-'))throw Error('Unknown option '+arg)
   seeds.push(arg)
  }
 }
 const report=runWordFuzz({dict:dict.length?dict:undefined,seeds:seeds.length?seeds:undefined,limit,general:args.includes('--general')})
 if(args.includes('--json'))return console.log(JSON.stringify(report,null,2))
 const {scope,states,words,orderedPairs,accepted,gaps,roundTrips,warnings}=report
 console.log(scope+' — '+states+' inventories, '+words.length+' words, '+orderedPairs+' ordered pairs, '+accepted+' accepted')
 console.log('Spelling witnesses assume access to the source pool. Dictionary hits require review.')
 for(const warning of warnings)console.warn(warning)
 const reverse=gaps.filter(g=>g.reverse).length
 console.log(report.entries+' external entries, '+(gaps.length-reverse)+' rejected candidates, '+reverse+' reverse-order collisions, '+roundTrips.length+' changed splits')
 for(const g of gaps){
  const trace=g.path.map(({from,to,action,using})=>{
   const inputs=from.length?from.join('+'):action+' with '+using.join('+')
   return inputs+'→'+to.join('+')
  }).join(', ')
  console.log('  '+g.left+' + '+g.right+' → '+g.word+(trace?'   ['+trace+']':'')+(g.reverse?'  reverse gives '+g.reverse:''))
 }
 for(const r of roundTrips)console.log('  '+r.left+' + '+r.right+' → '+r.result+' → '+(r.actualSplit?.join(' + ')??'unsplittable'))
 if(report.generalGaps){
  console.log(report.generalGaps.length+' lexicon-wide candidates, independent of supply. Use --json for all.')
  // Show explicit boundaries before accidental divisions of single spellings.
  const examples=report.generalGaps.filter(g=>[g.left+' '+g.right,g.left+'-'+g.right].includes(g.word))
  for(const g of (examples.length?examples:report.generalGaps).slice(0,10))console.log('  '+g.left+' + '+g.right+' → '+g.word)
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{cli(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}
}
