"""Deterministic evidence montage and export/reuse checks, no creative editing."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import hashlib,json,subprocess,io,sys
import numpy as np
R=Path(__file__).resolve().parents[1];A=R/'doc/arte/m03-small-assets-v01';O=R/'doc/evidencias/m03-small-assets-v01'
im=Image.new('RGB',(1040,860),'#18232c');d=ImageDraw.Draw(im);font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
for i,(label,f)in enumerate([('Guilda / quatro CANDLE','quatro-velas.png'),('MU#2 / parede lateral','janela-lateral.png'),('Tabuleta / cenario e icone','tabuleta.png'),('Duas chaves + segundo fragmento','chaves-fragmento.png')]):
 x=12+i%2*520;y=12+i//2*425;d.text((x,y),label,font=font,fill='white');q=Image.open(O/f).convert('RGB');q.thumbnail((500,385));im.paste(q,(x,y+30))
im.save(A/'comparacao-integrada.png')
def previous(p):return subprocess.check_output(['git','show','b3ea524:'+p],cwd=R)
keyPath='img/characters/!$Arena_QuestObjects_V01.png';assert previous(keyPath)==(R/keyPath).read_bytes()
key=Image.open(R/keyPath).convert('RGBA').crop((48,48,96,96));world=Image.open(R/'img/characters/!$Arena_M03_QuestObjects_V01.png').convert('RGBA')
for row in (1,2):
 for pat in range(3):assert np.array_equal(np.array(key),np.array(world.crop((pat*48,row*48,pat*48+48,row*48+48))))
guildPath='img/tilesets/Arena_Winterhold_Guild_V01_D.png';old=Image.open(io.BytesIO(previous(guildPath))).convert('RGBA');now=Image.open(R/guildPath).convert('RGBA');old.paste((0,0,0,0),(288,0,384,96));now.paste((0,0,0,0),(288,0,384,96));assert np.array_equal(np.array(old),np.array(now))
for p in ['img/faces/Arena_Thelen_V01.png','img/characters/$Arena_Thelen_V01.png','img/tilesets/Arena_Winterhold_Guild_V01_C.png']:assert previous(p)==(R/p).read_bytes()
candle=Image.open(R/'img/characters/!$Arena_Guild_Candle_V01.png').convert('RGBA');core=[];candleBoxes=[];cHashes=[];fHashes=[]
for pat in range(3):
 c=candle.crop((pat*48,0,pat*48+48,48));f=world.crop((pat*48,144,pat*48+48,192));cHashes.append(hashlib.sha256(c.tobytes()).hexdigest());fHashes.append(hashlib.sha256(f.tobytes()).hexdigest());candleBoxes.append(c.getchannel('A').point(lambda a:255 if a>128 else 0).getbbox());a=np.array(f);mask=(a[:,:,3]>128)&(a[:,:,1]>a[:,:,0]*.45+1)&(a[:,:,2]>a[:,:,0]*.3+1);core.append(Image.fromarray(mask).getbbox())
assert len(set(cHashes))==3 and len(set(fHashes))==3;assert len(set(core))==1;assert len(set(b[3]for b in candleBoxes))==1
manifest=json.loads((A/'exports.json').read_text(encoding='utf8'));paths=[v['path']for v in manifest['files']if not v['path'].startswith('art/')]+['data/ArenaM03Objects.json','doc/arte/m03-small-assets-v01/exports.json'];before={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in paths};subprocess.run([sys.executable,str(R/'tools/export-m03-small-assets.py')],cwd=R,check=True);assert before=={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in paths}
(O/'export-check.json').write_text(json.dumps({'exportStable':True,'keyCopiedExactly':True,'priorM02QuestSheetUnchanged':True,'guildDChangedOnlyWindowRect':[288,0,384,96],'thelenAndGuildCUnchanged':True,'candleOpaqueBounds':candleBoxes,'fragmentCoreBounds':core,'distinctCandleFrames':3,'distinctFragmentFrames':3,'hashes':before},indent=2)+'\n',encoding='utf8');print('Montage/export stable: exact key reuse, stable pivots, previous assets preserved.')
