import {possibleJoins,composed,components,splitPlan} from './word-joins.js'
import {pack,square} from './town-world.js'
export const ok=(text='',effect='select',extra={})=>({ok:true,text,effect,...extra})
export const no=(text='')=>({ok:false,text,effect:'reject'})

// Shared hand, selection, undo and transactional word edits for grid chapters.
export class ChapterCraft {
 constructor(lex){this.lex=lex}
 get hand(){return this.world.all().filter(i=>i.at===pack)}
 get inventory(){return this.hand.map(item=>({...item,selected:item.id===this.selected,parts:item.parts?.map(p=>p.word)??this.lex.split(item.word)}))}
 get outcomes(){return this.pending?.choices??[]}
 get chosen(){return this.world.held(this.selected)}
 tile(n,room=this.room){return this.world.at(square(room,n))}
 freeSource(n){return !!this.tile(n)}
 action(key){
  if(key!=='undo'){this.cancel();return ok()}
  if(!this.history.length)return no()
  const history=this.history,restored=new this.constructor(history.at(-1))
  if(restored.room===this.room&&restored.walkable(this.pos))restored.pos=this.pos
  history.pop()
  Object.assign(this,restored,{history})
  return ok('','unload')
 }
 remember(){
  if(this.history.length>=80)this.history.shift()
  this.history.push(this.save())
 }
 commit(edits,effect,text='',extra={}){
  const run=this.world.attempt(()=>this.world.prepare(edits)||false)
  if(!run.result)return no(run.duplicate?'Already carrying '+run.duplicate.word+'.':'')
  this.remember()
  run.result()
  this.cancel()
  return ok(text,effect,extra)
 }
 partsOf(item){return components(item,this.lex.split)}
 split(item,headAt=pack){
  if(!item)return no()
  const parts=this.partsOf(item)
  if(!parts)return no()
  return this.commit(splitPlan(item,parts,(_,i)=>i===1?headAt:pack),'split',parts.map(i=>i.word).join(' + '))
 }
 choose(key){
  const item=this.world.held(key)
  if(!item)return no()
  if(this.chosen&&this.chosen!==item)return this.combine(this.chosen,item)
  const same=this.chosen===item
  this.cancel()
  if(!same)this.selected=item.id
  else return this.inspect?.(item)??ok()
  return ok()
 }
 combine(a,b){
  if(!a||!b||a===b)return no()
  const words=possibleJoins(a.word,b.word,this.lex.join)
  if(!words.length)return no()
  if(words.length===1)return this.join(a,b,words[0])
  this.cancel()
  this.pending={a,b,choices:words.map(word=>({key:word,word,label:word}))}
  return ok()
 }
 resolve(word){
  if(!this.outcomes.some(o=>o.key===word))return no()
  const {a,b}=this.pending
  this.cancel()
  return this.join(a,b,word)
 }
 join(a,b,word,at=pack){
  return this.commit([[a,null],[b,null],composed(word,at,a,b,this.lex.join)],'join',word)
 }
}
