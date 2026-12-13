/*:
 * @plugindesc v0.5.0 Formação local de perseguidores e contatos, patrulha e persistência.
 * @author Codex
 * @help Após MV_EncounterRules, Arena_Dungeon, Arena_Loot e Arena_BattleMotion.
 * Configuração: data/ArenaEncounters.json e data/ArenaPursuit.json. Sem dependências externas.
 * API start(id), completeArea(), onExit(), startLab(). Ver doc/plugins/Arena_Encounters.md.
 * Não concede loot, cura recursos, completa quests ou cria encontros aleatórios.
 */
var ArenaEncounters;
(function() {
    'use strict';
    if (!window.MVEncounterRules || !window.ArenaDungeon || !window.ArenaLoot || !window.ArenaBattleMotion) throw Error('Arena_Encounters: dependência ausente');
    DataManager._databaseFiles.push({name:'$arenaEncounters',src:'ArenaEncounters.json'});
    DataManager._databaseFiles.push({name:'$arenaPursuit',src:'ArenaPursuit.json'});
    var searches=new WeakMap(),databaseLoaded=DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded=function(){
        if(!databaseLoaded.apply(this,arguments))return false;
        var c=$arenaPursuit;
        if(!c||c.schemaVersion!==1||c.metric!=='manhattan'||!Number.isInteger(c.decisionFrames)||c.decisionFrames<6||!Number.isInteger(c.pathNodeLimit)||c.pathNodeLimit<16||!c.encounters||!c.species||!c.contactGrouping||typeof c.contactGrouping.enabled!=='boolean'||!Array.isArray(c.contactGrouping.exclusiveIds)||!Number.isInteger(c.contactGrouping.formationMs)||c.contactGrouping.formationMs<0||c.contactGrouping.formationMs>2000||!Number.isInteger(c.contactGrouping.radiusTiles)||c.contactGrouping.radiusTiles<0||c.contactGrouping.radiusTiles>6)throw Error('Perseguição/contatos: formationMs (0–2000) ou radiusTiles (0–6) inválido em ArenaPursuit.json.');
        Object.keys(c.species).forEach(function(id){var v=c.species[id];if(!$dataEnemies[id]||typeof v.enabled!=='boolean'||!Number.isInteger(v.detect)||v.detect<1||!Number.isInteger(v.abandon)||v.abandon<=v.detect||!Number.isInteger(v.speed)||v.speed<1||v.speed>5)throw Error('Perseguição: espécie '+id+' inválida em ArenaPursuit.json.');});
        return true;
    };
    function configuration(areaId) {
        if(window.ArenaCampaignConfig&&ArenaCampaignConfig.ready())return ArenaCampaignConfig.encounters(areaId===undefined?$arenaEncounters.areaId:areaId);
        return areaId===undefined||areaId===$arenaEncounters.areaId?{ok:true,config:$arenaEncounters}:{ok:false,code:'unknown_areas'};
    }
    function config() {
        if(!window.ArenaCampaignConfig||!ArenaCampaignConfig.ready())return window.$arenaEncounters;
        var r=ArenaCampaignConfig.forMap($gameMap&&$gameMap.mapId());
        return r.ok&&configuration(r.config.id).ok?configuration(r.config.id).config:null;
    }
    function entries() { return config().entries; }
    function spec(e) { return config() && e && e._mapId===config().mapId && entries().filter(function(v){return v.eventId===e.eventId();})[0]; }
    function area(c) { return ArenaPersistence.snapshot().areas[(c||config()).areaId] || {completed:false,exitRevision:0,generation:0}; }
    function state(v) { return ArenaPersistence.snapshot().enemies[v.id]; }
    function storeArea(a,c) { ArenaPersistence.setArea((c||config()).areaId,a.completed,a.exitRevision,a.generation); }
    function ensure(c) {
        c=c||config();var a=area(c);storeArea(a,c);
        c.entries.forEach(function(v){if(!state(v))ArenaPersistence.setEnemy(v.id,c.areaId,v.questSpecific,false,a.generation);});
    }
    function sync() {
        if (!config() || $gameMap.mapId()!==config().mapId) return;
        ensure();
        entries().forEach(function(v){
            // Older saves contain168 serialized events. Append only the new IDs.
            var e=$gameMap.event(v.eventId);
            if(!e){e=new Game_Event(config().mapId,v.eventId);$gameMap._events[v.eventId]=e;}
            if(!state(v).defeated&&ArenaLoot.encounterReceipt(v.id,config().areaId,state(v).generation))ArenaPersistence.setEnemy(v.id,config().areaId,v.questSpecific,true,state(v).generation);
            if(state(v).defeated)e.erase();
            else if(e._erased){e._erased=false;e.refresh();e.locate(v.origin[0],v.origin[1]);}
            if(!e._erased&&e.page()){var visual=config().mapVisuals[String(v.enemyId)];if(!visual||typeof visual.file!=='string')throw Error('Arena: caminhada de patrulha ausente.');e.setImage(visual.file,0);e.setWalkAnime(true);e.setStepAnime(false);}
            // Position and defeat receipts remain native/persistent. Re-evaluate
            // intent after load/battle; never serialize a path or stale target.
            searches.delete(e);
            if(['patrol','chase','return'].indexOf(e._arenaPursuitMode)<0||(e._arenaPursuitMode==='patrol'&&!home(e,v)))e._arenaPursuitMode=home(e,v)?'patrol':'return';
            e._arenaPursuitNext=0;
        });
    }
    var unfocused=document.hidden;
    function discardFormation(){if(window.$gameTemp){$gameTemp._arenaEncounterContacts=null;$gameTemp.clearDestination();}}
    // No wall-clock timeout survives blur, pause or navigation. Formation is
    // Game_Temp only; enemy movement must NOT treat it as the battle lock.
    window.addEventListener('blur',function(){unfocused=true;discardFormation();});
    window.addEventListener('focus',function(){unfocused=document.hidden;});
    document.addEventListener('visibilitychange',function(){unfocused=document.hidden||!document.hasFocus();if(unfocused)discardFormation();});
    function busy() { return unfocused || $gameTemp._arenaEncounterLock || $gameTemp._arenaNarrativeFence || $gameParty.inBattle() || $gamePlayer.isTransferring() || $gameMessage.isBusy() || !(SceneManager._scene instanceof Scene_Map) || !SceneManager._scene.isActive() || !SceneManager.isCurrentSceneStarted() || SceneManager.isSceneChanging(); }
    function home(e,v){return MVEncounterRules.within(e.x,e.y,v.origin,v.radius);}
    function pursuit(v){
        var options=$arenaPursuit.species[String(v.enemyId)],exception=$arenaPursuit.encounters[v.id];
        if(!options)throw Error('Perseguição: espécie '+v.enemyId+' sem cadastro.');
        return Object.assign({},options,{enabled:options.enabled&&config().areaId.indexOf('technical.')!==0&&!(exception&&exception.enabled===false),fixed:!!(exception&&exception.fixed)});
    }
    function terrain(e,v,x,y,d){
        var nx=$gameMap.roundXWithDirection(x,d),ny=$gameMap.roundYWithDirection(y,d);
        return $gameMap.isValid(nx,ny)&&v.regions.indexOf($gameMap.regionId(nx,ny))>=0&&pass.call(e,x,y,d);
    }
    function sight(e,v){
        // Conservative supercover. At a diagonal corner BOTH orthogonal
        // approaches must be clear; native event bases include closed doors.
        function edge(x,y,d){var nx=x+(d===6?1:d===4?-1:0),ny=y+(d===2?1:d===8?-1:0);return terrain(e,v,x,y,d)&&!$gameMap.eventsXyNt(nx,ny).some(function(o){return o!==e&&o.isNormalPriority();});}
        var x=e.x,y=e.y,tx=$gamePlayer.x,ty=$gamePlayer.y,nx=Math.abs(tx-x),ny=Math.abs(ty-y),sx=tx>x?1:-1,sy=ty>y?1:-1,ix=0,iy=0;
        while(ix<nx||iy<ny){var a=(1+2*ix)*ny,b=(1+2*iy)*nx,dx=sx>0?6:4,dy=sy>0?2:8;
            if(a===b){if(!edge(x,y,dx)||!edge(x,y,dy)||!edge(x+sx,y,dy)||!edge(x,y+sy,dx))return false;x+=sx;y+=sy;ix++;iy++;}
            else if(a<b){if(!edge(x,y,dx))return false;x+=sx;ix++;}
            else{if(!edge(x,y,dy))return false;y+=sy;iy++;}
        }return true;
    }
    function pursue(e,v){
        var p=pursuit(v),mode=e._arenaPursuitMode||'patrol';
        if(e._arenaPatrolSpeed===undefined)e._arenaPatrolSpeed=e.moveSpeed();
        if(!p.enabled&&home(e,v)){e._arenaPursuitMode='patrol';e.setMoveSpeed(e._arenaPatrolSpeed);return false;}
        if(Graphics.frameCount<(e._arenaPursuitNext||0))return mode!=='patrol';
        e._arenaPursuitNext=Graphics.frameCount+$arenaPursuit.decisionFrames;
        var distance=MVEncounterRules.distance(e.x,e.y,$gamePlayer.x,$gamePlayer.y),next=p.enabled?MVEncounterRules.pursuitMode(mode,distance,distance<=p.detect&&sight(e,v),home(e,v),p):'return';
        if(next!==mode)searches.delete(e);e._arenaPursuitMode=next;e.setMoveSpeed(next==='patrol'?e._arenaPatrolSpeed:p.speed);
        if(next==='patrol')return false;
        var goal=next==='return'?function(x,y){return MVEncounterRules.within(x,y,v.origin,v.radius);}:function(x,y){return x===$gamePlayer.x&&y===$gamePlayer.y;};
        var route=MVEncounterRules.route(e.x,e.y,goal,function(x,y,d){
            var nx=$gameMap.roundXWithDirection(x,d),ny=$gameMap.roundYWithDirection(y,d);
            if(p.fixed&&!MVEncounterRules.within(nx,ny,v.origin,v.radius))return false;
            if(!terrain(e,v,x,y,d))return false;
            if(nx===$gamePlayer.x&&ny===$gamePlayer.y)return next==='chase'&&!e.isCollidedWithEvents(nx,ny);
            return e.canPass(x,y,d);
        },$arenaPursuit.pathNodeLimit,next==='return'?searches.get(e):null);
        e._arenaPursuitNodes=route.nodes;
        if(next==='return'&&route.continuation)searches.set(e,route.continuation);else searches.delete(e);
        if(route.direction)e.moveStraight(route.direction);
        return true;
    }
    var contactActor=null;
    function activeEnemy(v){
        var e=v&&$gameMap.event(v.eventId),s=v&&state(v);
        return !!(e&&e.page()&&!e._erased&&!e.isThrough()&&e.isNormalPriority()&&!e.isJumping()&&s&&!s.defeated&&!$gamePlayer.isThrough());
    }
    function contact(v,source){
        var e=v&&$gameMap.event(v.eventId);
        if(!activeEnemy(v))return false;
        var dx=$gamePlayer.x-e.x,dy=$gamePlayer.y-e.y;
        if(Math.abs(dx)+Math.abs(dy)!==1)return false;
        var d=dx>0?6:dx<0?4:dy>0?2:8;
        if(source==='player')return $gamePlayer.isMapPassable($gamePlayer.x,$gamePlayer.y,10-d)&&!$gameMap.eventsXyNt(e.x,e.y).some(function(o){return o!==e&&o.isNormalPriority();});
        return e.isMapPassable(e.x,e.y,d)&&!e.isCollidedWithEvents($gamePlayer.x,$gamePlayer.y)&&!e.isCollidedWithVehicles($gamePlayer.x,$gamePlayer.y);
    }
    function exclusive(v){
        var t=$dataTroops[v.troopId];
        if(!t||t.members.length!==1||t.members[0].enemyId!==v.enemyId||t.members[0].hidden)throw Error('Contatos: tropa incompatível com origem '+v.id);
        return !$arenaPursuit.contactGrouping.enabled||$arenaPursuit.contactGrouping.exclusiveIds.indexOf(v.id)>=0||t.pages.some(function(p){return p.list.some(function(c){return c.code!==0;});});
    }
    function nearby(v,pool){
        if(!activeEnemy(v)||exclusive(v))return false;
        var e=$gameMap.event(v.eventId),radius=$arenaPursuit.contactGrouping.radiusTiles;
        if(e._arenaPursuitMode!=='chase'||!pursuit(v).enabled||MVEncounterRules.distance(e.x,e.y,$gamePlayer.x,$gamePlayer.y)>radius)return false;
        var q=[{x:e.x,y:e.y,depth:0}],seen=Object.create(null),allowed=pool.map(function(v){return v.eventId;});seen[e.x+','+e.y]=true;
        for(var at=0;at<q.length;at++){
            var p=q[at];if(p.depth>0&&$gamePlayer.pos(p.x,p.y))return true;
            if(p.depth>=radius)continue;
            [2,4,6,8].forEach(function(d){
                var x=$gameMap.roundXWithDirection(p.x,d),y=$gameMap.roundYWithDirection(p.y,d),key=x+','+y;
                if(seen[key]||!$gameMap.isValid(x,y)||!e.isMapPassable(p.x,p.y,d)||e.isCollidedWithVehicles(x,y))return;
                if($gameMap.eventsXyNt(x,y).some(function(o){return o!==e&&o.isNormalPriority()&&allowed.indexOf(o.eventId())<0;}))return;
                seen[key]=true;q.push({x:x,y:y,depth:p.depth+1});
            });
        }return false;
    }
    function revalidate(pending,c){
        var direct=[],local=[];
        pending.contacts.forEach(function(r){var v=c.entries.filter(function(v){return v.id===r.id;})[0];if(r.source==='nearby'){if(v&&activeEnemy(v)&&!exclusive(v))local.push(v);}else if(v&&contact(v,r.source))direct.push(v);});
        if(!direct.length)return [];
        // Remove invalid intermediaries until stable: a rejected creature cannot
        // make another route pass through its occupied tile. Radius stays player-centred.
        var changed=true;while(changed){var pool=direct.concat(local),next=local.filter(function(v){return nearby(v,pool);});changed=next.length!==local.length;local=next;}
        var accepted=direct.concat(local);
        return pending.contacts.map(function(r){return accepted.filter(function(v){return v.id===r.id;})[0];}).filter(Boolean);
    }
    function seedNearby(pending,c){
        var first=c.entries.filter(function(v){return v.id===pending.contacts[0].id;})[0];if(exclusive(first))return;
        c.entries.forEach(function(v){var e=$gameMap.event(v.eventId);if(v.id!==first.id&&e&&e._arenaPursuitMode==='chase'&&MVEncounterRules.distance(e.x,e.y,$gamePlayer.x,$gamePlayer.y)<=$arenaPursuit.contactGrouping.radiusTiles&&activeEnemy(v)&&!exclusive(v))pending.contacts.push({id:v.id,source:'nearby'});});
        var valid=revalidate(pending,c).map(function(v){return v.id;});pending.contacts=pending.contacts.filter(function(r){return valid.indexOf(r.id)>=0;});
    }
    function queue(id,source){
        if(!config()||busy())return false;
        var c=config(),v=c.entries.filter(function(v){return v.id===id;})[0];if(!v)return false;
        if(!state(v))ensure(c);source=source||'enemy';if(!contact(v,source))return false;
        var pending=$gameTemp._arenaEncounterContacts;
        var created=!pending||pending.mapId!==c.mapId||pending.areaId!==c.areaId;
        if(created){
            pending=$gameTemp._arenaEncounterContacts={mapId:c.mapId,areaId:c.areaId,contacts:[],elapsedMs:0,durationMs:exclusive(v)?0:$arenaPursuit.contactGrouping.formationMs,step:$gamePlayer.isMoving(),position:[$gamePlayer.x,$gamePlayer.y]};
            $gameTemp.clearDestination();SceneManager._scene.menuCalling=false;
        }
        // The slow completion of an existing player step may delay transition,
        // but never extends eligibility beyond the configured active interval.
        if(pending.durationMs>0&&pending.elapsedMs+0.000001>=pending.durationMs)return false;
        var existing=pending.contacts.filter(function(v){return v.id===id;})[0];
        if(existing)existing.source=source;else pending.contacts.push({id:id,source:source});
        if(created)seedNearby(pending,c);
        return true;
    }
    function flush(){
        var pending=$gameTemp._arenaEncounterContacts;
        if(!pending)return false;
        if(busy()||$gameMap.isEventRunning()||$gameMap.events().some(function(e){return e.isStarting()&&!spec(e);})||!config()||pending.mapId!==$gameMap.mapId()||pending.areaId!==config().areaId){$gameTemp._arenaEncounterContacts=null;return false;}
        if(pending.elapsedMs+0.000001<pending.durationMs)return false;
        // A started step may finish, even if slower than the formation window.
        if(pending.step&&$gamePlayer.isMoving()&&$gamePlayer.pos(pending.position[0],pending.position[1]))return false;
        $gameTemp._arenaEncounterContacts=null;
        var c=config(),valid=revalidate(pending,c).map(function(v){return Object.assign({},v,{exclusive:exclusive(v),generation:state(v).generation});});
        var participants=MVEncounterRules.contactGroup(valid).map(function(v){return Object.freeze({id:v.id,eventId:v.eventId,enemyId:v.enemyId,troopId:v.troopId,areaId:c.areaId,generation:v.generation,questSpecific:v.questSpecific,exclusive:v.exclusive});});
        if(!participants.length)return false;Object.freeze(participants);
        participants.forEach(function(v){if(!$arenaBattle.enemies[v.enemyId]||!$arenaBattleMotion.enemies[v.enemyId])throw Error('Contatos: perfil de batalha ausente para '+v.id);});
        $gameTemp._arenaEncounterLock={id:participants[0].id,participants:participants};
        $gameTemp._arenaEncounterFormation=participants;
        try{BattleManager.setup(participants[0].troopId,false,false);}finally{$gameTemp._arenaEncounterFormation=null;}
        BattleManager.setEventCallback(function(result){
            if(result===0&&$gameTroop.isAllDead()&&!$gameParty.isAllDead())participants.forEach(function(v){
                ArenaPersistence.setEnemy(v.id,v.areaId,v.questSpecific,true,v.generation);
                var e=$gameMap.event(v.eventId);if(e)e.erase();
            });
        });
        $gameTemp.clearDestination();$gamePlayer.makeEncounterCount();SceneManager.push(Scene_Battle);return true;
    }
    // Native troop setup/unique names/actions are retained. The database and
    // authored troop pages remain untouched; scripted troops stay exclusive.
    var troopData=Game_Troop.prototype.troop,troopSetup=Game_Troop.prototype.setup;
    Game_Troop.prototype.troop=function(){return this._arenaRuntimeTroop||troopData.apply(this,arguments);};
    Game_Troop.prototype.setup=function(troopId){
        var group=$gameTemp._arenaEncounterFormation;this._arenaRuntimeTroop=null;
        if(group&&!group[0].exclusive)this._arenaRuntimeTroop={id:troopId,name:'Contatos simultâneos',members:group.map(function(v){return{enemyId:v.enemyId,x:650,y:380,hidden:false};}),pages:[]};
        troopSetup.apply(this,arguments);
        if(group)this.members().forEach(function(e,i){e._arenaEncounterOrigin=group[i];});
    };
    ArenaEncounters={
        configuration:configuration,
        pursuitOptions:function(id){var v=entries().filter(function(v){return v.id===id;})[0];return v?pursuit(v):null;},
        currentConfiguration:function(){var c=config();return c?{ok:true,config:c}:{ok:false,code:'unknown_map'};},
        start:queue,
        flushContacts:flush,
        completeArea:function(areaId) { var r=configuration(areaId);if(!r.ok)return false;var a=area(r.config);a.completed=true;storeArea(a,r.config); },
        onExit:function(areaId) {
            var r=configuration(areaId);if(!r.ok)return false;var c=r.config;
            ensure(c);var a=area(c),q=ArenaPersistence.snapshot().quests[c.completionQuestId];
            a.completed=a.completed||!!(q&&q.completed);
            var all={};c.entries.forEach(function(v){all[v.id]=state(v);});
            // Narrow configured recovery: no automatic EXP; reuse ordinary generation
            // after exhaustion below the required level. Never erase old receipts.
            var recovery=Number.isInteger(c.progressionFloor)&&$gameActors.actor(1).level<c.progressionFloor&&c.entries.length>0&&c.entries.every(function(v){return !v.questSpecific&&all[v.id].defeated;})&&!a.completed;
            var input=Object.assign({},a,{completed:a.completed||recovery});
            var next=MVEncounterRules.exit(input,all);if(recovery)next.area.completed=a.completed;storeArea(next.area,c);
            Object.keys(next.enemies).forEach(function(id){var v=next.enemies[id];ArenaPersistence.setEnemy(id,v.areaId,v.questSpecific,v.defeated,v.generation);});
        },
        startLab:function() { ArenaDungeon.startLab();$gameSystem._arenaEncounterTechnical=true;$gamePlayer.reserveTransfer($arenaEncounters.mapId,35,16,6,0); },
        sync:sync
    };
    var setup=Game_Map.prototype.setup;
    Game_Map.prototype.setup=function(){setup.apply(this,arguments);sync();};
    var loaded=Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded=function(){
        // Native sprites are created inside onMapLoaded, so migrate before it.
        if(!$gamePlayer.isTransferring())sync();
        loaded.apply(this,arguments);
    };
    var start=Scene_Map.prototype.start;
    Scene_Map.prototype.start=function(){start.apply(this,arguments);$gameTemp._arenaEncounterLock=null;$gameTemp._arenaEncounterContacts=null;sync();};
    var updateMap=Scene_Map.prototype.update;
    Scene_Map.prototype.update=function(){
        updateMap.apply(this,arguments);
        var pending=$gameTemp._arenaEncounterContacts;
        // MV advances scene simulation at 60 Hz. Count once per scene update,
        // not per updateMain (event fast-forward can invoke that twice).
        if(pending&&!busy())pending.elapsedMs+=SceneManager._deltaTime*1000;
        flush();
    };
    var stopMap=Scene_Map.prototype.stop,stopManager=SceneManager.stop;
    Scene_Map.prototype.stop=function(){discardFormation();stopMap.apply(this,arguments);};
    SceneManager.stop=function(){discardFormation();stopManager.apply(this,arguments);};
    var menuEnabled=Scene_Map.prototype.isMenuEnabled;
    Scene_Map.prototype.isMenuEnabled=function(){return !$gameTemp._arenaEncounterContacts&&menuEnabled.apply(this,arguments);};
    var eventStart=Game_Event.prototype.start;
    Game_Event.prototype.start=function(){var v=spec(this);return v?queue(v.id,contactActor?'player':'enemy'):eventStart.apply(this,arguments);};
    var playerEvent=Game_Player.prototype.startMapEvent;
    Game_Player.prototype.startMapEvent=function(){var previous=contactActor;contactActor=true;try{return playerEvent.apply(this,arguments);}finally{contactActor=previous;}};
    var canMove=Game_Player.prototype.canMove;
    Game_Player.prototype.canMove=function(){return !unfocused&&!$gameTemp._arenaEncounterContacts&&canMove.apply(this,arguments);};
    var transfer=Game_Player.prototype.performTransfer;
    Game_Player.prototype.performTransfer=function(){
        if(this.isTransferring())discardFormation();
        if(config() && this.isTransferring() && $gameMap.mapId()===config().mapId && this._newMapId!==config().mapId)ArenaEncounters.onExit(config().areaId);
        transfer.apply(this,arguments);
    };
    var move=Game_Event.prototype.updateSelfMovement;
    Game_Event.prototype.updateSelfMovement=function(){
        var v=spec(this);if(!v)return move.apply(this,arguments);
        if(this._erased || !this.page() || this._locked || this.isMoving() || busy() || $gameMap.isEventRunning())return;
        if(pursue(this,v))return;
        if(!this.isNearTheScreen())return;
        this._arenaPatrolTick=(this._arenaPatrolTick||0)+1;
        if(this._arenaPatrolTick%v.interval!==0)return;
        var dirs=MVEncounterRules.directions(this._arenaPatrolTick/v.interval);
        for(var i=0;i<dirs.length;i++){
            var d=dirs[i],x=$gameMap.roundXWithDirection(this.x,d),y=$gameMap.roundYWithDirection(this.y,d);
            if(MVEncounterRules.within(x,y,v.origin,v.radius) && v.regions.indexOf($gameMap.regionId(x,y))>=0 && this.canPass(this.x,this.y,d)){this.moveStraight(d);break;}
            // Native blocked event contact must still trigger when facing player.
            if(x===$gamePlayer.x&&y===$gamePlayer.y&&MVEncounterRules.within(x,y,v.origin,v.radius)&&v.regions.indexOf($gameMap.regionId(x,y))>=0&&this.isMapPassable(this.x,this.y,d)){this.moveStraight(d);break;}
        }
    };
    var pass=Game_Event.prototype.isMapPassable;
    var animationWait=Game_Event.prototype.animationWait;
    Game_Event.prototype.animationWait=function(){var v=spec(this);return v?config().mapVisuals[String(v.enemyId)].animationWait:animationWait.apply(this,arguments);};
    Game_Event.prototype.isMapPassable=function(x,y,d){var v=spec(this);if(v){var nx=$gameMap.roundXWithDirection(x,d),ny=$gameMap.roundYWithDirection(y,d),p=pursuit(v),roaming=!p.fixed&&(this._arenaPursuitMode==='chase'||this._arenaPursuitMode==='return');if((!roaming&&!MVEncounterRules.within(nx,ny,v.origin,v.radius))||v.regions.indexOf($gameMap.regionId(nx,ny))<0)return false;}return pass.apply(this,arguments);};
    // Native character sheets: actual movement patterns and four authored directions.
    // Combat atlases/timelines are exclusively for battle, never map locomotion.
    var frame=Sprite_Character.prototype.updateFrame,position=Sprite_Character.prototype.updatePosition;
    function visual(s){return s._character instanceof Game_Event&&spec(s._character);}
    var visibility=Sprite_Character.prototype.updateVisibility;
    Sprite_Character.prototype.updateVisibility=function(){visibility.apply(this,arguments);if(visual(this)&&this._character._erased)this.visible=false;};
    Sprite_Character.prototype.updateFrame=function(){frame.apply(this,arguments);var v=visual(this);if(v)this.scale.set(v.scale,v.scale);};
    Sprite_Character.prototype.updatePosition=function(){position.apply(this,arguments);var v=visual(this);if(v){var p=config().mapVisuals[String(v.enemyId)],g=p.groundByDirection&&p.groundByDirection[String(this._character.direction())];if(g!==undefined)this.y+=(p.ground-g)*v.scale;}};
    var commands=Window_TitleCommand.prototype.makeCommandList;
    Window_TitleCommand.prototype.makeCommandList=function(){commands.apply(this,arguments);this.addCommand('Encontros técnicos','arenaEncounters');};
    var create=Scene_Title.prototype.createCommandWindow;
    Scene_Title.prototype.createCommandWindow=function(){create.apply(this,arguments);this._commandWindow.setHandler('arenaEncounters',ArenaEncounters.startLab);};
    var menu=Window_MenuCommand.prototype.addOriginalCommands;
    Window_MenuCommand.prototype.addOriginalCommands=function(){menu.apply(this,arguments);if(config()&&$gameMap.mapId()===config().mapId&&$gameSystem._arenaEncounterTechnical)this.addCommand('Teste: concluir área','arenaCompleteArea');};
    var menuCreate=Scene_Menu.prototype.createCommandWindow;
    Scene_Menu.prototype.createCommandWindow=function(){menuCreate.apply(this,arguments);this._commandWindow.setHandler('arenaCompleteArea',function(){ArenaEncounters.completeArea();SceneManager.pop();$gameMessage.add('Somente cenário técnico: área concluída.\nSaia para testar o respawn.\nMQ01 não foi alterada.');});};
})();
