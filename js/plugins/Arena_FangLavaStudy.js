/*:
 * @plugindesc v0.1.0 Cópia RAM da rota de lava; geometria sem risco, combate ou coleta.
 * @author Codex
 * @help Após DebugHub, Continuation e FangCells. Exclusivo de Map021/tileset13.
 * Não implementa a proposta de proteção/dano e não altera a campanha.
 */
var ArenaFangLavaStudy;
(function(){'use strict';
 DataManager._databaseFiles.push({name:'$arenaFangLavaStudy',src:'ArenaFangLavaStudy.json'});
 var loaded=DataManager.isDatabaseLoaded;DataManager.isDatabaseLoaded=function(){if(!loaded.apply(this,arguments))return false;var c=$arenaFangLavaStudy;if(!c||c.schemaVersion!==1||c.mapId!==21||c.tilesetId!==13||c.riskEnabled!==false||!$dataMapInfos[21]||!$dataTilesets[13])throw Error('Estudo de lava: cópia técnica ausente/inválida.');return true;};
 function mapHere(){return window.$gameMap&&$gameMap.mapId()===21;}
 function active(){return mapHere()&&ArenaContinuation.labActive();}
 function neutral(){Input.clear();TouchInput.clear();$gameTemp.clearDestination();$gameTemp._arenaNarrativeFence={until:Date.now()+180};}
 ArenaFangLavaStudy={active:active,start:function(){return ArenaDebugHub.enabled()&&ArenaContinuation.previewArrival($arenaFangLavaStudy.entry,true);},
  point:function(index){if(!active()||!$arenaFangLavaStudy.points[index])return false;var p=$arenaFangLavaStudy.points[index];neutral();$gamePlayer.reserveTransfer(21,p.x,p.y,p.direction,2);return true;},
  inspect:function(text){if(!active()||$gameParty.inBattle()||$gameMessage.isBusy())return false;$gameMessage.add(text);return true;},
  store:function(){return active()&&ArenaContinuation.memorySave();},load:function(){if(!active()||!ArenaContinuation.memoryLoad())return false;neutral();SceneManager.goto(Scene_Map);return true;},
  leave:function(){if(!active())return false;neutral();ArenaContinuation.leaveLab();return true;}
 };
 // Tileset13 frees only the copied lava animation. The explicit technical mask
 // still refuses every non-authored lava/solid cell; never affects Map017.
 var pass=Game_Map.prototype.isPassable;Game_Map.prototype.isPassable=function(x,y,d){if(mapHere()&&(!active()||this.regionId(x,y)===1))return false;return pass.apply(this,arguments);};
 var create=Scene_Map.prototype.createAllWindows;Scene_Map.prototype.createAllWindows=function(){create.apply(this,arguments);if(active()){var w=new Window_Base(0,0,Graphics.boxWidth,90);w.opacity=220;w.contents.fontSize=18;w.drawText('Ilha de lava · cópia técnica RAM',0,0,w.contentsWidth());w.drawText('SEM DANO / PROTEÇÃO / COMBATE / COLETA · Esc: pontos, RAM e título',0,30,w.contentsWidth());this.addWindow(w);this._lavaStudyHUD=w;}};
 var call=Scene_Map.prototype.callMenu;Scene_Map.prototype.callMenu=function(){if(active()){neutral();SceneManager.push(Menu);}else call.apply(this,arguments);};
 function Commands(){this.initialize.apply(this,arguments);}Commands.prototype=Object.create(Window_Command.prototype);Commands.prototype.constructor=Commands;Commands.prototype.windowWidth=function(){return Graphics.boxWidth-48;};Commands.prototype.standardFontSize=function(){return 20;};Commands.prototype.itemHeight=function(){return 34;};
 Commands.prototype.makeCommandList=function(){$arenaFangLavaStudy.points.forEach(function(p,i){this.addCommand(p.name,'point',true,i);},this);this.addCommand('Guardar teste em RAM','store');this.addCommand('Carregar teste da RAM','load');this.addCommand('Continuar inspeção','cancel');this.addCommand('Sair → título','leave');};
 function Menu(){this.initialize.apply(this,arguments);}Menu.prototype=Object.create(Scene_MenuBase.prototype);Menu.prototype.constructor=Menu;Menu.prototype.create=function(){Scene_MenuBase.prototype.create.call(this);var w=new Commands(24,24);function act(fn){if(fn()){neutral();SceneManager.pop();}else{SoundManager.playBuzzer();w.activate();}}w.setHandler('point',function(){act(function(){return ArenaFangLavaStudy.point(w.currentExt());});});w.setHandler('store',function(){act(ArenaFangLavaStudy.store);});w.setHandler('load',function(){if(!ArenaFangLavaStudy.load())w.activate();});w.setHandler('cancel',function(){neutral();SceneManager.pop();});w.setHandler('leave',ArenaFangLavaStudy.leave);this.addWindow(w);this._commands=w;};
 ArenaDebugHub.register({symbol:'arenaFangLavaStudy',name:'Fang Lair · ilha de lava (geometria RAM)',category:'campaign',description:'Cópia isolada: corredor rebaixado, ilha e marcadores. Sem risco ou recompensas; regra de proteção ainda não aprovada.',saving:'Somente RAM · slots bloqueados'},ArenaFangLavaStudy.start);
})();
