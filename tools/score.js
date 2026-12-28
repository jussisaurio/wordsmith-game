import {midi} from '../studio/midi.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {renderScore,validateScore} from '../score.js'
import {wave} from '../studio/wave.js'

const [command,input,output,...options]=process.argv.slice(2)
if(!['convert','render','midi'].includes(command)||!input||!output){
 console.error('Use convert audio.mp3 score.json [--bpm 90] [--meter 3 --division 2] or render score.json output.wav or midi score.json output.mid')
 process.exit(1)
}
if(command==='convert'){
 const tool=fileURLToPath(new URL('./transcribe.py',import.meta.url))
 const result=spawnSync('python3',[tool,input,...options],{encoding:'utf8',stdio:['ignore','pipe','inherit'],maxBuffer:8*1024*1024})
 if(result.error)throw result.error
 if(result.status!==0)process.exit(result.status??1)
 const score=validateScore(JSON.parse(result.stdout))
 writeFileSync(output,JSON.stringify(score)+'\n')
 console.log(score.bars,'bars,',score.tracks.map(t=>t.notes.length+' '+t.voice).join(', '))
}else{
 const score=JSON.parse(readFileSync(input,'utf8'))
 writeFileSync(output,command==='midi'?midi(score):wave(renderScore(score)))
}
