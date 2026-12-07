"""Export checks and capture montage; source extracts are not distributed."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,subprocess
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/m03-circulation-v01';O=R/'doc/evidencias/m03-circulation-v01'
e=json.loads((A/'exports.json').read_text(encoding='utf8'));im=Image.open(R/'img/pictures/Arena_M03_Circulation_V01.png').convert('RGBA');checks={}
for name,r in e['rects'].items():
 x,y,w,h=r;q=im.crop((x,y,x+w,y+h));hist=q.getchannel('A').histogram();checks[name]={'transparent':hist[0],'opaque':hist[255],'size':list(q.size)}
 if name!='pit':assert hist[0]>1000 and hist[255]>50,name
 else:
  assert hist[255]==96*96
  assert q.crop((0,0,1,96)).tobytes()==q.crop((95,0,96,96)).tobytes(),'horizontal periodic seam'
  assert q.crop((0,0,96,1)).tobytes()==q.crop((0,95,96,96)).tobytes(),'vertical periodic seam'
before=(R/'img/pictures/Arena_M03_Circulation_V01.png').read_bytes();subprocess.run([__import__('sys').executable,'tools/export-m03-circulation.py'],cwd=R,check=True);assert before==(R/'img/pictures/Arena_M03_Circulation_V01.png').read_bytes()
files=['22-ISU-2-centro.png','23-STRDWN2-0-centro.png','fortress-poco-cantos.png','lab-detalhes-poco.png','lab-ossos-na-sala.png','23-STRUP2-2-antes.png']
out=Image.new('RGB',(1632,3*654),'#151a20');d=ImageDraw.Draw(out)
for i,f in enumerate(files):
 shot=Image.open(O/f).convert('RGB');assert shot.size==(816,624);x=i%2*816;y=i//2*654;out.paste(shot,(x,y+30));d.text((x+12,y+8),f,fill='white')
out.save(A/'capturas-integradas.png')
(O/'export-check.json').write_text(json.dumps({'alpha':checks,'pitPeriodicBorders':'exact RGBA equality on opposite borders','deterministicExport':True,'runtimeSHA256':hashlib.sha256(before).hexdigest(),'captures':'Six real816x624 game canvases, no resizing of captures; visual review deferred.'},indent=2)+'\n',encoding='utf8');print('Alpha, periodic edges, export determinism and1:1 montage checked.')
