"""Pack authored Ice Golem poses with existing cutout/motion formats, never synthesize phases."""
from pathlib import Path
from PIL import Image,ImageDraw
from battle_components import cutouts
import numpy as np,json,hashlib

R=Path(__file__).resolve().parents[1]
M=R/'art/masters/ice-golem-v01';O=R/'doc/arte/ice-golem-v01';O.mkdir(parents=True,exist_ok=True)
metadata={};motion={}
for kind,columns,cell,ground,height in [('battle',4,(224,160),152,100),('walk',3,(80,96),94,76)]:
    source=M/(kind+'-source.png');image=Image.open(source).convert('RGBA')
    image.putalpha(image.getchannel('A').point(lambda value:value if value>48 else 0))
    poses=cutouts(image,columns*4,columns)
    scale=height/poses[0][0].height if kind=='battle' else height/max(max(p.width,p.height) for p,_,_ in poses)
    row_ground=[max(rect[3] for _,_,rect in poses[row*columns:(row+1)*columns]) for row in range(4)]
    atlas=Image.new('RGBA',(columns*cell[0],4*cell[1]));frames=[]
    for index,(pose,_,rect) in enumerate(poses):
        row,col=divmod(index,columns)
        assert min(rect[:2])>0 and rect[2]<image.width and rect[3]<image.height,('Source clipping',kind,index,rect)
        body=pose.convert('RGBa').resize((round(pose.width*scale),round(pose.height*scale)),Image.Resampling.LANCZOS).convert('RGBA')
        if kind=='battle':
            center=(col+.5)*image.width/columns
            x=round(cell[0]/2+(rect[0]-center)*scale);y=ground-body.height
        else:
            alpha=np.asarray(pose.getchannel('A'))[:round(pose.height*.65)]
            weights=alpha.sum(axis=0);axis=float((weights*np.arange(pose.width)).sum()/weights.sum())
            x=round(cell[0]/2-axis*scale);y=round(ground-(row_ground[row]-rect[1])*scale)
        frame=Image.new('RGBA',cell);frame.alpha_composite(body,(x,y));bounds=frame.getbbox()
        assert bounds and min(bounds[:2])>0 and bounds[2]<cell[0] and bounds[3]<cell[1],(kind,index,bounds)
        atlas.alpha_composite(frame,(col*cell[0],row*cell[1]))
        frames.append({'row':row,'pattern':col,'sourceRect':rect,'placement':[x,y],'alphaBox':bounds,'sha256':hashlib.sha256(frame.tobytes()).hexdigest()})
    assert len({f['sha256'] for f in frames})==4*columns
    output='img/enemies/Arena_Combat_ice_golem_v01.png' if kind=='battle' else 'img/characters/$Arena_ice_golem_walk_v01.png'
    atlas.save(R/output);review=Image.new('RGBA',atlas.size,'#303740');review.alpha_composite(atlas);review.convert('RGB').save(O/(kind+'-scale.png'))
    metadata[kind]={'source':source.relative_to(R).as_posix(),'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':output,'outputSha256':hashlib.sha256((R/output).read_bytes()).hexdigest(),'scale':scale,'cell':cell,'ground':ground,'frames':frames,'alpha':'Source alpha retained; weak fringe<=48 discarded. No painted replacement, per-frame scaling, mirroring of walk directions or static pose translation.'}
    if kind=='battle':
        motion={'file':'Arena_Combat_ice_golem_v01','cell':cell,'ground':ground,'version':'ice-golem-v01','actionMotion':'strike','motions':{}}
        for row,(name,timing) in enumerate({'idle':[24,24,24,24],'strike':[12,12,10,14],'hurt':[7,8,9,10],'defeat':[12,14,16,22]}.items()):
            motion['motions'][name]={'frames':[{'rect':[col*224,row*160,224,160],'duration':duration} for col,duration in enumerate(timing)],'loop':row==0,'impact':2 if row==1 else None}
    else:
        # Diagnostic backgrounds stand for light snow/ice values, not a new M03 map/atlas.
        board=Image.new('RGB',(640,430),'#242b32');draw=ImageDraw.Draw(board)
        colors=[('#dce5e8','Neve / valor de teste'),('#a9c9d8','Gelo / valor de teste'),('#303740','Fundo escuro')]
        contrast=[]
        for col,direction in enumerate(['Sul','Oeste','Leste','Norte']):
            draw.text((col*160+55,8),direction,fill='white')
            for row,(color,label) in enumerate(colors):
                left,top=col*160,30+row*130;draw.rectangle((left,top,left+159,top+128),fill=color)
                frame=atlas.crop((80,col*96,160,(col+1)*96));board.paste(frame,(left+40,top+12),frame)
                if col==0:draw.text((left+4,top+112),label,fill='#263541' if row<2 else 'white')
                a=np.asarray(frame);mask=a[:,:,3]>224;rgb=a[:,:,:3][mask];contrast.append({'direction':[2,4,6,8][col],'background':color,'opaquePixels':int(mask.sum()),'medianRGB':np.median(rgb,axis=0).tolist(),'note':'Diagnostic only; final game readability inspected separately.'})
        board.save(O/'orientations-contrast.png');metadata['contrast']=contrast
(O/'profile.json').write_text(json.dumps(motion,indent=2)+'\n',encoding='utf8')
(O/'exports.json').write_text(json.dumps(metadata,indent=2)+'\n',encoding='utf8')
print('16 battle phases and12directional movement phases exported; fixed density/support, transparent margins checked.')
