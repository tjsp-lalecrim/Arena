"""Bounded read-only source check; original extractions stay ignored."""
from pathlib import Path
import struct,json,hashlib
R=Path(__file__).resolve().parents[1];install=Path('D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA')
ns={};exec((R/'tmp/original-review/decode-map.py').read_text(encoding='utf8').split("b=(root/'START.MIF')")[0],ns)
b=(install/'42068779.MIF').read_bytes();i=b.index(b'MAP1');size,n=struct.unpack_from('<HH',b,i+4);raw=ns['decode'](b[i+8:i+6+size],n);rows=[list(struct.unpack_from('<100H',raw,y*200)) for y in range(100)]
app=json.loads((R/'doc/arte/fang-props-v02/application.json').read_text(encoding='utf8'));assert hashlib.sha256(b).hexdigest()==app['sourceMifSha256']
idx=json.loads((R/'tmp/original-review/index.json').read_text(encoding='utf8'));archive=(install/'GLOBAL.BSA').read_bytes();resources=[]
for name in ['BRACE.IMG','BAGAGE1.IMG','BRAZIER.DFA','TORCHPST.DFA','BARREL.IMG','EQUIPMEN.IMG']:
    rec=next(e for e in idx if e['name']==name);data=archive[rec['offset']:rec['offset']+rec['size']]
    resources.append({'name':name,'archiveOffset':rec['offset'],'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
spec=json.loads((R/'doc/mapas/FANG_CENTRO_SUL_M02.json').read_text(encoding='utf8'));inf=(R/'tmp/fang-review/FANG1-decoded.txt').read_text(encoding='utf8').lower()
for e in app['entries']:
    x,y=e['original']
    if e['kind']=='brace':assert rows[y][x]==0x9138
    else:
        prior=next(p for p in spec['objectsAudit'] if p['original']==[x,y]);assert rows[y][x]==0x8000+prior['flat'];assert prior['source'].split()[0].lower() in inf
    assert e['origin']==[3+3*(99-x),3+3*y]
result={'source':'42068779.MIF first LEVL / MAP1; FANG1.INF lookup reused from prior decoded reference','mifSha256':app['sourceMifSha256'],'map1Sha256':hashlib.sha256(raw).hexdigest(),'resources':resources,'confirmed':len(app['entries']),'equipmentFunction':'Not established by appearance, ITEM/resource name or lack of evidence; no collection invented.','limits':'Read-only installed source and existing readers; no new DOS traversal observation; original images remain ignored.'}
(R/'doc/arte/fang-props-v02/sources.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('22 exact source positions/resources and coordinate transforms checked.')
