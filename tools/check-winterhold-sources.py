"""Read-only urban reconstruction, reusing the Rihad readers/RNG and installed bytes.
No original bitmaps exported into the repository or runtime. Cache readers required.
"""
from pathlib import Path
from collections import Counter,defaultdict
from PIL import Image,ImageDraw
import re,struct,json,hashlib,contextlib,io
import os
R=Path(__file__).resolve().parents[1];os.chdir(R);O=Path('tmp/winterhold-exterior');O.mkdir(parents=True,exist_ok=True);ns={};exec(Path('tmp/rihad-review/inspect.py').read_text(encoding='utf8').split('def flat_counts')[0],ns)
read=ns['read'];p=Path('tmp/stonekeep-review/read-exe-tables.py');s={'__file__':str(p.resolve())}
with contextlib.redirect_stdout(io.StringIO()):exec(p.read_text(encoding='utf8').split('box=')[0],s)
exe=s['out'];city=read('CITYDATA.65')
def reconstruct(name):
 at=city.index(name.encode()+b'\0');province=at//1228;local=(at%1228-28)//25;assert local<8
 x,y,_=struct.unpack_from('<HHB',city,at+20);seed=(x<<16)+y;gid=(province<<5)+local;coastal=gid in exe[0x401E2:0x4021C];variant=gid%(3 if coastal else 5)
 start=tuple(exe[0x4028F+2*((19 if coastal else 14)+variant):0x4028F+2*((19 if coastal else 14)+variant+1)]);reserved=list(exe[0x402C8:0x402E3].split(b'\0')[(5 if coastal else 0)+variant]);base=f'CITY{"W" if coastal else ""}{variant+1}.MIF';rng=seed
 def draw():
  nonlocal rng;rng=(rng*7143469)&0xffffffff;return rng>>16
 plan=[None]*36
 for i in reserved:plan[i]='reserved'
 def place(t):
  i=draw()%36
  while plan[i] is not None:i=draw()%36
  plan[i]=t
 codes=['EQ','MG','NB','TP','TV','TS','BS'];counts=[13,11,10,12,15,11,20]
 for t in range(6):place(t)
 for _ in range(plan.count(None)):
  n=draw();place(next((i for limit,i in [(0x7333,6),(0xA666,4),(0xCCCC,0),(0xE666,3)] if n<=limit),2))
 w,h,ls=ns['mif'](base);d=ls[0];blocks=[]
 for i,t in enumerate(plan):
  if t=='reserved':blocks.append({'slot':i,'file':'reserved'});continue
  rot='ABCD'[draw()%4];filename=f'{codes[t]}BD{max(draw()%counts[t],1)}{rot}.MIF';bw,bh,bs=ns['mif'](filename);dx=start[0]+20*(i%6);dy=start[1]+20*(i//6)
  for tag in ['MAP1','MAP2','FLOR']:
   for r in range(bh):d[tag][(dy+r)*w+dx:(dy+r)*w+dx+bw]=bs[0][tag][r*bw:(r+1)*bw]
  blocks.append({'slot':i,'type':codes[t],'file':filename,'offset':[dx,dy]})
 rect=struct.unpack_from('<4H',city,province*1228+20);gx=x*((rect[2]*100)//320)//100+rect[0];gy=y*((rect[3]*100)//200)//100+rect[1];terrain=read('TERRAIN.IMG')[12:];assert len(terrain)==64000
 pixel=lambda a,b:terrain[(a+b*320-12)%64000];cl=pixel(gx,gy);fallback=None
 if cl==248:
  for k in range(1,200):
   found=[(a,b,pixel(a,b)) for a,b in [(gx,gy+k),(gx,gy-k),(gx+k,gy),(gx-k,gy)] if pixel(a,b)!=248]
   if found:gx2,gy2,cl=found[0];fallback=[gx2,gy2,k];break
 climate='M' if cl in (249,250) else 'T' if cl in (251,254) else 'D' if cl in (252,253) else '?';assert climate!='?'
 return {'name':name,'province':province,'local':local,'globalID':gid,'point':[x,y],'worldPoint':[gx,gy],'terrainPixel':cl,'climate':climate,'fallback':fallback,'seed':seed,'coastal':coastal,'variant':variant,'base':base,'size':[w,h],'start':start,'reserved':reserved,'blocks':blocks,'layers':d}

r=reconstruct('Rihad');assert hashlib.sha256(struct.pack('<16384H',*r['layers']['MAP1'])).hexdigest()=='5d224c5e3cd48b1f7f382a2195d9548ed592efa2d38fc8634f4938a6f03b1bac'
c=reconstruct('Winterhold');assert (c['base'],c['size'],c['climate'])==('CITYW1.MIF',[128,128],'M')
reg=[];menus={};pending=None
for line in ns['inf']('MCN.INF').split('@FLATS')[0].splitlines():
 m=re.match(r'\s*\*MENU (\d+)',line)
 if m:pending=int(m[1])
 m=re.match(r'\s*(\w+\.(IMG|SET))\s*(?:#(\d+))?',line,re.I)
 if m:
  if pending is not None:menus[len(reg)]=pending;pending=None
  reg.extend({'resource':m[1].upper(),'frame':i} for i in range(int(m[3] or 1)))
def at(tag,x,y):return c['layers'][tag][y*128+127-x]
def texture(v):return (v&63)-1 if v>>12==10 else (v&255)-1 if v and v>>8==(v&255) else -1
def solid(v):return 0<v<0x8000
def family(idx):
 if 18<=idx<=22 or idx in (16,17):return 'guild'
 if 31<=idx<=34:return 'plinth'
 if 36<=idx<=39 or 54<=idx<=56:return 'timber'
 if idx in (44,45,46,50):return 'city'
 return 'stone'
entries=[]
for y in range(128):
 for x in range(128):
  v=at('MAP1',x,y);idx=texture(v)
  if idx not in menus:continue
  sides=[d for d,dx,dy in [(2,0,1),(4,-1,0),(6,1,0),(8,0,-1)] if 0<=x+dx<128 and 0<=y+dy<128 and not solid(at('MAP1',x+dx,y+dy))]
  entries.append({'original':[127-x,y],'view':[x,y],'menu':menus[idx],'texture':reg[idx],'sides':sides})
guild=[e for e in entries if e['menu']==2];assert len(guild)==1 and guild[0]['original']==[53,11] and guild[0]['texture']['resource']=='DMU.IMG'
# FLOR13 is the special water/chasm code, NOT texture registry index13.
floors=Counter(v>>8 for v in c['layers']['FLOR']);upper=Counter((v&127)-1 for v in c['layers']['MAP2'] if v)
crop=[60,3,84,17];cells=[];doors=[];windows=[];banners=[]
for y in range(crop[1],crop[3]):
 row=[]
 for x in range(crop[0],crop[2]):
  v=at('MAP1',x,y);idx=texture(v);u=at('MAP2',x,y);up=(u&127)-1 if u else None
  row.append({'floor':at('FLOR',x,y)>>8,'solid':solid(v),'wall':family(idx),'lower':idx,'upper':up,'raw':v})
  if idx==17:banners.append({'original':[127-x,y],'view':[x,y],'walkthrough':True})
  if up in (19,20,34,37,39,42):
   sides=[d for d,dx,dy in [(2,0,1),(4,-1,0),(6,1,0),(8,0,-1)] if 0<=x+dx<128 and 0<=y+dy<128 and not solid(at('MAP1',x+dx,y+dy))]
   if sides:windows.append({'original':[127-x,y],'view':[x,y],'side':sides[0],'texture':reg[up],'object':'guildWindow' if up==19 else 'closedWindow' if up==20 else 'civilWindow','wall':family(up)})
 cells.append(row)
for e in entries:
 x,y=e['view']
 if crop[0]<=x<crop[2] and crop[1]<=y<crop[3] and e['sides']:doors.append({**e,'side':e['sides'][0],'wall':family(texture(at('MAP1',x,y)))})
sample={'version':1,'city':'Winterhold','cropView':crop,'scale':3,'margin':2,'coordinates':'MIF/view base0; viewX=127-MIFX;Y unchanged;MV=(view-cropOrigin)*3+2','cells':cells,'entries':doors,'windows':windows,'banners':banners,'guild':guild[0]}
A=R/'doc/arte/winterhold-exterior-v01'
(R/'doc/mapas/WINTERHOLD_AMOSTRA_M03.json').write_text(json.dumps(sample,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
files=['CITYDATA.65','TERRAIN.IMG','ACD.EXE','MCN.INF','MCS.INF',c['base']]+[b['file'] for b in c['blocks'] if b['file']!='reserved']+list(dict.fromkeys(t['resource'] for t in reg))
proof={**{k:v for k,v in c.items() if k!='layers'},'method':'Rihad deterministic urban reconstruction cross-check; static installed bytes, no DOS observation. Climate fallback follows OpenTESArena WorldMapTerrain.getFailSafeAt, city filename selection ArenaCityUtils.','sourceURLs':['https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/World/ArenaCityUtils.cpp','https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/Assets/BinaryAssetLibrary.cpp'],'registry':reg,'floorCounts':dict(floors),'upperCounts':dict(upper),'guild':guild[0],'cropView':crop,'entriesInSample':doors,'sourceHashes':[{'file':f,'sha256':hashlib.sha256(read(f)).hexdigest()} for f in dict.fromkeys(files)],'limits':['Counts include under volumes, not visible/access coverage.','MAP2 texture=(value&127)-1, never highbyte-1.','FLOR13 water uses WETCHASM SEAWALL, not MTAVERN. No ice floor observed.','MCS proves snow variants, not perpetual weather or snow on every roof.','MENU2 DMU is Guild; MGATE is palace MENU13.','Upper wall/cap condensed for orthogonal sample; pitched roof not established.','No Guild interior variant selected; MQ03 and urban services inactive.']}
prior={}
for inf in ['DCN.INF','FORTI1.INF']:
 for name in set(ns['inf_index'](inf)[1]):
  b=read(name)
  if len(b)%4096:continue
  for i in range(len(b)//4096):prior.setdefault(hashlib.sha256(b[i*4096:(i+1)*4096]).hexdigest(),[]).append({'INF':inf,'resource':name,'frame':i})
proof['exactResourceReuse']=[]
for name in sorted(set(t['resource'] for t in reg)|{'SROAD.IMG','SSIDWALK.IMG','SGRASS.IMG'}):
 b=read(name)
 if len(b)%4096:continue
 for i in range(len(b)//4096):
  if match:=prior.get(hashlib.sha256(b[i*4096:(i+1)*4096]).hexdigest()):proof['exactResourceReuse'].append({'resource':name,'frame':i,'matches':match})
(A/'sources.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
im=Image.new('RGB',(920,580),'#18212b');d=ImageDraw.Draw(im)
d.text((12,12),'Winterhold / CITYW1 / MGBD2A / viewX=127-MIFX / escala3',fill='white')
for yy,row in enumerate(cells):
 for xx,q in enumerate(row):
  color={'guild':'#1e777e','timber':'#9d9c89','plinth':'#b6aa91','stone':'#535a62','city':'#313b45'}[q['wall']] if q['solid'] else ['#727780','#a6adb4','#38613a'][min(q['floor'],2)]
  d.rectangle((20+xx*32,50+yy*32,50+xx*32,80+yy*32),fill=color)
for e in doors:
 x,y=e['view'];xx=20+(x-crop[0])*32;yy=50+(y-crop[1])*32;d.rectangle((xx+7,yy+7,xx+23,yy+23),fill='#e3ad43');d.text((xx,yy),str(e['menu']),fill='black')
d.text((20,520),'2=Mages Guild;4/6=casa. Bordas: recorte tecnico, nao novas paredes originais.',fill='white');im.save(A/'source-clip.png')
print('Winterhold: CITYW1, MCN/MCS, Guild MIF(53,11), crop24x14; source cross-check passed.')
