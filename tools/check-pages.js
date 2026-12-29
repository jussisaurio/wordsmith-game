import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {senses} from '../lexicon/wordnet.js'
import {extra} from '../lexicon/extra.js'
import {relative,join,resolve} from 'node:path'
import {readFileSync,readdirSync} from 'node:fs'

const root=process.argv[2]??'dist'
const files=readdirSync(root,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
const paths=files.map(f=>relative(root,join(f.parentPath,f.name)).replaceAll('\\','/'))
const index=readFileSync(join(root,'index.html'),'utf8')
for(const path of paths){
 if(path==='index.html')continue
 assert.match(path,/^assets\/.+-[a-zA-Z0-9_-]{8,}\.[a-z0-9]+$/)
}
for(const [,url] of index.matchAll(/(?:src|href)="([^"]+)"/g)){
 assert.ok(url.startsWith('./')&&paths.includes(url.slice(2)),url)
}
if(process.argv[2]){
 assert.match(index,/data-score="village"/)
 assert.ok(!paths.some(file=>/\.(mp3|wav|ogg)$/i.test(file)))
}
const dictionary=paths.find(p=>p.startsWith('assets/wordnet-'))
const notice=path=>readFileSync(path,'utf8').split('*/')[0].replace(/\s+/g,' ').trim()
assert.equal(notice(join(root,dictionary)),notice('lexicon/wordnet.js'))
// Verify the actual compiled index against every authored word, including
// null overrides. Checking just the words seen on a winning route misses loss.
const chunk=createRequire(import.meta.url)(resolve(root,dictionary))
const indexWords=Object.values(chunk).find(value=>value instanceof Set)
assert.ok(indexWords,'Missing browser dictionary')
const expected=Object.entries({...senses,...extra}).filter(([,sense])=>sense)
assert.equal(indexWords.size,expected.length)
for(const [word] of expected)assert.ok(indexWords.has(word),'Missing spelling '+word)
console.log('Verified',indexWords.size,'spellings, project-relative assets and WordNet notice',paths)
