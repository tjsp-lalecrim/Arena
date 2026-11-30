/*:
 * @plugindesc v0.1.0 Poção, passagem inferior e fontes persistentes da ilha de lava.
 * @author Codex
 * @help Após StateStore, Inventory, Recovery e FangCells. data/ArenaFangLava.json.
 * Proteção somente ambiental/local; não expira no combate, retorno ou revisita.
 * Slots/namespace nativos preservados; nenhuma cura ou alteração de MQ02.
 */
var ArenaFangLava;
(function(){
 'use strict';
 var NS='arena.fang-lava';
 MVStateStore.register(NS,1,{protected:false,supplies:0});
 DataManager._databaseFiles.push({name:'$arenaFangLava',src:'ArenaFangLava.json'});
 function c(){return $arenaFangLava;}
 function here(){return !!(window.$gameMap&&window.$arenaFangLava&&$gameMap.mapId()===c().mapId);}
 function state(){return MVStateStore.read(NS);}
 function protectedNow(){return state().protected===true;}
 function potion(item){return !!(item&&window.$arenaFangLava&&DataManager.isItem(item)&&item.id===c().itemId);}
 function context(){return here()&&ArenaNarrative.isCampaign()&&ArenaQuests.snapshot('MQ02').stage>=80&&!$gameParty.inBattle()&&!$gamePlayer.isTransferring();}
 function canActivate(target){return context()&&target===$gameActors.actor(1)&&target.isAlive()&&!protectedNow()&&$gameMap.regionId($gamePlayer.x,$gamePlayer.y)===4;}
 function valid(i,id){var e=$gameMap.event(id);return context()&&!$gameMessage.isBusy()&&i instanceof Game_Interpreter&&i._mapId===c().mapId&&i.eventId()===id&&e&&!e._erased&&$gameMap.distance(e.x,e.y,$gamePlayer.x,$gamePlayer.y)<=1;}
 function atomic(fn){var before=JsonEx.makeDeepCopy($gameSystem._persistentState),items=Object.assign({},$gameParty._items);try{var r=fn();if(r===false){$gameSystem._persistentState=before;$gameParty._items=items;}return r;}catch(e){$gameSystem._persistentState=before;$gameParty._items=items;throw e;}}
 function sync(){if(!here())return;var receipts=ArenaLoot.snapshot().receipts;c().treasures.forEach(function(t){$gameSelfSwitches.setValue([c().mapId,t.eventId,'A'],!!receipts['container/'+t.id]);});}
 ArenaFangLava={
  state:state,protected:protectedNow,canActivate:canActivate,
  supply:function(i){if(!valid(i,c().supply.eventId))return false;
   if(protectedNow())return ArenaCourt.show(i,['A proteção contra a lava desta passagem já está ativa, inclusive para o retorno.']);
   var item=$dataItems[c().itemId];
   if($gameParty.hasItem(item))return ArenaCourt.show(i,['Você já leva a Poção de resistência ao fogo. Use-a no Inventário antes de entrar na lava.']);
   var ok=atomic(function(){var s=state(),n=s.supplies+1;$gameParty.gainItem(item,1);if($gameParty.numItems(item)!==1)return false;return MVStateStore.once(NS,'supply/'+n,function(d){d.supplies=n;})==='applied';});
   if(!ok)return false;
   return ArenaCourt.show(i,['Poção de resistência ao fogo obtida.','Use uma unidade no Inventário, em piso seco deste nível. A proteção cobre a passagem da ilha, a volta e as revisitas; não expira durante combates.']);
  },
  takeTreasure:function(i){var t=c().treasures.find(function(t){return t.eventId===i.eventId();});if(!t||!valid(i,t.eventId)||!protectedNow()||ArenaLoot.snapshot().receipts['container/'+t.id])return false;
   var r=ArenaLoot.claimContainer(t.id,$arenaLoot.enemies[String($arenaQuests.treasureTableEnemyId)],$arenaQuests.treasureFallbackGold);sync();
   var lines=r.received.map(function(v){var item=v.kind==='gold'?null:ArenaInventory.resolve(v);return(item?item.name:'Ouro')+' ×'+v.quantity;});
   if(r.pending.length)lines.push('Reserva salva para quando houver espaço.');
   return ArenaCourt.show(i,lines);
  },sync:sync
 };
 // Native item use owns the single consumption; only applicability/effect are extended.
 var itemConditions=Game_BattlerBase.prototype.meetsItemConditions;
 Game_BattlerBase.prototype.meetsItemConditions=function(item){return(!potion(item)||canActivate(this))&&itemConditions.apply(this,arguments);};
 var test=Game_Action.prototype.hasItemAnyValidEffects;
 Game_Action.prototype.hasItemAnyValidEffects=function(target){return potion(this.item())?canActivate(target):test.apply(this,arguments);};
 var apply=Game_Action.prototype.apply;
 Game_Action.prototype.apply=function(target){
  if(!potion(this.item()))return apply.apply(this,arguments);
  if(!canActivate(target)){target.clearResult();return;}
  apply.apply(this,arguments);
  if(target.result().isHit()&&MVStateStore.once(NS,'apply/fire-protection',function(d){d.protected=true;})==='applied')this.makeSuccess(target);
 };
 // The authored route is conditional. Freeing its A1 tiles must not free other lava.
 var pass=Game_Map.prototype.isPassable;
 Game_Map.prototype.isPassable=function(x,y,d){if(here()){var r=this.regionId(x,y);if(r===1||r===6&&!protectedNow())return false;}return pass.apply(this,arguments);};
 var move=Game_Player.prototype.moveStraight;
 Game_Player.prototype.moveStraight=function(d){
  var x=$gameMap.roundXWithDirection(this.x,d),y=$gameMap.roundYWithDirection(this.y,d);
  if(here()&&!protectedNow()&&$gameMap.regionId(x,y)===6){
   this.setMovementSuccess(false);$gameTemp.clearDestination();
   if(!$gameMessage.isBusy()&&Date.now()>($gameTemp._fangLavaNoticeUntil||0)){$gameTemp._fangLavaNoticeUntil=Date.now()+1500;$gameMessage.add('Use a Poção de resistência ao fogo antes de entrar na lava.');}
   return;
  }return move.apply(this,arguments);
 };
 // Old same-map saves serialize old events. Refresh in place; never reset receipts.
 var create=Scene_Map.prototype.create;
 Scene_Map.prototype.create=function(){if(here()&&!$gameMap.event(c().supply.eventId)){
   if(!$gamePlayer.isTransferring())$gamePlayer.reserveTransfer(c().mapId,$gamePlayer.x,$gamePlayer.y,$gamePlayer.direction(),2);
   if($gamePlayer.newMapId()===c().mapId)$gamePlayer.requestMapReload();
  }create.apply(this,arguments);};
 var loadedMap=Scene_Map.prototype.onMapLoaded;
 Scene_Map.prototype.onMapLoaded=function(){loadedMap.apply(this,arguments);if(here()){
   // No previous released build could legitimately save an unprotected crossing.
   var x=$gamePlayer.x,y=$gamePlayer.y,b=c().islandBounds;
   if(!protectedNow()&&($gameMap.regionId(x,y)===6||x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3])){
    $gamePlayer.locate(c().entryBank[0],c().entryBank[1]);$gameTemp.clearDestination();
   }else if(x===c().supply.position[0]&&y===c().supply.position[1]){
    $gamePlayer.locate(x,y+1);$gameTemp.clearDestination();
   }sync();
  }};
 var start=Scene_Map.prototype.start;
 Scene_Map.prototype.start=function(){start.apply(this,arguments);sync();};
 // Reuse the existing map-label canvas rather than another HUD/window system.
 var update=Scene_Map.prototype.update;
 Scene_Map.prototype.update=function(){update.apply(this,arguments);if(!here()||!this._fangLabels||$gameMessage.isBusy())return;
  var b=this._fangLabels.bitmap;
  function label(p,text){if($gameMap.distance($gamePlayer.x,$gamePlayer.y,p[0],p[1])>5)return;var x=$gameMap.adjustX(p[0])*48+24,y=$gameMap.adjustY(p[1])*48-28;if(y<75||y>b.height||x<0||x>b.width)return;var left=Math.max(0,Math.min(b.width-364,x-182));b.fontSize=16;b.fillRect(left,y,364,24,'rgba(8,14,18,.9)');b.drawText(text,left+4,y,356,24,'center');}
  label(c().supply.position,protectedNow()?'Proteção da passagem ativa':'Provisão: resistência ao fogo · Interagir');
  label(c().entryBank,protectedNow()?'Passagem protegida → ilha':'Lava · requer poção de resistência ao fogo');
  label(c().exitBank,'Passagem protegida → retorno');
 };
 var db=DataManager.isDatabaseLoaded;
 DataManager.isDatabaseLoaded=function(){if(!db.apply(this,arguments))return false;var v=c(),item=v&&$dataItems[v.itemId],area=v&&ArenaCampaignConfig.area(v.areaId);
  if(!v||v.schemaVersion!==1||!item||!item.meta.ArenaLavaProtection||!item.consumable||item.occasion!==2||item.scope!==7||item.repeats!==1||!area.ok||area.config.mapId!==v.mapId||v.treasures.length!==6||new Set(v.treasures.map(function(t){return t.id;})).size!==6)throw Error('Fang Lair: cadastro de proteção, ilha ou fontes de lava incompatível.');
  return true;
 };
})();
