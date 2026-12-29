import {defineConfig,normalizePath} from 'vite'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {words} from './lexicon/words.js'

// Keep the full set of spellings, including unreachable ones. Runtime
// join/split rules, not a precomputed recipe graph, decide what can be made.
const index=normalizePath(fileURLToPath(new URL('./lexicon/words.js',import.meta.url)))
const source=readFileSync(new URL('./lexicon/wordnet.js',import.meta.url),'utf8')
const notice=source.slice(0,source.indexOf('*/')+2)
const vocabulary={
 name:'wordnet-index',
 load(id){
  if(id!==index)return
  const lines=JSON.stringify([...words].join('\n'))
  return notice+'\nexport const words = new Set('+lines+'.split("\\n"))'
 }
}

// Carry Princeton's complete notice through minification.
export default defineConfig(({mode})=>({
 plugins:[vocabulary,mode==='score'&&{
  name:'notation-only',
  transformIndexHtml:{order:'pre',handler(html){
   return html.replace('src="music/peaceful-village.mp3"','data-score="village"')
  }}
 }],
 base:'./',
 publicDir:false,
 build:{
  assetsInlineLimit:0,
  rolldownOptions:{
   output:{
    codeSplitting:{groups:[{name:'wordnet',test:/lexicon\/words\.js$/}]},
    comments:{legal:true}
   }
  }
 }
}))
