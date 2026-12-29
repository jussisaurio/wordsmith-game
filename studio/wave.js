import {sampleRate} from '../synth.js'

// A little-endian, signed 16-bit stereo RIFF file. Keep the in-game mix level.
export function wave(pcm){
 if(pcm.length%2)throw Error('Incomplete stereo frame')
 const bytes=new Uint8Array(44+pcm.length*2),view=new DataView(bytes.buffer)
 function text(at,s){bytes.set(new TextEncoder().encode(s),at)}
 function short(at,n){view.setUint16(at,n,true)}
 function long(at,n){view.setUint32(at,n,true)}
 text(0,'RIFF')
 long(4,bytes.length-8)
 text(8,'WAVEfmt ')
 long(16,16)
 short(20,1)
 short(22,2)
 long(24,sampleRate)
 long(28,sampleRate*4)
 short(32,4)
 short(34,16)
 text(36,'data')
 long(40,pcm.length*2)
 for(let i=0;i<pcm.length;i++)
  view.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,pcm[i]))*32767),true)
 return bytes
}
