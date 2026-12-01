"""Bounded Labyrinthian materials; reuse existing generated pixels, no original pixels."""
from pathlib import Path
from PIL import Image,ImageEnhance
import json,hashlib,importlib.util
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/labyrinthian-v01';M=R/'art/masters/labyrinthian-v01/materials-source.png'
s=importlib.util.spec_from_file_location('surfaces',R/'tools/export-m02-surface-atlas.py');mod=importlib.util.module_from_spec(s);s.loader.exec_module(mod)
src=Image.open(M).convert('RGB');out=Image.new('RGBA',(384,768));tiles={};cells=[]
def material(i,size):
 x,y=i%3,i//3;w,h=src.width/3,src.height/2
 return src.crop(tuple(round(v) for v in ((x+.025)*w,(y+.025)*h,(x+.975)*w,(y+.975)*h))).resize(size,Image.Resampling.LANCZOS)
def put(name,im):
 i=len(cells);assert i<127;out.paste(im,(i%8*48,i//8*48));tiles[name]=256+i;cells.append(name)
def tile(im,id):
 i=id%256;return im.crop((i%8*48,i//8*48,i%8*48+48,i//8*48+48))
fang=Image.open(R/'img/tilesets/Arena_Fang_Mine_V01_C.png').convert('RGBA')
pit=Image.open(R/'img/tilesets/Arena_Stonekeep_KL_V01_D.png').convert('RGBA')
for f,i in [('slab',0),('mottled',1)]:
 b=mod.periodic(material(i,(96,96)),True)
 for k in range(4):put(f+'.'+str(k),b.crop((k%2*48,k//2*48,k%2*48+48,k//2*48+48)))
for k in range(4):put('cobble.'+str(k),tile(fang,260+k))
# DNG2PIT differs from CASK: reuse dark masonry as an explicit provisional
# cut-side interpretation, never claim a byte-equivalent original material.
cut=ImageEnhance.Brightness(pit.crop((0,48,96,144))).enhance(.70)
for k in range(4):put('pit.'+str(k),cut.crop((k%2*48,k//2*48,k%2*48+48,k//2*48+48)))
for f,i,capSource in [('o',2,'cobble'),('l',3,'slab'),('d',4,'mottled')]:
 b=mod.periodic(material(i,(96,96)).crop((24,0,72,96)),False)
 if capSource=='cobble':cap=ImageEnhance.Brightness(tile(fang,260).convert('RGB')).enhance(.62)
 else:cap=ImageEnhance.Brightness(material(0 if capSource=='slab' else 1,(48,48))).enhance(.62)
 cap=mod.periodic(cap,True)
 for height,im in [('cap',cap),('upper',b.crop((0,0,48,48))),('lower',ImageEnhance.Brightness(b.crop((0,48,48,96))).enhance(.89))]:
  for edge in ['plain','left','right']:
   q=im.copy()
   if edge!='plain':
    x=0 if edge=='left' else 44;q.paste(ImageEnhance.Brightness(q.crop((x,0,x+4,48))).enhance(.72),(x,0))
   put(f+'.'+height+'.'+edge,q)
tiles['solid']=383;out.save(R/'img/tilesets/Arena_Labyrinthian_V01_C.png');out.save(A/'atlas-scale.png')
leaf=Image.new('RGBA',(144,144));leaf.paste(material(5,(144,96)),(0,48));leaf.save(R/'img/characters/!$Arena_Labyrinthian_Door_V01.png');leaf.save(A/'door-scale.png')
paths=[M.relative_to(R).as_posix(),'img/tilesets/Arena_Labyrinthian_V01_C.png','img/characters/!$Arena_Labyrinthian_Door_V01.png','img/tilesets/Arena_Fang_Mine_V01_C.png','img/tilesets/Arena_Stonekeep_KL_V01_D.png']
e={'tileSize':48,'sheet':'Arena_Labyrinthian_V01_C','tilesetId':15,'cells':cells,'tiles':tiles,'sampling':'3x2 master,2.5% inset, uniform96x96 material sampling; central48x96 wall strip, existing periodic exporter; no square-to-tall texture deformation. Leaf adapted to3tile aperture.','reuse':{'cobble':'Fang C260–263/earth, source FLOORD01 == RFLOORD#0','pit':'Stonekeep KL D520/521/528/529, dark CASK masonry96x96; artistic provisional interpretation of DNG2PIT, not same original resource'},'files':[{'path':p,'size':list(Image.open(R/p).size),'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest()} for p in paths]}
(A/'exports.json').write_text(json.dumps(e,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Labyrinthian:43 C cells /2 new floors + reused cobble/cut +3 wall families + rust leaf.')
