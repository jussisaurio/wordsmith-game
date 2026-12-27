import {landscape} from './title-landscape.js'
import {paint} from './room-art.js'

// Nine rows of type. Both impressions use the same cuts and gilt edge.
const type={
 W:['####.....####','.##.......##.','.##...#...##.','.##..###..##.','..##.###.##..','..####.####..','..####.####..','...##...##...','...##...##...'],
 O:['..####..','.##..##.','##....##','##....##','##....##','##....##','##....##','.##..##.','..####..'],
 R:['#######..','.##...##.','.##...##.','.##...##.','.######..','.##.##...','.##..##..','.##...##.','####..###'],
 D:['######..','.##..##.','.##...##','.##...##','.##...##','.##...##','.##...##','.##..##.','######..'],
 S:['.######','##...##','##....#','###....','.#####.','....###','#....##','##...##','######.'],
 M:['###.....###','.###...###.','.###...###.','.####.####.','.##.###.##.','.##..#..##.','.##.....##.','.##.....##.','####...####'],
 I:['####','.##.','.##.','.##.','.##.','.##.','.##.','.##.','####'],
 T:['########','#..##..#','...##...','...##...','...##...','...##...','...##...','...##...','..####..'],
 H:['####.####','.##...##.','.##...##.','.##...##.','.#######.','.##...##.','.##...##.','.##...##.','####.####']
}
const marks=new Map()
function lettering(title){
 const plate=new OffscreenCanvas(480,108),c=plate.getContext('2d')
 const glyphs=[...title.toUpperCase()].map(letter=>type[letter])
 const width=glyphs.reduce((sum,g)=>sum+g[0].length*4+7,-7)
 const blocks=[]
 let x=Math.floor((480-width)/2)
 for(const glyph of glyphs){
  glyph.forEach((row,j)=>[...row].forEach((pixel,i)=>{
   if(pixel==='#')blocks.push([x+i*4,32+j*5])
  }))
  x+=glyph[0].length*4+7
 }
 function stamp(dx,dy,spread,fill){
  c.fillStyle=fill
  for(const [x,y] of blocks)c.fillRect(x+dx-spread,y+dy-spread,4+spread*2,5+spread*2)
 }
 for(let i=6;i>=0;i--)stamp(0,i,4,'#1a1d37')
 stamp(0,5,2,'#73333a')
 stamp(0,2,2,'#b25532')
 stamp(0,0,2,'#36233a')
 stamp(0,-1,0,'#fffada')
 const gold=c.createLinearGradient(0,32,0,77)
 for(const [stop,color] of [[0,'#fffbe2'],[.46,'#ffec92'],[.47,'#ffcd57'],[.86,'#ffa33c'],[1,'#ffdd69']])gold.addColorStop(stop,color)
 stamp(0,0,0,gold)
 const bar=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 for(const side of [-1,1]){
  const start=side===1?252:96
  bar(start,94,132,3,'#22213a')
  bar(start+2,94,128,1,'#ffda79')
  for(let i=-3;i<=3;i++)bar(240+side*150-3+Math.abs(i),94+i,7-2*Math.abs(i),1,'#ffd265')
 }
 for(const [size,col] of [[9,'#282341'],[7,'#ffc252'],[4,'#bb4931'],[2,'#fff4b1']]){
  for(let i=-size;i<=size;i++)bar(240-size+Math.abs(i),94+i,1+2*(size-Math.abs(i)),1,col)
 }
 return plate
}

export function drawTitle(c,film,t,reduce){
 const {title,sprite}=film.identity
 if(!marks.has(title))marks.set(title,lettering(title))
 const time=reduce?1:t
 landscape(c,time,reduce)
 c.save()
 c.imageSmoothingEnabled=false
 c.translate(192,139);c.scale(3,3)
 paint(c,sprite,time,'up')
 c.restore()
 c.drawImage(marks.get(title),0,0)
 if(!reduce){
  const k=Math.round(Math.max(0,Math.sin(time*2.7))*3)
  c.fillStyle='#fffee3'
  c.fillRect(240-k,93,k*2+1,1);c.fillRect(240,93-k,1,k*2+1)
 }
}
