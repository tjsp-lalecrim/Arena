from pathlib import Path
import json,struct,hashlib,contextlib,io
import pdfplumber
from PIL import Image,ImageDraw
R=Path('.');outdir=R/'doc/evidencias/fang-ilha-protecao';outdir.mkdir(parents=True,exist_ok=True)
p=R/'tmp/stonekeep-review/read-exe-tables.py';ns={'__file__':str(p.resolve())}
with contextlib.redirect_stdout(io.StringIO()):exec(p.read_text(encoding='utf-8').split('box=struct.unpack_from')[0],ns)
b=bytes(ns['out']);start=0x3E2CD;names=[];cursor=start
for i in range(15):
 end=b.index(0,cursor);names.append(b[cursor:end].decode('cp437'));cursor=end+1
prices=struct.unpack_from('<15h',b,0x3E420)
assert names[4]=='Potion of Resist Fire' and prices[4]==75
print(list(zip(names,prices)))
root=Path('D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA');archive=(root/'GLOBAL.BSA').read_bytes();idx=json.loads((R/'tmp/original-review/index.json').read_text(encoding='utf-8'));pal=(root/'PAL.COL').read_bytes()[8:];panel=Image.new('RGB',(600,180),'#25252c');draw=ImageDraw.Draw(panel);resources=[]
for i,name in enumerate(['CHESTC.IMG','CHESTO.IMG']):
 e=next(e for e in idx if e['name']==name);raw=archive[e['offset']:e['offset']+e['size']];x,y,w,h,flags,length=struct.unpack_from('<6H',raw);assert flags==0 and length==w*h
 im=Image.frombytes('P',(w,h),raw[12:]);im.putpalette(pal);im.info['transparency']=0;im=im.convert('RGBA');panel.paste(im.resize((w*3,h*3),Image.Resampling.NEAREST),(i*300+10,45),im.resize((w*3,h*3),Image.Resampling.NEAREST));draw.text((i*300+10,10),name,fill='white');resources.append({'resource':name,'archiveOffset':e['offset'],'sha256':hashlib.sha256(raw).hexdigest(),'dimensions':[w,h],'flags':flags})
panel.save(R/'tmp/fang-lava-study/chests-original.png')
potions=pdfplumber.open(next((R/'doc/wiki').glob('Arena_Potions*')))
for index in [0,1]:potions.pages[index].to_image(resolution=95).save(R/('tmp/fang-lava-study/potions-'+str(index+1)+'.png'))
cache=json.loads((R/'tmp/m02-objects/42068779.MIF-2.json').read_text(encoding='utf-8'));locks=cache['level']['LOCK'];locks=[locks[i:i+3] for i in range(0,len(locks),3)]
proof={'item':{'name':'Potion of Resist Fire','translation':'Poção de resistência ao fogo','catalog':'Local Arena_Potions PDF1–2; original ACD.EXE decompressed read-only using existing reader','exeSha256':hashlib.sha256((root/'ACD.EXE').read_bytes()).hexdigest(),'unpackedSha256':hashlib.sha256(b).hexdigest(),'namesOffset':'0x3E2CD','pricesOffset':'0x3E420','names':names,'prices':prices,'spellListNameOffset':(root/'SPELLS.LST').read_bytes().index(b'Resist Fire'),'wiki':'Potion effect equals spell cast at level16; Resist Fire price75; iridescent multicolored liquid, no unique bottle model established'},'chest':{'original':[85,62],'flat':22,'item':7,'resources':resources,'locksAtChest':[lock for lock in locks if lock[:2]==[85,62]],'interpretation':'CHESTC/CHESTO are prop closed/open states, not a door or separate LOCK at this location. Existing project chest frame reused; already-open appearance adapted. Same container receipt as other treasures.'},'limits':'No direct DOS traversal observed. Extracted images/executable remain ignored, never distributed.'}
(outdir/'fonte-item-bau.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
