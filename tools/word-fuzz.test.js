import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {runWordFuzz} from './word-fuzz.js'

function list(t,...words){
 const dir=mkdtempSync(join(tmpdir(),'word-fuzz-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const path=join(dir,'terms.txt')
 writeFileSync(path,words.join('\r\n'))
 return path
}

test('outside evidence checks closed, spaced and hyphenated forms with a reproducible path',t=>{
 const dict=list(t,'watercup','watercup','WATER  BAR','water-row','water wheel')
 const scan=runWordFuzz({seeds:['water','teacup','wheelbarrow'],dict})
 assert.equal(scan.entries,4)
 assert.deepEqual(scan.gaps.map(g=>g.word).sort(),['WATER BAR','WATER-ROW','WATERCUP'])
 const bar=scan.gaps.find(g=>g.word==='WATER BAR')
 assert.equal(bar.source,dict)
 assert.deepEqual(bar.path.map(step=>step.from),[['WHEELBARROW'],['BARROW']])
 assert.deepEqual(JSON.parse(JSON.stringify(scan)),scan)
})

test('words must coexist and repeated words require multiple tiles',t=>{
 const dict=list(t,'waterwater','tea teacup')
 const seeds=['WATER','TEACUP']
 assert.deepEqual(runWordFuzz({seeds,dict}).gaps,[])
 const twice=runWordFuzz({seeds:[...seeds,...seeds],dict})
 assert.deepEqual(twice.gaps.map(g=>g.word).sort(),['TEA TEACUP','WATERWATER'])
})

test('a different split chosen by the game is visible despite a reversible dictionary reading',()=>{
 const scan=runWordFuzz({seeds:['BUTTERFLY','FISH'],dict:[]})
 assert.equal(scan.roundTrips.length,1)
 const [issue]=scan.roundTrips
 assert.equal(issue.result,'BUTTERFLYFISH')
 assert.deepEqual(issue.actualSplit,['BUTTER','FLYFISH'])
 assert.ok(issue.possibleSplits.some(([a,b])=>a==='BUTTERFLY'&&b==='FISH'))
})

test('a bounded run signals missing coverage and distinguishes a general scan from town pairs',t=>{
 const dict=list(t,'Watercup','flyflower')
 const scan=runWordFuzz({seeds:['water','teacup'],dict,limit:1,general:true})
 assert.ok(scan.capped)
 assert.equal(scan.states,1)
 assert.equal(scan.gaps.length,0)
 assert.ok(scan.generalGaps.some(g=>g.word==='FLYFLOWER'))
 assert.throws(()=>runWordFuzz({seeds:[],dict}))
 assert.throws(()=>runWordFuzz({limit:-2,dict}))
})

test('town process proofs spend both ingredients and exclude impossible phase combinations',t=>{
 const dict=list(t,'cake pan','butter cake','flour cake','cake batter','cake cake','water waterwheel')
 const scan=runWordFuzz({dict})
 assert.ok(!scan.capped)
 assert.ok(scan.words.includes('CAKE'))
 assert.ok(!scan.words.includes('PANCAKE BATTER'))
 assert.ok(!scan.words.includes('BATTERCAKE'))
 assert.deepEqual(scan.gaps.map(g=>g.word),['CAKE PAN'])
 assert.equal(scan.gaps[0].reverse,'PANCAKE')
 const tiles=scan.start.slice()
 for(const {action,from,to,using=[]} of scan.gaps[0].path){
  for(const tool of using)assert.ok(tiles.includes(tool),action+' needs '+tool)
  for(const w of from){
   assert.ok(tiles.includes(w),action+' spends '+w)
   tiles.splice(tiles.indexOf(w),1)
  }
  tiles.push(...to)
 }
 assert.ok(tiles.includes('CAKE')&&tiles.includes('PAN'))
 assert.ok(!scan.start.includes('FIRE')&&!scan.start.includes('FIREWOOD'))
 assert.ok(scan.gaps[0].path.some(step=>step.action==='split'&&step.from[0]==='FIRECRACKER'))
 assert.ok(tiles.includes('CRACKER'))
 assert.ok(!tiles.includes('BATTER')&&!tiles.includes('BUTTER')&&!tiles.includes('FLOUR'))
})
