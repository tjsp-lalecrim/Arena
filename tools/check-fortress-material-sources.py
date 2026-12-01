"""Read-only bounded source check. Reuses the existing ignored MIF/INF reader.
Original extracts/contact sheets remain in tmp, never packaged.
"""
from pathlib import Path
from collections import Counter
import json,re,hashlib,os
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];os.chdir(R);O=R/'tmp/fortress-materials';O.mkdir(parents=True,exist_ok=True)
reader=R/'tmp/rihad-review/inspect.py'
if not reader.exists():raise SystemExit('Leitor de consulta existente ausente: tmp/rihad-review/inspect.py e dependências. Reconstituir o cache de consulta, sem substituir dados originais.')
ns={};exec(reader.read_text(encoding='utf8').split('def flat_counts')[0],ns)
read=ns['read'];w,h,levels=ns['mif']('42110737.MIF');assert (w,h)==(96,80)
registry=[];caps={};sides={};pending={}
for line in ns['inf']('FORTI1.INF').split('@FLATS')[0].splitlines():
 line=line.strip();m=re.match(r'\*(BOXCAP|BOXSIDE) (\d+)',line)
 if m:pending[m[1]]=int(m[2])
 m=re.match(r'(\w+\.(IMG|SET))\s*(?:#(\d+))?',line,re.I)
 if not m:continue
 for key,value in pending.items():(caps if key=='BOXCAP' else sides)[value]=len(registry)
 pending={}
 registry.extend({'resource':m[1].upper(),'frame':i} for i in range(int(m[3] or 1)))
