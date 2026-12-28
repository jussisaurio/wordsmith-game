export function crc(bytes,seed=0xffffffff){
 let n=seed
 for(const byte of bytes){
  n^=byte
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)
 }
 return n>>>0
}

function base64(bytes){
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}

// Each format owns its published prefixes, checksum convention and validation errors.
export function passwordCodec({version,limit,check,checksum,previous=[],canonical=false}){
 function byte(io,value){
  if(io.writing)io.bytes.push(value)
  else check(io.offset<io.bytes.length)
  return io.bytes[io.offset++]
 }

 function uint(io,value,max=0xffffffff){
  if(io.writing){
   check(Number.isSafeInteger(value)&&value>=0&&value<=max)
   let n=value
   while(n>=128){byte(io,128|(n&127));n>>>=7}
   byte(io,n)
   return value
  }
  let n=0
  for(let shift=0;shift<=28;shift+=7){
   const b=byte(io)
   n+=(b&127)*2**shift
   if(b<128){
    // Earlier town passwords can contain padded integers.
    check(n<=max&&(!canonical||!shift||b))
    return n
   }
  }
  check(false)
 }

 function encode(bytes){
  const sum=checksum(bytes,version)
  bytes.push(sum>>>24,(sum>>>16)&255,(sum>>>8)&255,sum&255)
  check(bytes.length<=limit*3/4-3)
  return version+base64(bytes)
 }

 function decode(text){
  check(typeof text==='string'&&text.length<=limit)
  const code=text.replace(/\s/g,'')
  const prefix=code.slice(0,version.length)
  check(prefix===version||previous.includes(prefix))
  const payload=code.slice(version.length)
  const raw=atob(payload.replaceAll('-','+').replaceAll('_','/'))
  const data=Uint8Array.from(raw,c=>c.charCodeAt(0))
  check(data.length>=4&&base64(data)===payload)
  const bytes=data.subarray(0,-4)
  check(checksum(bytes,prefix)===new DataView(data.buffer).getUint32(bytes.length))
  return {bytes,prefix}
 }

 return {byte,uint,encode,decode}
}
