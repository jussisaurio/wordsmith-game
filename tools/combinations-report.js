import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {auditCombinations,markdown} from './town-combinations.js'
import {townSupply} from './word-fuzz.js'
import {drawWord} from '../town-art.js'
import {start,pairOutcomes} from '../town-engine.js'
import {pack} from '../town-world.js'

globalThis.OffscreenCanvas=createCanvas
const supply=townSupply()
const audit=auditCombinations(supply)
const {states,rows,blocked,guide}=audit
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const contents=new Map()
for(const {left,right} of supply.pairs.values()){
 if(left>=right)continue
 const s=start(undefined,{})
 if(!s.world.apply([[left,pack],[right,pack]]))continue
 for(const {word,load} of pairOutcomes(s,left,right)){
  if(!load)continue
  if(!contents.has(word))contents.set(word,new Set())
  contents.get(word).add(load.material)
 }
}
function sprite(word,load){
 const image=createCanvas(32,32)
 const ctx=image.getContext('2d')
 ctx.imageSmoothingEnabled=false
 drawWord(ctx,word,.3,load?{material:load,amount:1}:null)
 return '<img width="44" height="44" alt="" src="'+image.toDataURL('image/png')+'">'
}
function object(word,load){
 return '<div class="word">'+sprite(word,load)+'<b>'+esc(word)+(load?'<small>holds '+esc(load)+'</small>':'')+'</b></div>'
}
function alternate(a,b){
 if(contents.get(a)?.has(b))return object(a,b)
 if(contents.get(b)?.has(a))return object(b,a)
 return ''
}
const ambiguous=new Set(rows.filter(r=>r.extra.length).map(r=>[r.left,r.right].sort().join('|')))
const total=[...contents.values()].reduce((sum,group)=>sum+group.size,0)
const table=rows.map(r=>{
 const storage=alternate(r.left,r.right)
 const spellings=supply.pairs.get(r.left+'|'+r.right).results.filter(word=>word!==r.result)
 const alt=spellings.map(word=>'<div class="also">Or make'+object(word)+'</div>').join('')+
  (storage?'<div class="also">Or keep them separate'+storage+'</div>':'')
 return '<tr data-alt="'+Boolean(alt)+'"><td>'+object(r.result)+'<div class="recipe">'+esc(r.join)+'</div></td><td>'+esc(r.physical)+'</td><td>'+esc(r.gameplay)+alt+'</td><td>'+esc(r.screen)+'</td></tr>'
}).join('\n')
const shelves=[...contents].sort(([a],[b])=>a.localeCompare(b)).map(([w,items])=>'<tr><td>'+object(w)+'</td><td>'+[...items].sort().map(esc).join(' · ')+'</td></tr>').join('\n')
const unavailable=blocked.map(r=>'<tr><td><b>'+esc(r.result)+'</b></td><td>'+esc(r.left)+' + '+esc(r.right)+'</td><td>'+esc(r.reason)+'</td></tr>').join('')
const html=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Town combinations · Wordsmith</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#213e41;background:#f8f5ed;font:15px/1.53 system-ui}
main{width:min(1240px,93%);margin:auto;padding:40px 0 64px}header{background:#102e36;color:#fff4d8}
header main{padding-bottom:30px}h1,h2{font:normal clamp(34px,5vw,56px)/1.12 Georgia,serif;margin:12px 0}
h2{font-size:30px;margin-top:42px}p{max-width:80ch;margin:.5em 0 1.4em}
header p{color:#c7e4dc}header b,th,.also{font:bold 12px/1.4 system-ui;text-transform:uppercase;letter-spacing:1.55px}
header b{color:#efc37c}section{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:16px}
input[type=search]{padding:12px;background:white;border:1px solid #9aaca7;border-radius:6px;min-width:min(100%,310px);font:inherit}
input{accent-color:#196552}output{margin-left:auto;font-weight:600}label{cursor:pointer}
.wrap{overflow:auto;max-height:76vh;border:1px solid #c8d0c7;border-radius:8px;background:#fffdf7}
table{width:100%;border-collapse:separate;border-spacing:0;text-align:left;min-width:655px}
#words{min-width:940px}td,th{padding:16px 18px;vertical-align:top}th{position:sticky;top:0;background:#dce7dc;color:#214a41}
td{border-top:1px solid #dfe1d7}tbody tr:nth-child(even){background:#f5f4ea}tbody tr:hover{background:#fff0d2}
td:first-child{min-width:220px}#words td:first-child{width:23%}#words td:nth-child(2){width:21%}#words td:nth-child(3){width:27%}
.word{display:flex;align-items:center;gap:11px;font:bold 16px Georgia;color:#103d3c;letter-spacing:0}
img{image-rendering:pixelated;background:#183847;border-radius:6px;flex:none}
.recipe,small{font:600 12px/1.5 system-ui;color:#696043;margin-top:7px;display:block}
.also{color:#87531f;font-size:10px;margin-top:10px}.also .word{margin-top:5px;text-transform:none}.also small{margin:1px 0}
details{margin-top:26px}summary{cursor:pointer;font-weight:600}a{color:inherit}
</style>
<header><main><b>Wordsmith &nbsp; / &nbsp; Marigold Valley &nbsp; / &nbsp; Design audit</b>
<h1>Town solutions &amp; combinations</h1>
<p>${rows.length} reversible joins from ${states.toLocaleString('en-US')} possible inventories. ${ambiguous.size} pairs give a choice of outcomes. Both input orders work. Splitting restores the ingredients used to make that object.</p></main></header>
<main><a href="#joins">Jump to all word combinations ↓</a> · <a href="#storage">Container contents ↓</a>
${guide.map(([title,rows])=>'<h2>'+esc(title)+'</h2><div class="wrap"><table><tbody>'+rows.map(([key,line])=>'<tr><td><strong>'+esc(key)+'</strong></td><td>'+esc(line)+'</td></tr>').join('')+'</tbody></table></div>').join('')}
<h2 id="joins">All word combinations</h2><section><input type="search" aria-label="Filter joins" placeholder="Search words, effects or roles"><label><input id="alt" type="checkbox"> Multiple outcomes</label><output aria-live="polite"></output></section>
<div class="wrap"><table id="words"><thead><tr><th>Result &amp; ingredients</th><th>Physical properties</th><th>In play</th><th>What the player sees</th></tr></thead>
<tbody>${table}</tbody></table></div>
<p>Size is the minimum vessel capacity. “No fit” means the word cannot go inside another vessel. Splitting a portable word made from CAKE returns the heavy cake to the ground nearby. Empty a loaded vessel first.</p>
<h2 id="storage">Container contents</h2><p>${total} ways to put one loose word into an empty vessel. The word stays intact and can be taken out. This list excludes cooking, transfers from loaded vessels and cart loading on the ground.</p>
<div class="wrap"><table><thead><tr><th>Vessel</th><th>Can hold</th></tr></thead><tbody>${shelves}</tbody></table></div>
<h2>Unavailable in this town</h2><p>The dictionary accepts these spellings, but the ingredients cannot coexist.</p>
<div class="wrap"><table><thead><tr><th>Result</th><th>Ingredients</th><th>Why</th></tr></thead><tbody>${unavailable}</tbody></table></div>
<details><summary>How to reproduce this report</summary><p>Run <code>node tools/combinations-report.js</code> to rebuild from the game catalog, artwork and reachable ingredient pairs. Run <code>node --test tools/combinations-play.test.js</code> to replay the recipes from spawn. The inventory search abstracts away walking. The join table includes alternate spellings and storage choices. The container table lists all storage pairs.</p></details>
</main>
<script>
const search=document.querySelector('[type=search]'),alt=document.querySelector('#alt'),count=document.querySelector('output')
const entries=[...document.querySelectorAll('#words tbody tr')]
function filter(){
 let n=0
 const terms=search.value.toLowerCase().trim().split(/\\s+/)
 for(const row of entries){
  row.hidden=alt.checked&&row.dataset.alt!=='true'||!terms.every(t=>row.textContent.toLowerCase().includes(t))
  if(!row.hidden)n++
 }
 count.textContent=n+' of '+entries.length+' joins'
 document.querySelector('#words').parentElement.scrollTop=0
}
search.oninput=alt.onchange=filter;filter()
</script></html>`
const results=[...new Set(rows.map(r=>r.result))].sort()
writeFileSync(new URL('../town-results.js',import.meta.url),
 '// Generated by npm run audit:combinations from reachable joins.\nexport const results='+JSON.stringify(results,null,1)+'\n')
writeFileSync(new URL('../combinations.html',import.meta.url),html)
writeFileSync(new URL('../TOWN_COMBINATIONS.md',import.meta.url),markdown(audit))
console.log(rows.length,'joins,',ambiguous.size,'ambiguous pairs,',total,'storage pairs,',blocked.length,'unavailable spellings')
