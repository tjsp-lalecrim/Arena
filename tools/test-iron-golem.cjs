// Reuses the existing Snow Wolf pilot cases, native battle controls and canvas recorder.
// Only the new specimen and the shared-room routing are exercised; never personal profiles.
const fs=require('fs'),path=require('path'),cp=require('child_process'),assert=require('assert/strict');
const {chromium}=require('playwright'),video=require('./battle-video.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/iron-golem-v01');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const old=file=>JSON.parse(cp.execFileSync('git',['show','a537884:'+file],{cwd:root,encoding:'utf8',maxBuffer:30e6}));
const config=read('data/ArenaIronGolem.json'),id=config.encounters.entries[0].id;
for(const name of ['ArenaCampaign','ArenaQuests','ArenaFangCells','ArenaRecovery','ArenaGhost','ArenaSnowWolf','ArenaIceGolem','ArenaWarrior','ArenaWraith','ArenaZombie','ArenaTroll','Map008','Map009','Map010','Map011','Map012','Map013','Map015','Map016','Map017','Map018','Items','Skills','Weapons','Armors'])assert.deepEqual(read('data/'+name+'.json'),old('data/'+name+'.json'),name+' preserved');
for(const name of ['Enemies','Troops']){const prior=old('data/'+name+'.json'),now=read('data/'+name+'.json');assert.deepEqual(now.slice(0,prior.length),prior);assert.equal(now.length,prior.length+1);}
for(const name of ['ArenaBattle','ArenaBattleMotion','ArenaLoot']){const now=read('data/'+name+'.json');delete now.enemies[18];assert.deepEqual(now,old('data/'+name+'.json'));}
assert.equal(config.campaign,null);assert.deepEqual(read('data/Enemies.json')[18].traits,[{code:22,dataId:0,value:.9}]);
const generated=['ArenaIronGolem','ArenaTroll','ArenaZombie','ArenaWraith','ArenaWarrior','ArenaIceGolem','ArenaSnowWolf','ArenaBattle','ArenaBattleMotion','ArenaLoot','Enemies','Troops','ArenaCampaign','ArenaFangCells','Map013','Map017','Map016','ArenaM02DungeonObjects'];
const frozen=generated.map(name=>read('data/'+name+'.json'));
cp.execFileSync(process.execPath,['tools/build-rihad-arrival.cjs'],{cwd:root});
generated.forEach((name,i)=>assert.deepEqual(read('data/'+name+'.json'),frozen[i],name+' reconstruction'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1100,height:850}}),page=await context.newPage();
  const errors=[],missing=[],checks=[];page.setDefaultTimeout(30000);
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
  const controls=require('./battle-test-controls.cjs')(page);
  const title=()=>page.waitForFunction(()=>window.ArenaIronGolem&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  const ready=()=>page.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._sceneStarted&&$gameMap.mapId()===16&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&$gamePlayer.canMove()&&ImageManager.isReady());
  async function start(){
   await page.goto('http://127.0.0.1:8774/');await title();
   await page.evaluate(()=>{const w=SceneManager._scene._commandWindow;w.selectSymbol('arenaDebugHub');w.processOk();});
   await page.waitForFunction(()=>SceneManager._scene._categories?.active);
   await page.evaluate(()=>{const w=SceneManager._scene._categories;w.selectSymbol('combat');w.processOk();});
   await page.waitForFunction(()=>SceneManager._scene._entries.active);
   await page.evaluate(()=>{const w=SceneManager._scene._entries;w.selectSymbol('arenaIronGolem');w.processOk();});await ready();
  }
  const core=()=>page.evaluate(()=>({mq1:ArenaQuests.snapshot('MQ01'),mq2:ArenaQuests.snapshot('MQ02'),exp:$gameActors.actor(1).currentExp(),gold:$gameParty.gold(),items:$gameParty._items,attributes:ArenaAttributes.snapshot(),loot:ArenaLoot.snapshot(),enemies:ArenaPersistence.snapshot().enemies}));
  async function contact(){
   await page.evaluate(()=>$gameMap.event(1)._locked=true);
   for(let i=0;i<60;i++){
    const d=await page.evaluate(()=>SceneManager._scene instanceof Scene_Battle?-1:$gamePlayer.findDirectionTo($gameMap.event(1).x,$gameMap.event(1).y));if(d===-1)break;
    if(d)await page.keyboard.press({2:'ArrowDown',4:'ArrowLeft',6:'ArrowRight',8:'ArrowUp'}[d],{delay:90});await page.waitForTimeout(100);
   }
   await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive());assert.equal(await controls.ready(),'actor');
  }
  await start();assert(await page.evaluate(()=>ArenaIronGolem.active()&&!ArenaGhost.active()&&!ArenaSnowWolf.active()&&!ArenaIceGolem.active()&&!ArenaWarrior.active()&&!ArenaWraith.active()&&!ArenaZombie.active()&&!ArenaTroll.active()&&ArenaContinuation.labActive()));
  assert.equal(await page.evaluate(()=>DataManager.saveGame(19)),false);assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),[]);
  assert.equal(await page.evaluate(()=>ArenaEncounters.currentConfiguration().config.entries.length),1);
  assert.equal(await page.evaluate(()=>ArenaEncounters.currentConfiguration().config.entries[0].enemyId),18);
  checks.push('Native hub and clean Chrome boot; one Iron Golem in existing RAM Map016, normal saves blocked, no MQ03/campaign placement');const initial=await core();
  await page.evaluate(()=>{
   window.ironTrace={directions:{},steps:[],motions:{},damage:[],uses:[]};
   const update=Game_Event.prototype.update;Game_Event.prototype.update=function(){update.apply(this,arguments);if(ArenaIronGolem.active()&&this.eventId()===1&&this.isMoving()){const d=this.direction();ironTrace.directions[d]=ironTrace.directions[d]||[];if(!ironTrace.directions[d].includes(this.pattern()))ironTrace.directions[d].push(this.pattern());ironTrace.steps.push({x:this.x,y:this.y,d,pattern:this.pattern()});}};
   const motion=Sprite_Enemy.prototype.update;Sprite_Enemy.prototype.update=function(){motion.apply(this,arguments);const s=this._arenaMotionSample;if(this._battler&&this._battler.enemyId()===18&&s){ironTrace.motions[s.key]=ironTrace.motions[s.key]||[];if(!ironTrace.motions[s.key].includes(s.index))ironTrace.motions[s.key].push(s.index);}};
   const damage=Game_Action.prototype.executeDamage;Game_Action.prototype.executeDamage=function(target,value){ironTrace.damage.push({actor:target.isActor(),value});return damage.apply(this,arguments);};
   const use=Game_Battler.prototype.useItem;Game_Battler.prototype.useItem=function(item){if(this.isActor())ironTrace.uses.push(item.id);return use.apply(this,arguments);};$gameMap.event(1)._locked=true;
  });
  await video.start(page);
  for(const direction of [2,4,6,8]){
   await page.evaluate(d=>{const e=$gameMap.event(1),dx=d===4?-1:d===6?1:0,dy=d===8?-1:d===2?1:0;e.locate(9-2*dx,6-2*dy+(dx?1:0));e.setDirection(d);},direction);
   for(let step=0;step<4;step++){assert(await page.evaluate(d=>{const e=$gameMap.event(1);e.moveStraight(d);return e.isMovementSucceeded();},direction));await page.waitForFunction(()=>!$gameMap.event(1).isMoving());}
   await page.locator('#GameCanvas').screenshot({path:path.join(out,'direcao-'+direction+'.png')});
  }
  const directions=await page.evaluate(()=>ironTrace.directions);for(const d of [2,4,6,8])assert.deepEqual(directions[d].slice().sort(),[0,1,2]);
  const collision=await page.evaluate(()=>{const e=$gameMap.event(1);e.locate(9,6);return{eastOutside:e.canPass(12,6,6),westOutside:e.canPass(6,6,4),northOutside:e.canPass(9,3,8),southOutside:e.canPass(9,9,2),wall:e.canPass(2,2,8)};});assert(Object.values(collision).every(v=>!v));
  await page.evaluate(()=>$gameMap.event(1)._locked=false);await page.waitForTimeout(3000);await page.evaluate(()=>$gameMap.event(1)._locked=true);await page.locator('#GameCanvas').screenshot({path:path.join(out,'deslocamento.png')});
  assert(await page.evaluate(()=>ArenaContinuation.memorySave()));const position=await page.evaluate(()=>[$gameMap.event(1).x,$gameMap.event(1).y]);
  await page.evaluate(()=>$gameMap.event(1).locate(9,6));assert(await page.evaluate(()=>ArenaContinuation.memoryLoad()));await page.evaluate(()=>SceneManager.goto(Scene_Map));await ready();assert.deepEqual(await page.evaluate(()=>[$gameMap.event(1).x,$gameMap.event(1).y]),position);
  checks.push('All three patterns in four native directions; native articulated iron movement and existing floor/range/wall collisions; RAM checkpoint restores specimen');
  await contact();assert.equal(await page.evaluate(id=>ArenaEncounters.start(id),id),false);assert.equal(await page.evaluate(()=>$gameTroop.members()[0].enemyId()),18);
  assert.deepEqual(await page.evaluate(()=>{const e=$gameTroop.members()[0];return[1,2,3,4].map(id=>e.elementRate(id));}),[1,1,1,1]);
  await page.evaluate(()=>Math.random=()=>.5);await page.waitForTimeout(1800);await page.locator('#GameCanvas').screenshot({path:path.join(out,'combate.png')});
  const vigor=await page.evaluate(()=>ArenaResources.snapshot().vigor.current);
  assert.equal(await controls.choose('guard'),'actor');assert.equal(await controls.choose('attack'),'actor');let result=await controls.choose('skill',6),extra=0;
  while(result==='actor'&&extra++<6)result=await controls.choose('attack');assert.equal(result,'map');await ready();
  await page.waitForFunction(()=>SceneManager._scene._fadeDuration===0);await page.waitForTimeout(500);
  await video.stop(page,path.join(out,'deslocamento-combate-normal.webm'));
  const trace=await page.evaluate(()=>ironTrace),victory=await core();assert(victory.enemies[id].defeated);assert(await page.evaluate(()=>$gameMap.event(1)._erased));
  for(const key of ['mq1','mq2','exp','gold','items','attributes'])assert.deepEqual(victory[key],initial[key]);assert.equal(Object.keys(victory.loot.receipts).length,1);
  assert.equal(vigor-await page.evaluate(()=>ArenaResources.snapshot().vigor.current),12);assert.equal(trace.uses.filter(n=>n===6).length,1);
  for(const key of ['idle','strike','hurt','defeat'])assert.deepEqual(trace.motions[key].slice().sort(),[0,1,2,3]);assert.equal(trace.damage.filter(d=>!d.actor).length,trace.uses.filter(n=>n!==2).length);
  await page.evaluate(()=>{BattleManager.gainRewards();BattleManager.processVictory();});assert.deepEqual(await core(),victory);
  assert(await page.evaluate(()=>ArenaContinuation.memorySave()));await page.evaluate(()=>$gameMap.event(1)._erased=false);assert(await page.evaluate(()=>ArenaContinuation.memoryLoad()));await page.evaluate(()=>SceneManager.goto(Scene_Map));await ready();assert.deepEqual(await core(),victory);assert(await page.evaluate(()=>$gameMap.event(1)._erased));
  checks.push('Single contact/transition, four complete battle motions, physical damage and Vigor12 exactly once, victory/return and one empty receipt, no duplicated rewards after RAM load; no original Mithril threshold, spell resistance or shock recovery applied');
  await page.evaluate(()=>ArenaContinuation.leaveLab());await title();
  for(const [api,enemyId] of [['ArenaGhost',11],['ArenaSnowWolf',12],['ArenaIceGolem',13],['ArenaWarrior',14],['ArenaWraith',15],['ArenaZombie',16],['ArenaTroll',17]]){
   await page.evaluate(api=>window[api].start(),api);await ready();assert.equal(await page.evaluate(()=>ArenaEncounters.currentConfiguration().config.entries[0].enemyId),enemyId);assert(!(await page.evaluate(()=>ArenaIronGolem.active())));await page.evaluate(()=>ArenaContinuation.leaveLab());await title();
  }
  assert.equal(await page.evaluate(()=>new Game_Enemy(11,0,0).exp()),100);assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),[]);
  await start();await contact();await page.evaluate(()=>{Math.random=()=>.5;$gameActors.actor(1).setHp(1);});assert.equal(await controls.choose('guard'),'gameover');
  checks.push('Separate1HP fixture keeps native game over; Ghost, Snow Wolf, Ice Golem, Warrior, Wraith, Zombie and Troll RAM routing preserved, campaign Ghost EXP100 restored, no personal storage accessed');
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  const player=await browser.newPage();await player.route('**/data/ArenaDebugHub.json',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({...read('data/ArenaDebugHub.json'),enabled:false})}));await player.goto('http://127.0.0.1:8774/');await player.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());assert.deepEqual(await player.evaluate(()=>SceneManager._scene._commandWindow._list.map(c=>c.symbol)),['newGame','continue','options']);await player.close();checks.push('Explicit player profile hides the debug hub and all asset laboratories');
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({date:'2026-12-01',base:'a537884',browser:await browser.version(),checks,directions,collision,trace,errors,missing,recording:'Native canvas30fps, normal engine speed. Native direction demonstration, natural patrol, keyboard contact and standard battle actions with RNG0.5; no reduced enemy HP or accelerated animations. Defeat validated separately at1actorHP.',pending:['Visual evaluation postponed','Weapon threshold, spell resistance/shock recovery, campaign parameters and rewards await MQ03 configuration','No map distribution or functional MQ03 implemented; M02 remains open']},null,2)+'\n');console.log('PASS Iron Golem',checks.length,'groups');await context.close();
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
