// Treat one spoken beat (including replies) as a unit. Never overwrite an
// independently changed beat. A newer script may also have new scenes.
export function mergeDraft(base,draft,current,path='dialogue'){
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 if(same(base,draft)||same(draft,current))return current
 if(same(base,current))return draft
 if(!base||typeof base!=='object'||'text' in base||!current||typeof current!=='object')
  throw Error('Conflicting changes at '+path+'. Copy your edits before reloading.')
 const merged=structuredClone(current)
 for(const key of Object.keys(base)){
  if(same(base[key],draft[key]))continue
  if(!Object.hasOwn(current,key))throw Error('Missing '+path+'.'+key)
  merged[key]=mergeDraft(base[key],draft[key],current[key],path+'.'+key)
 }
 return merged
}
