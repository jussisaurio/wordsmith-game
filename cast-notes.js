export function parseCast(text,file){
 const rows=new Map()
 for(const line of text.split('\n')){
  if(!line.startsWith('|')||line.startsWith('| ID |')||line.startsWith('| ---'))continue
  const cells=line.slice(1,-1).split('|').map(s=>s.trim())
  const [id,character,background,wants,blindSpot,voice,beats]=cells
  if(!line.endsWith('|')||cells.length!==7||cells.some(s=>!s)||rows.has(id))
   throw Error('Invalid character brief in '+file+' for '+id)
  rows.set(id,{character,background,wants,blindSpot,voice,beats})
 }
 return rows
}
