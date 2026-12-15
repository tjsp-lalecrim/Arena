/*:
 * @plugindesc v0.1.0 Avisos discretos de etapa e quest concluídas (REF06).
 * @author Claude
 * @help Após Arena_QuestJournal e MV_JournalModel. Somente leitura de quests e
 * do diário: não altera etapas, requisitos, saves ou comandos.
 * O estado visível no diário é comparado em momentos seguros do mapa; cada
 * etapa que passa a "concluída" gera um aviso, e a conclusão da quest gera um
 * único aviso que absorve as etapas finais concluídas na mesma transição.
 * Ao iniciar ou carregar uma partida, o estado atual vira referência: não há
 * avisos retroativos. Fila em memória, exibida sem pausar o jogador e
 * suspensa durante diálogos, eventos, transferências e combate.
 * API ArenaQuestNotices.inspect() para verificação.
 */
var ArenaQuestNotices;
(function(){
 'use strict';
 if(!window.ArenaQuestJournal||!window.MVJournalModel||!window.ArenaPersistence)throw Error('Arena_QuestNotices: dependências ausentes');
 var POLL=10,FADE=16,HOLD=200,MAX_QUEUE=6;
 var watch={system:null,signature:null,baseline:{},queue:[],current:null,emitted:{},tick:0};
 function definitions(){return window.$arenaQuestJournal&&$arenaQuestJournal.quests||[];}
 function view(states){
  var result={};
  definitions().forEach(function(d){var q=states[d.id];if(!q||!(q.stage>0||q.completed))return;var e=MVJournalModel.entry(d,q),done={};
   e.steps.forEach(function(s){if(s.done)done[s.id]=s.text;});result[d.id]={title:d.title,completed:e.completed,done:done};});
  return result;
 }
 function signature(states){return JSON.stringify(Object.keys(states).sort().map(function(k){var q=states[k];return [k,q.stage,q.completed,q.objectives];}));}
 function arm(states){watch.system=$gameSystem;watch.signature=signature(states);watch.baseline=view(states);watch.queue=[];watch.current=null;watch.emitted={};}
 function push(notice){if(watch.emitted[notice.key])return;watch.emitted[notice.key]=true;watch.queue.push(notice);if(watch.queue.length>MAX_QUEUE)watch.queue.splice(0,watch.queue.length-MAX_QUEUE);}
 // Reads only; called before map-start hooks and periodically in Scene_Map.
 function observe(force){
  if(!$gameSystem||!window.$arenaQuestJournal)return;
  if(!force&&watch.system===$gameSystem&&(++watch.tick%POLL))return;
  var states=ArenaPersistence.snapshot().quests;
  if(watch.system!==$gameSystem){arm(states);return;}
  var sig=signature(states);if(sig===watch.signature)return;watch.signature=sig;
  var next=view(states);
  definitions().forEach(function(d){
   var now=next[d.id],before=watch.baseline[d.id]||{completed:false,done:{}};if(!now)return;
   if(now.completed&&!before.completed){push({kind:'quest',key:d.id+':complete',questId:d.id,title:now.title});return;}
   Object.keys(now.done).forEach(function(stepId){if(!before.done[stepId])push({kind:'step',key:d.id+':step:'+stepId,questId:d.id,stepId:stepId,title:now.title,detail:now.done[stepId]});});
  });
  watch.baseline=next;
 }
 function safe(scene){
  return scene instanceof Scene_Map&&scene.isActive()&&!SceneManager.isSceneChanging()&&!$gameMessage.isBusy()&&!$gameMap.isEventRunning()&&
   !$gamePlayer.isTransferring()&&!$gameParty.inBattle()&&!scene.isBusy()&&!(scene._encounterEffectDuration>0)&&
   !(window.ArenaRecovery&&ArenaRecovery.transitionActive&&ArenaRecovery.transitionActive());
 }
 // Small HUD card: same palette as Diário; outline diamond for step, filled for quest.
 function Sprite_ArenaQuestNotice(){this.initialize.apply(this,arguments);}
 Sprite_ArenaQuestNotice.prototype=Object.create(Sprite.prototype);Sprite_ArenaQuestNotice.prototype.constructor=Sprite_ArenaQuestNotice;
 Sprite_ArenaQuestNotice.prototype.initialize=function(){Sprite.prototype.initialize.call(this);this.opacity=0;this._notice=null;this._size='';};
 Sprite_ArenaQuestNotice.prototype.lines=function(bitmap,text,width,size){bitmap.fontSize=size;return MVJournalModel.wrap(text,width,function(t){return bitmap.measureTextWidth(t);}).slice(0,2);};
 Sprite_ArenaQuestNotice.prototype.paint=function(notice){
  var screenW=Graphics.boxWidth,w=Math.min(420,screenW-32),pad=14,textX=pad+28,textW=w-textX-pad,probe=new Bitmap(1,1);
  var titleLines=this.lines(probe,notice.title,textW,22),detail=notice.kind==='step'?this.lines(probe,notice.detail||'',textW,18):[];
  var h=pad+24+titleLines.length*28+(detail.length?detail.length*24+2:0)+pad-4,b=new Bitmap(w,h),quest=notice.kind==='quest';
  b.fillRect(0,0,w,h,'rgba(12,23,27,.94)');
  var edge=quest?'#d8c18a':'#596760',t=quest?2:1;b.fillRect(0,0,w,t,edge);b.fillRect(0,h-t,w,t,edge);b.fillRect(0,0,t,h,edge);b.fillRect(w-t,0,t,h,edge);
  var c=b._context,x=pad+9,y=pad+11;c.save();c.strokeStyle='#c5b783';c.fillStyle=quest?'#c5b783':'#17272b';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y-8);c.lineTo(x+8,y);c.lineTo(x,y+8);c.lineTo(x-8,y);c.closePath();c.fill();c.stroke();
  c.strokeStyle=quest?'#142326':'#c5b783';c.beginPath();c.moveTo(x-4,y);c.lineTo(x-1,y+3);c.lineTo(x+4,y-3);c.stroke();c.restore();b._setDirty();
  b.outlineWidth=3;b.fontSize=18;b.textColor=quest?'#e7d39a':'#c5b783';b.drawText(quest?'Quest concluída':'Etapa concluída',textX,pad-4,textW,30);
  var line=pad+24;b.fontSize=22;b.textColor=quest?'#f0e2bb':'#e0dfd4';titleLines.forEach(function(text){b.drawText(text,textX,line-2,textW,30);line+=28;});
  if(detail.length){line+=2;b.fontSize=18;b.textColor='#bfc7bd';detail.forEach(function(text){b.drawText(text,textX,line-3,textW,26);line+=24;});}
  this.bitmap=b;this.x=Math.floor((screenW-w)/2);this.y=Math.min(84,Math.max(8,Graphics.boxHeight-h-8));this._notice=notice;this._size=screenW+'x'+Graphics.boxHeight;
 };
 Sprite_ArenaQuestNotice.prototype.update=function(){
  Sprite.prototype.update.call(this);var scene=SceneManager._scene,ok=safe(scene);
  if(!watch.current&&ok&&watch.queue.length)watch.current={notice:watch.queue.shift(),age:0};
  var cur=watch.current;if(!cur){this.opacity=0;this.visible=false;return;}
  if(this._notice!==cur.notice||this._size!==Graphics.boxWidth+'x'+Graphics.boxHeight)this.paint(cur.notice);
  this.visible=true;
  if(!ok){this.opacity=Math.max(0,this.opacity-48);return;}
  cur.age++;var total=HOLD+2*FADE,a=cur.age<FADE?cur.age/FADE:cur.age>total-FADE?(total-cur.age)/FADE:1;this.opacity=Math.round(255*Math.max(0,Math.min(1,a)));
  if(cur.age>=total){watch.current=null;this.opacity=0;}
 };
 var start=Scene_Map.prototype.start;
 Scene_Map.prototype.start=function(){observe(true);start.apply(this,arguments);};
 var loaded=Scene_Map.prototype.onMapLoaded;
 Scene_Map.prototype.onMapLoaded=function(){observe(true);loaded.apply(this,arguments);};
 var display=Scene_Map.prototype.createDisplayObjects;
 Scene_Map.prototype.createDisplayObjects=function(){display.apply(this,arguments);this._arenaQuestNotice=new Sprite_ArenaQuestNotice();this.addChild(this._arenaQuestNotice);};
 var update=Scene_Map.prototype.update;
 Scene_Map.prototype.update=function(){update.apply(this,arguments);if(this.isActive())observe(false);};
 ArenaQuestNotices={inspect:function(){var s=SceneManager._scene&&SceneManager._scene._arenaQuestNotice;return {armed:watch.system===$gameSystem,queue:watch.queue.map(function(n){return n.key;}),current:watch.current?{key:watch.current.notice.key,kind:watch.current.notice.kind,title:watch.current.notice.title,detail:watch.current.notice.detail||'',age:watch.current.age}:null,emitted:Object.keys(watch.emitted),sprite:s?{x:s.x,y:s.y,w:s.bitmap?s.bitmap.width:0,h:s.bitmap?s.bitmap.height:0,opacity:s.opacity,visible:s.visible}:null};}};
})();
