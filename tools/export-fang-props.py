"""Pack three authored props and reuse compatible existing modules; no painted fallback."""
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
import hashlib,json
R=Path(__file__).resolve().parents[1];O=R/'doc/arte/fang-props-v02';O.mkdir(parents=True,exist_ok=True)
records={};review=Image.new('RGBA',(480,144),'#292b32');draw=ImageDraw.Draw(review)
def image(path):return Image.open(R/path).convert('RGBA')
def sheet(name,body,box,kind):
    body=body.copy();body.putalpha(body.getchannel('A').point(lambda a:a if a>48 else 0));bounds=body.getbbox();assert bounds
    body=ImageOps.contain(body.crop(bounds),box,Image.Resampling.LANCZOS)
    frame=Image.new('RGBA',(64,96));frame.alpha_composite(body,((64-body.width)//2,94-body.height));atlas=Image.new('RGBA',(192,384))
    for y in range(4):
        for x in range(3):atlas.alpha_composite(frame,(x*64,y*96))
    dest='img/characters/!$Arena_Fang_'+name+'_V02.png';atlas.save(R/dest)
    i=len(records);review.alpha_composite(frame,(i*96+16,18));draw.text((i*96+4,122),name,fill='white')
    records[name]={'file':dest,'sha256':hashlib.sha256((R/dest).read_bytes()).hexdigest(),'cell':[64,96],'alphaBox':frame.getbbox(),'sourceKind':kind,'static':True}
for name,size in [('barrel',(36,42)),('torch',(48,70)),('equipment',(54,38))]:
    src=f'art/masters/fang-props-v02/{name}-source.png';sheet(name,image(src),size,{'newMaster':src,'sha256':hashlib.sha256((R/src).read_bytes()).hexdigest()})
# Fixed crops from existing transparent atlases, not a regenerated asset set.
sheet('brazier',image('img/tilesets/Arena_Rihad_Interiors_V01_D.png').crop((96,144,144,192)),(36,36),{'reuse':'RIHAD_INTERIORES_EXPORTS_V01.objects.brazier / tile538'})
meta=json.loads((R/'doc/arte/hammerfell-facades-v01/exports.json').read_text());atlas=image('img/tilesets/Arena_Hammerfell_Facades_V01_D.png');bag=Image.new('RGBA',(76,48))
for key,where in [('crates',(27,0)),('sacks',(0,10))]:
    p=next(p for p in meta['modules'] if p['key']==key);x,y=p['position'];w,h=p['exportSize'];bag.alpha_composite(atlas.crop((x,y,x+w,y+h)),where)
sheet('baggage',bag,(60,42),{'reuse':['hammerfell-facades-v01/sacks','hammerfell-facades-v01/crates'],'adaptation':'Existing canvas sacks and wooden cases stand for the brown luggage cluster; original exact leather/trunk detail not claimed.'})
review.convert('RGB').save(O/'review.png');(O/'exports.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('3 new authored props;2 reused prop compositions;5 static alpha sheets. Existing brace unchanged.')
