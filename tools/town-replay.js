// Shared by the browser's scene previews and the headless fuzzer.
import {sites,exits} from '../town-map.js'

function address(s,key){
 if(Number.isInteger(key))return key>=0&&key<150?key:undefined
 const fixture=sites[s.room][key]
 if(Number.isInteger(fixture))return fixture
 const matches=Object.entries(s.objects[s.room]).filter(([,word])=>word===key)
 return matches.length===1?Number(matches[0][0]):undefined
}
// Baseline scripts name inventory items. Freeze their actual identities at
// execution so replay (including shrinking) never silently substitutes a twin.
// Only bind inventory arguments. Numeric scene coordinates are not item IDs.
const inventoryArgs={split:[1],return:[1],pair:[1,2],use:[1],collect:[2]}
export const reference=({id,word,subject})=>({id,word,...(subject!=null&&{subject})})
export function bindInventory(s,input){
 const action=input.slice()
 for(const index of inventoryArgs[input[0]]??[]){
  const ref=input[index]
  const tagged=ref&&typeof ref==='object'
  if(tagged&&!Number.isSafeInteger(ref.id))return
  const item=s.world.carried(tagged?ref.id:ref)
  if(!item||tagged&&(item.word!==ref.word||item.subject!==ref.subject))return
  action[index]=reference(item)
 }
 return action
}
export function drive(g,[op,a,b,choice],strict=true){
 const s=g.state,cell=n=>typeof n==='object'?undefined:address(s,n)
 const x=cell(a),y=cell(b)
 // Check a key at arrival, even when the session would auto-commit the sole option.
 const confirm=choice!=null
 if(confirm&&!['pair','use','drag','collect'].includes(op))return false
 switch(op){
  case 'accept':if(!g.acceptOffer())return false;break
  case 'go':if(!exits(s.room).some(e=>e.d===a))return false
   g.exit(a);break
  case 'tap':case 'detach':
   if(x==null)return false
   g.target(x,op==='detach'?'take':undefined);break
  case 'split':g.separate(a.id);break
  case 'pair':
   if(a.id===b.id)return false
   g.combine(a.id,b.id,confirm);break
  case 'use':
   if(y==null)return false
   g.target(y,null,a.id,confirm);break
  case 'drag':
   if(x==null||y==null||x===y||!g.source(x))return false
   g.carry(x,y,confirm);break
  case 'collect':
   if(x==null||!g.source(x))return false
   g.collectInto(x,b.id,confirm);break
  case 'wait':
   if(!Number.isFinite(a)||a<0||a>30)throw Error('Invalid wait')
   for(let i=0;i<Math.round(a*10);i++)g.tick(.1)
   return true
  default:throw Error('Unknown action '+op)
 }
 for(let ticks=0;g.path&&ticks<160;ticks++)g.tick(.1)
 if(g.path)throw Object.assign(new Error('Player never arrived'),{code:'movement'})
 // Mutation traces retain walking and elapsed time before cancellation.
 if(confirm&&!g.options.includes(choice)){g.cancel();return !strict}
 if(g.pending)g.resolve(choice??g.options[0])
 return true
}
