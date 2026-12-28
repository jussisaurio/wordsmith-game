// Fixed story beats keep their identities when a conversation grows.
export const cast={
 village:'hero pip skipper keeper gardener baker miller mate groom officiant photographer'.split(' '),
 junction:'hero ned grower chef groom mike mate tess porter projectionist kit nell bartender graves'.split(' '),
 venice:'hero captain groom pilot king master mate ida alba bill vera dot walrus lina beppe keeper saurus gilder pia bruna postmistress porter'.split(' ')
}
export const anchorText=value=>value?.text??value
export function turns(id,value){
 if(value?.omit)return []
 return [[value?.speaker??id,anchorText(value)],...value?.after??[]]
}
export const canExtend=(chapter,group,key)=>!!cast[chapter]&&!(group==='kitchen'&&key==='missing')
