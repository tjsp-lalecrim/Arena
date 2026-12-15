// Rest fade (REF12 visual refinement). Disposable Chrome profile and own static
// server; RAM fixtures only (refuge pilot, Rihad level1, Ria level2). No personal saves.
// Optional: ARENA_EVIDENCE_DIR (default doc/evidencias/qualidade-transicao-descanso),
// ARENA_VIDEO_DIR to record a short video of the common rest.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.ARENA_EVIDENCE_DIR||path.join(root,'doc/evidencias/qualidade-transicao-descanso'));
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname,f=path.resolve(root,'.'+decodeURIComponent(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(e?'':b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const checks=[],errors=[];
try{
 fs.mkdirSync(out,{recursive:true});browser=await chromium.launch({channel:'chrome',headless:true});
 const options={viewport:{width:1100,height:850},hasTouch:true};if(process.env.ARENA_VIDEO_DIR)options.recordVideo={dir:process.env.ARENA_VIDEO_DIR,size:{width:816,height:624}};
 const context=await browser.newContext(options),p=await context.newPage();p.setDefaultTimeout(16000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
 await p.goto('http://127.0.0.1:'+server.address().port+'/');
 const title=()=>p.waitForFunction(()=>window.ArenaRecovery&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
 const map=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&$gamePlayer.canMove());
 const shot=name=>p.locator('#GameCanvas').screenshot({path:path.join(out,name)});
 const key=async(k,wait=120)=>{await p.keyboard.press(k,{delay:60});await p.waitForTimeout(wait);};
 const spend=()=>p.evaluate(()=>{const a=$gameActors.actor(1);a.setHp(Math.max(1,Math.floor(a.mhp/3)));a.setMp(0);ArenaPersistence.setResource('vigor',5,ArenaResources.snapshot().vigor.maximum);});
 const full=()=>p.evaluate(()=>{const r=ArenaResources.snapshot();return ['hp','mp','vigor'].every(k=>r[k].current===r[k].maximum);});
 const probe=()=>p.evaluate(()=>{const s=SceneManager._scene,t=$gameTemp._arenaRestTransition;return {active:ArenaRecovery.transitionActive(),fade:s._arenaRestFade?s._arenaRestFade.opacity:null,canMove:$gamePlayer.canMove(),menu:s.isMenuEnabled&&s.isMenuEnabled(),bars:!!(s._arenaRestFeedback&&s._arenaRestFeedback.visible),label:!!(s._arenaRestLabel&&s._arenaRestLabel.visible),rest:window.restCalls,x:$gamePlayer.x,y:$gamePlayer.y,scene:s.constructor.name,brightness:$gameScreen.brightness(),t:!!t};});
 async function counted(){await p.evaluate(()=>{window.restCalls=0;if(!window.originalRest)window.originalRest=ArenaResources.rest;ArenaResources.rest=function(){restCalls++;return window.originalRest.apply(this,arguments);};
  // Record every overlay opacity drawn, to prove when no fade was shown.
  window.fadeSeen=0;if(!window.fadeHooked){window.fadeHooked=true;const u=Scene_Map.prototype.update;Scene_Map.prototype.update=function(){u.apply(this,arguments);if(this._arenaRestFade)fadeSeen=Math.max(fadeSeen,this._arenaRestFade.opacity);};}});}
 async function fixture(call){await title();await p.evaluate(call);await map();await counted();}
 const times=await p.evaluate(()=>new Promise(r=>{const w=()=>window.ArenaRecovery&&window.$arenaRecovery?r(ArenaRecovery.transitionTimes()):setTimeout(w,50);w();}));
 assert.deepEqual(times,{out:200,hold:150,fadeIn:250});const total=times.out+times.hold+times.fadeIn;

 // 1. Common refuge rest in the dungeon pilot (Map008, MQ01.refuge.01).
 await fixture(()=>ArenaRecovery.startRestPilot());await p.keyboard.up('Enter');await p.waitForTimeout(120);await spend();
 const before=await probe();assert.equal(before.active,false);assert.equal(before.fade,0);assert.equal(before.label,true);await shot('01-antes.png');
 await p.keyboard.down('Enter');await p.waitForTimeout(90);
 const fadingOut=await probe();
 assert.equal(fadingOut.rest,1);assert.equal(fadingOut.active,true);assert.ok(fadingOut.fade>0&&fadingOut.fade<255,'fade-out in progress '+fadingOut.fade);assert.equal(await full(),true);
 assert.equal(fadingOut.canMove,false);assert.equal(fadingOut.menu,false);assert.equal(fadingOut.label,false);assert.equal(fadingOut.bars,false);
 await p.keyboard.up('Enter');
 // Accidental commands while dark: Enter, arrows, Escape, click on map. None may act.
 await p.waitForFunction(()=>SceneManager._scene._arenaRestFade.opacity===255,null,{polling:'raf'});
 for(const k of ['Enter','ArrowLeft','Escape'])await p.keyboard.press(k,{delay:25});await p.mouse.click(300,300);await p.keyboard.press('Enter',{delay:25});
 const during=await probe();assert.equal(during.rest,1);assert.equal(during.x,before.x);assert.equal(during.y,before.y);assert.equal(during.scene,'Scene_Map');
 assert.equal(await p.evaluate(()=>$gameTemp.isDestinationValid()),false);
 checks.push('Common refuge: one accepted rest recovers once at acceptance; fade-out visible, label/bars hidden, movement/menu/action blocked; Enter/arrow/Esc/click while dark ignored');
 assert.equal(during.active,true,'commands were sent while the transition was still active');
 await p.waitForFunction(()=>{const s=SceneManager._scene;return s._arenaRestFade.opacity<255&&ArenaRecovery.transitionActive()&&s._arenaRestFeedback.visible;},null,{polling:'raf'});
 await p.waitForFunction(()=>!ArenaRecovery.transitionActive()&&SceneManager._scene._arenaRestFade.opacity===0,null,{timeout:2000});const after=await probe();
 assert.equal(after.fade,0);assert.equal(after.canMove,true);assert.equal(after.menu,true);assert.equal(after.rest,1);assert.equal(after.brightness,255);assert.equal(after.x,before.x);assert.equal(after.y,before.y);
 checks.push('Fade-in shows existing recovery bars; afterwards overlay 0, $gameScreen untouched, movement/menu restored, position unchanged');
 // New press after the transition: resources are full, so only the existing "complete" status.
 await key('Enter',200);const again=await probe();assert.equal(again.rest,1);assert.equal(again.active,false);assert.equal(again.fade,0);
 assert.equal(await p.evaluate(()=>Date.now()<$gameTemp._arenaRestStatusUntil),true);
 // Movement works again.
 const moved=await p.evaluate(()=>{const x=$gamePlayer.x,y=$gamePlayer.y;for(const d of [2,4,6,8])if($gamePlayer.canPass(x,y,d)){$gamePlayer.moveStraight(d);return true;}return false;});assert.equal(moved,true);
 await p.waitForFunction(()=>!$gamePlayer.isMoving());
 // Screenshot pass only: headless screenshots take longer than the 150 ms hold, so this one
 // rest uses 900/700/900 ms to photograph each phase. Assertions above use the defaults.
 await p.evaluate(()=>{const p=$arenaRecovery.restPoints.find(x=>x.dungeonPilot);$gamePlayer.locate(p.x,p.y);});await spend();await p.evaluate(()=>{restCalls=0;$arenaRecovery.restTransition={fadeOutMs:900,holdMs:700,fadeInMs:900};});
 await p.keyboard.press('Enter',{delay:40});await p.waitForFunction(()=>{const o=SceneManager._scene._arenaRestFade.opacity;return o>=100&&o<180;},null,{polling:'raf'});await shot('02-escurecendo.png');
 await p.waitForFunction(()=>SceneManager._scene._arenaRestFade.opacity===255,null,{polling:'raf'});await shot('03-escuro.png');
 await p.waitForFunction(()=>{const s=SceneManager._scene,o=s._arenaRestFade.opacity;return o<=140&&o>0&&s._arenaRestFeedback.visible;},null,{polling:'raf'});await shot('04-clareando.png');
 await p.waitForFunction(()=>!ArenaRecovery.transitionActive());await p.waitForTimeout(200);await shot('05-depois.png');assert.equal(await p.evaluate(()=>restCalls),1);
 await p.evaluate(()=>{delete $arenaRecovery.restTransition;});
 checks.push('Repeated Enter after the fade with full resources keeps the existing "Recursos completos" path without fade or recovery; movement restored');

 // 2. Rapid repeated commands: hold-free mashing across the whole transition.
 await p.evaluate(()=>{const p=$arenaRecovery.restPoints.find(x=>x.dungeonPilot);$gamePlayer.locate(p.x,p.y);});await map();await spend();await p.evaluate(()=>{restCalls=0;});
 for(let i=0;i<8;i++)await key('Enter',70);
 await p.waitForFunction(()=>!ArenaRecovery.transitionActive());await p.waitForTimeout(80);
 assert.equal(await p.evaluate(()=>restCalls),1);assert.equal((await probe()).canMove,true);
 checks.push('Eight quick Enter presses across the transition: exactly one recovery and controls back afterwards');

 // 3. Scene change during the transition: no lasting black screen or blocked controls.
 await spend();await p.evaluate(()=>{restCalls=0;});await key('Enter',60);assert.equal((await probe()).active,true);
 await p.evaluate(()=>SceneManager.push(Scene_Menu));await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Menu&&SceneManager._scene.isActive());
 assert.equal(await p.evaluate(()=>$gameTemp._arenaRestTransition),null);
 await p.evaluate(()=>SceneManager.pop());await map();const back=await probe();assert.equal(back.fade,0);assert.equal(back.active,false);assert.equal(back.canMove,true);assert.equal(back.rest,1);
 await p.evaluate(()=>{const p=$arenaRecovery.restPoints.find(x=>x.dungeonPilot);$gamePlayer.reserveTransfer(p.mapId,p.x,p.y,2,0);});await spend();
 await map();await p.evaluate(()=>{restCalls=0;});await key('Enter',60);assert.equal((await probe()).active,true);
 await p.evaluate(()=>{const p=$arenaRecovery.restPoints.find(x=>x.dungeonPilot);$gamePlayer.reserveTransfer(p.mapId,p.x,p.y+1,2,0);});await map();
 const transferred=await probe();assert.equal(transferred.fade,0);assert.equal(transferred.active,false);assert.equal(transferred.rest,1);
 checks.push('Scene change (menu push/pop, map transfer) mid-transition clears it: overlay 0, controls free, no second recovery');

 // 4. A fade already running on $gameScreen is never doubled.
 await p.evaluate(()=>{const p=$arenaRecovery.restPoints.find(x=>x.dungeonPilot);$gamePlayer.locate(p.x,p.y);});await spend();await p.evaluate(()=>{restCalls=0;fadeSeen=0;$gameScreen._brightness=128;$gameScreen.startFadeIn(40);});
 await key('Enter',60);const screenFade=await probe();assert.equal(screenFade.rest,1);assert.equal(screenFade.active,false);assert.equal(screenFade.bars,true);
 await p.waitForTimeout(total);assert.equal(await p.evaluate(()=>fadeSeen),0);assert.equal(await p.evaluate(()=>$gameScreen.brightness()),255);
 checks.push('With an existing $gameScreen fade running, rest recovers once and shows bars immediately, without a second fade');
 // 5. Durations are configurable; all zero disables the transition.
 await spend();await p.evaluate(()=>{restCalls=0;fadeSeen=0;$arenaRecovery.restTransition={fadeOutMs:0,holdMs:0,fadeInMs:0};});await key('Enter',60);
 assert.equal(await p.evaluate(()=>restCalls),1);assert.equal(await p.evaluate(()=>fadeSeen),0);assert.equal((await probe()).bars,true);
 await spend();await p.evaluate(()=>{restCalls=0;$arenaRecovery.restTransition={fadeOutMs:60,holdMs:40,fadeInMs:80};});await p.waitForTimeout(1600);await key('Enter',20);
 assert.equal((await probe()).active,true);await p.waitForTimeout(220);assert.equal((await probe()).active,false);assert.equal(await p.evaluate(()=>restCalls),1);
 await p.evaluate(()=>{delete $arenaRecovery.restTransition;});
 checks.push('restTransition durations are read at use time; 0/0/0 disables the fade, 60/40/80 finishes within ~180 ms');
 // 6. Save does not carry the transition.
 await spend();await key('Enter',60);assert.equal(await p.evaluate(()=>{const s=JsonEx.stringify({system:$gameSystem,screen:$gameScreen,map:$gameMap,player:$gamePlayer});return /arenaRestTransition/.test(s);}),false);
 await p.waitForFunction(()=>!ArenaRecovery.transitionActive());
 checks.push('Transition lives only in Game_Temp; save contents do not include it');

 // 7. Rihad inn bed, level 1 (narrative-linked rest without vision): fade plays under the existing hint message.
 await p.evaluate(()=>{ArenaContinuation.leaveLab&&ArenaContinuation.leaveLab();});
 // Inn bed (MQ02.rihad.rest, Map018 63,10 with head tile 63,9): stand below it, as the inn route ends.
 async function approach(){await p.evaluate(()=>{const b=$arenaRihad.inn.bed;$gamePlayer.reserveTransfer($arenaRihad.inn.entry.mapId,b.x,b.y+1,8,0);});await p.waitForFunction(()=>$gameMap.mapId()===$arenaRihad.inn.entry.mapId);await map();}
 await p.evaluate(()=>SceneManager.goto(Scene_Title));await fixture(()=>ArenaRihad.preview());await approach();await spend();
 const q0=await p.evaluate(()=>ArenaQuests.snapshot('MQ02').stage);
 await key('Enter',180);const inn=await probe();assert.equal(inn.rest,1);assert.equal(inn.active,true);await shot('06-pousada-nivel1.png');
 assert.equal(await p.evaluate(()=>$gameMessage.isBusy()),true);
 await p.waitForFunction(()=>!ArenaRecovery.transitionActive());assert.equal(await p.evaluate(()=>ArenaRiaVision.state().phase),'idle');assert.equal(await p.evaluate(()=>ArenaQuests.snapshot('MQ02').stage),q0);
 for(let i=0;i<8&&await p.evaluate(()=>$gameMessage.isBusy());i++)await key('Enter',350);
 await map();assert.equal((await probe()).fade,0);assert.equal(await p.evaluate(()=>restCalls),1);
 checks.push('Rihad inn bed at level 1: one recovery, fade under the existing guidance message, MQ02 stage and Ria vision unchanged, controls back after the message');

 // 8. Ria vision (level 2): the existing narrative scene takes over; the rest fade must not appear.
 await p.evaluate(()=>{ArenaContinuation.leaveLab&&ArenaContinuation.leaveLab();SceneManager.goto(Scene_Title);});await fixture(()=>ArenaRiaVision.preview());await approach();await spend();
 await p.evaluate(()=>{fadeSeen=0;});await key('Enter',40);
 await p.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaNarrative&&ArenaRiaVision.active());
 assert.equal(await p.evaluate(()=>restCalls),1);assert.equal(await p.evaluate(()=>fadeSeen),0);assert.equal(await p.evaluate(()=>$gameTemp._arenaRestTransition),null);
 await p.waitForTimeout(600);await shot('07-visao-ria.png');assert.equal(await p.evaluate(()=>$gameScreen.brightness()),255);
 checks.push('Ria vision rest (level 2): one recovery, narrative scene opens exactly as before, rest fade never drawn and nothing left pending');

 assert.deepEqual(errors,[]);
 const result={date:new Date().toISOString(),browser:browser.version(),durationsMs:times,checks,screenshots:fs.readdirSync(out).filter(f=>f.endsWith('.png')).sort()};
 fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify(result,null,2)+'\n');console.log('PASS',checks.length,'rest transition groups');
 await context.close();
}catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();server.close();}})();
