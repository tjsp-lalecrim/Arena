// Six improvements in the same normal campaign session, not six laboratory fixtures.
// Preparation: accelerated native walking, controlled level/gear, one forced loot roll/
// victory and positions at the door/Gate/inn. Continuation uses the real MQ01 APIs.
// No personal profile or saves.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(root,process.env.ARENA_EVIDENCE_DIR||'doc/evidencias/qualidade-integrada-v01');
const url=process.env.ARENA_URL||'http://127.0.0.1:8774/',base='c8abc67c0b3e5cfb34132f98ce966901d66935ea';
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const prior=f=>cp.execFileSync('git',['show',base+':'+f],{cwd:root,encoding:'utf8',maxBuffer:30e6});
const registry=t=>JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']')+1));
const plugins=registry(fs.readFileSync(path.join(root,'js/plugins.js'),'utf8')),old=registry(prior('js/plugins.js'));
assert.equal(new Set(plugins.map(p=>p.name)).size,plugins.length);
assert.deepEqual(plugins.filter(p=>p.name!=='Arena_QuestNotices'),old);
assert.equal(plugins.filter(p=>p.name==='Arena_QuestNotices'&&p.status).length,1);
assert(plugins.findIndex(p=>p.name==='Arena_QuestJournal')<plugins.findIndex(p=>p.name==='Arena_QuestNotices'));
assert(plugins.findIndex(p=>p.name==='Arena_QuestNotices')<plugins.findIndex(p=>p.name==='Arena_Recovery'));
assert.equal(cp.execFileSync('git',['diff',base,'--name-only','--','data','js/rpg_core.js','js/rpg_objects.js'],{cwd:root,encoding:'utf8'}).trim(),'');
assert.deepEqual(read('data/ArenaPursuit.json').contactGrouping,{enabled:true,formationMs:200,exclusiveIds:[],radiusTiles:4});

