// Shared patrol delta in a clean Chrome context. Positions are controlled only
// inside this disposable session; native passability/contact/rewards are retained.
const fs=require('fs'),assert=require('assert/strict'),cp=require('child_process'),{chromium}=require('playwright');
const out=process.env.ARENA_EVIDENCE_DIR||'doc/evidencias/perseguicao-v01';fs.mkdirSync(out,{recursive:true});
const rules=require('../js/plugins/MV_EncounterRules.js'),options={detect:5,abandon:10};
assert.equal(rules.pursuitMode('patrol',5,true,true,options),'chase');
assert.equal(rules.pursuitMode('patrol',6,true,true,options),'patrol');
assert.equal(rules.pursuitMode('patrol',3,false,true,options),'patrol');
for(const d of [6,7,8,9])assert.equal(rules.pursuitMode('chase',d,false,false,options),'chase');
assert.equal(rules.pursuitMode('chase',10,true,false,options),'return');
assert.equal(rules.pursuitMode('return',1,true,false,options),'return');
assert.equal(rules.pursuitMode('return',1,true,true,options),'patrol');
let continuation,iterations=0,result;do{result=rules.route(0,0,(x,y)=>x===120&&y===0,(x,y,d)=>d===6&&x<120,16,continuation);assert(result.nodes<=16);continuation=result.continuation;iterations++;}while(continuation);assert.equal(result.direction,6);assert(iterations>1);
for(const name of ['ArenaCampaign','ArenaStonekeepWhole','ArenaEncounters','Enemies','Troops','Items','ArenaLoot','ArenaRecovery','Map024','ArenaBattle'])assert.deepEqual(JSON.parse(fs.readFileSync('data/'+name+'.json')),JSON.parse(cp.execFileSync('git',['show','eea5eb4:data/'+name+'.json'],{maxBuffer:60e6})),name);
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
const ctx=await b.newContext({viewport:{width:1100,height:850}}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8774/');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
await p.evaluate(()=>ArenaRihad.preview());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&$gameMap.mapId()===9&&$gamePlayer.canMove());
await p.evaluate(()=>{$gamePlayer.reserveTransfer(10,3,9,6,0);});await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&$gameMap.mapId()===10&&$gamePlayer.canMove()&&!$gamePlayer.isTransferring()&&!$gameTemp._arenaNarrativeFence&&!$gameMap.isEventRunning()&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging());
const checks=await p.evaluate(()=>{
const entries=ArenaEncounters.currentConfiguration().config.entries,e=$gameMap.event(2),v=entries[0],results={};entries.forEach(v=>$gameMap.event(v.eventId)._locked=true);e._locked=false;results.busy={lock:$gameTemp._arenaEncounterLock,fence:$gameTemp._arenaNarrativeFence,running:$gameMap.isEventRunning(),scene:SceneManager.isCurrentSceneStarted(),changing:SceneManager.isSceneChanging(),locked:e._locked,route:e._moveRouteForcing};
function settle(c){while(c.isMoving())c.updateMove();}
function place(x,y,px,py,mode){settle(e);e.locate(x,y);$gamePlayer.locate(px,py);$gamePlayer.center(px,py);e._arenaPursuitMode=mode;e._arenaPursuitNext=0;}
function tick(){Graphics.frameCount+=12;e.updateSelfMovement();settle(e);return e._arenaPursuitMode;}
place(10,5,16,5,'patrol');results.outside=tick();
place(10,5,15,5,'patrol');results.detect=tick();results.detectStep=[e.x,e.y];
place(10,5,19,5,'chase');results.hysteresis=tick();
place(10,5,20,5,'chase');results.abandon=tick();
place(12,5,14,7,'patrol');results.corner=tick();
place(16,5,3,9,'chase');results.returnPath=[];for(let i=0;i<80;i++){tick();results.returnPath.push([e.x,e.y,e._arenaPursuitMode]);if(e._arenaPursuitMode==='patrol')break;}
place(12,5,15,8,'chase');results.detour=[];for(let i=0;i<3;i++){tick();results.detour.push([e.x,e.y,$gameMap.regionId(e.x,e.y)]);}
place(10,5,15,5,'patrol');$gameMessage.add('Pausa de verificação');results.pause=tick();$gameMessage.clear();
place(10,5,15,5,'patrol');$arenaPursuit.species['1'].enabled=false;results.disabled=tick();$arenaPursuit.species['1'].enabled=true;
place(10,5,15,5,'chase');$gameTemp._arenaNarrativeFence={until:Date.now()+180};results.fence=tick();$gameTemp._arenaNarrativeFence=null;
place(10,5,15,5,'patrol');$gamePlayer.reserveTransfer(9,345,6,2,0);results.transfer=tick();$gamePlayer.clearTransferInfo();
place(10,5,19,5,'chase');ArenaEncounters.sync();results.resumeHysteresis=tick();
results.options=ArenaEncounters.pursuitOptions(v.id);return results;
});
assert.equal(checks.outside,'patrol');assert.equal(checks.detect,'chase');assert.deepEqual(checks.detectStep,[11,5]);assert.equal(checks.hysteresis,'chase');assert.equal(checks.abandon,'return');assert.equal(checks.corner,'patrol');assert.equal(checks.returnPath.at(-1)[2],'patrol');assert(checks.returnPath.length>1);assert(checks.detour.every(s=>s[2]===4));assert.equal(checks.pause,'patrol');assert.equal(checks.disabled,'patrol');assert.equal(checks.fence,'chase');assert.equal(checks.transfer,'patrol');assert.equal(checks.resumeHysteresis,'chase');
console.log('PASS stage: thresholds');
// Real autonomous chase/return, no manual movement loop.
await p.evaluate(()=>{const e=$gameMap.event(2);e.locate(10,5);e._arenaPursuitMode='patrol';e._arenaPursuitNext=0;$gamePlayer.locate(15,5);$gamePlayer.center(15,5);});
await p.waitForFunction(()=>$gameMap.event(2)._arenaPursuitMode==='chase'&&$gameMap.event(2).x>=11);await p.locator('#GameCanvas').screenshot({path:out+'/perseguicao.png'});
await p.evaluate(()=>$gamePlayer.locate(3,9));await p.waitForFunction(()=>$gameMap.event(2)._arenaPursuitMode==='patrol');
await p.keyboard.press('Escape',{delay:80});await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Menu);const menuBefore=await p.evaluate(()=>$gameMap.event(2).x+','+$gameMap.event(2).y);await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>$gameMap.event(2).x+','+$gameMap.event(2).y),menuBefore);await p.keyboard.press('Escape',{delay:80});await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&$gamePlayer.canMove());
console.log('PASS stage: autonomous');
// Single native contact shares the same deferred transition lock. Groups have their own focal regression.
await p.evaluate(()=>{for(const id of [2,3]){const e=$gameMap.event(id);while(e.isMoving())e.updateMove();e._locked=true;}const a=$gameMap.event(2),b=$gameMap.event(3);a.locate(10,5);b.locate(12,5);$gamePlayer.locate(11,5);$gamePlayer.center(11,5);a._locked=false;b._locked=true;a._arenaPursuitMode='chase';b._arenaPursuitMode='chase';a.moveStraight(6);});
await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&!SceneManager.isSceneChanging());assert.equal(await p.evaluate(()=>$gameTroop.members().length),1);await require('./battle-test-controls.cjs')(p).ready();const id=await p.evaluate(()=>$gameTemp._arenaEncounterLock.id);assert.equal(await p.evaluate(id=>ArenaEncounters.start(id),id),false);
await p.evaluate(()=>{ArenaEncounters.currentConfiguration().config.entries.forEach(v=>$gameMap.event(v.eventId)._locked=true);$gameTroop.members().forEach(e=>e.gainHp(-e.hp));BattleManager.processVictory();});await p.waitForTimeout(350);console.log('Victory state',await p.evaluate(()=>({scene:SceneManager._scene.constructor.name,phase:BattleManager._phase,troop:$gameTroop.isAllDead(),party:$gameParty.isAllDead(),message:$gameMessage.allText(),lock:$gameTemp._arenaEncounterLock})));await require('./battle-test-controls.cjs')(p).ready();await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&$gamePlayer.canMove());
console.log('PASS stage: victory');
const rewards=await p.evaluate(()=>{BattleManager.gainRewards();const before=JSON.stringify({loot:ArenaLoot.snapshot(),exp:$gameActors.actor(1).currentExp()});BattleManager.gainRewards();return{before,after:JSON.stringify({loot:ArenaLoot.snapshot(),exp:$gameActors.actor(1).currentExp()}),defeated:ArenaPersistence.snapshot().enemies[$arenaCampaign.areas.find(a=>a.id==='rihad.outskirts').encounters.entries[0].id].defeated};});assert.equal(rewards.before,rewards.after);assert(rewards.defeated);
// Native objects serialized in the disposable RAM fixture, then restored outside
// its session to exercise the ordinary storage path. No personal data.
await p.evaluate(()=>{const e=$gameMap.event(3);while(e.isMoving())e.updateMove();e.locate(20,11);e._arenaPursuitMode='return';});
const native=await p.evaluate(()=>JsonEx.stringify({system:$gameSystem,screen:$gameScreen,timer:$gameTimer,switches:$gameSwitches,variables:$gameVariables,selfSwitches:$gameSelfSwitches,actors:$gameActors,party:$gameParty,map:$gameMap,player:$gamePlayer}));