assert len(registry)==59
reports=[]
for number,lev in enumerate(levels,1):
 assert ns['inf_index'](lev['INFO'])[1]==[v['resource'] for v in registry]
 floors=Counter(v>>8 for v in lev['FLOR']);walls=Counter();raised=Counter();doors=[];stairs=[]
 for i,v in enumerate(lev['MAP1']):
  if not v:continue
  if v<0x8000:
   if v>>8==(v&255):walls[(v&255)-1]+=1
   else:raised[(sides[v&15],caps[(v>>4)&15])]+=1
  elif v>>12==11:doors.append({'original':[i%w,i//w],'texture':registry[(v&63)-1],'raw':f'{v:#06x}'})
 for i,v in enumerate(lev['MAP1']):
  if v in (0x0d0d,0x0e0e):stairs.append({'original':[i%w,i//w],'resource':registry[(v&255)-1]['resource']})
 reports.append({'level':number,'map2Present':'MAP2' in lev,'floorCellsIncludingUnderVolumes':dict(floors),'wallCells':[dict(index=k,**registry[k],count=n) for k,n in sorted(walls.items())],'raisedCells':[{'side':registry[a],'cap':registry[b],'count':n} for (a,b),n in raised.items()],'doors':doors,'stairs':stairs,'wetChasmCells':floors[13],'dryChasmCells':floors[12]})
# Confirm the chosen source doorway, clear rectangular room and one-cell hall.
l=levels[0];at=lambda x,y:l['MAP1'][y*w+95-x]
assert at(36,3)==0xb00b and all(at(36,y)!=0 for y in range(2,8))
assert all(at(x,y)==0 or at(x,y)>>12==8 for y in range(2,8) for x in range(33,36))
assert all(at(37,y)==0 or at(37,y)>>12==8 for y in range(2,11))
assert all(l['FLOR'][y*w+95-x]>>8==2 for y in range(2,8) for x in range(33,36))
assert all(l['FLOR'][y*w+95-37]>>8==3 for y in range(2,11))
assert all(at(32,y) in (0x1010,0x1111) and at(36,y) in (0x1010,0x1111,0xb00b) for y in range(2,8))
assert all((at(38,y)&255)-1 in (51,52,53,54) for y in range(2,11))
assert levels[1]['FLOR'][34*w+10]>>8==12 and levels[1]['MAP1'][34*w+10]==0
# Bounded byte comparison against existing Stonekeep/Fang material families.
matches=[]
for src in ['ICEA.SET','ICEI.SET','ICEM.SET','ICEN.SET']:
 b=read(src)
 for other in ['CASA.SET','CASF.SET','CASK.SET','CASL.SET','MINEA.SET','MINEB.SET','MINEC.SET','MINED.SET','MINEE.SET','MINEF.SET']:
  q=read(other)
  for i in range(len(b)//4096):
   for j in range(len(q)//4096):
    if b[i*4096:(i+1)*4096]==q[j*4096:(j+1)*4096]:matches.append([src,i,other,j])
names=['42110737.MIF','FORTI1.INF','FORTI2.INF']+list(dict.fromkeys(v['resource'] for v in registry))
proof={'method':'Existing local MIF/INF readers and primary reimplementation format notes (OpenTESArena MapGeneration.cpp/INFFile.cpp); static data + local wiki images. No new DOS gameplay observation.','mif':{'file':'42110737.MIF','size':[w,h],'levels':2,'coordinates':'MIF X,Y zero-based; viewX=95-X, Y unchanged'},'files':[{'name':n,'bytes':len(read(n)),'sha256':hashlib.sha256(read(n)).hexdigest()} for n in names],'registry':registry,'caps':caps,'sides':sides,'levels':reports,'ceiling':{'resource':'FLOORA1.IMG','textureIndex':0,'heightField':150,'boxScaleField':384,'meaning':'150/384 are height/box scale, not texture IDs; following BOXCAP0 assigns texture0. Orthogonal cap is an artistic reinterpretation, not visible original roof.'},'reuseByteMatches':matches,'excluded':'FLOORB1 declared but no FLOR1 or raised BOXCAP1 observed; ICEL declared but no regular/raised usage observed. Counts include under solid volumes and do not prove visible surface/access. Original .IMG64x64 surfaces are headerless; .SET frames are contiguous64x64.','sourceCrop':{'level':1,'roomView':[33,2,35,7],'roomOriginal':[60,2,62,7],'corridorView':[37,2,37,10],'doorOriginal':[59,3],'doorResource':'IDOOR5.IMG','floorRoom':'FLOORC1.IMG','floorCorridor':'FLOORD1.IMG','wallRoom':'ICEA.SET','wallCorridor':'ICEM.SET','pitDetail':{'level':2,'view':[85,34],'original':[10,34],'resource':'IPIT.IMG','adjacentFloor':'FLOORC1.IMG','adjacentWalls':'ICEI.SET'},'adaptation':'Clear floor3 tiles/MIF. Shared wall widened3→5 only in small RAM specimen for face2+cap1+face2; detached pit detail, no claim of original traversal/final MQ03 layout.'}}
out=R/'doc/arte/fortress-ice-v01/sources.json';out.write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
# Annotated factual crop diagram, generated from MAP1/FLOR, not AI art.
im=Image.new('RGB',(980,590),'#171e28');d=ImageDraw.Draw(im);font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',19);small=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',15)
d.text((18,12),'Fortress of Ice / 42110737.MIF — recorte de materiais, não mapa MQ03',font=font,fill='white')
for y in range(1,12):
 for x in range(32,39):
  v=at(x,y);f=l['FLOR'][y*w+95-x]>>8;c='#384d58' if v and v<0x8000 else '#c2d3df' if f==2 else '#285a36';c='#367dad' if v>>12==11 else c
  xx=55+(x-32)*36;yy=65+(y-1)*36;d.rectangle((xx,yy,xx+34,yy+34),fill=c);d.text((xx+2,yy+10),str(x),font=small,fill='white' if c!='#c2d3df' else '#202b39')
 for_y=65+(y-1)*36;d.text((15,for_y+8),str(y),font=small,fill='white')
lines=['N1: viewX32–38 / Y1–11 (X espelhado)', 'Aposento: view33–35/Y2–7; piso FLOORC1', 'Corredor: view37/Y2–10; piso FLOORD1', 'Porta lateral: MIF(59,3) = view(36,3)', 'IDOOR5; paredes ICEA/ICEM na vizinhança', '', 'N2: detalhe separado do poço seco', 'MIF(10,34) = view(85,34), FLOR12/IPIT', 'Piso adjacente FLOORC1; paredes ICEI', '', 'Extrações originais ficam ignoradas.', 'Sem novas regras de queda, salto ou água.', 'Fonte geométrica ≠ prova de acesso de toda MQ03.']
for i,line in enumerate(lines):d.text((340,70+i*31),line,font=small,fill='#d8e2eb')
d.text((18,510),'Amostra RAM: piso livre3 tiles/célula. Parede compartilhada3→5 tiles para duas faces2 + cobertura1.',font=small,fill='#e1c589');d.text((18,540),'Adaptação localizada de demonstração; não fixa escala ou conectividade final da campanha.',font=small,fill='#e1c589')
im.save(R/'doc/arte/fortress-ice-v01/source-crop.png')
print('Two96x80 levels verified; source doorway/floors/pit confirmed; bounded reuse matches:',matches)
