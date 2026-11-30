from pathlib import Path
import struct,json,hashlib
from PIL import Image,ImageDraw
R=Path('.');ns={};exec((R/'tmp/original-review/decode-map.py').read_text().split("b=(root/'START.MIF')")[0],ns)
b=Path(r'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA/42068779.MIF').read_bytes();cached=json.loads((R/'tmp/m02-objects/42068779.MIF-2.json').read_text(encoding='utf-8'));s=json.loads((R/'doc/mapas/FANG_LAVA_PROPOSTA_M02.json').read_text(encoding='utf-8'));assert hashlib.sha256(b).hexdigest()==s['source']['sha256'];proof={}
for name in ['MAP1','FLOR']:
 i=b.index(name.encode(),b.index(name.encode())+4);size,n=struct.unpack_from('<HH',b,i+4);raw=ns['decode'](b[i+8:i+6+size],n);a=list(struct.unpack('<10000H',raw));assert a==cached['level'][name];proof[name]={'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}
for p in s['lava']+s['island']+s['preserved']:
 x,y=p['original'];assert p['map1']==cached['level']['MAP1'][y*100+x] and p['flor']==cached['level']['FLOR'][y*100+x]
assert len(s['lava'])==20 and sum(bool(p['map1']) for p in s['lava'])==17
root=Path(r'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA');copy=R/'tmp/fang-lava-study/original-sandbox/ARENA';saves=sorted([*root.glob('SAVE*'),root/'NAMES.DAT',root/'NAMES.CLR']);equal=None
if copy.exists():
 equal=all(p.read_bytes()==(copy/p.name).read_bytes() for p in saves);assert equal
out=R/'doc/evidencias/fang-lava-proposta';out.mkdir(parents=True,exist_ok=True)
(out/'fonte-verificada.json').write_text(json.dumps({'source':s['source'],'layers':proof,'routeCells':20,'wallAboveLavaCells':17,'islandDryCells':25,'originalAttempt':{'result':'No usable native window or traversal captured; no original first-person clearance observation claimed','copyOnly':True,'originalSaveFilesCompared':len(saves) if equal is not None else 0,'identicalToUntouchedCopy':equal},'certainty':s['certainty']},indent=2)+'\n')
# Annotated two-plane data, not first-person art or an automap texture inference.
z=19;im=Image.new('RGB',(1030,670),'#15131b');d=ImageDraw.Draw(im);d.text((16,10),'Fang Lair 2: FLOR e MAP1 em planos separados (MIF base-zero)',fill='white')
for y in range(53,65):
 for x in range(69,91):
  m=cached['level']['MAP1'][y*100+x];f=cached['level']['FLOR'][y*100+x];c='#514b42' if m else '#9c8c70';c='#bc482c' if f==0xe00 and not m else '#792c39' if f==0xe00 else c;d.rectangle((40+(x-69)*z,55+(y-53)*z,39+(x-68)*z,54+(y-52)*z),fill=c)
for i,p in enumerate(s['lava']):
 x,y=p['original'];cx=49+(x-69)*z;cy=64+(y-53)*z;d.ellipse((cx-3,cy-3,cx+3,cy+3),fill='#61e6ed')
for label,(x,y) in [('A',s['entryBank']),('B',s['exitBank'])]:d.text((44+(x-69)*z,57+(y-53)*z),label,fill='#ffffff')
for p in s['encounters']:
 x,y=p['original'];d.ellipse((45+(x-69)*z,60+(y-53)*z,52+(x-69)*z,67+(y-53)*z),fill='#78e49f')
for p in s['treasures']:
 x,y=p['original'];d.rectangle((45+(x-69)*z,60+(y-53)*z,51+(x-69)*z,66+(y-53)*z),fill='#ffdc69')
for x in [70,72,79,84,86,88,90]:d.text((40+(x-69)*z,36),str(x),fill='white')
for y in [53,55,57,59,61,63]:d.text((12,55+(y-53)*z),str(y),fill='white')
for i,t in enumerate(['Roxo: lava FLOR14 com parede MAP1 acima','Vermelho: lava com MAP1 vazio','Ciano: trajeto rebaixado proposto','Verde:2ghouls / amarelo:6tesouros','A(72,58) -> B(86,59), retorno pela mesma rota','20celulas de lava,17sob parede superior','Parede sobre piso normal nao e aberta','Folga exata no DOS nao observada']):d.text((490,58+i*25),t,fill='white')
# Unfolded section: floor remains below the upper wall, not cut by Passwall.
d.text((25,325),'Secao esquematica da adaptacao: cobertura superior preservada; passagem no plano inferior.',fill='white');d.rectangle((65,374,440,412),fill='#514b42');d.rectangle((65,470,440,492),fill='#bc482c');d.ellipse((225,424,242,442),fill='#ead8b5');d.line((233,443,233,466),fill='#ead8b5',width=3);d.text((480,382),'MAP1 - parede superior (corte visual localizado)',fill='white');d.text((480,470),'FLOR0x0E - lava animada existente',fill='#ffb08a');d.text((25,540),'Prototipo: so geometria, sem dano/protecao/combate/coleta. Regras aguardam decisao.',fill='white');d.text((25,570),'Guia descreve ida/volta com Resist Fire ou tunel por Passwall; nao especifica coordenadas.',fill='white');d.text((25,600),'Este desenho de camadas nao e captura do Arena original e nao determina alturas canonicas.',fill='white');im.save(out/'rota-camadas.png')
print(proof)