console.log('PASS stage: serialization');
// RAM checkpoint covers normal serializer/extractor without changing lab policy.
await p.evaluate(()=>{if(!ArenaContinuation.memorySave())throw Error('RAM store');});assert.equal(await p.evaluate(()=>ArenaContinuation.memoryLoad()),true);await p.evaluate(()=>SceneManager.goto(Scene_Map));await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&$gameMap.mapId()===10&&$gamePlayer.canMove());assert.equal(await p.evaluate(id=>ArenaPersistence.snapshot().enemies[id].defeated,id),true);assert.equal(await p.evaluate(id=>ArenaEncounters.start(id),id),false);
console.log('PASS stage: RAM');
// Leave RAM before exercising ordinary storage, on this disposable origin only.
await p.evaluate(()=>ArenaContinuation.leaveLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
await p.evaluate(raw=>{DataManager.extractSaveContents(JsonEx.parse(raw));SceneManager.goto(Scene_Map);},native);await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&$gameMap.mapId()===10&&$gamePlayer.canMove());
assert.equal(await p.evaluate(()=>{$gameSystem.onBeforeSave();return DataManager.saveGame(19);}),true);
await p.reload();await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());assert.equal(await p.evaluate(()=>DataManager.loadGame(19)),true);await p.evaluate(()=>{$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&$gameMap.mapId()===10&&$gamePlayer.canMove());
assert.equal(await p.evaluate(id=>ArenaPersistence.snapshot().enemies[id].defeated,id),true);assert.equal(await p.evaluate(id=>ArenaEncounters.start(id),id),false);
console.log('PASS stage: native storage');
assert.equal(await p.evaluate(()=>$gameMap.event(3)._arenaPursuitMode),'return');
// Door LOS and path blocking on real Imperial Dungeon pages/tiles.
await p.evaluate(()=>SceneManager.goto(Scene_Title));await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());await p.evaluate(()=>ArenaDungeon.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&$gameMap.mapId()===8&&$gamePlayer.canMove()&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&!$gameMap.isEventRunning()&&!$gameTemp._arenaNarrativeFence);
const doors=await p.evaluate(()=>{const cfg=ArenaDungeon.doorConfiguration(),entries=ArenaEncounters.currentConfiguration().config.entries;entries.forEach(v=>$gameMap.event(v.eventId)._locked=true);const v=entries[0],e=$gameMap.event(v.eventId),original={origin:v.origin,radius:v.radius,regions:v.regions};let found;
for(const d of cfg.doors){const x=d.center[0],y=d.center[1],east=d.axis==='east-west',a=east?[x-2,y]:[x,y-2],b=east?[x+2,y]:[x,y+2];if([a,b].every(p=>[3,4,5].includes($gameMap.regionId(p[0],p[1])))){found={d,a,b};break;}}if(!found)throw Error('No door with accessible sides');
const {d,a,b}=found;v.origin=a;v.radius=20;v.regions=[3,4,5];e._locked=false;const checks=[];
for(const open of [false,true]){d.eventIds.forEach(id=>$gameSelfSwitches.setValue([8,id,'A'],open));$gameMap.refresh();e.locate(a[0],a[1]);$gamePlayer.locate(b[0],b[1]);e._arenaPursuitMode='patrol';e._arenaPursuitNext=0;Graphics.frameCount+=12;e.updateSelfMovement();checks.push({open,mode:e._arenaPursuitMode});while(e.isMoving())e.updateMove();}
Object.assign(v,original);return{door:d.id,a,b,checks};});console.log('Door',doors);assert.equal(doors.checks[0].mode,'patrol');assert.equal(doors.checks[1].mode,'chase');
// Existing civilian routes still delegate to native custom movement.
await p.evaluate(()=>SceneManager.goto(Scene_Title));await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());assert.equal(await p.evaluate(()=>ArenaArchitectureLab.startWinterhold()),true);await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&$gameMap.mapId()===24&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&$gamePlayer.canMove());
await p.evaluate(()=>{$gamePlayer.locate(12,21);$gamePlayer.center(12,21);});
const civilians=await p.evaluate(()=>new Promise(resolve=>{const actors=$dataMap.arenaArchitecture.npcPreview.actors,start=Graphics.frameCount,seen={};actors.forEach(a=>seen[a.id]=new Set());function sample(){for(const a of actors){const e=$gameMap.event(a.eventId);seen[a.id].add([e.x,e.y].join());if(e._arenaPursuitMode)throw Error('Civilian adopted enemy state');}if(Graphics.frameCount-start<480)return requestAnimationFrame(sample);resolve(actors.map(a=>({id:a.id,positions:[...seen[a.id]],expected:a.positions})));}sample();}));
console.log('Civilian routes',civilians.map(a=>({id:a.id,positions:a.positions})));assert(civilians.every(a=>a.positions.length>1&&a.positions.every(p=>a.expected.some(v=>v.join()===p))));
assert.deepEqual(errors,[]);fs.writeFileSync(out+'/resultado.json',JSON.stringify({browser:await b.version(),metric:'manhattan',checks,doors,civilians,rewards,pureIncrementalSearchIterations:iterations,errors,coverage:['Clean real Chrome boot; data contracts and existing campaign data unchanged','5/6 detection boundary,9/10 hysteresis, conservative corner LOS','Native autonomous chase and walking return; obstacle detour and conversation pause','Single native contact: one battle and reward receipt; defeated enemy absent after RAM serialization/load','Native Imperial door pages: no detection closed, detection open','Menu/fence/transfer pause; surviving enemy retains return mode after RAM and normal save/reload','Three Winterhold civilians move on authored native routes without enemy behaviour state'],limits:'Controlled isolated encounter positions and one controlled native victory; not a balance or full campaign evaluation. NPC native-motion evidence reused from winterhold-npcs-v01.'},null,2)+'\n');await ctx.close();console.log('PASS pursuit focal Chrome and pure contracts');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
