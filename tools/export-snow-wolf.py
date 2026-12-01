"""Existing wolf cutout/packing contract, one density per master, no recoloring or synthesized poses."""
from pathlib import Path
from PIL import Image,ImageDraw
from battle_components import cutouts
import numpy as np,json,hashlib
R=Path(__file__).resolve().parents[1];M=R/'art/masters/snow-wolf-v01';O=R/'doc/arte/snow-wolf-v01';O.mkdir(parents=True,exist_ok=True)
meta={};profile={}
for kind,cols,cell,ground,target in [('battle',4,(192,128),120,72),('walk',3,(64,64),62,60)]:
 src=M/(kind+'-source.png');im=Image.open(src).convert('RGBA');im.putalpha(im.getchannel('A').point(lambda a:a if a>48 else 0));parts=cutouts(im,cols*4,cols)
 scale=target/parts[0][0].height if kind=='battle' else target/max(max(p.width,p.height) for p,_,_ in parts)
 rowGround=[max(rect[3] for _,_,rect in parts[r*cols:(r+1)*cols]) for r in range(4)]
 sheet=Image.new('RGBA',(cols*cell[0],4*cell[1]));frames=[]
 for i,(cut,_,rect) in enumerate(parts):
  row,col=divmod(i,cols);body=cut.convert('RGBa').resize((round(cut.width*scale),round(cut.height*scale)),Image.Resampling.LANCZOS).convert('RGBA')
  if kind=='battle':
   cx=(col+.5)*im.width/cols;px=round(cell[0]/2+(rect[0]-cx)*scale);py=ground-body.height
  else:
   a=np.asarray(cut.getchannel('A'))[:round(cut.height*.65)];weights=a.sum(axis=0);axis=float((weights*np.arange(cut.width)).sum()/weights.sum());px=round(cell[0]/2-axis*scale);py=round(ground-(rowGround[row]-rect[1])*scale)
  frame=Image.new('RGBA',cell);frame.alpha_composite(body,(px,py));bbox=frame.getbbox();assert bbox and min(bbox[:2])>0 and bbox[2]<cell[0] and bbox[3]<cell[1],(kind,i,bbox)
  sheet.alpha_composite(frame,(col*cell[0],row*cell[1]));frames.append({'row':row,'pattern':col,'sourceRect':rect,'placement':[px,py],'alphaBox':bbox,'sha256':hashlib.sha256(frame.tobytes()).hexdigest()})
 assert len({f['sha256'] for f in frames})==cols*4
 file='img/enemies/Arena_Combat_snow_wolf_v01.png' if kind=='battle' else 'img/characters/$Arena_snow_wolf_walk_v01.png';sheet.save(R/file)
 review=Image.new('RGBA',sheet.size,'#30363b');review.alpha_composite(sheet);review.convert('RGB').save(O/(kind+'-scale.png'))
 meta[kind]={'source':src.relative_to(R).as_posix(),'sourceSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'output':file,'outputSha256':hashlib.sha256((R/file).read_bytes()).hexdigest(),'cell':cell,'ground':ground,'scale':scale,'frames':frames,'alpha':'Original alpha preserved, values<=48 discarded as faint disconnected fringe; no painted repairs or replaced phases.'}
 if kind=='battle':
  profile={'file':'Arena_Combat_snow_wolf_v01','cell':cell,'ground':ground,'version':'snow-wolf-v01','actionMotion':'strike','motions':{}}
  for row,(name,times) in enumerate({'idle':[22,22,22,22],'strike':[10,10,8,12],'hurt':[6,7,7,8],'defeat':[10,12,14,20]}.items()):profile['motions'][name]={'frames':[{'rect':[col*192,row*128,192,128],'duration':time} for col,time in enumerate(times)],'loop':row==0,'impact':2 if row==1 else None}
(O/'profile.json').write_text(json.dumps(profile,indent=2)+'\n',encoding='utf8');(O/'exports.json').write_text(json.dumps(meta,indent=2)+'\n',encoding='utf8');print('16 authored battle phases and12directional walk phases exported using the existing contracts.')
