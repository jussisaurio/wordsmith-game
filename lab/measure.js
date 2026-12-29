export function inspectLayout({width,height,dpr,pageWidth,board,expected,words,misses,spill},baseline){
 const issues=[]
 if(pageWidth>width+1)issues.push('Page too wide by '+(pageWidth-width)+'px')
 if(expected!==words)issues.push('Expected '+expected+' words')
 if(board.left<-.51||board.top<-.51||board.left+board.width>width+.51||board.top+board.height>height+.51)
  issues.push('Board extends outside viewport')
 if(!board.width||Math.abs(board.width*2/3-board.height)>.51)issues.push('Check aspect ratio')
 const pitch=board.width*dpr/480
 if(pitch>=1&&Math.abs(Math.round(pitch)-pitch)>.001)issues.push('Fractional pixel pitch')
 if(baseline&&['top','left','width','height'].some(k=>Math.abs(board[k]-baseline[k])>.51))
  issues.push('Board moved between saves')
 if(misses.length)issues.push('Blocked tiles '+misses.join(', '))
 if(spill>1)issues.push('Inventory too wide by '+spill+'px')
 return issues
}
