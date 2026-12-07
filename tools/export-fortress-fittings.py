"""Pack source-bound new leaves/panels; keep old IDOOR5 and MCELL unchanged."""
from pathlib import Path
from PIL import Image,ImageOps
import json,hashlib
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/fortress-fittings-v01';M=R/'art/masters/fortress-fittings-v01';s=json.loads((A/'sources.json').read_text(encoding='utf8'));pan=Image.open(M/'panels.png').convert('RGBA');doors=Image.open(M/'doors.png').convert('RGBA');records=[];leaves={};atlas=Image.new('RGBA',(384,576));entries=[]
for i,e in enumerate(s['ornaments']):
 x=i%4;y=i//4;w=pan.width/4;h=pan.height/6;box=tuple(round(v)for v in((x+.008)*w,(y+.008)*h,(x+.992)*w,(y+.992)*h));q=ImageOps.contain(pan.crop(box),(96,96),Image.Resampling.LANCZOS);atlas.alpha_composite(q,(x*96+(96-q.width)//2,y*96+(96-q.height)//2));entries.append({'resource':e['resource'],'frame':e['frame'],'rect':[x*96,y*96,96,96],'sourceCrop':box})
atlas.save(R/'img/pictures/Arena_Fortress_Panels_V01.png');atlas.save(A/'panels-scale.png')
for i,n in enumerate([1,2,3,4,6]):
 x=i%3;y=i//3;w=doors.width/3;h=doors.height/2;box=tuple(round(v)for v in((x+.004)*w,(y+.004)*h,(x+.996)*w,(y+.996)*h));full=ImageOps.fit(doors.crop(box),(144,144),Image.Resampling.LANCZOS);leaf=full.crop((0,24,144,120))
 if n==6:
  # Reposition only the thin perimeter strips after uniform sampling. The
  # circular latch is not stretched with a square-to-wide resize.
  leaf.paste(full.crop((0,0,144,8)),(0,0));leaf.paste(full.crop((0,136,144,144)),(0,88))
 out=Image.new('RGBA',(144,144));out.alpha_composite(leaf,(0,48));name='!$Arena_Fortress_IDOOR'+str(n)+'_V01';out.save(R/('img/characters/'+name+'.png'));leaves['IDOOR'+str(n)+'.IMG']={'file':name,'transparent':False,'crop':box,'sampling':'uniform144 square, center144x96; IDOOR6 perimeter strips relocated without stretching latch'}
leaves['IDOOR5.IMG']={'file':'!$Arena_Fortress_Door_V01','transparent':False,'reuse':'Existing azure leaf byte-identical'};leaves['MCELL.IMG']={'file':'!$Arena_Mine_Grate_V01','transparent':True,'reuse':'Existing generated MCELL swing grille, closed rect0,48,144,96; original MCELL == SCELL'}
paths=['art/masters/fortress-fittings-v01/doors.png','art/masters/fortress-fittings-v01/panels.png','img/pictures/Arena_Fortress_Panels_V01.png']+['img/characters/'+v['file']+'.png'for v in leaves.values()]
out={'tileSize':48,'picture':'Arena_Fortress_Panels_V01','panels':entries,'leaves':leaves,'sampling':'22 source cells, four columns/six rows, uniform contain96x96 with transparent side margins; no deliberate dot embellishments. Two unused cells transparent. No original pixels shipped.','files':[{'path':p,'size':list(Image.open(R/p).size),'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest()}for p in paths]};(A/'exports.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('Five new leaves, two reused leaves,22 source-bound ornament swatches.')