(async()=>{
 fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({channel:'chrome',headless:true});let p;
 const errors=[],checks=[],observed={};
 try{
  const context=await b.newContext({viewport:{width:1100,height:850}});p=await context.newPage();p.setDefaultTimeout(25000);
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  const key=async k=>{if(await p.evaluate(()=>window.Scene_ArenaNarrative&&SceneManager._scene instanceof Scene_ArenaNarrative))await p.waitForFunction(()=>!SceneManager._scene._awaitNeutral&&Date.now()>=SceneManager._scene._readyAt);await p.keyboard.press(k,{delay:70});await p.waitForTimeout(110);};
  const ready=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&$gamePlayer.canMove()&&!$gameMap.isEventRunning()&&!$gameMessage.isBusy());
  const shot=n=>p.locator('#GameCanvas').screenshot({path:path.join(out,n+'.png')});
  const notice=k=>p.waitForFunction(k=>{const n=ArenaQuestNotices.inspect();return n.current?.key===k&&n.sprite?.opacity===255;},k);
  async function drain(){for(let i=0;i<80&&await p.evaluate(()=>$gameMessage.isBusy()||$gameMap.isEventRunning());i++){await p.evaluate(()=>{const w=SceneManager._scene._messageWindow;if(w?._textState)w._showFast=true;});await key('Enter');}await ready();}
  const state=()=>p.evaluate(()=>({quests:ArenaPersistence.snapshot().quests,items:$gameParty._items,weapons:$gameParty._weapons,armors:$gameParty._armors,equips:$gameActors.actor(1).equips().map(i=>i?.id||null),resources:ArenaResources.snapshot(),attributes:ArenaAttributes.snapshot(),loot:ArenaLoot.snapshot(),enemies:ArenaPersistence.snapshot().enemies,ria:ArenaRiaVision.state()}));
  async function reload(){await p.evaluate(()=>{$gameSystem.onBeforeSave();if(!DataManager.saveGame(29)||!DataManager.loadGame(29))throw Error('isolated normal save/load refused');$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await ready();}
  async function toMap(){for(let i=0;i<8;i++){if(await p.evaluate(()=>SceneManager._scene instanceof Scene_Map))break;await key('Escape');}await ready();}
  async function menu(symbol){await key('Escape');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Menu&&SceneManager._scene.isActive()&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&SceneManager._scene._commandWindow.isOpenAndActive()&&Input._latestButton===null);await p.evaluate(s=>SceneManager._scene._commandWindow.selectSymbol(s),symbol);await p.waitForTimeout(180);await key('Enter');if(await p.evaluate(()=>SceneManager._scene instanceof Scene_Menu&&SceneManager._scene._statusWindow.active))await key('Enter');}
  async function walk(goal){return p.evaluate(goal=>{
   const start=[$gamePlayer.x,$gamePlayer.y],queue=[start],seen=new Map([[start.join(),null]]);
   for(let i=0;i<queue.length&&!seen.has(goal.join());i++){const[x,y]=queue[i];for(const d of[2,4,6,8]){const nx=$gameMap.roundXWithDirection(x,d),ny=$gameMap.roundYWithDirection(y,d),k=[nx,ny].join();if(!seen.has(k)&&$gameMap.isValid(nx,ny)&&$gamePlayer.canPass(x,y,d)){seen.set(k,{prev:[x,y].join(),d});queue.push([nx,ny]);}}}
   if(!seen.has(goal.join()))throw Error('No native path '+goal);const steps=[];for(let k=goal.join();seen.get(k);k=seen.get(k).prev)steps.push(seen.get(k).d);
   for(const d of steps.reverse()){$gamePlayer.moveStraight(d);while($gamePlayer.isMoving())$gamePlayer.updateMove();}$gamePlayer.center(...goal);return steps.length;
  },goal);}
  await p.goto(url);await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  await p.evaluate(()=>SceneManager._scene._commandWindow.selectSymbol('newGame'));await key('Enter');
  await p.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaCharacterCreation);await p.getByRole('textbox',{name:'Nome do personagem'}).fill('Integração');
  for(const k of['Enter','ArrowDown','Enter','ArrowRight','Enter','Enter','Enter'])await key(k);
  await p.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaNarrative);
  for(let i=0;i<100&&await p.evaluate(()=>SceneManager._scene instanceof Scene_ArenaNarrative);i++)await key('Enter');
  await ready();assert.equal(await p.evaluate(()=>ArenaContinuation.labActive()),false);assert.equal(await p.evaluate(()=>ArenaNarrative.isCampaign()),true);
  await p.evaluate(()=>ArenaEncounters.currentConfiguration().config.entries.forEach(e=>$gameMap.event(e.eventId)._locked=true));
  await walk([142,65]);await p.evaluate(()=>$gamePlayer.setDirection(8));await key('Enter');await drain();await notice('MQ01:step:ruby-key');await shot('01-aviso-campanha');
  assert.deepEqual(await p.evaluate(()=>ArenaQuestNotices.inspect().emitted),['MQ01:step:ruby-key']);
  checks.push('Real New Game/creation/intro/cell; native walk and key interaction produce one notice after dialogue, no lab.');console.log('PASS campaign key notice');

  // Reproduce the integration boundary: an already visible notice when a real refuge rest begins.
  await p.evaluate(()=>{const point=$arenaRecovery.restPoints.find(p=>p.id==='MQ01.refuge.01');$gamePlayer.locate(point.x,point.y);$gamePlayer.center(point.x,point.y);const a=$gameActors.actor(1);a.setHp(20);a.setMp(0);ArenaPersistence.setResource('vigor',5,ArenaResources.snapshot().vigor.maximum);});
  await p.keyboard.press('Enter',{delay:40});
  observed.fade=await p.evaluate(()=>new Promise(resolve=>{const frames=[],start=Date.now();function tick(){const t=$gameTemp._arenaRestTransition,n=ArenaQuestNotices.inspect(),s=SceneManager._scene;frames.push({ms:Date.now()-start,active:ArenaRecovery.transitionActive(),fade:s._arenaRestFade?.opacity,notice:n.sprite?.opacity||0,move:$gamePlayer.canMove()});if(Date.now()-start>760)return resolve(frames);requestAnimationFrame(tick);}tick();}));
  fs.writeFileSync(path.join(out,'notificacao-descanso.json'),JSON.stringify(observed.fade,null,2)+'\n');
  const during=observed.fade.filter(f=>f.active&&f.ms>=120);assert(during.length>0);
  assert(during.every(f=>f.notice===0),'Quest notice must pause/hide during the rest transition: '+JSON.stringify(during));
  await ready();assert.equal(await p.evaluate(()=>$gameScreen.brightness()),255);assert.equal(await p.evaluate(()=>SceneManager._scene._arenaRestFade.opacity),0);
  assert(await p.evaluate(()=>Object.values(ArenaResources.snapshot()).filter(r=>r&&typeof r==='object'&&'current'in r).every(r=>r.current===r.maximum)));
  assert.deepEqual(await p.evaluate(()=>ArenaQuestNotices.inspect().emitted),['MQ01:step:ruby-key']);
  checks.push('One normal refuge recovery/fade; queued/current quest notice pauses, then resumes once; brightness/movement restored.');

  await p.evaluate(()=>{const a=$gameActors.actor(1);a.changeLevel(2,false);$gameParty.gainItem($dataWeapons[2],1);});
  await menu('item');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaInventory&&SceneManager._scene.isActive());
  const gearBefore=await state();await p.evaluate(()=>{const s=SceneManager._scene;s._itemWindow.select(s._itemWindow._data.findIndex(i=>DataManager.isWeapon(i)&&i.id===2));});await key('Enter');
  await p.waitForFunction(()=>SceneManager._scene._confirm.visible&&SceneManager._scene._confirm.active);await key('Escape');assert.deepEqual(await state(),gearBefore);
  await key('Enter');await p.waitForFunction(()=>SceneManager._scene._confirm.visible&&SceneManager._scene._confirm.active);await key('Enter');
  await p.waitForFunction(()=>!SceneManager._scene._confirm.visible);assert.equal(await p.evaluate(()=>$gameActors.actor(1).weapons()[0].id),2);
  await p.evaluate(()=>{const s=SceneManager._scene;s._nav.selectSymbol('attributes');s.focus(s._nav);});await key('Enter');
  await p.waitForFunction(()=>SceneManager._scene._choices?.active&&SceneManager._scene._draft);const points=await p.evaluate(()=>ArenaAttributes.snapshot().available);
  await key('Enter');await p.evaluate(()=>SceneManager._scene._choices.selectSymbol('confirm'));await key('Enter');await p.waitForFunction(()=>SceneManager._scene._confirm.active);await key('Escape');
  assert.equal(await p.evaluate(()=>ArenaAttributes.snapshot().available),points);
  await p.evaluate(()=>SceneManager._scene._choices.select(0));
  await key('Enter');await p.evaluate(()=>SceneManager._scene._choices.selectSymbol('confirm'));await key('Enter');await p.waitForFunction(()=>SceneManager._scene._confirm.active);await key('Enter');
  assert.equal(await p.evaluate(()=>ArenaAttributes.snapshot().available),points-1);await shot('02-atributos-integrados');await toMap();
  const beforeSkills=await state();await menu('skill');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Skill&&SceneManager._scene._skillTypeWindow.active);
  await key('Enter');await key('Enter');assert.deepEqual(await state(),beforeSkills);await shot('03-habilidades-integradas');await toMap();
  checks.push('Campaign menu -> equipment comparison cancel/commit -> attributes cancel/commit and inventory return -> skill consultation: no unintended costs; level2/weapon2 are explicit preparation fixtures.');console.log('PASS integrated menu screens');

  // Native encounter origin + real reward tables; deterministic rare roll/HP0 only to isolate presentation and receipts.
  await p.evaluate(()=>{const v=ArenaEncounters.currentConfiguration().config.entries.find(v=>v.enemyId===2),e=$gameMap.event(v.eventId);window.qualityEnemy=v;
   for(const[d,dx,dy]of[[6,-1,0],[4,1,0],[2,0,-1],[8,0,1]])if($gamePlayer.isMapPassable(e.x+dx,e.y+dy,d)&&!$gameMap.eventsXyNt(e.x+dx,e.y+dy).some(e=>e.isNormalPriority())){$gamePlayer.locate(e.x+dx,e.y+dy);$gamePlayer.setDirection(d);window.qualityContactDirection=d;break;}
   const roll=MVLootRules.roll;window.qualityRestoreRoll=()=>MVLootRules.roll=roll;MVLootRules.roll=t=>roll(t,()=>0);
  });
  const d=await p.evaluate(()=>qualityContactDirection);assert(d);await key({2:'ArrowDown',4:'ArrowLeft',6:'ArrowRight',8:'ArrowUp'}[d]);
  await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&!SceneManager.isSceneChanging());
  const controls=require('./battle-test-controls.cjs')(p);assert.equal(await controls.ready(),'actor');
  await p.evaluate(()=>{$gameTroop.members().forEach(e=>e.setHp(0));BattleManager.processVictory();});
  for(let i=0;i<100;i++){if(await p.evaluate(()=>SceneManager._scene._arenaLootWindow?.visible))break;await key('Enter');}
  observed.loot=await p.evaluate(()=>{qualityRestoreRoll();const w=SceneManager._scene._arenaLootWindow,c=w.contents,draw=c.drawText,texts=[];c.drawText=function(t){texts.push(String(t));return draw.apply(this,arguments);};try{w.refresh();}finally{c.drawText=draw;}return{rows:w._rows,texts};});
  assert(observed.loot.rows.some(r=>r.rare));assert(observed.loot.texts.includes('RARO'));await shot('04-loot-integrado');
  const won=await state();await p.evaluate(()=>{BattleManager.gainRewards();BattleManager.processVictory();});assert.deepEqual(await state(),won);
  assert.equal(await controls.ready(),'map');await ready();const saved=await state();await reload();assert.deepEqual(await state(),saved);
  assert.deepEqual(await p.evaluate(()=>ArenaQuestNotices.inspect().emitted),[]);
  checks.push('Campaign native goblin contact/one transition, forced rare branch uses actual table; tag/summary, unique reward, normal save/load and no retroactive notices.');

  // Same character: real door receipt and Gate/continuation, with positions prepared
  // to avoid repeating the dungeon. Do not manufacture a post-arrival quest state.
  await p.evaluate(()=>{$gamePlayer.locate(141,73);$gamePlayer.setDirection(4);});await key('Enter');await drain();
  assert.equal(await p.evaluate(()=>ArenaQuests.snapshot().stage),30);
  await p.evaluate(()=>{$gamePlayer.locate(12,146);if(!ArenaQuests.reachGate())throw Error('Gate refused');});
  await p.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaNarrative);
  assert.equal(await p.evaluate(()=>ArenaContinuation.beginCampaign()),true);
  await p.waitForFunction(()=>$gameMap.mapId()===9&&!$gamePlayer.isTransferring());await ready();
  await notice('MQ01:complete');
  await p.evaluate(()=>{const bed=$arenaRihad.inn.bed;$gamePlayer.reserveTransfer(18,bed.x,bed.y+1,8,0);});await ready();await reload();
  assert.equal(await p.evaluate(()=>ArenaContinuation.labActive()),false);
  await p.evaluate(()=>{const a=$gameActors.actor(1);a.setHp(15);a.setMp(0);ArenaPersistence.setResource('vigor',5,ArenaResources.snapshot().vigor.maximum);});
  await key('Enter');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaNarrative&&ArenaRiaVision.active());
  assert.equal(await p.evaluate(()=>ArenaRecovery.transitionActive()),false);assert.equal(await p.evaluate(()=>$gameScreen.brightness()),255);await shot('05-ria-sem-fade-preso');
  for(let i=0;i<120&&await p.evaluate(()=>SceneManager._scene instanceof Scene_ArenaNarrative);i++){assert.equal(await p.evaluate(()=>ArenaQuestNotices.inspect().sprite),null);await key('Enter');}
  await ready();await notice('MQ02:step:ria-vision');assert.equal(await p.evaluate(()=>ArenaQuests.snapshot('MQ02').stage),20);
  assert.deepEqual(await p.evaluate(()=>ArenaQuestNotices.inspect().emitted),['MQ02:step:ria-vision']);await shot('06-aviso-apos-ria');
  await key('Enter');await ready();assert.equal(await p.evaluate(()=>ArenaRiaVision.state().phase),'complete');
  const postRia=await state();await reload();assert.deepEqual(await state(),postRia);assert.deepEqual(await p.evaluate(()=>ArenaQuestNotices.inspect().emitted),[]);
  checks.push('Same campaign character -> real cell-door receipt/Gate/continuation -> Rihad/inn bed -> Ria pages -> one MQ02 notice only after narrative; repeated rest/save-load do not repeat vision/notice or leave a dark screen. Door/Gate/inn positions are preparation fixtures.');
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'campanha.json'),JSON.stringify({base,browser:b.version(),url,checks,observed,errors,limits:'Isolated Chrome normal campaign; accelerated movement, level2/weapon2, forced rare roll/HP0 and door/Gate/inn positions are explicit fixtures. Real quest/continuation receipts. No balance conclusion, full dungeon playthrough, manual approval or personal data access.'},null,2)+'\n');
  console.log('PASS joint campaign integration',checks.length);
 }catch(error){if(p){await p.locator('#GameCanvas').screenshot({path:path.join(out,'falha-conjunta.png')}).catch(()=>{});fs.writeFileSync(path.join(out,'falha-conjunta.json'),JSON.stringify({message:error.message,checks,observed,errors},null,2)+'\n');}throw error;}
 finally{await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
