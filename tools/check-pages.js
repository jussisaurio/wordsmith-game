import assert from 'node:assert/strict'
import {relative,join} from 'node:path'
import {readFileSync,readdirSync} from 'node:fs'

const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
const paths=files.map(f=>relative('dist',join(f.parentPath,f.name)).replaceAll('\\','/'))
const index=readFileSync('dist/index.html','utf8')
for(const path of paths){
 if(path==='index.html')continue
 assert.match(path,/^assets\/.+-[a-zA-Z0-9_-]{8,}\.[a-z0-9]+$/)
}
for(const [,url] of index.matchAll(/(?:src|href)="([^"]+)"/g)){
 assert.ok(url.startsWith('./')&&paths.includes(url.slice(2)),url)
}
const dictionary=paths.find(p=>p.startsWith('assets/wordnet-'))
const notice=path=>readFileSync(path,'utf8').split('*/')[0].replace(/\s+/g,' ').trim()
assert.equal(notice('dist/'+dictionary),notice('lexicon/wordnet.js'))
console.log('Verified project-relative assets and WordNet notice',paths)
