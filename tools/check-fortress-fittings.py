"""Read-only, bounded original door/ornament bindings; decoded pixels ignored."""
from pathlib import Path
from collections import defaultdict
from PIL import Image,ImageDraw
import os,json,hashlib
R=Path(__file__).resolve().parents[1];os.chdir(R);A=R/'doc/arte/fortress-fittings-v01';A.mkdir(parents=True,exist_ok=True);O=R/'tmp/fortress-fittings';O.mkdir(parents=True,exist_ok=True)
p=R/'tmp/rihad-review/inspect.py'
if not p.exists():raise SystemExit('Leitor/cache original ausente; não criar defaults.')
ns={};exec(p.read_text(encoding='utf8').split('def flat_counts')[0],ns);read=ns['read'];w,h,ls=ns['mif']('42110737.MIF');prior=json.loads((R/'doc/arte/fortress-ice-v01/sources.json').read_text(encoding='utf8'));reg=prior['registry'];caps={int(k):v for k,v in prior['caps'].items()};sides={int(k):v for k,v in prior['sides'].items()};groups=defaultdict(list);doors=[];props=[]
families=['ICE'+c+'.SET'for c in 'BCDEFGHJK']
for n,l in enumerate(ls,1):
 assert ns['inf_index'](l['INFO'])[1]==[v['resource']for v in reg]
 flats,_=ns['inf_index'](l['INFO']);propGroups=defaultdict(list)
 for i,v in enumerate(l['MAP1']):
  if v>>12==8 and (flats[v&4095][1]is None or flats[v&4095][1]<=13):propGroups[flats[v&4095]].append([i%w,i//w])
 props.extend({'level':n,'resource':r,'ITEM':item,'count':len(positions),'firstOriginal':positions[0]}for(r,item),positions in propGroups.items())
 for i,v in enumerate(l['MAP1']):
  x,y=i%w,i//w;anchor={'level':n,'original':[x,y],'view':[w-1-x,y],'raw':hex(v)}
  if v>>12==11:
   r=reg[(v&63)-1];approaches=[]
   for d,dx,dy in [(8,0,-1),(2,0,1),(4,1,0),(6,-1,0)]:
    xx,yy=x+dx,y+dy
    if 0<=xx<w and 0<=yy<h:
     q=l['MAP1'][yy*w+xx];f=l['FLOR'][yy*w+xx]>>8
     if (q==0 or q>>12==8)and f<12:approaches.append({'viewDirection':d,'original':[xx,yy],'view':[w-1-xx,yy],'floor':reg[f]})
   locks=[l['LOCK'][j:j+3]for j in range(0,len(l.get('LOCK',[])),3)if l['LOCK'][j:j+2]==[x,y]]
   doors.append({**anchor,**r,'approaches':approaches,'LOCK':locks})
  if 0<v<32768:
   uses=[('wall',reg[(v&255)-1])]if v>>8==(v&255)else[('raisedSide',reg[sides[v&15]]),('raisedCap',reg[caps[v>>4&15]])]
   for kind,r in uses:
    if r['resource']in families:groups[(r['resource'],r['frame'])].append({**anchor,'use':kind})
files=['42110737.MIF','FORTI1.INF','FORTI2.INF']+families+['IDOOR'+str(i)+'.IMG'for i in range(1,7)]+['MCELL.IMG'];compare=['DCAS2.IMG','DCAS3.IMG','DCAS4.IMG','MDOOR4.IMG','MDOOR6.IMG','PORTCULS.IMG','SCELL.IMG','CELDOOR2.IMG'];matches=[]
for f in files[12:]:
 for g in compare:
  if read(f)==read(g):matches.append([f,g])
proof={'date':'2026-12-07','method':'Static installed MIF/INF and resource bytes via existing readers, no new DOS observation. Counts under volumes do not imply visibility/access.','mif':'42110737.MIF','size':[w,h],'coordinates':'MIF0-based, viewX=95-MIFX; Y unchanged. viewDirection uses MV2S/4W/6E/8N.','doors':doors,'ornaments':[{'resource':r,'frame':f,'occurrences':p}for(r,f),p in sorted(groups.items())],'byteReuse':matches,'otherPropsSummary':props,'excluded':'ICEH#1 and ICEK#1/2/3 have no regular/raised use in either level; ICEL declared-only. Do not produce these variants.','files':[{'name':f,'bytes':len(read(f)),'sha256':hashlib.sha256(read(f)).hexdigest()}for f in files]}
(A/'sources.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
paths=[]
for r,f in sorted(groups):paths.append((f'{r} #{f}',next((R/'tmp/fortress-materials').glob('*-'+r+'-'+str(f)+'.png'))))
sheet=Image.new('RGB',(4*160,((len(paths)+3)//4)*180),'#1c232d');d=ImageDraw.Draw(sheet)
for i,(name,p)in enumerate(paths):
 x=i%4*160;y=i//4*180;sheet.paste(Image.open(p).convert('RGB').resize((152,152),Image.Resampling.NEAREST),(x+4,y+22));d.text((x+4,y+4),name,fill='white')
sheet.save(O/'ornaments-original.png')
sheet=Image.new('RGB',(7*140,170),'#1c232d');d=ImageDraw.Draw(sheet)
for i,name in enumerate(['IDOOR'+str(i)+'.IMG'for i in range(1,7)]+['MCELL.IMG']):
 p=next((R/'tmp/fortress-materials').glob('*-'+name+'-0.png'));sheet.paste(Image.open(p).convert('RGB').resize((128,128),Image.Resampling.NEAREST),(i*140+6,24));d.text((i*140+4,5),name,fill='white')
sheet.save(O/'doors-original.png')
print('Doors by resource:',{r:sum(d['resource']==r for d in doors)for r in sorted(set(d['resource']for d in doors))});print('Ornaments:',[(r,f,len(p))for(r,f),p in sorted(groups.items())]);print('Reuse:',matches)
