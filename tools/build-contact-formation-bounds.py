# Measure existing exports; no image generation/editing. Re-run after an enemy
# atlas changes so spacing includes every pose, weapon and defeat extent.
import json,hashlib
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parent.parent
motion=json.loads((root/'data/ArenaBattleMotion.json').read_text(encoding='utf-8'))
ui_file=root/'data/ArenaBattleUI.json'
ui=json.loads(ui_file.read_text(encoding='utf-8')); extents={}; sources=[]
for identity,p in motion['enemies'].items():
 file=root/'img/enemies'/f"{p['file']}.png"
 im=Image.open(file).convert('RGBA'); boxes=[]
 for m in p['motions'].values():
  for frame in m['frames']:
   x,y,w,h=frame['rect']; box=im.crop((x,y,x+w,y+h)).getchannel('A').getbbox()
   if box: boxes.append(box)
 left=min(b[0] for b in boxes);top=min(b[1] for b in boxes);right=max(b[2] for b in boxes);bottom=max(b[3] for b in boxes)
 extents[identity]={'left':p['cell'][0]/2-right,'right':p['cell'][0]/2-left,'top':top-p['ground'],'bottom':bottom-p['ground']}
 sources.append({'enemyId':int(identity),'file':file.relative_to(root).as_posix(),'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'alphaBounds':[left,top,right,bottom]})
ui['contactFormation']['extents']=extents
ui_file.write_text(json.dumps(ui,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'method':'Union of nonzero alpha bounds across all authored enemy motion frames, mirrored around cell centre and relative to ground. Includes weapons/defeat; no new assets.','sources':sources},ensure_ascii=False,indent=2))
