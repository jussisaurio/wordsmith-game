const el=id=>document.getElementById(id)
const base='../.local-audit/routes/'
const line=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
const button=(text,action)=>Object.assign(line('button',text),{onclick:action})
const chapter=name=>name.startsWith('village')?'Village':name==='ship'?'Silver Junction':'Venice'
const label=name=>chapter(name)+' · '+name
let index=[],route,current=0,request=0,buttons=new Map()
const query=()=>el('word').value.trim().toUpperCase()
async function load(file){
 const response=await fetch(base+file+'.json')
 if(!response.ok)throw Error('Generate the local route data with npm run review:routes.')
 return response.json()
}
function menu(){
 const selected=index.filter(r=>r.words.some(word=>word.includes(query())))
 el('count').textContent=selected.length+' of '+index.length+' routes'
 el('routes').replaceChildren(...selected.map(r=>{
  const b=button(label(r.name),()=>open(r.name))
  b.append(line('small',r.steps+' steps · '+r.skipped+' can omit'))
  if(r.name===route?.name)b.setAttribute('aria-current','true')
  return b
 }))
}
function related(i){
 const links=[]
 for(const [to,step] of route.steps.entries()){
  for(const {from,word} of step.connections){
   if(i===to||i===from)links.push({from,to,word,other:i===from?to:from})
  }
 }
 return links
}
function draw(){
 if(!route)return
 const svg=el('edges')
 if(!svg)return
 svg.replaceChildren()
 const links=[]
 for(const [to,{connections}] of route.steps.entries()){
  if(!buttons.has(to))continue
  for(const {from} of connections){
   if(!buttons.has(from))continue
   links.push({from,to,hot:current===from||current===to})
  }
 }
 const y=i=>buttons.get(i).offsetTop+buttons.get(i).offsetHeight/2
 for(const {from,to,hot} of links.sort((a,b)=>a.hot-b.hot)){
  const a=y(from),b=y(to),x=54-Math.min(53,(to-from)*6)
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d','M68 '+a+' H'+(x+10)+' Q'+x+' '+a+' '+x+' '+(a+10)+' V'+(b-10)+' Q'+x+' '+b+' '+(x+10)+' '+b+' H68')
  path.setAttribute('fill','none')
  path.setAttribute('stroke',hot?'#ffcf80':'#395161')
  path.setAttribute('stroke-width',hot?'3':'1.5')
  svg.append(path)
 }
}
function graph(){
 const mode=el('mode').value,trail=new Set([current])
 if(mode==='trail'){
  // Include earlier materials and later uses. Do not follow unrelated
  // ingredients backwards from every subsequent operation.
  for(const direction of ['from','to']){
   const queue=[current],seen=new Set(queue)
   for(const node of queue)for(const edge of related(node)){
    const next=edge[direction]
    if(!seen.has(next)){seen.add(next);trail.add(next);queue.push(next)}
   }
  }
 }
 buttons=new Map()
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.id='edges';svg.setAttribute('aria-hidden','true')
 for(const [i,s] of route.steps.entries()){
  if(mode==='trail'&&!trail.has(i)||mode==='edits'&&!s.edits.length||mode==='omit'&&!s.omit.finish)continue
  const b=button('',()=>select(i,false))
  b.append(line('small',s.scene),line('b',String(i+1)),s.title)
  if(s.gained.length)b.append(line('span','+ '+s.gained.join(', ')))
  b.className=s.edits.length?'changed':s.travel?'travel':''
  if(query()&&s.edits.some(edit=>edit.word.includes(query())))b.classList.add('match')
  if(i===current)b.setAttribute('aria-current','true')
  buttons.set(i,b)
 }
 el('steps').replaceChildren(svg,...buttons.values())
 if(!buttons.size)el('steps').append(line('small','No matching steps'))
 draw()
}
function jump(i){
 if(!buttons.has(i))el('mode').value='all'
 select(i,true)
}
function select(i,scroll){
 current=i
 const s=route.steps[i]
 history.replaceState(null,'','#'+route.name+'/'+(i+1))
 el('title').textContent=s.title
 el('where').textContent=s.scene+' · Step '+(i+1)
 el('open').hidden=!s.code
 if(s.code)el('open').href='../'+(route.lagoon?'?venice=1':'')+'#password='+encodeURIComponent(s.code)
 el('omit').replaceChildren()
 if(s.omit.finish){
  const success=line('strong','The remaining inputs still reach the ending.')
  success.className='win';el('omit').append(success)
 }else if(s.omit.at<route.steps.length){
  const at=s.omit.at
  el('omit').append('Stops at step '+(at+1)+' · '+s.omit.reason,button(route.steps[at].title,()=>jump(at)))
 }else el('omit').textContent='The route finishes its inputs without reaching the ending.'
 const links=related(i)
 el('links').replaceChildren(...links.map(({word,other})=>button((other<i?'From ':'To ')+(other+1)+' · '+word,()=>jump(other))))
 if(!links.length)el('links').textContent='No linked item moves.'
 el('changes').replaceChildren(...s.edits.map(edit=>{
  const row=line('div',edit.word)
  row.append(line('small',(edit.from??'Created')+' → '+(edit.to??'Removed')))
  return row
 }))
 if(!s.edits.length)el('changes').textContent='No tracked item moved.'
 el('pack').replaceChildren(...s.pack.map(word=>line('span',word)))
 if(!s.pack.length)el('pack').textContent='Empty'
 graph()
 if(scroll)buttons.get(i)?.scrollIntoView({block:'center'})
}
async function open(name,step=0){
 const token=++request
 try{
  const fresh=await load(name)
  if(token!==request)return
  route=fresh
  el('name').textContent=label(name)
  el('mode').value='all'
  menu()
  const match=route.steps.findIndex(s=>s.edits.some(edit=>edit.word.includes(query())))
  select(query()&&match>=0?match:route.steps[step]?step:0,true)
 }catch(error){el('summary').textContent=error.message}
}
el('word').oninput=()=>{menu();if(route)graph()}
el('mode').onchange=()=>{
 if(!route)return
 graph()
 if(buttons.size&&!buttons.has(current))select(buttons.keys().next().value,true)
 else buttons.get(current)?.scrollIntoView({block:'center'})
}
new ResizeObserver(draw).observe(el('steps'))
try{
 index=await load('index')
 const [name,n]=location.hash.slice(1).split('/')
 el('summary').textContent=index.length+' recorded routes'
 await open(index.some(r=>r.name===name)?name:'ship',Number(n)-1)
}catch(error){el('summary').textContent=error.message}
