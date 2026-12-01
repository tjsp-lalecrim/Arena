"""Pack the bounded Fortress master. No original pixels are distributed."""
from pathlib import Path
import hashlib,importlib.util,json
from PIL import Image,ImageEnhance
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/fortress-ice-v01';M=R/'art/masters/fortress-ice-v01/materials-source.png'
s=importlib.util.spec_from_file_location('surfaces',R/'tools/export-m02-surface-atlas.py');mod=importlib.util.module_from_spec(s);s.loader.exec_module(mod)
source=Image.open(M).convert('RGB');atlas=Image.new('RGBA',(384,768));cells=[];tiles={}
def material(i,size):
 x,y=i%4,i//4;w,h=source.width/4,source.height/3
 return source.crop(tuple(round(v) for v in ((x+.025)*w,(y+.025)*h,(x+.975)*w,(y+.975)*h))).resize(size,Image.Resampling.LANCZOS)
def put(name,im):
 i=len(cells);assert i<127;atlas.paste(im,(i%8*48,i//8*48));tiles[name]=256+i;cells.append(name)
for name,i in [('frost',0),('ice',2),('green',3),('veins',4),('granular',5),('pit',10)]:
 tex=mod.periodic(material(i,(96,96)),True)
 for y in range(2):
  for x in range(2):put(f'{name}.{x+y*2}',tex.crop((x*48,y*48,x*48+48,y*48+48)))
for name,i in [('m',6),('n',7),('i',8),('a',9)]:
 # A square material sample is NOT stretched into a tall face: keep its
 # native aspect, take a half-width strip, then repeat along the wall.
 tex=mod.periodic(material(i,(96,96)).crop((24,0,72,96)),False)
 # Interior ceiling is FLOORA1, not the wall's side texture. The visible MV
 # one-tile cap is a darkened orthogonal reinterpretation of that source.
 cap=mod.periodic(ImageEnhance.Brightness(material(0,(48,48))).enhance(.62),True)
 for height,im in [('cap',cap),('upper',tex.crop((0,0,48,48))),('lower',ImageEnhance.Brightness(tex.crop((0,48,48,96))).enhance(.89))]:
  for edge in ('plain','left','right'):
   tile=im.copy()
   if edge!='plain':
    x=0 if edge=='left' else 44;tile.paste(ImageEnhance.Brightness(tile.crop((x,0,x+4,48))).enhance(.72),(x,0))
   put(f'{name}.{height}.{edge}',tile)
# A dedicated transparent blank cell is the logical collider, independent of art.
tiles['solid']=383
atlas.save(R/'img/tilesets/Arena_Fortress_Ice_V01_C.png')
door=Image.new('RGBA',(144,144));door.paste(material(11,(144,96)),(0,48));door.save(R/'img/characters/!$Arena_Fortress_Door_V01.png')
atlas.save(A/'atlas-scale.png');door.save(A/'door-scale.png')
paths=['art/masters/fortress-ice-v01/materials-source.png','img/tilesets/Arena_Fortress_Ice_V01_C.png','img/characters/!$Arena_Fortress_Door_V01.png']
export={'tool':'Built-in ImageGen + deterministic Pillow packing; 4x3 master, 2.5% inset; existing periodic exporter','wallSampling':'Uniform96x96 source sampling, central48x96 strip, horizontal periodic edges; never stretch a square material into a tall face. Caps derive from FLOORA1 at0.62 brightness.','tileSize':48,'sheet':'Arena_Fortress_Ice_V01_C','tilesetId':14,'tiles':tiles,'cells':cells,'files':[{'path':p,'size':list(Image.open(R/p).size),'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest()} for p in paths]}
(A/'exports.json').write_text(json.dumps(export,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Fortress: 5 effective floors + pit cut, 4 wall families, independent azure leaf; 48px / 60 C cells. FLOORB1 declared-only swatch NOT exported.')
