"""Bounded source readback using the existing MIF reader/extraction; no original writes."""
from pathlib import Path
import hashlib, json, struct
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
read = lambda p: json.loads((ROOT / p).read_text(encoding='utf8'))
s = read('doc/mapas/STONEKEEP_ACESSOS_FINAIS_M02.json')
b = Path(r'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA/39699021.MIF').read_bytes()
assert hashlib.sha256(b).hexdigest() == s['source']['sha256']
ns = {}
exec((ROOT / 'tmp/original-review/decode-map.py').read_text(encoding='utf8').split("b=(root/'START.MIF')")[0], ns)
a = read('tmp/stonekeep-review/39699021-layers.json')
proof = {}
for name in ['MAP1', 'FLOR']:
    i = b.index(name.encode())
    size, n = struct.unpack_from('<HH', b, i + 4)
    v = ns['decode'](b[i+8:i+6+size], n)
    rows = [list(struct.unpack_from('<90H', v, y*180)) for y in range(90)]
    assert rows == a[name]
    proof[name] = {'decodedBytes': len(v), 'sha256': hashlib.sha256(v).hexdigest()}
records = s['preserved'] + [p for r in s['routes'] for p in [r['entryBank'], *r['under'], r['exitBank']]]
for p in records:
    x, y = p['original']
    assert p['map1'] == a['MAP1'][y][x] and p['flor'] == a['FLOR'][y][x]
for r in s['routes']:
    chain = [r['entryBank'], *r['under'], r['exitBank']]
    assert all(abs(p['original'][0]-q['original'][0])+abs(p['original'][1]-q['original'][1]) == 1 for p,q in zip(chain,chain[1:]))
    for p in r['under']:
        assert p['flor'] == 0xd00 and 0 < p['map1'] < 0x8000 and p['map1'] >> 8 == p['map1'] & 255
    for e in r['encounters']:
        x, y = e['original']
        assert a['MAP1'][y][x] == e['map1'] and e['map1'] >> 12 == 8

out = ROOT / 'doc/evidencias/stonekeep-acessos-finais-v01'
out.mkdir(parents=True, exist_ok=True)
(out/'fonte-verificada.json').write_text(json.dumps({
    'source': s['source'], 'layers': proof, 'verifiedOrdinaryWalls': 13, 'verifiedEncounters': 15,
    'observation': 'Installed MIF readback, cached layers identical; no DOS traversal observation.'
}, ensure_ascii=False, indent=2)+'\n', encoding='utf8')

im = Image.new('RGB', (1260, 810), '#171923')
d = ImageDraw.Draw(im)
d.text((18, 12), 'Stonekeep - dados MIF completos; X original para a direita / Y para baixo; MV espelha X.', fill='white')
def panel(bounds, pos, scale):
    x0,y0,x1,y1 = bounds
    px,py = pos
    def box(x,y): return (px+(x-x0)*scale,py+(y-y0)*scale,px+(x-x0+1)*scale-1,py+(y-y0+1)*scale-1)
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            m,f = a['MAP1'][y][x],a['FLOR'][y][x]
            c = '#39393e' if m and m >> 12 not in [8,10,11] else '#a29074'
            if f == 0xd00: c = '#344d63' if m else '#487d9d'
            d.rectangle(box(x,y),fill=c)
    for r in s['routes']:
        chain = [r['entryBank'], *r['under'],r['exitBank']]
        pts = [(px+(p['original'][0]-x0+.5)*scale,py+(p['original'][1]-y0+.5)*scale) for p in chain]
        if all(x0<=p['original'][0]<=x1 and y0<=p['original'][1]<=y1 for p in chain):
            d.line(pts,fill='#65f3ef',width=max(2,scale//4))
        for e in r['encounters']:
            x,y = e['original']
            if x0<=x<=x1 and y0<=y<=y1:
                b0=box(x,y);d.ellipse(b0,fill='#ee7466')
    for x,y in s['reachableTreasuresNotInstantiated']:
        if x0<=x<=x1 and y0<=y<=y1:d.rectangle(box(x,y),outline='#ffe49a',width=2)
    for x,y in [(x0,y0),(x1,y1)]:d.text((px+(x-x0)*scale,py+(y-y0)*scale-14),str((x,y)),fill='white')
panel((0,0,89,89),(20,62),7)
panel((6,2,23,30),(700,64),17)
panel((5,74,17,81),(700,592),23)
d.text((700,568), 'C3: margens(7,77)-(11,77); 3 paredes superiores.', fill='white')
d.text((700,28), 'A3: margens(17,28)-(12,22); 10 paredes superiores.', fill='white')
d.text((20,712), 'Ciano: percurso inferior adaptado. Vermelho:15 contatos liberados. Amarelo:4 tesouros sem novo evento.', fill='white')
d.text((20,734), 'FLOR agua continua + MAP1 parede comum; volumes elevados/diagonais fora deste recorte permanecem intactos.', fill='white')
im.save(out/'camadas-acessos.png')
print('PASS installed readback:', proof)
