"""Bounded original citizens/guard references. Decoded pixels stay ignored."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,struct,hashlib,os
from pypdf import PdfReader
R=Path(__file__).resolve().parents[1];os.chdir(R);O=R/'tmp/winterhold-npcs';O.mkdir(parents=True,exist_ok=True);A=R/'doc/arte/winterhold-npcs-v01';A.mkdir(parents=True,exist_ok=True)
p=R/'tmp/rihad-review/inspect.py'
if not p.exists():raise SystemExit('Leitores originais ausentes; reconstruir cache sem defaults.')
ns={};exec(p.read_text(encoding='utf8').split('def flat_counts')[0],ns);ds={};exec(Path('tmp/original-review/decode-consult.py').read_text(encoding='utf8').split('report=[];panels=[]')[0],ds)
names=['GUARD01.CFA','GUARD03.CFA','GUARD05.CFA','MLGEN01W.CFA','MLGEN03W.CFA','MLGEN05W.CFA','FMGENW01.CFA','FMGENW03.CFA','FMGENW05.CFA'];meta=[];sheet=Image.new('RGBA',(900,900),'#2b323b');d=ImageDraw.Draw(sheet)
for j,name in enumerate(names):
 b=ns['read'](name);w,h,cw,x,y,bpp,n,header=struct.unpack_from('<5HBBH',b);stream=ds['rle'](b,header,cw*h*n);frames=[]
 for f in [0,1,2]:
  values=[]
  for row in range(h):
   number=int.from_bytes(stream[(f*h+row)*cw:(f*h+row+1)*cw],'big');bits=cw*8
   for col in range(w):
    v=number>>(bits-(col+1)*bpp)&((1<<bpp)-1);values.append(v if bpp==8 else b[76+v])
  im=ds['image'](values,w,h);im.save(O/(name+'-'+str(f)+'.png'));frames.append(im)
 left=j%3*300;top=j//3*300;d.text((left+4,top+4),name+f' {w}x{h} /{n}frames',fill='white');scale=min(260/w,260/h);im=frames[0].resize((round(w*scale),round(h*scale)),Image.Resampling.NEAREST);sheet.alpha_composite(im,(left+(300-im.width)//2,top+28))
 meta.append({'resource':name,'size':[w,h],'frames':n,'consultedFrames':[0,1,2],'offset':[x,y],'sha256':hashlib.sha256(b).hexdigest()})
sheet.convert('RGB').save(O/'original-reference.png')
wiki=[]
for name in ['Arena_Races','Arena_People']:
 p=next((R/'doc/wiki').glob(name+' -*.pdf'));r=PdfReader(p)
 for i,page in enumerate(r.pages):
  t=page.extract_text()
  if name=='Arena_People'and i>0:continue
  if name=='Arena_Races'and 'Nord'not in t:continue
  wiki.append({'file':str(p.relative_to(R)).replace('\\','/'),'page':i+1,'text':t})
(O/'wiki-excerpts.json').write_text(json.dumps(wiki,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
proof={'date':'2026-12-08','method':'Existing read-only BSA/CFA readers, PAL.COL, three angles/three authored source frames for each family; local Races/People PDFs. No new DOS gameplay observation.','references':meta,'city':'CITYDATA.65 Skyrim/province2,Winterhold ID66; MCN/MCS source reconstruction documented in WINTERHOLD_EXTERIOR_M03.md.','limits':['Generic original citizens/guard, not named Winterhold NPCs or fixed source map placements.','W is a resource variant label; naming alone is not used to prove exclusive race/city or weather assignment. Visible clothing informs the adaptation.','Nord regional inspiration follows RacesPDF Skyrim/Nord association; not a claim every resident is Nord. Personal ages,faces,occupations,colors and new patrol routes are project interpretations.','No Skyrim ruined-city, specific hold livery, horned helmet, racial statistics or combat abilities imported.'],'wiki':[{'file':v['file'],'page':v['page']}for v in wiki]}
(A/'sources.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('Nine original references decoded to ignored directory; hashes/limits recorded.')
