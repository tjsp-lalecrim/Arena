// REF08 candidate A in the real place: door.07 (initial cell door) of Map008. Only event 62
// (door.07 visual) is pointed at the candidate sheet, and only inside this browser: the
// candidate is served by page.route and the event's characterName is overridden in memory.
// The shared sheet and all other 13 doors stay as approved. Closed, intermediate and open
// states are captured before/after; sprite anchor, frame rectangles, collision and the
// crossing are asserted identical. Encounters are held only while framing (screenshots).
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),cand=path.join(root,'art/candidates/porta-cela-inicial-v01/!$Arena_Door_Cell_M14_v01.png'),out=path.join(root,'doc/evidencias/porta-cela-inicial-v01');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[],runs={};
 try{for(const mode of ['atual','candidata']){
  const p=await browser.newPage({viewport:{width:1100,height:800}});p.on('pageerror',e=>errors.push(e.message));
  if(mode==='candidata')await p.route(/Arena_Door_Cell_M14_v01\.png/,r=>r.fulfill({path:cand,contentType:'image/png'}));
  await p.goto(url);await p.waitForFunction(()=>window.ArenaDungeon&&SceneManager._scene instanceof Scene_Title,null,{timeout:60000});
  await p.evaluate(()=>ArenaDungeon.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&$gameMap.mapId()===8&&!$gamePlayer.isTransferring());
  await p.waitForFunction(()=>!SceneManager._scene._fadeDuration&&!$gameMessage.isBusy()&&!$gameMap.isEventRunning()&&$gameScreen.brightness()===255,null,{timeout:30000});await p.waitForTimeout(800);
  await p.evaluate(()=>{$gameTemp._arenaEncounterLock={id:'controlled-test-only'};});
  const door=await p.evaluate(()=>ArenaDungeon.door('door.07'));
  if(mode==='candidata')await p.evaluate(id=>{const e=$gameMap.event(id);e.characterName=function(){return '!$Arena_Door_Cell_M14_v01';};},door.visualEventId);
  const others=await p.evaluate(id=>$gameMap.events().filter(e=>e.eventId()!==id&&/Arena_Doors_M14_R03/.test(e.characterName())).length,door.visualEventId);
  const place=async(pos,focus)=>{await p.evaluate(({pos,focus})=>{$gameTemp.clearDestination();$gamePlayer.locate(...pos);$gamePlayer.center(...focus);},{pos,focus});await p.waitForTimeout(200);};
  const state=()=>p.evaluate(door=>{const e=$gameMap.event(door.visualEventId),s=SceneManager._scene._spriteset._characterSprites.find(s=>s._character===e);return {name:e.characterName(),event:[e.x,e.y],sprite:[s.x,s.y,s.anchor.x,s.anchor.y],frame:[s._frame.x,s._frame.y,s._frame.width,s._frame.height],blocked:$gameMap.event(door.eventIds[4]).isNormalPriority()&&!$gameMap.event(door.eventIds[4]).isThrough()};},door);
  const shot=n=>p.locator('#GameCanvas').screenshot({path:path.join(out,`${n}-${mode}.png`)});
  // From inside the cell, east of the door, facing it (player start side).
  const from=[door.center[0]+2,door.center[1]];await place(from,door.center);await p.evaluate(()=>$gamePlayer.setDirection(4));await p.waitForTimeout(300);
  const rec=[];rec.push(await state());await shot('fechada');
  // Open through the game's own door transition (as the key interaction does), capture-only.
  // Intermediate frame: the loop is paused for the screenshot at mid-transition, then resumed.
  await p.evaluate(id=>{($gameMap._arenaDoorTransitions||($gameMap._arenaDoorTransitions={}))[id]={remaining:Math.round((ArenaDungeon.doorConfiguration().doorAnimationFrames||24)/2),open:true};},door.id);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{SceneManager.stop();r();}))));
  const mid=await p.evaluate(door=>{const e=$gameMap.event(door.visualEventId),s=SceneManager._scene._spriteset._characterSprites.find(s=>s._character===e);return s._frame.x;},door);assert.equal(mid,144,'intermediate frame shown');
  await shot('intermediaria');await p.evaluate(()=>SceneManager.resume());
  await p.waitForFunction(id=>!($gameMap._arenaDoorTransitions||{})[id],door.id);await p.waitForTimeout(150);rec.push(await state());await shot('aberta');
  for(let i=0;i<4;i++){await p.evaluate(()=>$gamePlayer.moveStraight(4));await p.waitForFunction(()=>!$gamePlayer.isMoving());}
  const walk=await p.evaluate(()=>[$gamePlayer.x,$gamePlayer.y]);
  await place([door.center[0]-2,door.center[1]],door.center);await p.evaluate(()=>$gamePlayer.setDirection(6));await shot('aberta-lado-de-fora');
  runs[mode]={door:door.id,rec:rec.map(r=>({...r,name:undefined})),names:rec.map(r=>r.name),from,walk,others};await p.close();}
  assert.deepEqual(runs.candidata.rec,runs.atual.rec,'anchor/frames/collision identical');assert.deepEqual(runs.candidata.walk,runs.atual.walk);
  assert.deepEqual(runs.atual.walk,[runs.atual.from[0]-4,runs.atual.from[1]],'crossing through the open door');
  assert.ok(runs.candidata.names.every(n=>n==='!$Arena_Door_Cell_M14_v01')&&runs.atual.names.every(n=>n==='!$Arena_Doors_M14_R03'));
  assert.equal(runs.candidata.others,13,'other 13 doors keep the shared sheet');
  if(errors.length)throw Error(errors.join('\n'));
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({door:'door.07',states:runs.atual.rec,identicalGeometry:true,crossing:runs.atual.walk,otherDoorsWithSharedSheet:runs.candidata.others,errors,note:'Opening uses the game door transition set directly in the capture (same frames as the key interaction); the key/quest flow itself was not exercised here.'},null,1)+'\n');
  console.log('PASS cell door candidate',JSON.stringify(runs.atual.rec));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
