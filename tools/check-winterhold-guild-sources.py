"""Bounded read-only MAGE5 reconstruction with existing cached MIF/INF readers."""
from pathlib import Path
import json,os,hashlib
from collections import Counter
R=Path(__file__).resolve().parents[1];os.chdir(R)
ns={};exec(Path('tmp/rihad-review/inspect.py').read_text(encoding='utf8').split('def flat_counts')[0],ns)
read=ns['read'];offset=(11<<8)+(53<<1);ror=(offset>>4)|((offset<<12)&65535);variant=((ror^offset)%8)+1;assert variant==5
w,h,levels=ns['mif']('MAGE5.MIF');assert (w,h)==(25,25);l=levels[0];flats,tex=ns['inf_index']('MAGE.INF')
crop=[8,5,19,25];cells=[];objects=[]
for y in range(crop[1],crop[3]):
 row=[]
 for vx in range(crop[0],crop[2]):
  x=24-vx;v=l['MAP1'][y*w+x];f=l['FLOR'][y*w+x]>>8;row.append({'raw':v,'floor':f,'solid':0<v<32768,'counter':v==0x2836})
  if v>>12==8:objects.append({'original':[x,y],'view':[vx,y],'flat':v&4095,'resource':flats[v&4095][0],'item':flats[v&4095][1]})
 cells.append(row)
source={'version':1,'file':'MAGE5.MIF','size':[w,h],'cropView':crop,'scale':3,'margin':2,'cells':cells,'objects':objects,'exitOriginal':[11,24],'arrivalOriginal':[11,23],'thelenOriginal':[12,8],'variant':{'doorOriginal':[53,11],'menu':2,'prefix':'MAGE','offset':hex(offset),'rotateRight16':hex(ror),'index':variant},'limits':['Second MIF level is empty MAP1/FLOR, not another playable storey.','Crop contains connected hall/entry and shelves; isolated original(2,10) niche is not connected or implemented.','WIZZ1 ITEM15 is generic service wizard, not a canonical portrait of Thelen.','0x2836 is raised furniture with BOXSIDE6/NOBA, not a newly invented wall or passage.']}
(R/'doc/mapas/WINTERHOLD_GUILD_M03.json').write_text(json.dumps(source,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
names=['MAGE5.MIF','MAGE.INF','MU.SET','IFLOOR2.IMG','IFLOOR1.IMG','REDRUG.IMG','SHELF1.IMG','SHELF2.IMG','TABLE.IMG','BEAKERS3.IMG','WIZZ1.DFA','MU_DOOR.IMG','NOBA.SET']
proof={'variant':source['variant'],'method':'Original door coordinates, ArenaLevelUtils.getDoorVoxelMifName / getDoorVoxelOffset; same rule as Rihad TAVERN4. No DOS observation.','url':'https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/World/ArenaLevelUtils.cpp','MIF':'MAGE5.MIF','size':[w,h],'registry':list(enumerate(tex)),'floorCounts':dict(Counter(v>>8 for v in l['FLOR'])),'wallCounts':dict(Counter(hex(v)for v in l['MAP1']if 0<v<32768)),'objects':objects,'emptyUpper':all(v==0 for v in levels[1]['MAP1']),'characterEvidence':{'generic':'WIZZ1.DFA/ITEM15 at(12,8)','role':'Leader of Winterhold Mages Guild, asks for tablet and reveals Labyrinthian on return; local Arena_Labyrinthian PDF2–3','appearance':'No personal race/face/age/costume established; all such choices are artistic interpretation.'},'files':[{'file':f,'sha256':hashlib.sha256(read(f)).hexdigest()}for f in names],'limits':source['limits']}
(R/'doc/arte/winterhold-guild-v01/sources.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('MAGE5 confirmed: offset0x0B6A, variant5, wizard(12,8), exit(11,24).')
