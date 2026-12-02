"""Read-only CANDLE/MU2 and four quest-object bindings, with cached original readers."""
from pathlib import Path
import json,hashlib,os
R=Path(__file__).resolve().parents[1];os.chdir(R);A=R/'doc/arte/m03-small-assets-v01'
ns={};exec(Path('tmp/rihad-review/inspect.py').read_text(encoding='utf8').split('def flat_counts')[0],ns);read=ns['read']
def binding(mif,level,x,y,resource,item):
 w,h,ls=ns['mif'](mif);l=ls[level-1];flats,_=ns['inf_index'](l['INFO']);v=l['MAP1'][y*w+x];assert v>>12==8 and tuple(flats[v&4095])==(resource,item)
 return {'mif':mif,'level':level,'INF':l['INFO'],'original':[x,y],'view':[w-1-x,y],'raw':hex(v),'flat':v&4095,'resource':resource,'ITEM':item}
objects=[{'id':'mq03.tablet','name':'Tabuleta da Fortress of Ice','label':['Tabuleta','Fortress of Ice'],'source':binding('42110737.MIF',2,43,3,'TABLET.IMG',13),'reuse':False},
 {'id':'mq03.key.mogrus','name':'Chave de Diamante (Mogrus)','label':['Chave de Diamante','Mogrus'],'source':binding('41418704.MIF',2,10,12,'KEY.IMG',1),'reuse':True},
 {'id':'mq03.key.kanen','name':'Chave de Safira (Kanen)','label':['Chave de Safira','Kanen'],'source':binding('41418704.MIF',2,84,92,'KEY.IMG',1),'reuse':True},
 {'id':'mq03.staff.fragment02','name':'Segundo fragmento do Cajado do Caos','label':['Segundo fragmento','Cajado do Caos'],'source':binding('41418704.MIF',1,50,9,'CHAOS2.DFA',13),'reuse':False}]
inf=ns['inf']('LABRNTH2.INF');assert 'Diamond Key' in inf and 'Sapphire Key' in inf
w,h,ls=ns['mif']('MAGE5.MIF');l=ls[0];flats,_=ns['inf_index']('MAGE.INF');candles=[];windows=[]
for i,v in enumerate(l['MAP1']):
 x,y=i%w,i//w
 if v>>12==8 and flats[v&4095][0]=='CANDLE.DFA':candles.append({'original':[x,y],'view':[24-x,y],'flat':v&4095})
 if v!=0x1d1d:continue
 sides=[]
 for d,dx,dy in [(8,0,-1),(2,0,1),(4,1,0),(6,-1,0)]:
  xx,yy=x+dx,y+dy
  if 0<=xx<w and 0<=yy<h and not 0<l['MAP1'][yy*w+xx]<32768:sides.append(d)
 if sides:windows.append({'original':[x,y],'view':[24-x,y],'sidesInView':sides,'inSample':8<=24-x<19 and 5<=y<25})
assert len(candles)==4 and sum(q['inSample']for q in windows)==4
names=['MAGE5.MIF','MAGE.INF','CANDLE.DFA','MU.SET','TABLET.IMG','KEY.IMG','CHAOS1.DFA','CHAOS2.DFA','42110737.MIF','FORTI2.INF','41418704.MIF','LABRNTH1.INF','LABRNTH2.INF']
proof={'date':'2026-12-02','method':'Static installed MIF/INF/resource inspection using existing readers; no new DOS observation or full-map access claim.','guild':{'candles':candles,'windowsMU2':windows,'windowRegistry':28,'windowRaw':'0x1d1d','outside':'Original(2,11) faces the isolated(2,10) niche, outside the connected sample; no invented access.'},'objects':objects,'keyEvidence':['Both world placements use the same KEY.IMG/ITEM1/raw0x8005. No original unique gem/color sprite is demonstrated.','LABRNTH2 TEXT0/1 explicitly name Diamond Key and Sapphire Key; wiki Labyrinthian PDF4–5 confirms positions and roles.','Reuse generated gold key from !$Arena_QuestObjects_V01; distinguish by stable IDs/names, not invented gemstone shape.'],'fragmentDifference':'CHAOS2 has a dark narrow core and transverse bars, unlike CHAOS1 gold/pronged silhouette; new master needed.','scope':'ITEM13 is local to an INF: TABLET in FORTI2, CHAOS2 in LABRNTH1. These are not MV database item IDs. No new items/quest effects.','files':[{'name':n,'sha256':hashlib.sha256(read(n)).hexdigest(),'bytes':len(read(n))}for n in names]}
(A/'sources.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('Confirmed4candles /4connected MU2 cells /tablet /2generic-key bindings /CHAOS2.')
