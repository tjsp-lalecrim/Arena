// REF06: avisos de etapa/quest concluídas. Partida isolada do laboratório da
// dungeon, saves 18 descartáveis; não percorre a campanha.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
(async()=>{const out=process.env.ARENA_EVIDENCE_DIR||'doc/evidencias/qualidade-avisos-quests';fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:'chrome',headless:true}),checks=[],errors=[];try{
 const c=await b.newContext({viewport:{width:1100,height:800}}),p=await c.newPage();p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack);});p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 const url=process.env.ARENA_URL||'http://127.0.0.1:8766/';
 const map=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring()&&!SceneManager.isSceneChanging(),null,{timeout:20000}).catch(async e=>{console.error(await p.evaluate(()=>({scene:SceneManager._scene.constructor.name,active:SceneManager._scene.isActive(),phase:BattleManager._phase,changing:SceneManager.isSceneChanging(),stack:SceneManager._stack.map(s=>s.name),msg:$gameMessage.isBusy()})));throw e;});
 const n=()=>p.evaluate(()=>ArenaQuestNotices.inspect()),q=()=>p.evaluate(()=>ArenaQuests.snapshot());
 const shot=async name=>{await p.waitForTimeout(150);await p.locator('#GameCanvas').screenshot({path:out+'/'+name+'.png'});};
 const frames=k=>p.waitForTimeout(Math.ceil(k*1000/60)+60);
 async function drain(){for(let i=0;i<120;i++){if(!(await p.evaluate(()=>$gameMessage.isBusy())))return;await p.keyboard.press('Enter',{delay:60});await p.waitForTimeout(140);}throw Error('message stuck');}
 async function locate(x,y,dir=2){await p.evaluate(({x,y,dir})=>{$gameTemp.clearDestination();$gamePlayer.locate(x,y);$gamePlayer.center(x,y);$gamePlayer.setDirection(dir);},{x,y,dir});}
 async function saveLoad(){await p.evaluate(()=>{$gameSystem.onBeforeSave();if(!DataManager.saveGame(18)||!DataManager.loadGame(18))throw Error('roundtrip');$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await map();}
 const waitCurrent=key=>p.waitForFunction(k=>{const s=ArenaQuestNotices.inspect();return s.current&&s.current.key===k&&s.sprite&&s.sprite.opacity===255;},key,{timeout:15000});
 const waitIdle=()=>p.waitForFunction(()=>{const s=ArenaQuestNotices.inspect();return !s.current&&!s.queue.length;},null,{timeout:20000});

 await p.goto(url);await p.waitForFunction(()=>window.ArenaQuestNotices&&SceneManager._scene instanceof Scene_Title);
 await p.evaluate(()=>ArenaDungeon.startLab());await map();await frames(30);
 let s=await n();assert(s.armed);assert.equal(s.current,null);assert.deepEqual(s.queue,[]);assert.deepEqual(s.emitted,[]);assert.equal((await q()).stage,10);
 await shot('01-inicio-sem-aviso');checks.push('lab start arms baseline at stage 10 without retroactive notices');

 // Real transition with dialogue: notice waits until the message closes.
 await locate(142,65,8);assert(await p.evaluate(()=>ArenaQuests.takeKey()));assert.equal((await q()).stage,20);
 await frames(30);s=await n();assert.deepEqual(s.emitted,['MQ01:step:ruby-key']);assert.equal(s.current,null,'no notice while message is busy');assert.deepEqual(s.queue,['MQ01:step:ruby-key']);
 await shot('02-fila-durante-dialogo');
 await drain();await waitCurrent('MQ01:step:ruby-key');s=await n();assert.equal(s.current.kind,'step');assert.equal(s.current.title,'Imperial Dungeons');assert.equal(s.current.detail,'Chave de rubi obtida.');
 assert(await p.evaluate(()=>!$gameMessage.isBusy()&&!$gameMap.isEventRunning()&&$gamePlayer.canMove()),'player keeps control');
 await shot('03-etapa-concluida');checks.push('step notice queued during dialogue, shown after it with quest title and step text; player keeps control');

 // Repeated checks do not duplicate.
 await p.evaluate(()=>{for(let i=0;i<5;i++)ArenaQuests.reconcile();ArenaQuests.takeKey();});await frames(40);s=await n();assert.deepEqual(s.emitted,['MQ01:step:ruby-key']);assert.deepEqual(s.queue,[]);
 checks.push('repeated reconcile/takeKey emits no duplicate');

 // Successive transitions while the first notice is still visible: queued in order.
 await locate(137,73,6);assert(await p.evaluate(()=>ArenaQuests.useDoor()));assert.equal((await q()).stage,30);
 await frames(20);s=await n();assert.deepEqual(s.emitted,['MQ01:step:ruby-key','MQ01:step:cell-door']);
 await drain();await waitCurrent('MQ01:step:cell-door');s=await n();assert.equal(s.current.detail,'Porta da cela aberta.');
 await shot('04-segunda-etapa');checks.push('successive step transitions shown one after another in order');
 await waitIdle();

 // Save/load with a pending notice: dropped, nothing retroactive or duplicated.
 await p.evaluate(()=>ArenaPersistence.setQuest('MQ02',10,{},false));await frames(20);s=await n();assert.deepEqual(s.queue,[],'quest start is not a notice');
 await p.evaluate(()=>{$gameMessage.add('Diálogo de teste');ArenaPersistence.setQuest('MQ02',20,{riaVision:true},false);});await frames(30);
 s=await n();assert.deepEqual(s.queue,['MQ02:step:ria-vision']);assert.equal(s.current,null);
 await saveLoad();await drain();await frames(40);s=await n();assert(s.armed);assert.equal(s.current,null);assert.deepEqual(s.queue,[]);assert.deepEqual(s.emitted,[]);
 await shot('05-carregar-sem-aviso');checks.push('load re-arms baseline: pending/retroactive notices (MQ01 30, MQ02 20) not shown');

 // Combat: completion during battle is queued until the map is safe.
 await p.evaluate(()=>{BattleManager.setup(1,true,false);$gamePlayer.makeEncounterCount();SceneManager.push(Scene_Battle);});
 await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive(),null,{timeout:20000});
 await p.evaluate(()=>{const q=ArenaQuests.snapshot();ArenaPersistence.setQuest('MQ01',40,Object.assign({},q.objectives,{shiftGate:true}),true);});
 await p.waitForTimeout(400);s=await n();assert.equal(s.current,null);assert.deepEqual(s.queue,[]);
 await shot('06-combate-sem-aviso');
 await drain();await p.evaluate(()=>{BattleManager.processAbort();});await map();await waitCurrent('MQ01:complete');s=await n();
 assert.deepEqual(s.emitted,['MQ01:complete'],'final step absorbed by quest completion');assert.equal(s.current.kind,'quest');assert.equal(s.current.title,'Imperial Dungeons');
 await shot('07-quest-concluida');checks.push('completion during battle shown only after return to map; single quest notice (final step absorbed)');
 await waitIdle();

 // MQ02 final transition: two steps (doneAt 110) + completion -> one notice.
 await p.evaluate(()=>ArenaPersistence.setQuest('MQ02',100,{riaVision:true,askRihad:true,parchmentRequest:true,parchmentRecovered:true,parchmentDelivered:true,fangLairKnown:true,fangCellsSolved:true,fangPortalOpened:true,fangLowerExplored:true,fangStaffPieceRecovered:true},false));
 await saveLoad();await frames(30);s=await n();assert.deepEqual(s.emitted,[]);
 await p.evaluate(()=>ArenaPersistence.setQuest('MQ02',100,Object.assign({},ArenaQuests.snapshot('MQ02').objectives,{fangTharnVisionRead:true}),false));
 await waitCurrent('MQ02:step:fang-tharn-vision');await shot('08-etapa-mq02');
 await p.evaluate(()=>ArenaPersistence.setQuest('MQ02',110,Object.assign({},ArenaQuests.snapshot('MQ02').objectives,{fangRetaliationWon:true}),true));
 await frames(30);s=await n();assert.deepEqual(s.emitted,['MQ02:step:fang-tharn-vision','MQ02:complete']);await waitCurrent('MQ02:complete');
 await shot('09-quest-mq02-concluida');checks.push('objective-only step notice, then final MQ02 completion with remaining step absorbed');
 // Smaller window: canvas scaled by CSS; card stays inside the frame.
 await p.setViewportSize({width:560,height:430});await p.waitForTimeout(300);
 const geo=await p.evaluate(()=>({bw:Graphics.boxWidth,bh:Graphics.boxHeight,s:ArenaQuestNotices.inspect().sprite}));
 assert(geo.s.x>=8&&geo.s.y>=8&&geo.s.x+geo.s.w<=geo.bw-8&&geo.s.y+geo.s.h<=geo.bh-8,'card inside frame');
 const box=await p.locator('#GameCanvas').boundingBox();await shot('10-janela-menor');
 checks.push('smaller window: canvas '+Math.round(box.width)+'x'+Math.round(box.height)+', card '+geo.s.w+'x'+geo.s.h+' inside '+geo.bw+'x'+geo.bh);
 await waitIdle();

 assert(await p.evaluate(()=>!Graphics._errorShowed&&!SceneManager._stopped));assert.deepEqual(errors,[]);
 fs.writeFileSync(out+'/resultado.json',JSON.stringify({browser:await b.version(),url,checks,errors,isolation:'Disposable Chrome context, lab new game, slot 18'},null,1));
 console.log(checks.join('\n'));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
