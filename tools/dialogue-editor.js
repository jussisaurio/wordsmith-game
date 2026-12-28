import {createServer} from 'node:http'
import {readFileSync,writeFileSync,renameSync,unlinkSync} from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {contextRevision} from './review-context.js'
import {validateDialogue} from '../dialogue-format.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const host='127.0.0.1:4196'
const revision=bytes=>'"'+createHash('sha256').update(bytes).digest('hex')+'"'
export function readBook(file){
 const bytes=readFileSync(file,'utf8')
 return {data:validateDialogue(JSON.parse(bytes)),tag:revision(bytes)}
}
export function saveBook(file,tag,data){
 if(readBook(file).tag!==tag)throw Object.assign(new Error('File changed on disk. Copy your edits before reloading.'),{status:412})
 const bytes=JSON.stringify(validateDialogue(data),null,2)+'\n'
 const temp=file+'.'+randomUUID()
 writeFileSync(temp,bytes,{flag:'wx'})
 try{
  const verified=readBook(temp)
  renameSync(temp,file)
  return verified
 }catch(error){unlinkSync(temp);throw error}
}

const types={js:'text/javascript',json:'application/json',html:'text/html',css:'text/css',md:'text/plain'}
export function editor(file=root+'dialogue.json'){
 return createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'")
  function send(status,body,type='text/plain'){
   res.writeHead(status,{'Content-Type':type==='image/png'?type:type+'; charset=utf-8'})
   res.end(body)
  }
  if(req.headers.host!==host)return send(403,'Invalid host')
  const path=req.url.split('?')[0]
  if(path==='/api/dialogue'||(path==='/dialogue.json'&&req.method==='GET')){
   try{
    let result
    if(req.method==='GET')result=readBook(file)
    else if(req.method==='PUT'){
     if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,'Local JSON requests only')
     const chunks=[]
     let size=0
     for await(const part of req){
      if((size+=part.length)>1048576)return send(413,'File too large')
      chunks.push(part)
     }
     result=saveBook(file,req.headers['if-match'],JSON.parse(Buffer.concat(chunks).toString()))
    }else return send(405,'Unsupported method')
    res.setHeader('ETag',result.tag)
    return send(200,JSON.stringify(result.data),types.json)
   }catch(error){return send(error.status??400,error.message)}
  }
  if(req.method!=='GET')return send(405,'Unsupported method')
  if(path==='/api/context'){
   try{
    const index=JSON.parse(readFileSync(root+'.local-audit/dialogue/editor.json','utf8'))
    if(index.revision!==contextRevision())return send(409,'Rebuild the review for this version')
    return send(200,JSON.stringify(index),types.json)
   }catch{return send(404,'No review capture available')}
  }
  const image=path.match(/^\/api\/frame\/(ship|voyage|visits|hand|post|share|town)\/([a-z0-9-]+\.png)$/)
  if(image){
   const [,route,name]=image
   const dir=route==='town'?'dialogue/frames':'context/'+route
   try{return send(200,readFileSync(root+'.local-audit/'+dir+'/'+name),'image/png')}
   catch{return send(404,'Missing capture')}
  }
  if(path==='/'){res.writeHead(302,{Location:'/editor/'});return res.end()}
  const asset=path==='/editor/'?'/editor/index.html':path
  if(!/^\/(?:editor\/[a-z-]+\.(?:html|css|js)|[a-z-]+\.js|lexicon\/(?:wordnet|extra)\.js|dialogue-shape\.json|(?:VENICE|JUNCTION|VILLAGE)_CAST\.md)$/.test(asset))return send(404,'Not found')
  try{return send(200,readFileSync(root+asset.slice(1)),types[asset.split('.').pop()])}
  catch{return send(404,'Missing file')}
 })
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 editor().listen(4196,'127.0.0.1',()=>console.log('Dialogue editor http://'+host+'/editor/'))
