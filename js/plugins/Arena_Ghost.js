/*:
 * @plugindesc v0.8.0 Inspeção RAM: Fantasma e exemplares de assets M03.
 * @author Codex
 * @help Após DebugHub/Continuation/Encounters/Battle. Reutiliza a sala RAM Map016.
 * Fantasma de campanha tem EXP própria; os exemplares de M03 não têm distribuição.
 */
var ArenaGhost,ArenaSnowWolf,ArenaIceGolem,ArenaWarrior,ArenaWraith,ArenaZombie,ArenaTroll,ArenaIronGolem;
(function(){'use strict';
 DataManager._databaseFiles.push({name:'$arenaGhost',src:'ArenaGhost.json'});
 DataManager._databaseFiles.push({name:'$arenaSnowWolf',src:'ArenaSnowWolf.json'});
 DataManager._databaseFiles.push({name:'$arenaIceGolem',src:'ArenaIceGolem.json'});
 DataManager._databaseFiles.push({name:'$arenaWarrior',src:'ArenaWarrior.json'});
 DataManager._databaseFiles.push({name:'$arenaWraith',src:'ArenaWraith.json'});
 DataManager._databaseFiles.push({name:'$arenaZombie',src:'ArenaZombie.json'});
 DataManager._databaseFiles.push({name:'$arenaTroll',src:'ArenaTroll.json'});
 DataManager._databaseFiles.push({name:'$arenaIronGolem',src:'ArenaIronGolem.json'});
 var pending=false,boot=DataManager.isDatabaseLoaded;
 function config(){return $gameSystem&&$gameSystem._arenaIronGolemSession?$arenaIronGolem:$gameSystem&&$gameSystem._arenaTrollSession?$arenaTroll:$gameSystem&&$gameSystem._arenaZombieSession?$arenaZombie:$gameSystem&&$gameSystem._arenaWraithSession?$arenaWraith:$gameSystem&&$gameSystem._arenaWarriorSession?$arenaWarrior:$gameSystem&&$gameSystem._arenaIceGolemSession?$arenaIceGolem:$gameSystem&&$gameSystem._arenaSnowWolfSession?$arenaSnowWolf:$arenaGhost;}
 function active(){return !!($gameSystem&&($gameSystem._arenaGhostSession||$gameSystem._arenaSnowWolfSession||$gameSystem._arenaIceGolemSession||$gameSystem._arenaWarriorSession||$gameSystem._arenaWraithSession||$gameSystem._arenaZombieSession||$gameSystem._arenaTrollSession||$gameSystem._arenaIronGolemSession)&&ArenaContinuation.labActive());}
 function here(){return active()&&$gameMap.mapId()===config().entry.mapId;}
 DataManager.isDatabaseLoaded=function(){
  if(!boot.apply(this,arguments))return false;
  [$arenaGhost,$arenaSnowWolf,$arenaIceGolem,$arenaWarrior,$arenaWraith,$arenaZombie,$arenaTroll,$arenaIronGolem].forEach(function(c){var t=c&&$dataTroops[c.troopId];
   if(!c||!$dataEnemies[c.enemyId]||!t||t.members.length!==1||t.members[0].enemyId!==c.enemyId||!$arenaBattleMotion.enemies[c.enemyId]||!$arenaLoot.enemies[c.enemyId]||!$dataMapInfos[c.entry.mapId]||c.encounters.entries.length!==1)throw Error('Inspeção de assets: vínculos inválidos no cadastro '+(c&&c.name||'ausente')+'; reconstruir os cadastros.');
  });
  return true;
 };
 function begin(kind){var c=kind==='iron'?$arenaIronGolem:kind==='troll'?$arenaTroll:kind==='zombie'?$arenaZombie:kind==='wraith'?$arenaWraith:kind==='warrior'?$arenaWarrior:kind==='ice'?$arenaIceGolem:kind==='snow'?$arenaSnowWolf:$arenaGhost;
  if(!ArenaContinuation.previewArrival(c.entry,true))return false;
  $gameSystem._arenaGhostSession=kind==='ghost';$gameSystem._arenaSnowWolfSession=kind==='snow';$gameSystem._arenaIceGolemSession=kind==='ice';$gameSystem._arenaWarriorSession=kind==='warrior';$gameSystem._arenaWraithSession=kind==='wraith';$gameSystem._arenaZombieSession=kind==='zombie';$gameSystem._arenaTrollSession=kind==='troll';$gameSystem._arenaIronGolemSession=kind==='iron';$gameActors.actor(1).changeLevel(2,false);pending=true;return true;
 }
 ArenaGhost={active:function(){return active()&&!!$gameSystem._arenaGhostSession;},start:function(){return begin('ghost');}};
 ArenaSnowWolf={active:function(){return active()&&!!$gameSystem._arenaSnowWolfSession;},start:function(){return begin('snow');}};
 ArenaIceGolem={active:function(){return active()&&!!$gameSystem._arenaIceGolemSession;},start:function(){return begin('ice');}};
 ArenaWarrior={active:function(){return active()&&!!$gameSystem._arenaWarriorSession;},start:function(){return begin('warrior');}};
 ArenaWraith={active:function(){return active()&&!!$gameSystem._arenaWraithSession;},start:function(){return begin('wraith');}};
 ArenaZombie={active:function(){return active()&&!!$gameSystem._arenaZombieSession;},start:function(){return begin('zombie');}};
 ArenaTroll={active:function(){return active()&&!!$gameSystem._arenaTrollSession;},start:function(){return begin('troll');}};
 ArenaIronGolem={active:function(){return active()&&!!$gameSystem._arenaIronGolemSession;},start:function(){return begin('iron');}};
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
 ArenaDebugHub.register({symbol:'arenaIceGolem',name:'M03 · Golem de Gelo (RAM)',category:'combat',description:'Um exemplar: deslocamento, contato e combate. Sem imunidade de armas ou efeitos elementais no piloto; regras originais aguardam MQ03. Sem EXP ou loot.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaIceGolem.start);
 ArenaDebugHub.register({symbol:'arenaWarrior',name:'M03 · Warrior (RAM)',category:'combat',description:'Um exemplar humano: espada e escudo, caminhada e contato. Atributos fixos provisórios; classes, recompensas e distribuição aguardam MQ03. Sem EXP ou loot.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaWarrior.start);
 ArenaDebugHub.register({symbol:'arenaWraith',name:'M03 · Wraith (RAM)',category:'combat',description:'Um exemplar espectral de Labyrinthian: quatro direções, patrulha e contato. Ataque próximo provisório; Fireball, voo e detecção aguardam MQ03. Sem EXP ou loot.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaWraith.start);
 ArenaDebugHub.register({symbol:'arenaZombie',name:'M03 · Zumbi (RAM)',category:'combat',description:'Um exemplar de Labyrinthian: caminhada, patrulha e contato. Atributos provisórios; doença, recompensas e distribuição aguardam MQ03. Sem EXP ou loot.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaZombie.start);
 ArenaDebugHub.register({symbol:'arenaTroll',name:'M03 · Troll (RAM)',category:'combat',description:'Um exemplar de Labyrinthian: caminhada, maça e contato. Atributos provisórios; regeneração e morte por magia aguardam MQ03. Sem EXP ou loot.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaTroll.start);
 ArenaDebugHub.register({symbol:'arenaIronGolem',name:'M03 · Golem de Ferro (RAM)',category:'combat',description:'Um exemplar: placas articuladas, corrente e contato. Patamar físico técnico; armas, resistência mágica e recuperação por choque aguardam MQ03. Sem EXP ou loot.',saving:'Somente RAM · Guardar/Carregar teste · slots normais bloqueados'},ArenaIronGolem.start);
})();
