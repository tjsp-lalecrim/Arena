"""Comparisons: source geometry/game in repo; original pixels ONLY in ignored tmp."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/winterhold-exterior-v01';O=R/'doc/evidencias/winterhold-v01';T=R/'tmp/winterhold-exterior'
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
im=Image.new('RGB',(1040,860),'#17212b');d=ImageDraw.Draw(im)
for i,(label,p) in enumerate([('Planta reconstruida / crop original',A/'source-clip.png'),('Guilda / DMU + MMUGUILD + TMU',O/'guilda.png'),('Fachada frontal / MBS1 e DBS1',O/'frontal.png'),('Fachada lateral / volume preservado',O/'lateral.png')]):
 x=12+i%2*520;y=12+i//2*425;d.text((x,y),label,font=font,fill='white');q=Image.open(p).convert('RGB');q.thumbnail((500,385));im.paste(q,(x+(500-q.width)//2,y+32))
im.save(A/'comparacao-planta-jogo.png')
# This comparison intentionally stays out of Git and distribution.
e=json.loads((A/'exports.json').read_text(encoding='utf8'));atlas=Image.open(R/'img/tilesets/Arena_Winterhold_V01_C.png').convert('RGB');props=Image.open(R/'img/tilesets/Arena_Winterhold_V01_D.png').convert('RGBA')
rows=[('NROAD.IMG-0','road.0'),('NSIDWALK.IMG-0','walk.0'),('NGRASS.IMG-0','grass.0'),('SSIDWALK.IMG-0','snowwalk.0'),('MBS1.SET-0','plinth.upper.plain'),('MBS3.SET-0','stone.upper.plain'),('MMUGUILD.SET-0','guild.upper.plain')]
out=Image.new('RGB',(740,len(rows)*150+48),'#222a32');dr=ImageDraw.Draw(out);dr.text((10,8),'Original instalado | exportacao48px ampliada (nao escala do jogo)',font=font,fill='white')
for i,(suffix,key)in enumerate(rows):
 f=next(T.glob('*-'+suffix+'.png'));q=Image.open(f).convert('RGB').resize((128,128),Image.Resampling.NEAREST);y=48+i*150;out.paste(q,(10,y));k=e['tiles'][key]%256;b=atlas.crop((k%8*48,k//8*48,k%8*48+48,k//8*48+48)).resize((128,128),Image.Resampling.NEAREST);out.paste(b,(170,y));dr.text((320,y+20),suffix+' -> '+key,font=font,fill='white')
out.save(T/'comparacao-original-export.png')
print('Versioned geometry/game comparison; original texture comparison kept ignored.')
