"""Asset alpha, reproducible export and six real1:1 captures, no original pixels."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,subprocess,sys
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/fortress-fittings-v01';O=R/'doc/evidencias/fortress-fittings-v01';e=json.loads((A/'exports.json').read_text(encoding='utf8'));s=json.loads((A/'sources.json').read_text(encoding='utf8'));assert len(e['panels'])==22 and len(e['leaves'])==7
assert [(p['resource'],p['frame'])for p in e['panels']]==[(p['resource'],p['frame'])for p in s['ornaments']]
checks={}
for k,v in e['leaves'].items():
 im=Image.open(R/('img/characters/'+v['file']+'.png')).convert('RGBA');q=im.crop((0,48,144,144));h=q.getchannel('A').histogram();checks[k]={'size':list(im.size),'closedTransparentPixels':h[0],'reuse':v.get('reuse')}
 if not v['transparent']:assert h[255]==144*96 and h[0]==0
 else:assert h[0]>1000 and h[255]>500
 if 'reuse'not in v:assert not im.crop((0,0,144,48)).getbbox()
paths=[x['path']for x in e['files']];before={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in paths};subprocess.run([sys.executable,'tools/export-fortress-fittings.py'],cwd=R,check=True);assert before=={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in paths}
files=['IDOOR1-x-fechada.png','IDOOR1-y-fechada.png','MCELL-x-fechada.png','MCELL-x-aberta.png','paineis-0.png','paineis-4.png'];out=Image.new('RGB',(1632,1962),'#171e26');d=ImageDraw.Draw(out)
for i,f in enumerate(files):
 im=Image.open(O/f).convert('RGB');assert im.size==(816,624);x=i%2*816;y=i//2*654;out.paste(im,(x,y+30));d.text((x+10,y+8),f,fill='white')
out.save(A/'capturas-integradas.png');(O/'export-check.json').write_text(json.dumps({'leaves':checks,'sourceBoundPanels':22,'exportDeterministic':True,'captures':'Six real816x624 canvases, no rescaling, no art approval presumed.'},indent=2)+'\n',encoding='utf8');print('Seven leaves alpha/reuse,22bindings and deterministic exports checked; capture montage ready.')
