import assert from 'node:assert/strict'
import {relative,join} from 'node:path'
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
 assert.match(index,/data-score="ferry"/)
 assert.ok(!paths.some(file=>/\.(mp3|wav|ogg)$/i.test(file)))
}
const dictionary=paths.find(p=>p.startsWith('assets/wordnet-'))
const notice=path=>readFileSync(path,'utf8').split('*/')[0].replace(/\s+/g,' ').trim()
assert.equal(notice(join(root,dictionary)),notice('lexicon/wordnet.js'))
console.log('Verified project-relative assets and WordNet notice',paths)
