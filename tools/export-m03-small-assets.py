"""Pack generated assets; reuse M02 key without editing any M02 export/master."""
from pathlib import Path
from PIL import Image,ImageOps
import hashlib,json
R=Path(__file__).resolve().parents[1];M=R/'art/masters/m03-small-assets-v01';A=R/'doc/arte/m03-small-assets-v01'
guild=Image.open(M/'guild.png').convert('RGBA');quest=Image.open(M/'quest.png').convert('RGBA')
assert guild.getextrema()[3][0]==0 and quest.getextrema()[3][0]==0
def bounds(im):return im.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox()
def anchored(src,rect,anchor,scale,target):
 q=src.crop(rect);q=q.resize((round(q.width*scale),round(q.height*scale)),Image.Resampling.LANCZOS);out=Image.new('RGBA',(48,48));out.alpha_composite(q,(round(target[0]-(anchor[0]-rect[0])*scale),round(target[1]-(anchor[1]-rect[1])*scale)));return out
# Explicit source rectangles, common physical scale and base/core anchors.
candleRects=[[100,210,420,525],[625,210,960,525],[1155,210,1490,525]];candleAnchors=[[266.5,500],[799.5,500],[1329.5,500]]
candleFrames=[anchored(guild,r,a,32/260,(24,46))for r,a in zip(candleRects,candleAnchors)]
candle=Image.new('RGBA',(144,192))
for i,q in enumerate(candleFrames):candle.alpha_composite(q,(i*48,0))
candle.save(R/'img/characters/!$Arena_Guild_Candle_V01.png')
window=guild.crop((1640,165,2090,535));window=window.crop(bounds(window));window=ImageOps.contain(window,(92,92),Image.Resampling.LANCZOS);out=Image.new('RGBA',(96,96));out.alpha_composite(window,((96-window.width)//2,(96-window.height)//2));out.save(R/'img/pictures/Arena_Guild_Window_MU2_V01.png')
tablet=quest.crop((60,280,450,440));tablet=tablet.crop(bounds(tablet));tablet=ImageOps.contain(tablet,(42,24),Image.Resampling.LANCZOS);t=Image.new('RGBA',(48,48));t.alpha_composite(tablet,((48-tablet.width)//2,44-tablet.height))
keySource=R/'img/characters/!$Arena_QuestObjects_V01.png';key=Image.open(keySource).convert('RGBA').crop((48,48,96,96));assert bounds(key)
fragRects=[[600,100,860,525],[1100,100,1385,525],[1640,100,1900,525]];fragAnchors=[[720,446],[1237,446],[1768,446]]
fragments=[anchored(quest,r,a,44/368,(24,40))for r,a in zip(fragRects,fragAnchors)]
frames=[[t]*3,[key]*3,[key]*3,fragments];sheet=Image.new('RGBA',(144,192));icons=Image.new('RGBA',(256,64))
for row,fs in enumerate(frames):
 for pat,q in enumerate(fs):sheet.alpha_composite(q,(pat*48,row*48))
 q=fs[1].crop(bounds(fs[1]));q=ImageOps.contain(q,(56,56),Image.Resampling.LANCZOS);icons.alpha_composite(q,(row*64+(64-q.width)//2,(64-q.height)//2))
sheet.save(R/'img/characters/!$Arena_M03_QuestObjects_V01.png');icons.save(R/'img/pictures/Arena_M03_QuestIcons_V01.png')
proof=json.loads((A/'sources.json').read_text(encoding='utf8'));items=[]
for i,obj in enumerate(proof['objects']):items.append({**obj,'character':'!$Arena_M03_QuestObjects_V01','direction':[2,4,6,8][i],'animated':i==3,'mapId':22 if i==0 else 23,'icon':{'picture':'Arena_M03_QuestIcons_V01','rect':[i*64,0,64,64]},'description':'Inspeção visual. Coleta, inventário de campanha e efeitos de MQ03 ainda não implementados.'})
data={'version':1,'candle':{'character':'!$Arena_Guild_Candle_V01','direction':2,'frames':3,'collision':'one event base tile; flame/transparent canvas do not enlarge it'},'window':{'picture':'Arena_Guild_Window_MU2_V01','guildDRect':[288,0,96,96],'keepAspect':True},'items':items};(R/'data/ArenaM03Objects.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
files=['img/characters/!$Arena_Guild_Candle_V01.png','img/pictures/Arena_Guild_Window_MU2_V01.png','img/characters/!$Arena_M03_QuestObjects_V01.png','img/pictures/Arena_M03_QuestIcons_V01.png',str(keySource.relative_to(R)).replace('\\','/')]+[str(p.relative_to(R)).replace('\\','/')for p in M.glob('*.png')]
manifest={'tileSize':48,'iconCell':64,'candleRects':candleRects,'candleAnchors':candleAnchors,'fragmentRects':fragRects,'fragmentAnchors':fragAnchors,'scale':'Common candle body base and fragment core anchors; only flame contours vary. Native3pattern ping-pong adapts original4/5frames.','keyReuse':'Both key rows copied pixel-for-pixel from M02 gold key, direction4(row index1)/pattern1. Two distinct logical IDs/names, no invented gemstone graphics.','items':items,'files':[{'path':p,'size':list(Image.open(R/p).size),'sha256':hashlib.sha256((R/p).read_bytes()).hexdigest()}for p in files]};(A/'exports.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('Candle3frames, MU2 window,4world objects /4icons; key reused; no database items.')
