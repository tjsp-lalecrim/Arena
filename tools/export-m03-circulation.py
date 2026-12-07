"""Pack the new pit surface and independent flat overlays. No original pixels."""
from pathlib import Path
from PIL import Image
import json,hashlib,importlib.util
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/m03-circulation-v01';M=R/'art/masters/m03-circulation-v01'
s=importlib.util.spec_from_file_location('surfaces',R/'tools/export-m02-surface-atlas.py');mod=importlib.util.module_from_spec(s);s.loader.exec_module(mod)
pit=mod.periodic(Image.open(M/'pit.png').convert('RGB').resize((96,96),Image.Resampling.LANCZOS),True)
over=Image.open(M/'overlays.png').convert('RGBA');atlas=Image.new('RGBA',(384,192));rects={};crops={}
atlas.paste(pit,(0,0));rects['pit']=[0,0,96,96]
for k,name in enumerate(['bones','stain','grate']):
 x0=round(k*over.width/3);x1=round((k+1)*over.width/3);part=over.crop((x0,0,x1,over.height));box=part.getbbox();assert box
 crops[name]=[x0+box[0],box[1],x0+box[2],box[3]];part=part.crop(box);part.thumbnail((90,90),Image.Resampling.LANCZOS)
 q=Image.new('RGBA',(96,96));q.alpha_composite(part,((96-part.width)//2,(96-part.height)//2));atlas.alpha_composite(q,(96*(k+1),0));rects[name]=[96*(k+1),0,96,96]
out='img/pictures/Arena_M03_Circulation_V01.png';atlas.save(R/out);atlas.save(A/'atlas-scale.png')
proof={'picture':'Arena_M03_Circulation_V01','tileSize':48,'rects':rects,'alphaCrops':crops,'sampling':'Pit96x96 periodic (2x2 tiles); three independent RGBA overlays fitted uniformly to90px inside96px. Stairs/arches reuse existing floor/wall pixels in native geometry, no new material master.','files':[{'path':p,'size':list(Image.open(R/p).size),'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest()}for p in ['art/masters/m03-circulation-v01/pit.png','art/masters/m03-circulation-v01/overlays.png',out]]}
(A/'exports.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('DNG2PIT surface +3transparent floor overlays exported.')
