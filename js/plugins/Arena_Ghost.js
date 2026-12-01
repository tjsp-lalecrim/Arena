/*:
 * @plugindesc v0.2.0 Inspeção RAM: Fantasma e Lobo da Neve; campanhas separadas.
 * @author Codex
 * @help Após DebugHub/Continuation/Encounters/Battle. Reutiliza a sala RAM Map016.
 * Fantasma de campanha usa fang.1.enemy.mif3.49 e EXP própria; Snow Wolf sem distribuição.
 */
var ArenaGhost,ArenaSnowWolf;
(function(){'use strict';
 DataManager._databaseFiles.push({name:'$arenaGhost',src:'ArenaGhost.json'});
 DataManager._databaseFiles.push({name:'$arenaSnowWolf',src:'ArenaSnowWolf.json'});
 var pending=false,boot=DataManager.isDatabaseLoaded;
 function config(){return $gameSystem&&$gameSystem._arenaSnowWolfSession?$arenaSnowWolf:$arenaGhost;}
 function active(){return !!($gameSystem&&($gameSystem._arenaGhostSession||$gameSystem._arenaSnowWolfSession)&&ArenaContinuation.labActive());}
 function here(){return active()&&$gameMap.mapId()===config().entry.mapId;}
 DataManager.isDatabaseLoaded=function(){
  if(!boot.apply(this,arguments))return false;
  [$arenaGhost,$arenaSnowWolf].forEach(function(c){var t=c&&$dataTroops[c.troopId];
   if(!c||!$dataEnemies[c.enemyId]||!t||t.members.length!==1||t.members[0].enemyId!==c.enemyId||!$arenaBattleMotion.enemies[c.enemyId]||!$arenaLoot.enemies[c.enemyId]||!$dataMapInfos[c.entry.mapId]||c.encounters.entries.length!==1)throw Error('Inspeção de assets: vínculos inválidos em ArenaGhost/ArenaSnowWolf; reconstruir os cadastros.');
  });
  return true;
 };
 function begin(snow){var c=snow?$arenaSnowWolf:$arenaGhost;
  if(!ArenaContinuation.previewArrival(c.entry,true))return false;
  $gameSystem._arenaGhostSession=!snow;$gameSystem._arenaSnowWolfSession=!!snow;$gameActors.actor(1).changeLevel(2,false);pending=true;return true;
 }
 ArenaGhost={active:function(){return active()&&!$gameSystem._arenaSnowWolfSession;},start:function(){return begin(false);}};
 ArenaSnowWolf={active:function(){return active()&&!!$gameSystem._arenaSnowWolfSession;},start:function(){return begin(true);}};
 var forMap=ArenaCampaignConfig.forMap,encounters=ArenaCampaignConfig.encounters;
 ArenaCampaignConfig.forMap=function(mapId){var c=config();return active()&&mapId===c.entry.mapId?{ok:true,config:{id:c.encounters.areaId,questId:'MQ02',mapId:mapId,encounters:c.encounters}}:forMap.apply(this,arguments);};
 ArenaCampaignConfig.encounters=function(areaId){var c=config();return here()&&areaId===c.encounters.areaId?{ok:true,config:c.encounters}:encounters.apply(this,arguments);};
 var loaded=Scene_Map.prototype.onMapLoaded;
 Scene_Map.prototype.onMapLoaded=function(){var c=config(),target=$gamePlayer.isTransferring()?$gamePlayer.newMapId():$gameMap.mapId();
  if(active()&&target===c.entry.mapId){
   var spec=c.encounters.entries[0],e=$dataMap.events[spec.eventId];
   if(!e||[c.roomSourceEventNote,'ArenaEncounter:'+spec.id].indexOf(e.note)<0)throw Error('Inspeção de assets: sala RAM incompatível; dados preservados.');
   var copy=JSON.parse(JSON.stringify(e));copy.name=c.name+' · inspeção RAM';copy.note='ArenaEncounter:'+spec.id;
   copy.pages[0].list=[{code:355,indent:0,parameters:['ArenaEncounters.start('+JSON.stringify(spec.id)+');']},{code:0,indent:0,parameters:[]}];
   var events=$dataMap.events.slice();events[spec.eventId]=copy;
   $dataMap=Object.assign({},$dataMap,{events:events,displayName:c.name+' · inspeção RAM'});
  }loaded.apply(this,arguments);
 };
 var exp=Game_Enemy.prototype.exp,loot=ArenaLoot.tableForEnemy;
 Game_Enemy.prototype.exp=function(){return here()&&this.enemyId()===config().enemyId?0:exp.apply(this,arguments);};
 ArenaLoot.tableForEnemy=function(enemy){return here()&&enemy.enemyId()===config().enemyId?config().labLoot:loot.apply(this,arguments);};
 var start=Scene_Map.prototype.start;
 Scene_Map.prototype.start=function(){start.apply(this,arguments);if(pending&&here()&&!$gamePlayer.isTransferring()){pending=false;if(!ArenaBattle.prepare(config().entry.mapId))throw Error('Inspeção de assets: preparo RAM indisponível.');}};
 ArenaDebugHub.register({symbol:'arenaGhost',name:'Fang Lair · Fantasma (RAM)',category:'combat',description:'Um exemplar flutuante: quatro direções, patrulha e contato. Campanha: menu RAM das celas leva ao acesso inferior; parâmetros provisórios.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaGhost.start);
 ArenaDebugHub.register({symbol:'arenaSnowWolf',name:'M03 · Lobo da Neve (RAM)',category:'combat',description:'Um exemplar: caminhada, patrulha e contato. Ataque físico provisório; Ice Bolt e configuração de campanha aguardam MQ03. Sem EXP ou loot.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaSnowWolf.start);
})();
