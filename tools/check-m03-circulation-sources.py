"""Bounded, read-only surface/anchor evidence. Original pixels stay ignored."""
from pathlib import Path
from collections import Counter
import json,os,hashlib
from PIL import Image,ImageDraw
R=Path(__file__).resolve().parents[1];os.chdir(R)
A=R/'doc/arte/m03-circulation-v01';A.mkdir(parents=True,exist_ok=True)
O=R/'tmp/m03-circulation';O.mkdir(parents=True,exist_ok=True)
reader=R/'tmp/rihad-review/inspect.py'
if not reader.exists():raise SystemExit('Leitores originais ausentes; reconstruir cache de consulta.')
ns={};exec(reader.read_text(encoding='utf8').split('def flat_counts')[0],ns);read=ns['read'];reports=[]
for mif,source in [('42110737.MIF','fortress-ice-v01'),('41418704.MIF','labyrinthian-v01')]:
 w,h,levels=ns['mif'](mif);prior=json.loads((R/f'doc/arte/{source}/sources.json').read_text(encoding='utf8'))
 for n,l in enumerate(levels,1):
  if source=='fortress-ice-v01':reg=prior['registry']
  else:reg=prior['levels'][n-1]['registry']
  entries=[];detailCounts=Counter()
  for i,v in enumerate(l['MAP1']):
   if 0<v<32768 and v>>8==(v&255):
    res=reg[(v&255)-1]['resource']
    if not (res.startswith('STR')or res in ['ISD.IMG','ISU.IMG']):continue
    x,y=i%w,i//w;approach=[]
    for dx,dy in [(0,-1),(0,1),(-1,0),(1,0)]:
     xx,yy=x+dx,y+dy
     if not(0<=xx<w and 0<=yy<h):continue
     q=l['MAP1'][yy*w+xx];f=l['FLOR'][yy*w+xx]>>8
     if (q==0 or q>>12==8) and f<12:approach.append({'original':[xx,yy],'view':[w-1-xx,yy],'floor':reg[f]})
    entries.append({'kind':'stairs','original':[x,y],'view':[w-1-x,y],'resource':res,'raw':hex(v),'approaches':approach})
  for i,v in enumerate(l['FLOR']):
   f=v>>8;res=reg[f] if f<12 else {'resource':{12:'IPIT.IMG' if w==96 else 'DNG2PIT.IMG',13:'IWATER.IMG' if w==96 else 'DNG2WATR.IMG',14:'DNG2LAVA.IMG'}[f],'frame':0}
   if res['resource']=='FLOORB.SET'and res['frame']==1 or res['resource']=='RFLOORD.SET'and res['frame']in(1,2):
    detailCounts[res['resource']+'#'+str(res['frame'])]+=1
    chosen=(source=='labyrinthian-v01' and ((n==1 and (i%w,i//w)in[(45,3),(53,3)])or(n==2 and (i%w,i//w)in[(27,5),(28,7),(27,8),(29,8)])))
    if chosen:
     q=l['MAP1'][i];entries.append({'kind':'floor-detail','original':[i%w,i//w],'view':[w-1-i%w,i//w],**res,'rawFloor':hex(v),'map1':hex(q),'clearCell':q==0 or q>>12==8})
  reports.append({'mif':mif,'level':n,'INF':l['INFO'],'size':[w,h],'floorDetailCountsIncludingUnderVolumes':dict(detailCounts),'entries':entries})
names=['42110737.MIF','FORTI1.INF','FORTI2.INF','41418704.MIF','LABRNTH1.INF','LABRNTH2.INF','ISD.IMG','ISU.IMG','STRDWN2.IMG','STRUP2.IMG','IPIT.IMG','DNG2PIT.IMG','FLOORB.SET','RFLOORD.SET']
_,_,lab=ns['mif']('41418704.MIF');l=lab[1];x,y=16,3;assert l['MAP1'][y*100+x]==0 and l['FLOR'][y*100+x]>>8==12
pit={'mif':'41418704.MIF','level':2,'original':[x,y],'view':[99-x,y],'floor':'DNG2PIT.IMG','neighbourhood':[{'original':[xx,yy],'map1':hex(l['MAP1'][yy*100+xx]),'floorIndex':l['FLOR'][yy*100+xx]>>8}for yy in range(y-1,y+2)for xx in range(x-1,x+2)],'limit':'Single-cell material detail, not full source pit silhouette or access proof.'}
proof={'coordinates':'zero-based MIF; viewX=width-1-MIFX; Y unchanged. Approaches from clear MAP1/dry FLOR only, not gameplay proof.','method':'Existing MIF/INF readers, installed bytes and previously decoded images. No new DOS observation; no whole-map access claim.','levels':reports,'pitSample':pit,'files':[{'name':name,'bytes':len(read(name)),'sha256':hashlib.sha256(read(name)).hexdigest()}for name in names]}
(A/'sources.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
paths=['tmp/fortress-materials/12-ISD.IMG-0.png','tmp/fortress-materials/13-ISU.IMG-0.png','tmp/fortress-materials/58-IPIT.IMG-0.png','tmp/labyrinthian-materials/STRDWN2.IMG-0.png','tmp/labyrinthian-materials/STRUP2.IMG-0.png','tmp/labyrinthian-materials/DNG2PIT.IMG-0.png','tmp/labyrinthian-materials/FLOORB.SET-1.png','tmp/labyrinthian-materials/RFLOORD.SET-1.png','tmp/labyrinthian-materials/RFLOORD.SET-2.png']
im=Image.new('RGB',(600,660),'#252a31');d=ImageDraw.Draw(im)
for k,p in enumerate(paths):
 x=k%3*200;y=k//3*220;im.paste(Image.open(R/p).convert('RGB').resize((192,192),Image.Resampling.NEAREST),(x,y+20));d.text((x+2,y+3),Path(p).name,fill='white')
im.save(O/'original-reference.png')
for l in reports:
 print(l['mif'],l['level'],'stairs',[e for e in l['entries']if e['kind']=='stairs'])
 print('clear floor details',[(e['original'],e['resource'],e['frame'])for e in l['entries']if e['kind']=='floor-detail'and e['clearCell']][:20])
