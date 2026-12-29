import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// The Python playtest server does no Vite transformations. Load the raw
// module graph too, so a bundler-only CSS or resource import fails in CI.
test('standalone listener loads without booting game music or bundling',async()=>{
 const entries=[...readFileSync(new URL('../index.html',import.meta.url),'utf8')
  .matchAll(/<script type="module" src="([^"]+)"/g)]
 assert.deepEqual(entries.map(m=>m[1]),['main.js'])
 const {jukebox}=await import('./jukebox.js')
 assert.equal(typeof jukebox,'function')
})
