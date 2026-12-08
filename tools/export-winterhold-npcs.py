"""Pack authored poses, common scale/foot support; never synthesize walking."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib
from battle_components import cutouts
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/winterhold-npcs-v01';M=R/'art/masters/winterhold-npcs-v01';records=[];board=Image.new('RGBA',(960,320),'#252d36');d=ImageDraw.Draw(board)
for k,(key,label,split)in enumerate([('guard','Guarda',580),('resident','Morador',650),('woman','Moradora',650)]):
 im=Image.open(M/(key+'.png')).convert('RGBA');assert im.getchannel('A').getextrema()[0]==0
 portrait=im.crop((0,0,split,im.height));box=portrait.getchannel('A').point(lambda v:255 if v>16 else 0).getbbox();assert box;portrait=portrait.crop(box);portrait.thumbnail((140,140),Image.Resampling.LANCZOS);face=Image.new('RGBA',(144,144));face.alpha_composite(portrait,((144-portrait.width)//2,144-portrait.height))
 body=im.crop((split,0,im.width,im.height));parts=cutouts(body,12,3);scale=min(56/max(p.height for p,_,_ in parts),44/max(p.width for p,_,_ in parts));sheet=Image.new('RGBA',(144,256));cells=[]
 for i,(q,_,r)in enumerate(parts):
  row,col=divmod(i,3);size=(round(q.width*scale),round(q.height*scale));q=q.resize(size,Image.Resampling.LANCZOS);xy=(col*48+(48-q.width)//2,row*64+62-q.height);sheet.alpha_composite(q,xy);cells.append({'direction':[2,4,6,8][row],'pattern':col,'sourceRect':[r[0]+split,r[1],r[2]+split,r[3]],'size':size,'xy':xy})
 name='Arena_Winterhold_'+key.capitalize()+'_V01';paths=[f'img/characters/${name}.png',f'img/faces/{name}.png'];sheet.save(R/paths[0]);face.save(R/paths[1]);hashes=[];bounds=[]
 for row in range(4):
  rowHashes=[]
  for col in range(3):
   q=sheet.crop((col*48,row*64,(col+1)*48,(row+1)*64));bb=q.getchannel('A').point(lambda v:255 if v>16 else 0).getbbox();assert bb and bb[0]>=1 and bb[1]>=3 and bb[2]<=47 and bb[3]<=63,(key,row,col,bb);bounds.append(list(bb));rowHashes.append(hashlib.sha256(q.tobytes()).hexdigest())
  assert len(set(rowHashes))==3,(key,'three authored phases required',row);hashes+=rowHashes
 board.alpha_composite(face,(k*320+4,35));board.alpha_composite(sheet,(k*320+164,35));d.text((k*320+8,8),label+' / S,O,L,N; 3 fases',fill='white')
 records.append({'key':key,'character':'$'+name,'face':name,'cell':[48,64],'footAnchor':62,'uniformScale':scale,'portraitSourceRect':[box[0],box[1],box[2],box[3]],'moving':True,'animation':'12 authored articulated poses; no mirroring or static translation. Three MV patterns per direction.','matte':'Connected cutouts use alpha>16 to remove near-transparent generation haze; surviving alpha preserved.','cells':cells,'opaqueBounds':bounds,'frameHashes':hashes,'files':[{'path':p,'size':list(Image.open(R/p).size),'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest()}for p in [f'art/masters/winterhold-npcs-v01/{key}.png',*paths]]})
board.save(A/'comparativo-1x.png');(A/'exports.json').write_text(json.dumps({'version':1,'actors':records},ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('Three48x64 directional walk sheets +three portraits; authored frames, common scale, stable support.')
