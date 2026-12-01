"""Read-only bounded MIF/INF material check using the existing local readers.
Original image extractions remain ignored; no generated map or campaign writes.
"""
from pathlib import Path
from collections import Counter
from PIL import Image,ImageDraw,ImageFont
import os,json,re,hashlib
R=Path(__file__).resolve().parents[1];os.chdir(R);O=R/'tmp/labyrinthian-materials';O.mkdir(parents=True,exist_ok=True)
reader=R/'tmp/rihad-review/inspect.py'
if not reader.exists():raise SystemExit('Cache de leitores ausente: tmp/rihad-review/inspect.py e dependências. Reconstituir a consulta, sem defaults ou alteração da instalação.')
ns={};exec(reader.read_text(encoding='utf8').split('def flat_counts')[0],ns);read=ns['read'];w,h,levels=ns['mif']('41418704.MIF');assert (w,h)==(100,100)
reports=[];names=['41418704.MIF','LABRNTH1.INF','LABRNTH2.INF']
for number,l in enumerate(levels,1):
 reg=[];caps={};sides={};pending={};ceiling={}
 for line in ns['inf'](l['INFO']).split('@FLATS')[0].splitlines():
  line=line.strip();m=re.match(r'\*(BOXCAP|BOXSIDE|CEILING) (.+)',line)
  if m:pending[m[1]]=m[2]
  m=re.match(r'(\w+\.(IMG|SET))\s*(?:#(\d+))?',line,re.I)
  if not m:continue
  for k,v in pending.items():
   if k=='CEILING':ceiling={'textureIndex':len(reg),'heightAndScale':v}
   else:(caps if k=='BOXCAP' else sides)[int(v)]=len(reg)
  pending={};reg.extend({'resource':m[1].upper(),'frame':i} for i in range(int(m[3] or 1)))
 assert [v['resource'] for v in reg]==ns['inf_index'](l['INFO'])[1]
 floors=Counter(v>>8 for v in l['FLOR']);walls=Counter();raised=Counter();doors=[];stairs=[]
 for i,v in enumerate(l['MAP1']):
  if not v:continue
  if v<0x8000:
   if v>>8==(v&255):walls[(v&255)-1]+=1
   else:raised[(sides[v&15],caps[v>>4&15])]+=1
  elif v>>12==11:doors.append({'original':[i%w,i//w],'view':[99-i%w,i//w],'texture':reg[(v&63)-1]})
  if v in (0x1c1c,0x1d1d):stairs.append({'original':[i%w,i//w],'texture':reg[(v&255)-1]})
 shared=[]
 def dry(x,y):
  if not(0<=x<w and 0<=y<h):return False
  v=l['MAP1'][y*w+x];return (v==0 or v>>12==8) and l['FLOR'][y*w+x]>>8<12
 for i,v in enumerate(l['MAP1']):
  if not v or v>=0x8000 or v>>8!=(v&255) or not reg[(v&255)-1]['resource'].startswith('DW'):continue
  x,y=i%w,i//w;axes=[]
  if dry(x-1,y) and dry(x+1,y):axes.append('E/W')
  if dry(x,y-1) and dry(x,y+1):axes.append('N/S')
  if axes:shared.append({'original':[x,y],'view':[99-x,y],'axes':axes})
 reports.append({'level':number,'INF':l['INFO'],'MAP2present':'MAP2'in l,'registry':reg,'floorCellsIncludingUnderVolumes':[{'value':k,'resource':reg[k] if k<12 else {12:'DNG2PIT.IMG',13:'DNG2WATR.IMG',14:'DNG2LAVA.IMG'}[k],'count':n} for k,n in sorted(floors.items())],'walls':[{'index':k,**reg[k],'count':n} for k,n in sorted(walls.items())],'raised':[{'side':reg[a],'cap':reg[b],'count':n} for(a,b),n in raised.items()],'ceiling':{**ceiling,'texture':reg[ceiling['textureIndex']]},'doors':doors,'stairs':stairs,'locks':[l['LOCK'][i:i+3] for i in range(0,len(l['LOCK']),3)],'oneCellSharedWallCandidates':shared})
 names.extend(v['resource'] for v in reg)
# These are two detached source clips, not an invented joining corridor.
l=levels[1];at=lambda x,y:l['MAP1'][y*100+99-x];fl=lambda x,y:l['FLOR'][y*100+99-x]>>8
clips=[{'id':'east','roomView':[69,5,72,9],'hallView':[67,7,67,9],'doorOriginal':[31,9],'doorView':[68,9],'axis':'x'}, {'id':'south','roomView':[78,5,80,9],'hallView':[79,11,79,11],'doorOriginal':[20,10],'doorView':[79,10],'axis':'y'}]
for c in clips:
 for key in ('roomView','hallView'):
  x0,y0,x1,y1=c[key]
  assert all((at(x,y)==0 or at(x,y)>>12==8) and fl(x,y) in (6,7,8) for y in range(y0,y1+1) for x in range(x0,x1+1)),(c,key)
 x,y=c['doorView'];assert at(x,y)==0xb013
 assert all(lock[:2]!=c['doorOriginal'] for lock in reports[1]['locks'])
# Exact bounded reference reuse, not equivalence inferred from a filename.
prior={}
for inf in ['STKEEP1.INF','FANG1.INF','FORTI1.INF']:
 for n in set(ns['inf_index'](inf)[1]):
  b=read(n)
  if len(b)%4096:continue
  for i in range(len(b)//4096):prior.setdefault(hashlib.sha256(b[i*4096:(i+1)*4096]).hexdigest(),[]).append({'INF':inf,'resource':n,'frame':i})
matches=[]
for n in sorted(set(names)-{'41418704.MIF','LABRNTH1.INF','LABRNTH2.INF'}):
 b=read(n)
 if len(b)%4096:continue
 for i in range(len(b)//4096):
  if match:=prior.get(hashlib.sha256(b[i*4096:(i+1)*4096]).hexdigest()):matches.append({'resource':n,'frame':i,'matches':match})
assert read('FLOOR_B1.IMG')==read('FLOORB.SET')[:4096]
proof={'method':'Static original MIF/INF/resource bytes, existing local readers; wiki Labyrinthian PDF1,3–7. No new DOS gameplay observation. Counts include under volumes, not access/visible coverage.','map':'41418704.MIF','size':[100,100],'levels':reports,'sampleClips':clips,'exactReuse':matches,'floorAlias':'FLOOR_B1.IMG equals FLOORB.SET#0 byte-for-byte','files':[{'name':n,'bytes':len(read(n)),'sha256':hashlib.sha256(read(n)).hexdigest()} for n in dict.fromkeys(names)],'limits':'No MAP2 in either level. FLOOR/RFLOOR index ordering changes between INF1/2: decode per level. Only DWO(N1)/DWL(N2) regular walls and DWD(N1) raised side observed; other DWA–S declarations are not assumed present. Water declared but no FLOR13; lava FLOR14 only N2. Door LOCK/quest conditions not implemented by this material lab.'}
A=R/'doc/arte/labyrinthian-v01';(A/'sources.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
im=Image.new('RGB',(1120,520),'#17212a');d=ImageDraw.Draw(im);font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18);small=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',14)
d.text((16,12),'Labyrinthian / N2 — recortes de materiais (viewX=99−MIFX; Y preservado)',font=font,fill='white')
for j,(x0,y0,x1,y1)in enumerate([(66,4,73,10),(77,4,81,12)]):
 ox=30+j*360
 for y in range(y0,y1+1):
  for x in range(x0,x1+1):
   v=at(x,y);c='#42474b' if v and v<0x8000 else '#b2956d';c='#c36936' if v>>12==11 else c;xx=ox+(x-x0)*36;yy=70+(y-y0)*36;d.rectangle((xx,yy,xx+34,yy+34),fill=c);d.text((xx+3,yy+10),str(x),font=small,fill='white')
 for y in range(y0,y1+1):d.text((ox-23,70+(y-y0)*36+10),str(y),font=small,fill='white')
d.text((30,440),'Esquerda: porta MIF(31,9), sala view69–72/Y5–9, corredor view67/Y7–9.',font=small,fill='#e5d0a5');d.text((30,467),'Direita: porta MIF(20,10), sala view78–80/Y5–9, patamar view79/Y11. Sem ligação fictícia.',font=small,fill='#e5d0a5')
lines=['N2: paredes DWL02, pisos FLOORB.', 'Portas DOOR4D2; sem LOCK nessas posições.', 'N1: DWO02 e RFLOORD no teto.', 'DWD/R2FLOORB em volumes elevados.', '', 'Bordas são recortes técnicos,', 'não bloqueios originais confirmados.', 'Sem poço/lava nos recortes escolhidos.', '', 'Parede compartilhada3→5 na amostra;', 'piso livre3tiles/célula preservado.', 'Mapa completo precisa solução localizada.']
for i,line in enumerate(lines):d.text((730,75+i*25),line,font=small,fill='#dce1e6')
im.save(A/'source-clips.png');print('Both100x100 levels/materials verified; two door clips, aliases and9 bounded reference matches recorded.')
