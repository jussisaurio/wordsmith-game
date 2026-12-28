import test from 'node:test'
import assert from 'node:assert/strict'
import {dependencies,inspect} from './module-audit.js'

test('module audit follows named and dynamic imports, re-exports, query strings and workers',()=>{
 const graph=new Map()
 const add=(name,source)=>graph.set(name,dependencies(name,source))
 add('app.js',`import {walk as move,ignored} from './world.js'
  move()
  await import('./screen.js?run='+Date.now())
  new Worker(new URL('./studio/render.js', import.meta.url))`)
 add('screen.js','export const draw=()=>{}')
 add('world.js',"export {step as walk} from './engine.js';export const ignored=0")
 add('engine.js','export const step=1,stale=2')
 add('studio/render.js',"import '../worker-helpers.js'")
 add('worker-helpers.js','export {}')
 const result=inspect(graph,['app.js'])
 assert.deepEqual(graph.get('app.js').unusedImports,['ignored'])
 assert.deepEqual(result.unused,['engine.js stale'])
 assert.deepEqual(result.files,[...graph.keys()].sort())
 assert.deepEqual(result.paths.get('engine.js'),['app.js','world.js','engine.js'])
 assert.deepEqual(result.missing,[])
 assert.deepEqual(result.cycles,[])
})

test('module audit reports the importer trail for missing files and cycles',()=>{
 const graph=new Map([
  ['a.js',dependencies('a.js',"import './b.js'")],
  ['b.js',dependencies('b.js',"import './a.js';import './gone.js'")]
 ])
 const result=inspect(graph,['a.js'])
 assert.deepEqual(result.missing,[['a.js','b.js','gone.js']])
 assert.deepEqual(result.cycles,[['a.js','b.js','a.js']])
 assert.throws(()=>dependencies('bad.js','await import(location.href)'),/resolve dynamic/)
})

test('optional command-line entry points are recognized from code, without requiring local scripts',()=>{
 assert.equal(dependencies('inspect.js','const args=process.argv.slice(2)').cli,true)
 assert.equal(dependencies('data.js','export const hint="process.argv"').cli,false)
})
