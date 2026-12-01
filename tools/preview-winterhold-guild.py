"""Source-coordinate diagram and integrated captures; no original pixels shipped."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/winterhold-guild-v01';O=R/'doc/evidencias/winterhold-guild-v01'
s=json.loads((R/'doc/mapas/WINTERHOLD_GUILD_M03.json').read_text(encoding='utf8'));im=Image.new('RGB',(1040,880),'#18232c');d=ImageDraw.Draw(im);font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
d.text((12,12),'MAGE5 / crop viewX8-18,Y5-24 / escala3',font=font,fill='white')
for y,row in enumerate(s['cells']):
 for x,c in enumerate(row):
  col='#7a858a'if c['solid']else'#335b77';col='#9b7049'if c['counter']else col;col='#923f30'if c['floor']==2 and not c['solid']else col;d.rectangle((80+x*18,48+y*18,96+x*18,64+y*18),fill=col)
for label,p,color in [('Thelen',(12,8),'#e1b44f'),('Saida',(11,24),'#b1e2da')]:
 x=24-p[0]-8;y=p[1]-5;d.ellipse((80+x*18,48+y*18,96+x*18,64+y*18),fill=color);d.text((310,100 if label=='Thelen' else 350),label+' MIF'+str(p),font=font,fill=color)
for i,(label,file)in enumerate([('Sala / escala real','sala.png'),('Estantes laterais','estantes.png'),('Thelen / retrato integrado','retrato-pagina1.png')]):
 x=532 if i==0 else 12+(i-1)*520;y=12 if i==0 else 450;d.text((x,y),label,font=font,fill='white');q=Image.open(O/file).convert('RGB');q.thumbnail((495,380));im.paste(q,(x,y+28))
im.save(A/'comparacao.png');print('Guild source/game comparison prepared; original textures remain ignored.')
