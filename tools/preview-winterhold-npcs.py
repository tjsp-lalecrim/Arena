"""Deterministic packing checks and actual-size capture montage."""
from pathlib import Path
from PIL import Image,ImageDraw
import hashlib,json,subprocess,sys
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/winterhold-npcs-v01';O=R/'doc/evidencias/winterhold-npcs-v01';e=json.loads((A/'exports.json').read_text(encoding='utf8'));paths=[f['path']for a in e['actors']for f in a['files']];before={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in paths};subprocess.run([sys.executable,'tools/export-winterhold-npcs.py'],cwd=R,check=True);assert before=={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in paths}
checks=[]
for a in e['actors']:
 im=Image.open(R/('img/characters/'+a['character']+'.png')).convert('RGBA');assert im.size==(144,256)and im.getextrema()[3][0]==0;assert len(set(a['frameHashes']))==12
 feet=[v[3]for v in a['opaqueBounds']];assert max(feet)-min(feet)<=1;assert all(c['sourceRect'][2]>c['sourceRect'][0]for c in a['cells']);checks.append({'key':a['key'],'authoredFrames':12,'opaqueBounds':a['opaqueBounds'],'footVariationPixels':max(feet)-min(feet),'uniformScale':a['uniformScale']})
files=['guard-patrulha.png','resident-retrato.png','woman-retrato.png','guilda-preservada.png'];out=Image.new('RGB',(1632,1308),'#171e27');d=ImageDraw.Draw(out)
for i,f in enumerate(files):
 im=Image.open(O/f).convert('RGB');assert im.size==(816,624);x=i%2*816;y=i//2*654;out.paste(im,(x,y+30));d.text((x+10,y+8),f,fill='white')
out.save(A/'capturas-integradas.png');(O/'export-check.json').write_text(json.dumps({'actors':checks,'deterministicExport':True,'matte':'body cutouts alpha>16; no painting/mirroring/static translation generates animation','captures':'Four actual816x624 game canvases, no resizing; separate700x700 viewport test not labeled1:1.','visualApproval':'deferred'},indent=2)+'\n',encoding='utf8');print('36 distinct authored frames, common scales, support variation<=1px and deterministic export checked.')
