"""Winterhold: generated masters -> 48px C/D; no original game pixels shipped."""
from pathlib import Path
from PIL import Image,ImageEnhance,ImageDraw
import importlib.util,json,hashlib
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/winterhold-exterior-v01';M=R/'art/masters/winterhold-exterior-v01'
s=importlib.util.spec_from_file_location('surfaces',R/'tools/export-m02-surface-atlas.py');mod=importlib.util.module_from_spec(s);s.loader.exec_module(mod)
src=Image.open(M/'materials.png').convert('RGB');fittings=Image.open(M/'fittings.png').convert('RGBA')
assert fittings.getextrema()[3][0]==0,'Master must have genuine alpha'
atlas=Image.new('RGBA',(384,768));props=Image.new('RGBA',(768,768));tiles={};cells=[];objects={}
def cropgrid(im,i,cols,rows,inset=0):
 w,h=im.width/cols,im.height/rows;x,y=i%cols,i//cols
 return im.crop(tuple(round(v) for v in ((x+inset)*w,(y+inset)*h,(x+1-inset)*w,(y+1-inset)*h)))
def mat(i,size):return cropgrid(src,i,4,2,.025).resize(size,Image.Resampling.LANCZOS)
def put(name,im):
 i=len(cells);assert i<127;atlas.paste(im,(i%8*48,i//8*48));tiles[name]=256+i;cells.append(name)
def field(name,im):
 b=mod.periodic(im.convert('RGB').resize((96,96),Image.Resampling.LANCZOS),True)
 for k in range(4):put(name+'.'+str(k),b.crop((k%2*48,k//2*48,k%2*48+48,k//2*48+48)))
for name,i in [('road',0),('walk',1),('grass',2),('snowwalk',3)]:field(name,mat(i,(96,96)))
fort=Image.open(R/'art/masters/fortress-ice-v01/materials-source.png').convert('RGB')
# Previously generated FLOORB1 grain was declared-only in Fortress. Here it
# has a new explicit consumer: artistic urban snow, not a byte-equivalent IMG.
snow=cropgrid(fort,1,4,3,.025);field('snowgrass',snow)
field('snowroad',Image.blend(snow.resize((96,96),Image.Resampling.LANCZOS),mat(0,(96,96)),.18))
plaster=mat(4,(48,96));wood=mat(5,(48,96));dark=mat(6,(48,96));guild=mat(7,(48,96))
def beam(b,rect):b.paste(wood.crop(rect),rect[:2])
timber=plaster.copy();beam(timber,(0,0,5,96));beam(timber,(43,0,48,96));beam(timber,(0,45,48,51))
base=timber.copy();base.paste(dark.crop((0,48,48,96)),(0,48))
city=Image.open(R/'img/tilesets/Arena_Stonekeep_KL_V01_D.png').convert('RGB').crop((0,48,48,144))
for family,b in [('timber',timber),('plinth',base),('stone',dark),('guild',guild),('city',city)]:
 b=mod.periodic(b,False);cap=mod.periodic(ImageEnhance.Brightness(b.crop((0,0,48,48))).enhance(.62),True)
 for h,im in [('cap',cap),('upper',b.crop((0,0,48,48))),('lower',ImageEnhance.Brightness(b.crop((0,48,48,96))).enhance(.9))]:
  for edge in ['plain','left','right']:
   q=im.copy()
   if edge!='plain':
    x=0 if edge=='left' else 44;q.paste(ImageEnhance.Brightness(q.crop((x,0,x+4,48))).enhance(.75),(x,0))
   put(family+'.'+h+'.'+edge,q)
tiles['solid']=383
def obj(name,i,rect):
 q=cropgrid(fittings,i,4,2);box=q.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox();assert box
 q=q.crop(box);q.thumbnail((rect[2],rect[3]),Image.Resampling.LANCZOS)
 x,y=rect[:2];x+=(rect[2]-q.width)//2;y+=rect[3]-q.height
 props.alpha_composite(q,(x,y));objects[name]={'rect':rect,'masterCell':i,'alphaCrop':box}
# Native D right half: renderer's existing 640/642 module contract.
obj('civilDoor',0,[384,0,48,96]);obj('guildDoor',1,[480,0,48,96])
obj('guildWindow',2,[0,0,96,96]);obj('civilWindow',3,[96,0,96,96]);obj('closedWindow',7,[192,0,96,96])
obj('gateLeft',4,[0,144,144,144]);obj('gateRight',5,[144,144,144,144]);obj('guildBanner',6,[288,144,96,96])
# Optional curb masks live independently above an unmodified floor field.
# Four cardinal edges can combine at a corner without changing texture phase.
for mask in range(16):
 q=Image.new('RGBA',(48,48));d=ImageDraw.Draw(q)
 for bit,rect,ink in [(1,(0,0,47,3),(0,3,47,3)),(2,(44,0,47,47),(44,0,44,47)),(4,(0,44,47,47),(0,44,47,44)),(8,(0,0,3,47),(3,0,3,47))]:
  if mask&bit:d.rectangle(rect,fill=(149,154,158,210));d.line(ink,fill=(36,42,49,210),width=1)
 props.alpha_composite(q,((mask%8)*48,336+(mask//8)*48))
objects['curbMasks']={'rect':[0,336,384,96],'bits':'N1,E2,S4,W8','method':'Deterministic independent edge overlay; no embedded floor, physical footprint or new generated material.'}
atlas.save(R/'img/tilesets/Arena_Winterhold_V01_C.png');props.save(R/'img/tilesets/Arena_Winterhold_V01_D.png');atlas.save(A/'atlas-scale.png');props.save(A/'fittings-scale.png')
paths=[str(p.relative_to(R)).replace('\\','/') for p in [M/'materials.png',M/'fittings.png',R/'img/tilesets/Arena_Winterhold_V01_C.png',R/'img/tilesets/Arena_Winterhold_V01_D.png',R/'art/masters/fortress-ice-v01/materials-source.png',R/'img/tilesets/Arena_Stonekeep_KL_V01_D.png']]
out={'tileSize':48,'sheet':'Arena_Winterhold_V01_C','props':'Arena_Winterhold_V01_D','tilesetId':16,'tiles':tiles,'cells':cells,'objects':objects,'reuse':{'snow':'Fortress master cell1; new urban snow consumer, artistic compatibility only','cityWall':'Stonekeep CASK export; provisional compatible dark block wall, not exact CITYWALL original'},'sampling':'4x2 master,2.5% inset; periodic96x96 fields;48x96 wall strip; wood framing composed separately; caps derived from upper wall. Transparent fittings trimmed with12alpha threshold for bounds only, alpha preserved; aspect fitted without stretching.','files':[{'path':p,'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest(),'size':list(Image.open(R/p).size)} for p in paths]}
(A/'exports.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Winterhold: 6 floor fields,5 wall families,8 independent fittings; C/D48px.')
