import {sampleRate} from './synth.js'

// A small stereo hall. Four delay lines mix through an orthogonal matrix,
// losing high frequencies a little faster on each reflection. Warm the hall
// from the preceding lap so note tails are continuous at the loop boundary.
export function chamber(pcm){
 const frames=pcm.length/2
 const a=new Float32Array(691),b=new Float32Array(887)
 const c=new Float32Array(1097),d=new Float32Array(1327)
 let ia=0,ib=0,ic=0,id=0,A=0,B=0,C=0,D=0,low=0
 const warm=sampleRate*2
 for(let i=-warm;i<frames;i++){
  const p=2*(i<0?(i%frames+frames)%frames:i)
  const l=pcm[p],r=pcm[p+1],m=.5*(l+r)
  low+=.032*(m-low)
  const send=m-.86*low,side=(l-r)*.42
  A+=.61*(a[ia]-A)
  B+=.54*(b[ib]-B)
  C+=.62*(c[ic]-C)
  D+=.52*(d[id]-D)
  a[ia]=send+side+.397*(A+B+C+D)
  b[ib]=send-side+.385*(A-B+C-D)
  c[ic]=side-send+.355*(A+B-C-D)
  d[id]=send+side+.342*(A-B-C+D)
  if(++ia===a.length)ia=0
  if(++ib===b.length)ib=0
  if(++ic===c.length)ic=0
  if(++id===d.length)id=0
  if(i>=0){
   pcm[p]=l+.106*(A+B-C)
   pcm[p+1]=r+.106*(D-B-C)
  }
 }
}

// Scores, workers and WAV files use interleaved stereo. Browser channels
// are planar. Convert once when installing a newly rendered loop.
export function stereoBuffer(context,pcm){
 const audio=context.createBuffer(2,pcm.length/2,sampleRate)
 const channel=new Float32Array(pcm.length/2)
 for(let side=0;side<2;side++){
  for(let i=0;i<channel.length;i++)channel[i]=pcm[2*i+side]
  audio.copyToChannel(channel,side)
 }
 return audio
}

// A send shared by the soloists. Progressive treble loss leaves room for
// the next attack. Circular convolution includes notes before the downbeat,
// even for loops shorter than a single repeat.
export function bounce(mix,send,frames){
 const n=send.length
 const out=new Float32Array(n)
 let source=send,dest=out
 for(let tap=1;tap<=5;tap++){
  const gain=.43**(tap-1)
  const l=gain*(tap%2?.28:1),r=gain*(tap%2?1:.28)
  let k=(n-frames%n)%n
  for(let i=0;i<n;i++){
   const x=(source[k]*3+source[(k+1)%n]*2+source[(k+n-1)%n]*2+
    .5*(source[(k+2)%n]+source[(k+n-2)%n]))*.125
   dest[i]=x
   mix[2*i]+=x*l
   mix[2*i+1]+=x*r
   if(++k===n)k=0
  }
  const old=source;source=dest;dest=old
 }
}
