"""Pack authored Iron Golem poses with existing cutout/motion formats, never synthesize phases."""
from pathlib import Path
from PIL import Image,ImageDraw
from collections import deque
from PIL import ImageFilter,ImageChops
import numpy as np,json,hashlib

R=Path(__file__).resolve().parents[1]
M=R/'art/masters/iron-golem-v01';O=R/'doc/arte/iron-golem-v01';O.mkdir(parents=True,exist_ok=True)

def cell_poses(image,columns):
    # Cell-local isolation reused from export-wraith.py; retain separate flail/chain and defeat parts in every row.
    # Never attach disconnected alpha noise from one cell to another animation frame.
    result=[]
    for row in range(4):
        for col in range(columns):
            # Master strike extends into the following nominal gutter; the two poses do not overlap.
            edges=[round(i*image.width/columns) for i in range(columns+1)]
            if columns==4 and row==1:edges[3]=round(image.width*.795)
            rect=(edges[col],round(row*image.height/4),edges[col+1],round((row+1)*image.height/4))
            crop=image.crop(rect);alpha=np.asarray(crop.getchannel('A'));seen=np.zeros(alpha.shape,dtype=bool);groups=[]
            for y,x in zip(*np.where(alpha>32)):
                if seen[y,x]:continue
                todo=deque([(y,x)]);seen[y,x]=True;group=[]
                while todo:
                    yy,xx=todo.popleft();group.append((yy,xx))
                    for dy,dx in ((-1,0),(1,0),(0,-1),(0,1)):
                        ny,nx=yy+dy,xx+dx
                        if 0<=ny<alpha.shape[0] and 0<=nx<alpha.shape[1] and not seen[ny,nx] and alpha[ny,nx]>32:
                            seen[ny,nx]=True;todo.append((ny,nx))
                groups.append(group)
            groups.sort(key=len,reverse=True);kept=[g for g in groups if len(g)>80]
            mask=Image.new('L',crop.size)
            for g in kept:
                for y,x in g:mask.putpixel((int(x),int(y)),255)
            mask=mask.filter(ImageFilter.MaxFilter(5));crop.putalpha(ImageChops.multiply(crop.getchannel('A'),mask));box=crop.getbbox();assert box
            result.append((crop.crop(box),box,[rect[0]+box[0],rect[1]+box[1],rect[0]+box[2],rect[1]+box[3]]))
    return result

metadata={};motion={}
for kind,columns,cell,ground,height in [('battle',4,(256,192),184,108),('walk',3,(96,96),94,76)]:
    source=M/(kind+'-source.png');image=Image.open(source).convert('RGBA')
    poses=cell_poses(image,columns)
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
    output='img/enemies/Arena_Combat_iron_golem_v01.png' if kind=='battle' else 'img/characters/$Arena_iron_golem_walk_v01.png'
    atlas.save(R/output);review=Image.new('RGBA',atlas.size,'#303740');review.alpha_composite(atlas);review.convert('RGB').save(O/(kind+'-scale.png'))
    metadata[kind]={'source':source.relative_to(R).as_posix(),'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':output,'outputSha256':hashlib.sha256((R/output).read_bytes()).hexdigest(),'scale':scale,'cell':cell,'ground':ground,'sourcePartition':{'battleAttackSplitFraction':.795,'reason':'Keep the extended flail ball with strike pose rather than the following recovery; source figures remain disjoint.'},'frames':frames,'alpha':'Generated alpha retained with cell-local component mask; significant separate flail/chain/defeat components preserved in ALL rows, tiny disconnected islands discarded without cross-cell assignment. No repaint, per-frame scaling, reflected directions or static pose translation.'}
    if kind=='battle':
        motion={'file':'Arena_Combat_iron_golem_v01','cell':cell,'ground':ground,'version':'iron-golem-v01','actionMotion':'strike','motions':{}}
        for row,(name,timing) in enumerate({'idle':[24,24,24,24],'strike':[12,12,10,14],'hurt':[7,8,9,10],'defeat':[12,14,16,22]}.items()):
            motion['motions'][name]={'frames':[{'rect':[col*256,row*192,256,192],'duration':duration} for col,duration in enumerate(timing)],'loop':row==0,'impact':2 if row==1 else None}
    else:
        # Diagnostic stone/shadow values, not a finished Labyrinthian map or atlas.
        board=Image.new('RGB',(640,430),'#242b32');draw=ImageDraw.Draw(board)
        colors=[('#777568','Pedra clara / teste'),('#4b4339','Pedra escura / teste'),('#242b32','Sombra / teste')]
        contrast=[]
        for col,direction in enumerate(['Sul','Oeste','Leste','Norte']):
            draw.text((col*160+55,8),direction,fill='white')
            for row,(color,label) in enumerate(colors):
                left,top=col*160,30+row*130;draw.rectangle((left,top,left+159,top+128),fill=color)
                frame=atlas.crop((96,col*96,192,(col+1)*96));board.paste(frame,(left+40,top+12),frame)
                if col==0:draw.text((left+4,top+112),label,fill='#263541' if row<2 else 'white')
                a=np.asarray(frame);mask=a[:,:,3]>224;rgb=a[:,:,:3][mask];contrast.append({'direction':[2,4,6,8][col],'background':color,'opaquePixels':int(mask.sum()),'medianRGB':np.median(rgb,axis=0).tolist(),'note':'Diagnostic only; final game readability inspected separately.'})
        board.save(O/'orientations-contrast.png');metadata['contrast']=contrast
(O/'profile.json').write_text(json.dumps(motion,indent=2)+'\n',encoding='utf8')
(O/'exports.json').write_text(json.dumps(metadata,indent=2)+'\n',encoding='utf8')
print('16 battle phases and12directional movement phases exported; fixed density/support, transparent margins checked.')
