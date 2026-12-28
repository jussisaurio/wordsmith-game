"""Rebuild the HUD type from the in-game lettering with uv run --with fonttools tools/pixel-font.py."""
import json, subprocess
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

letters=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    'import {alphabet} from "./pixel-type.js";console.log(JSON.stringify(alphabet))']))
for base,marks in [('a','àá'),('e','èé'),('i','ìí'),('o','òó'),('u','ùú')]:
    for ch,accent in zip(marks,[[8,4],[2,4]]):
        letters[ch]=accent+letters[base][2:]
letters['‘']=[1,2,2]
letters['–']=letters['—']
font=FontBuilder(1024,isTTF=True)
names={ord(c):'uni%04X'%ord(c) for c in letters}
glyphs,metrics={},{}
for ch,rows in [('',[0]),*letters.items()]:
    key=names[ord(ch)] if ch else '.notdef'
    pen=TTGlyphPen(None)
    width=max(rows).bit_length()
    for j,row in enumerate(rows):
        for i in range(width):
            if not row&(1<<i):continue
            x,y=(width-1-i)*128,(6-j)*128
            pen.moveTo((x,y));pen.lineTo((x,y+128));pen.lineTo((x+128,y+128));pen.lineTo((x+128,y));pen.closePath()
    glyphs[key]=pen.glyph()
    metrics[key]=((width+1)*128 if width else 384,0)
font.setupGlyphOrder(list(glyphs))
font.setupCharacterMap(names)
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=896,descent=-128)
font.setupNameTable({'familyName':'Marigold','styleName':'Regular','psName':'Marigold-Regular'})
font.setupOS2(sTypoAscender=896,sTypoDescender=-128,usWinAscent=896,usWinDescent=128)
font.setupPost()
font.font.recalcTimestamp=False
font.font['head'].created=font.font['head'].modified=3800000000
font.save('marigold.ttf')
