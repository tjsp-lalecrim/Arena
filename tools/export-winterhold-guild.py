"""Generated masters + compatible existing assets, never original game pixels."""
from pathlib import Path
from PIL import Image,ImageEnhance,ImageOps
import json,hashlib,importlib.util
R=Path(__file__).resolve().parents[1];M=R/'art/masters/winterhold-guild-v01';A=R/'doc/arte/winterhold-guild-v01'
s=importlib.util.spec_from_file_location('surfaces',R/'tools/export-m02-surface-atlas.py');mod=importlib.util.module_from_spec(s);s.loader.exec_module(mod)
src=Image.open(M/'materials.png').convert('RGB');atlas=Image.new('RGBA',(384,768));d=Image.new('RGBA',(768,768));tiles={};objects={};count=0
def put(name,im):
 global count
 atlas.paste(im,(count%8*48,count//8*48));tiles[name]=256+count;count+=1
def oldtile(im,i):
 k=i%256;return im.crop((k%8*48,k//8*48,k%8*48+48,k//8*48+48))
floor=mod.periodic(src.crop((0,0,src.width//2,src.height)).resize((96,96),Image.Resampling.LANCZOS),True)
for k in range(4):put('blue.'+str(k),floor.crop((k%2*48,k//2*48,k%2*48+48,k//2*48+48)))
old=Image.open(R/'img/tilesets/Arena_Rihad_Interiors_V01_C.png').convert('RGBA')
for k in range(9):put('rug.'+str(k),oldtile(old,276+k))
put('counterTop',oldtile(old,294))
wall=src.crop((src.width//2,0,src.width,src.height)).resize((96,96),Image.Resampling.LANCZOS).crop((24,0,72,96));wall=mod.periodic(wall,False)
for name,im in [('cap',ImageEnhance.Brightness(wall.crop((0,0,48,48))).enhance(.55)),('upper',wall.crop((0,0,48,48))),('lower',wall.crop((0,48,48,96)))]:put(name,im)
tiles['solid']=383
props=Image.open(M/'props.png').convert('RGBA');assert props.getextrema()[3][0]==0
# The generated sheet is NOT a mathematically exact4column grid. Tight source
# rectangles prevent a neighbouring object's alpha from shrinking the fitting.
sourceRects=[[150,80,565,645],[720,70,950,655],[1088,260,1450,460],[1550,190,2040,530]]
assert props.size==(2172,724),'Source rectangles belong to this preserved master'
for name,i,rect,flip in [('shelf',0,[0,0,96,144],False),('shelfW',1,[96,0,48,144],True),('beakers',2,[144,0,48,48],False),('chart',3,[192,0,96,96],False)]:
 q=props.crop(sourceRects[i]);q=q.crop(q.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox());q=ImageOps.mirror(q)if flip else q;q.thumbnail((rect[2]-4,rect[3]-4),Image.Resampling.LANCZOS);d.alpha_composite(q,(rect[0]+(rect[2]-q.width)//2,rect[1]+rect[3]-q.height));objects[name]={'rect':rect,'sourceRect':sourceRects[i],'mirrored':flip}
oldprops=Image.open(R/'img/tilesets/Arena_Rihad_Interiors_V01_D.png').convert('RGBA')
for name,rect,source in [('table',[0,192,96,96],[96,0,192,96]),('counter',[96,192,144,48],[192,0,336,48]),('brazier',[240,192,48,48],[96,144,144,192]),('door',[384,0,48,96],[0,0,48,96])]:
 q=oldprops.crop(source)
 if name=='counter':q=ImageOps.contain(q.crop(q.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox()),(rect[2],rect[3]),Image.Resampling.LANCZOS)
 d.alpha_composite(q,(rect[0]+(rect[2]-q.width)//2,rect[1]+rect[3]-q.height));objects[name]={'rect':rect,'reuse':source}
mu2=Image.open(R/'img/pictures/Arena_Guild_Window_MU2_V01.png').convert('RGBA');assert mu2.size==(96,96);d.alpha_composite(mu2,(288,0));objects['windowMU2']={'rect':[288,0,96,96],'source':'img/pictures/Arena_Guild_Window_MU2_V01.png','keepAspect':True}
atlas.save(R/'img/tilesets/Arena_Winterhold_Guild_V01_C.png');d.save(R/'img/tilesets/Arena_Winterhold_Guild_V01_D.png')
identity=Image.open(M/'thelen.png').convert('RGBA');assert identity.getextrema()[3][0]==0
face=identity.crop((0,0,identity.width//2,identity.height));face=face.crop(face.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox());face.thumbnail((140,140),Image.Resampling.LANCZOS);f=Image.new('RGBA',(144,144));f.alpha_composite(face,((144-face.width)//2,144-face.height));f.save(R/'img/faces/Arena_Thelen_V01.png')
body=identity.crop((identity.width//2,0,identity.width,identity.height));body=body.crop(body.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox());body.thumbnail((42,60),Image.Resampling.LANCZOS);b=Image.new('RGBA',(144,256))
for x in range(3):b.alpha_composite(body,(x*48+(48-body.width)//2,62-body.height))
b.save(R/'img/characters/$Arena_Thelen_V01.png')
files=['img/tilesets/Arena_Winterhold_Guild_V01_C.png','img/tilesets/Arena_Winterhold_Guild_V01_D.png','img/faces/Arena_Thelen_V01.png','img/characters/$Arena_Thelen_V01.png']+[str(p.relative_to(R)).replace('\\','/')for p in M.glob('*.png')]
(A/'exports.json').write_text(json.dumps({'sheet':'Arena_Winterhold_Guild_V01_C','props':'Arena_Winterhold_Guild_V01_D','tiles':tiles,'objects':objects,'tileSize':48,'thelen':{'character':'$Arena_Thelen_V01','face':'Arena_Thelen_V01','direction':2,'stationary':True,'unusedDirections':'Transparent, not fake walking frames'},'reuse':'Rihad red carpet, table/brazier/door copied; counter trimmed and fitted to new grid slot; neutral side shelf reflected for west-facing wall, documented artistic orientation, not a new source view.','files':[{'path':p,'size':list(Image.open(R/p).size),'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest()}for p in files]},ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('Guild C/D, separate props and stationary Thelen+portrait exported.')
