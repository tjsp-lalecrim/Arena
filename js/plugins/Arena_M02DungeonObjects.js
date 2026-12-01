/*:
 * @plugindesc v0.2.0 Artes e bases de objetos M02; sincronização e retomada segura.
 * @author Codex
 * @help IDs/quests/recibos preservados. Bases novas no cadastro, não na extensão visual.
 * Não troca namespace, concede loot ou reabre portas. Fonte: M02_OBJETOS_DUNGEONS.
 */
var ArenaM02DungeonObjects;
(function(){'use strict';
 ArenaM02DungeonObjects={lastRepair:null};
 DataManager._databaseFiles.push({name:'$arenaM02DungeonObjects',src:'ArenaM02DungeonObjects.json'});
 var boot=DataManager.isDatabaseLoaded;
 DataManager.isDatabaseLoaded=function(){
  if(!boot.apply(this,arguments))return false;
  var c=$arenaM02DungeonObjects;
  if(!c||c.schemaVersion!==1||!Array.isArray(c.maps))throw Error('Objetos M02: configuração ausente/inválida.');
  c.maps.forEach(function(m){var used={};m.sprites.concat(m.decorations).forEach(function(s){if(used[s.eventId]||!s.file||s.collision&&['solid','flat','passable'].indexOf(s.collision)<0)throw Error('Objetos M02: vínculo visual/base inválido no mapa'+m.mapId);used[s.eventId]=true;});});
  return true;
 };
 var loaded=Scene_Map.prototype.onMapLoaded;
 Scene_Map.prototype.onMapLoaded=function(){
  if(!$gamePlayer.isTransferring()){
   var spec=$arenaM02DungeonObjects.maps.find(function(m){return m.mapId===$gameMap.mapId();});
   if(spec){
    spec.sprites.forEach(function(s){var e=$gameMap.event(s.eventId);if(e&&e.characterName()!==s.file)e.setImage(s.file,0);});
    spec.decorations.forEach(function(s){var data=$dataMap.events[s.eventId];if(!data||data.note!==s.id)throw Error('Objetos M02: suporte fora do contrato; partida preservada.');if(!$gameMap.event(s.eventId))$gameMap._events[s.eventId]=new Game_Event(spec.mapId,s.eventId);});
   }
  }
  loaded.apply(this,arguments);
  ArenaM02DungeonObjects.lastRepair=null;
  var current=$arenaM02DungeonObjects.maps.find(function(m){return m.mapId===$gameMap.mapId();});
  if(!current||!current.decorations.some(function(s){return s.collision==='solid'&&s.origin[0]===$gamePlayer.x&&s.origin[1]===$gamePlayer.y;}))return;
  // A newly solid one-tile base may overlap an old saved position. Use only a
  // native legal step into adjacent floor, never teleport across a wall or save.
  var from=[$gamePlayer.x,$gamePlayer.y],safe=null;
  [2,4,6,8].some(function(d){var x=$gameMap.xWithDirection(from[0],d),y=$gameMap.yWithDirection(from[1],d);
   if($gamePlayer.canPass(from[0],from[1],d)&&[2,4,6,8].every(function(side){return $gameMap.isPassable(x,y,side);})) {safe=[x,y];return true;}return false;
  });
  if(!safe)throw Error('Objetos M02: não há piso adjacente seguro para retomar junto a '+from.join(',')+'. A partida não foi gravada.');
  $gamePlayer.locate(safe[0],safe[1]);$gameTemp.clearDestination();
  ArenaM02DungeonObjects.lastRepair={mapId:$gameMap.mapId(),from:from,to:safe};
 };
})();
