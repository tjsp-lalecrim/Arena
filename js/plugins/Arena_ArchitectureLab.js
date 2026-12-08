/*:
 * @plugindesc v0.9.0 Arquitetura RAM, moradores e materiais M03.
 * @author Codex
 * @help Após DebugHub/Continuation. Somente Map019/020/022/023/024/025 com sessão RAM ativa.
 * Texturas existentes em planos geométricos; nenhuma pintura/asset de Zelda.
 * Esc: pontos, RAM e título. Não modifica mapas/saves/regras da campanha.
 */
var ArenaArchitectureLab;
(function(){'use strict';
 DataManager._databaseFiles.push({name:'$arenaArchitectureLab',src:'ArenaArchitectureLab.json'});
 DataManager._databaseFiles.push({name:'$arenaM03Objects',src:'ArenaM03Objects.json'});
 var database=DataManager.isDatabaseLoaded;DataManager.isDatabaseLoaded=function(){if(!database.apply(this,arguments))return false;
  var c=$arenaArchitectureLab;if(!c||c.version!==1||c.mapIds.join(',')!=='19,20,22,23,24,25'||!$dataMapInfos[19]||!$dataMapInfos[20]||!$dataTilesets[12]||!c.materials||c.materials.threshold!==268||c.entry.mapId!==19)throw Error('Arquitetura RAM: configuração/mapas técnicos inválidos.');
  if(!c.fortress||c.fortress.version!==1||c.fortress.mapId!==22||c.fortress.tilesetId!==14||c.fortress.entry.mapId!==22||!$dataMapInfos[22]||!$dataTilesets[14]||$dataTilesets[14].tilesetNames[6]!=='Arena_Fortress_Ice_V01_C')throw Error('Fortress RAM: Map022/Tileset14/configuração incompatíveis.');
  if(!c.labyrinthian||c.labyrinthian.version!==1||c.labyrinthian.mapId!==23||c.labyrinthian.tilesetId!==15||c.labyrinthian.entry.mapId!==23||!$dataMapInfos[23]||!$dataTilesets[15]||$dataTilesets[15].tilesetNames[6]!=='Arena_Labyrinthian_V01_C')throw Error('Labyrinthian RAM: Map023/Tileset15/configuração incompatíveis.');
  if(!c.winterhold||c.winterhold.version!==1||c.winterhold.mapId!==24||c.winterhold.tilesetId!==16||c.winterhold.entry.mapId!==24||!$dataMapInfos[24]||!$dataTilesets[16]||$dataTilesets[16].tilesetNames[6]!=='Arena_Winterhold_V01_C'||$dataTilesets[16].tilesetNames[7]!=='Arena_Winterhold_V01_D')throw Error('Winterhold RAM: Map024/Tileset16/configuração incompatíveis.');
  if(!c.guild||c.guild.mapId!==25||c.guild.tilesetId!==17||!$dataMapInfos[25]||!$dataTilesets[17]||$dataTilesets[17].tilesetNames[6]!=='Arena_Winterhold_Guild_V01_C')throw Error('Guilda RAM: Map025/Tileset17/configuração incompatíveis.');
  var o=$arenaM03Objects,ids=['mq03.tablet','mq03.key.mogrus','mq03.key.kanen','mq03.staff.fragment02'];if(!o||o.version!==1||!o.candle||!o.window||!Array.isArray(o.items)||o.items.length!==4||ids.some(function(id,i){var v=o.items[i];return !v||v.id!==id||!v.character||!v.icon||!v.icon.picture||v.icon.rect.length!==4||v.mapId!==(i===0?22:23);}))throw Error('M03 RAM: descritores de objetos/ícones incompatíveis.');return true;
 };
 function here(){return window.$gameMap&&window.$arenaArchitectureLab&&ArenaContinuation.labActive()&&$arenaArchitectureLab.mapIds.indexOf($gameMap.mapId())>=0;}
 function state(){return $gameSystem._arenaArchitectureDoors||($gameSystem._arenaArchitectureDoors={});}
 function spec(){return $dataMap.arenaArchitecture;}
 function materials(){return spec().materials||$arenaArchitectureLab.materials;}
 function points(){return spec().inspectionPoints||$arenaArchitectureLab.points;}
 function neutral(){Input.clear();TouchInput.clear();$gameTemp.clearDestination();$gameTemp._arenaNarrativeFence={until:Date.now()+180};}
 function sync(){if(here())spec().doors.forEach(function(d){d.events.forEach(function(id){$gameMap.event(id).setThrough(!!state()[d.id]);});});}
 ArenaArchitectureLab={active:here,
  start:function(){return ArenaDebugHub.enabled()&&ArenaContinuation.previewArrival($arenaArchitectureLab.entry,true);},
  startFortress:function(){return ArenaDebugHub.enabled()&&ArenaContinuation.previewArrival($arenaArchitectureLab.fortress.entry,true);},
  startLabyrinthian:function(){return ArenaDebugHub.enabled()&&ArenaContinuation.previewArrival($arenaArchitectureLab.labyrinthian.entry,true);},
  startWinterhold:function(){return ArenaDebugHub.enabled()&&ArenaContinuation.previewArrival($arenaArchitectureLab.winterhold.entry,true);},
  guildEnter:function(){if(!here()||$gameMap.mapId()!==24)return false;var p=$arenaArchitectureLab.guild.entry;neutral();$gamePlayer.reserveTransfer(p.mapId,p.x,p.y,p.direction,0);return true;},
  guildExit:function(){if(!here()||$gameMap.mapId()!==25)return false;var p=$arenaArchitectureLab.guild.exterior;neutral();$gamePlayer.reserveTransfer(p.mapId,p.x,p.y,p.direction,0);return true;},
  guildTalk:function(i){if(!here()||$gameMap.mapId()!==25)return false;return ArenaCourt.show(i,$arenaArchitectureLab.guild.blocks.map(function(b){return b.text;}),{name:$arenaArchitectureLab.guild.portrait,index:0});},
  npcTalk:function(i,id){if(!here()||$gameMap.mapId()!==24||$gameMessage.isBusy()||!(i instanceof Game_Interpreter)||i._mapId!==24)return false;var n=(spec().npcPreview?spec().npcPreview.actors:[]).filter(function(n){return n.id===id&&n.eventId===i.eventId();})[0],e=n&&$gameMap.event(n.eventId);if(!e||e._erased||$gameMap.distance(e.x,e.y,$gamePlayer.x,$gamePlayer.y)>1)return false;return ArenaCourt.show(i,n.blocks.map(function(b){return b.text;}),{name:n.face,index:0});},
  inspectObject:function(i,id){if(!here())return false;var o=$arenaM03Objects.items.filter(function(o){return o.id===id&&o.mapId===$gameMap.mapId();})[0];if(!o)return false;return ArenaCourt.show(i,[o.name+'. '+o.description]);},
  toggle:function(id){if(!here())return false;var d=spec().doors.filter(function(d){return d.id===id;})[0];if(!d)return false;
   var r=d.rect;if(state()[id]&&$gamePlayer.x>=r[0]&&$gamePlayer.x<r[2]&&$gamePlayer.y>=r[1]&&$gamePlayer.y<r[3]){SoundManager.playBuzzer();return false;}
   state()[id]=!state()[id];sync();SoundManager.playOk();return true;},
  point:function(i){if(!here()||!points()[i])return false;var p=points()[i];neutral();$gamePlayer.reserveTransfer(p.mapId,p.x,p.y,p.direction,2);return true;},
  store:function(){return here()&&ArenaContinuation.memorySave();},
  load:function(){if(!here()||!ArenaContinuation.memoryLoad())return false;neutral();SceneManager.goto(Scene_Map);return true;},
  leave:function(){if(here()){neutral();ArenaContinuation.leaveLab();return true;}return false;}
 };
 // Bilinear plane geometry: screen axes/floor stay orthogonal; only wall height
 // is unfolded toward the visible floor. UVs follow each face, not rotated art.
 var sub=MVArchitecturePlanes.sub,face=MVArchitecturePlanes.face,warp=MVArchitecturePlanes.warp,entryPlane=MVArchitecturePlanes.entryPlane;
 function dispose(b){if(b._baseTexture)b._baseTexture.destroy();b._canvas.width=0;b._canvas.height=0;}
 function tile(dst,src,id,x,y){var i=id%256;dst.blt(src,i%8*48,Math.floor(i/8)*48,48,48,x,y);}
 function field(ctx,texture,r){ctx.save();ctx.fillStyle=ctx.createPattern(texture._canvas,'repeat');ctx.fillRect(r[0]*48,r[1]*48,(r[2]-r[0])*48,(r[3]-r[1])*48);ctx.restore();}
 function Layer(z){Sprite.call(this);this.z=z;this.bitmap=new Bitmap($dataMap.width*48,$dataMap.height*48);}
 Layer.prototype=Object.create(Sprite.prototype);Layer.prototype.constructor=Layer;
 Layer.prototype.update=function(){Sprite.prototype.update.call(this);this.x=-$gameMap.displayX()*48;this.y=-$gameMap.displayY()*48;};
 function Builder(tilemap){this.map=$dataMap;this.floor=new Layer(0.5);this.wall=new Layer(1);this.beam=new Layer(4);this.roofs=[];this.key=null;
  tilemap.addChild(this.floor);tilemap.addChild(this.wall);tilemap.addChild(this.beam);var self=this;
  spec().buildings.forEach(function(b){var roof=new Layer(4);roof._building=b;self.roofs.push(roof);tilemap.addChild(roof);});
  var m=materials();this.atlas=ImageManager.loadTileset(m.wallAtlas);this.door=ImageManager.loadCharacter(m.door);this.urban=ImageManager.loadTileset(m.urbanAtlas);this.circulation=spec().circulation?ImageManager.loadPicture(spec().circulation.picture):null;this.leaves={};spec().doors.forEach(function(d){if(d.leaf)self.leaves[d.leaf]=ImageManager.loadCharacter(d.leaf);});this.fittings=spec().fittings?ImageManager.loadPicture(spec().fittings.picture):null;
 }
 Builder.prototype.update=function(){var key=JSON.stringify(state())+'|'+!!$gameTemp._arenaArchitectureSurfaceColors,self=this;if(this.key!==key&&this.atlas.isReady()&&this.door.isReady()&&this.urban.isReady()&&(!this.circulation||this.circulation.isReady())&&(!this.fittings||this.fittings.isReady())&&Object.keys(this.leaves).every(function(k){return self.leaves[k].isReady();})){this.paint();this.key=key;}
  this.roofs.forEach(function(s){var r=s._building.rect,inside=$gamePlayer.x>=r[0]&&$gamePlayer.x<r[2]&&$gamePlayer.y>=r[1]&&$gamePlayer.y<r[3];s.alpha=inside?0.16:1;});
 };
 Builder.prototype.destroy=function(){[this.floor,this.wall,this.beam].concat(this.roofs).forEach(function(s){dispose(s.bitmap);});};
 Builder.prototype.paint=function(){var self=this,m=materials(),wall=this.wall.bitmap,beams=this.beam.bitmap,floor=this.floor.bitmap;floor.clear();wall.clear();beams.clear();this.roofs.forEach(function(s){s.bitmap.clear();});
  // Internal diagnostic only, not a new player control or a persistent setting.
  var colors=!!$gameTemp._arenaArchitectureSurfaceColors;
  var texture=new Bitmap(48,96),cap=new Bitmap(48,48),threshold=new Bitmap(96,96);tile(texture,this.atlas,m.upper,0,0);tile(texture,this.atlas,m.lower,0,48);tile(cap,this.atlas,m.cap,0,0);
  for(var ty=0;ty<2;ty++)for(var tx=0;tx<2;tx++)tile(threshold,this.atlas,m.threshold+tx+ty*2,tx*48,ty*48);
  if(colors){texture.fillAll('#ac6756');cap.fillAll('#78619b');threshold.fillAll('#547b63');}
  var surfaces={},localTextures=[];
  function render(s,out){var r=s.rect,l=r[0],t=r[1],x=r[2],y=r[3],texture=selfTexture(s),cap=texture.cap;surfaces[s.id]={s:s,out:out,faces:{},texture:texture};
   if(!out){field(wall._context,cap,[l-3,t-3,x+3,t-2]);field(wall._context,cap,[l-3,y+2,x+3,y+3]);field(wall._context,cap,[l-3,t-2,l-2,y+2]);field(wall._context,cap,[x+2,t-2,x+3,y+2]);}
   ['N','E','S','W'].forEach(function(side){var q=face(r,side,out),len=(side==='N'||side==='S'?x-l:y-t)*48,b=new Bitmap(len,96);for(var dx=0;dx<len;dx+=48)b.blt(texture,0,0,48,96,dx,0);surfaces[s.id].faces[side]=q;warp(wall._context,b,q);
    var shade=new Bitmap(len,96);shade.fillAll(side==='E'?'rgba(8,12,18,.18)':side==='S'?'rgba(8,12,18,.12)':'rgba(235,215,175,.025)');warp(wall._context,shade,q);dispose(b);dispose(shade);
   });
  }
  function selfTexture(s){if(!s.material){texture.cap=cap;return texture;}var b=new Bitmap(48,96),c=new Bitmap(48,48);tile(b,self.atlas,s.material.upper,0,0);tile(b,self.atlas,s.material.lower,0,48);tile(c,self.atlas,s.material.cap,0,0);b.cap=c;localTextures.push(b,c);return b;}
  spec().rooms.forEach(function(r){render(r,false);});spec().buildings.forEach(function(r){render(r,true);});
  this.roofs.forEach(function(s){var r=s._building.rect;field(s.bitmap._context,cap,[r[0]+2,r[1]+2,r[2]-2,r[3]-2]);});
  var frames=[];this.portalModels=[];
  spec().doors.forEach(function(d){var hole=d.width*48,w=hole+16,r=d.rect.map(function(v){return v*48;}),fr=d.floorRect.map(function(v){return v*48;}),depth=12;
   var reveals=d.axis==='x'?[[r[0],r[1]-depth,r[2],r[1]],[r[0],r[3],r[2],r[3]+depth]]:[[r[0]-depth,r[1],r[0],r[3]],[r[2],r[1],r[2]+depth,r[3]]];
   var model={id:d.id,axis:d.axis,width:hole,floor:fr,channel:r,reveals:reveals,frames:[]};self.portalModels.push(model);
   // ONE horizontal floor per logical doorway, including both faces of a
   // shared wall. No warp, taper, per-face scale, sill ramp or center cap strip.
   [wall,beams].concat(self.roofs.map(function(s){return s.bitmap;})).forEach(function(b){b.clearRect(fr[0],fr[1],fr[2]-fr[0],fr[3]-fr[1]);});
   d.segments.forEach(function(seg){var q=entryPlane(surfaces[seg.surface],seg,w);frames.push({door:d,segment:seg,q:q,width:w,hole:hole});model.frames.push({side:seg.side,q:q,frameOnly:!!seg.frameOnly});
    // Rectangular frame margins are outside the clear floor, not bright fans.
    [wall].concat(self.roofs.map(function(s){return s.bitmap;})).forEach(function(b){var c=b._context;c.save();c.beginPath();q.forEach(function(p,i){c[i?'lineTo':'moveTo'](p[0],p[1]);});c.closePath();c.clip();c.clearRect(0,0,b.width,b.height);c.restore();});
   });
  });
  this.portalModels.forEach(function(model){var d=spec().doors.filter(function(d){return d.id===model.id;})[0];field(floor._context,threshold,d.floorRect);
   if(colors){var r=model.channel,mid=model.axis==='x'?(r[0]+r[2])/2:(r[1]+r[3])/2;floor.fillRect(model.axis==='x'?mid-24:r[0],model.axis==='x'?r[1]:mid-24,model.axis==='x'?48:r[2]-r[0],model.axis==='x'?r[3]-r[1]:48,'#99a66b');}
   // Internal wall faces explain thickness OUTSIDE the horizontal clear width.
   var revealTexture=surfaces[d.segments[0].surface].texture;
   model.reveals.forEach(function(r){if(colors)wall.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1],'#397c9d');else field(wall._context,revealTexture,r.map(function(v){return v/48;}));});
  });
  frames.forEach(function(f){var d=f.door,seg=f.segment,q=f.q,w=f.width,hole=f.hole,frame=new Bitmap(w,96),texture=surfaces[seg.surface].texture,leaf=d.leaf?self.leaves[d.leaf]:self.door;
    if(!state()[d.id]&&!seg.frameOnly){if(!d.transparent)frame.fillRect(8,0,hole,96,'#171615');if(d.width===1)frame.blt(self.urban,384,0,48,96,8,0);else frame.blt(leaf,0,48,144,96,8,0);}
    if(colors&&!state()[d.id]&&!seg.frameOnly)frame.fillRect(8,0,hole,96,'#c97163');
    // Jambs and folded leaf keep fixed anchors. The sill belongs to the floor,
    // so it is NEVER blitted onto this vertical face or mirrored at the center.
    frame.blt(texture,0,0,8,96,0,0);frame.blt(texture,40,0,8,96,w-8,0);
    if(colors){frame.fillRect(0,0,8,96,'#bd985e');frame.fillRect(w-8,0,8,96,'#bd985e');}
    if(state()[d.id]&&!seg.frameOnly){frame.blt(leaf,0,48,8,96,2,0,5,86);}
    warp(wall._context,frame,q);
    // One overhead lintel for one leaf; the reverse shared-wall face is only a
    // reveal/frame. It must not add a second crossbar masquerading as a step.
    var beam=new Bitmap(w,10);if(!seg.frameOnly){beam.blt(texture,0,0,48,10,0,0,w,10);if(colors)beam.fillAll('#78619b');warp(beams._context,beam,sub(q,0,1,0,10/96));}
    dispose(frame);dispose(beam);
  });
  // Independent source-bound ornament swatches. Footprint is authored in the
  // specimen mask, never inferred from image alpha or made into a quest event.
  if(spec().fittings)spec().fittings.panels.forEach(function(p){var s=p.atlasRect,x=p.rect[0]*48,y=p.rect[1]*48;
   // One cap row above two face rows; not a picture pasted onto walkable floor.
   tile(beams,self.atlas,p.cap,p.rect[0]*48,y-48);tile(beams,self.atlas,p.cap,p.rect[0]*48+48,y-48);wall.blt(self.fittings,s[0],s[1],s[2],s[3],x,y,96,96);wall.fillRect(x,y+94,96,2,'rgba(7,12,18,.55)');
  });
  // Optional urban boundary consumer; continuous2row faces remain wholly in
  // existing solids. Miter only at corners, not at every texture repetition.
  (spec().winterholdFaces||[]).forEach(function(s){var tex=new Bitmap(48,96),panel=new Bitmap(144,96);tile(tex,self.atlas,s.upper,0,0);tile(tex,self.atlas,s.lower,0,48);for(var x=0;x<3;x++)panel.blt(tex,0,0,48,96,x*48,0);warp(wall._context,panel,s.q.map(function(p){return[p[0]*48,p[1]*48];}));dispose(tex);dispose(panel);});
  // Window fittings share the wall's projection, never a cut floor/collider.
  (spec().winterholdWindows||[]).forEach(function(s){var surface=(spec().winterholdFaces||[]).filter(function(f){return f.cell.join()===s.source.view.join()&&f.side===s.side;})[0];if(!surface)return;
   var side={2:'S',4:'W',6:'E',8:'N'}[s.side],f={},r=s.rect,src=s.object,win=new Bitmap(64,96);f[side]=surface.q.map(function(p){return[p[0]*48,p[1]*48];});var q=MVArchitecturePlanes.entryPlane({faces:f},{side:side,center:(s.side===2||s.side===8?r[0]:r[1])+1.5},64);
   var scale=s.keepAspect?Math.min(56/src[2],72/src[3]):null,dw=scale?src[2]*scale:56,dh=scale?src[3]*scale:72;win.blt(self.urban,src[0],src[1],src[2],src[3],(64-dw)/2,8+(72-dh)/2,dw,dh);warp(wall._context,win,q);dispose(win);
  });
  // Dry-pit detail only: inset rock faces remain INSIDE its blocked footprint.
  // This is not a fall, jump, swimming or Passwall implementation.
  (spec().pits||[]).concat(spec().circulation?spec().circulation.pits:[]).forEach(function(p){var r=p.rect.map(function(v){return v*48;}),a=18,cut=new Bitmap(48,48);if(p.module==='lab'){var src=spec().circulation.rects.pit;cut.blt(self.circulation,src[0],src[1],src[2],src[3],0,0,48,48);}else tile(cut,self.atlas,m.pit,0,0);floor.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1],'#121820');
   // Four inset faces meet at shared diagonal corners inside the collider.
   var quads=[[[r[0],r[1]],[r[2],r[1]],[r[2]-a,r[1]+a],[r[0]+a,r[1]+a]],[[r[2],r[1]],[r[2],r[3]],[r[2]-a,r[3]-a],[r[2]-a,r[1]+a]],[[r[2],r[3]],[r[0],r[3]],[r[0]+a,r[3]-a],[r[2]-a,r[3]-a]],[[r[0],r[3]],[r[0],r[1]],[r[0]+a,r[1]+a],[r[0]+a,r[3]-a]]];quads.forEach(function(q){warp(floor._context,cut,q);});
   // Thin floor-coloured lip, not a new traversable tile or an inward ramp.
   var c=floor._context;c.save();c.strokeStyle='rgba(190,186,161,.45)';c.lineWidth=2;c.strokeRect(r[0]+1,r[1]+1,r[2]-r[0]-2,r[3]-r[1]-2);c.restore();dispose(cut);
  });
  if(spec().circulation){var modules=spec().circulation;
   modules.overlays.forEach(function(o){var s=modules.rects[o.kind],r=o.rect;floor.blt(self.circulation,s[0],s[1],s[2],s[3],r[0]*48+12,r[1]*48+12,(r[2]-r[0])*48-24,(r[3]-r[1])*48-24);});
   modules.stairs.forEach(function(s){
    // Native orthogonal construction: all tread UVs retain the same scale.
    // No first-person photograph, taper, funnel or floor-to-wall projection.
    var panel=new Bitmap(240,240),side=new Bitmap(48,96),c=panel._context;
    for(var yy=0;yy<5;yy++)for(var xx=0;xx<5;xx++){
     var tx=s.entry===8?4-xx:xx,ty=s.entry===8?4-yy:yy,id=s.floor[((s.rect[0]+tx)&1)+((s.rect[1]+ty)&1)*2],i=id%256;
     // Counter-rotate material sampling: only step geometry changes direction,
     // while the floor's world-space joints keep their phase at the landing.
     if(s.entry===8){c.save();c.translate(xx*48+48,yy*48+48);c.rotate(Math.PI);c.drawImage(self.atlas._canvas,i%8*48,Math.floor(i/8)*48,48,48,0,0,48,48);c.restore();}else tile(panel,self.atlas,id,xx*48,yy*48);
    }
    tile(side,self.atlas,s.wall.upper,0,0);tile(side,self.atlas,s.wall.lower,0,48);
    for(var j=0;j<5;j++){panel.blt(side,0,j%2*48,48,48,0,j*48);panel.blt(side,0,j%2*48,48,48,192,j*48);}
    // Six treads within the3tile depth. The near landing remains horizontal.
    for(var k=0;k<6;k++){var sy=48+k*24,shade=s.kind==='down'?(6-k)*.085:k*.055;c.fillStyle='rgba(5,9,15,'+shade+')';c.fillRect(48,sy,144,24);c.fillStyle='rgba(9,12,17,.65)';c.fillRect(48,sy,144,3);c.fillStyle='rgba(211,211,197,.25)';c.fillRect(48,sy+3,144,1);}
    // End plane and arch are solid; their silhouette never covers the landing.
    c.save();c.beginPath();c.rect(48,0,144,48);c.clip();for(var bx=48;bx<192;bx+=48)panel.blt(side,0,0,48,48,bx,0);c.restore();
    if(s.arched){c.fillStyle='#11151a';c.beginPath();c.moveTo(64,48);c.lineTo(64,33);c.quadraticCurveTo(120,-9,176,33);c.lineTo(176,48);c.closePath();c.fill();c.strokeStyle='rgba(191,182,160,.45)';c.lineWidth=3;c.stroke();}
    var target=floor._context;target.save();target.translate(s.rect[0]*48,s.rect[1]*48);if(s.entry===8){target.translate(240,240);target.rotate(Math.PI);}target.drawImage(panel._canvas,0,0);target.restore();dispose(panel);dispose(side);
   });
  }
  [floor,wall,beams].concat(this.roofs.map(function(s){return s.bitmap;})).forEach(function(b){b._setDirty();});localTextures.forEach(dispose);dispose(texture);dispose(cap);dispose(threshold);
 };
 var loaded=Scene_Map.prototype.onMapLoaded;Scene_Map.prototype.onMapLoaded=function(){loaded.apply(this,arguments);sync();};
 var display=Scene_Map.prototype.createDisplayObjects;Scene_Map.prototype.createDisplayObjects=function(){display.apply(this,arguments);if(here()){
  this._architectureBuilder=new Builder(this._spriteset._tilemap);this._architectureHUD=new Sprite(new Bitmap(Graphics.boxWidth,68));var b=this._architectureHUD.bitmap;b.fillAll('rgba(12,16,20,.90)');b.fontSize=21;b.textColor='#ead8b3';b.drawText(spec().title||'Arquitetura · solução aceita com ressalvas',14,2,b.width-28,30);b.fontSize=17;b.drawText('Enter/clique: porta · Esc: pontos / guardar RAM / título',14,34,b.width-28,26);this.addChild(this._architectureHUD);
  if(spec().objectPreview){this._objectPreview=new Sprite(new Bitmap(Graphics.boxWidth,96));this._objectPreview.y=Graphics.boxHeight-96;this.addChild(this._objectPreview);this._objectPreviewPictures=spec().objectPreview.ids.map(function(id){var o=$arenaM03Objects.items.filter(function(v){return v.id===id;})[0];if(!o)throw Error('M03 preview: objeto desconhecido '+id);return {object:o,image:ImageManager.loadPicture(o.icon.picture)};});}
 }};
 var touch=Scene_Map.prototype.processMapTouch;Scene_Map.prototype.processMapTouch=function(){
  if(!here())return touch.apply(this,arguments);
  if(!TouchInput.isPressed())this._architecturePointer=false;
  if(TouchInput.isTriggered()){
   this._architectureTarget=null;var x=$gameMap.canvasToMapX(TouchInput.x),y=$gameMap.canvasToMapY(TouchInput.y);
   var d=spec().doors.filter(function(d){var r=d.rect;return x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];})[0];
   if(d&&$gamePlayer.canMove()&&!$gameMap.isEventRunning()){
    this._architecturePointer=true;var r=d.rect,cx=Math.floor((r[0]+r[2])/2),cy=Math.floor((r[1]+r[3])/2),points=d.axis==='x'?[[r[0]-1,cy],[r[2],cy]]:[[cx,r[1]-1],[cx,r[3]]];
    points.sort(function(a,b){return $gameMap.distance($gamePlayer.x,$gamePlayer.y,a[0],a[1])-$gameMap.distance($gamePlayer.x,$gamePlayer.y,b[0],b[1]);});
    var point=points[0],events=d.events.map(function(id){return $gameMap.event(id);});events.sort(function(a,b){return $gameMap.distance(a.x,a.y,point[0],point[1])-$gameMap.distance(b.x,b.y,point[0],point[1]);});
    this._architectureTarget={eventId:events[0].eventId(),point:point};$gameTemp.setDestination(point[0],point[1]);return;
   }
  }
  if(!this._architecturePointer)touch.apply(this,arguments);
 };
 var update=Scene_Map.prototype.update;Scene_Map.prototype.update=function(){update.apply(this,arguments);if(here()&&this._architectureBuilder){this._architectureBuilder.update();
  if(this._objectPreview){var a=spec().objectPreview.area,visible=$gamePlayer.x>=a[0]&&$gamePlayer.x<a[2]&&$gamePlayer.y>=a[1]&&$gamePlayer.y<a[3]&&!$gameMessage.isBusy();this._objectPreview.visible=visible;
   if(visible&&!this._objectPreviewPainted&&this._objectPreviewPictures.every(function(p){return p.image.isReady();})){var bitmap=this._objectPreview.bitmap,cols=this._objectPreviewPictures.length,width=bitmap.width/cols;bitmap.fillAll('rgba(12,16,20,.94)');bitmap.fontSize=16;bitmap.textColor='#ead8b3';this._objectPreviewPictures.forEach(function(p,i){var r=p.object.icon.rect,x=i*width;bitmap.blt(p.image,r[0],r[1],r[2],r[3],x+8,16,64,64);p.object.label.forEach(function(line,j){bitmap.drawText(line,x+80,8+j*24,width-88,24);});bitmap.fontSize=14;bitmap.drawText('Inspeção · sem coleta',x+80,60,width-88,22);bitmap.fontSize=16;});this._objectPreviewPainted=true;}}
  if(this._architectureTarget){if(Input.dir4||Input.isTriggered('menu')||TouchInput.isCancelled())this._architectureTarget=null;
   else{var t=this._architectureTarget;if($gamePlayer.x===t.point[0]&&$gamePlayer.y===t.point[1]&&!$gamePlayer.isMoving()&&$gamePlayer.canMove()&&!$gameMap.isEventRunning()){this._architectureTarget=null;$gameTemp.clearDestination();$gameMap.event(t.eventId).start();}}
  }
 }};
 var terminate=Scene_Map.prototype.terminate;Scene_Map.prototype.terminate=function(){terminate.apply(this,arguments);if(this._architectureBuilder){this._architectureBuilder.destroy();this._architectureBuilder=null;}};
 // Only the isolated map intercepts its menu; normal campaign menu is untouched.
 var menu=Scene_Map.prototype.callMenu;Scene_Map.prototype.callMenu=function(){if(here()){neutral();SceneManager.push(Menu);}else menu.apply(this,arguments);};
 function Commands(){this.initialize.apply(this,arguments);}Commands.prototype=Object.create(Window_Command.prototype);Commands.prototype.constructor=Commands;
 Commands.prototype.windowWidth=function(){return Graphics.boxWidth-48;};Commands.prototype.standardFontSize=function(){return 20;};Commands.prototype.itemHeight=function(){return 34;};
 Commands.prototype.makeCommandList=function(){points().forEach(function(p,i){this.addCommand(p.name,'point',true,i);},this);this.addCommand('Guardar teste em RAM','store');this.addCommand('Carregar teste da RAM','load');this.addCommand('Continuar inspeção','cancel');this.addCommand('Sair → título','leave');};
 function Menu(){this.initialize.apply(this,arguments);}Menu.prototype=Object.create(Scene_MenuBase.prototype);Menu.prototype.constructor=Menu;
 Menu.prototype.create=function(){Scene_MenuBase.prototype.create.call(this);var w=new Commands(24,24),self=this;function act(f){if(f()){neutral();SceneManager.pop();}else{SoundManager.playBuzzer();w.activate();}}
  w.setHandler('point',function(){act(function(){return ArenaArchitectureLab.point(w.currentExt());});});w.setHandler('store',function(){act(ArenaArchitectureLab.store);});w.setHandler('load',function(){if(!ArenaArchitectureLab.load())w.activate();});w.setHandler('leave',ArenaArchitectureLab.leave);w.setHandler('cancel',function(){neutral();SceneManager.pop();});this.addWindow(w);this._commands=w;
 };
 ArenaDebugHub.register({symbol:'arenaArchitectureLab',name:'Rihad · arquitetura 4 direções (RAM)',category:'campaign',description:'Paredes e portas na mesma projeção; exterior e cópia das duas fachadas laterais. Esc: pontos e RAM. Não altera a campanha.',saving:'Somente RAM · slots pessoais bloqueados'},ArenaArchitectureLab.start);
 ArenaDebugHub.register({symbol:'arenaFortressMaterials',name:'M03 · Fortress of Ice · materiais (RAM)',category:'campaign',description:'Pisos, escadas, portas/grade e22painéis conferidos. Esc: pontos, RAM e título. MQ03 inativa.',saving:'Somente RAM · slots pessoais bloqueados'},ArenaArchitectureLab.startFortress);
 ArenaDebugHub.register({symbol:'arenaLabyrinthianMaterials',name:'M03 · Labyrinthian · materiais (RAM)',category:'campaign',description:'Recortes do N2 com entrada frontal/lateral e materiais básicos dos dois níveis. Esc: pontos e RAM; sem ativar MQ03.',saving:'Somente RAM · slots pessoais bloqueados'},ArenaArchitectureLab.startLabyrinthian);
 ArenaDebugHub.register({symbol:'arenaWinterholdExterior',name:'M03 · Winterhold · exterior (RAM)',category:'campaign',description:'Quarteirão original e interior MAGE5 pela entrada da Guilda; Thelen com retrato. Esc: pontos e RAM. MQ03 inativa.',saving:'Somente RAM · slots pessoais bloqueados'},ArenaArchitectureLab.startWinterhold);
})();
