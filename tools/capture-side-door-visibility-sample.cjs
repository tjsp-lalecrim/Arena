// In-game before/after of the side door sample on the representative east/west door
// of Map008 (first east-west door, as in test-dungeon-r03). The candidate sheet
// replaces the approved one only inside this browser (page.route). Checks that the
// door event, sprite anchor, frame rectangles and collision are identical in both runs.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),cand=path.join(root,'art/candidates/porta-lateral-v01/!$Arena_Doors_M14_R03.png'),out=path.join(root,'doc/evidencias/porta-lateral-v01');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.ARENA_URL||`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[],runs={};
 try{for(const mode of ['antes','depois']){
  const p=await browser.newPage({viewport:{width:1100,height:800}});p.on('pageerror',e=>errors.push(e.message));
  if(mode==='depois')await p.route(/Arena_Doors_M14_R03\.png/,r=>r.fulfill({path:cand,contentType:'image/png'}));
  await p.goto(url);await p.waitForFunction(()=>window.ArenaDungeon&&SceneManager._scene instanceof Scene_Title,null,{timeout:60000});
  await p.evaluate(()=>ArenaDungeon.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&$gameMap.mapId()===8&&!$gamePlayer.isTransferring());
  await p.waitForFunction(()=>!SceneManager._scene._fadeDuration&&!$gameMessage.isBusy()&&!$gameMap.isEventRunning()&&$gameScreen.brightness()===255,null,{timeout:30000});await p.waitForTimeout(800);
  // Screenshots only: hold the M01-15 contacts so no battle starts while framing the door.
  await p.evaluate(()=>{$gameTemp._arenaEncounterLock={id:'controlled-test-only'};});
  const door=await p.evaluate(()=>$arenaDungeon.doors.find(d=>d.axis==='east-west'));
  const place=async(pos,focus)=>{await p.evaluate(({pos,focus})=>{$gameTemp.clearDestination();$gamePlayer.locate(...pos);$gamePlayer.center(...focus);},{pos,focus});await p.waitForTimeout(150);};
  const state=()=>p.evaluate(door=>{const e=$gameMap.event(door.visualEventId),s=SceneManager._scene._spriteset._characterSprites.find(s=>s._character===e);return {event:[e.x,e.y],sprite:[s.x,s.y,s.anchor.x,s.anchor.y],frame:[s._frame.x,s._frame.y,s._frame.width,s._frame.height]};},door);
  const shot=async n=>{await p.waitForTimeout(120);await p.locator('#GameCanvas').screenshot({path:`${out}/${door.id}-${n}-${mode}.png`});};
  const from=[door.center[0]+2,door.center[1]];await place(from,door.center);await p.evaluate(()=>$gamePlayer.setDirection(4));
  const rec=[];rec.push(await state());await shot('fechada');
  await p.keyboard.press('Enter',{delay:90});await p.waitForFunction(id=>{const t=($gameMap._arenaDoorTransitions||{})[id];return t&&t.remaining<=20&&t.remaining>10;},door.id);
  await p.locator('#GameCanvas').screenshot({path:`${out}/${door.id}-intermediaria-${mode}.png`});
  await p.waitForFunction(id=>!($gameMap._arenaDoorTransitions||{})[id],door.id);rec.push(await state());await shot('aberta');
  for(let i=0;i<4;i++){await p.evaluate(()=>$gamePlayer.moveStraight(4));await p.waitForFunction(()=>!$gamePlayer.isMoving());}
  const walk=await p.evaluate(()=>[$gamePlayer.x,$gamePlayer.y]);
  // representative comparable view with water (comparavel-02 framing, door.04)
  const d4=await p.evaluate(()=>ArenaDungeon.door('door.04'));await place([d4.center[0]+3,d4.center[1]],d4.center);await shot('comparavel-agua');
  runs[mode]={door:door.id,rec,from,walk};await p.close();}
  assert.deepEqual(runs.depois,runs.antes,'geometry/collision must be identical');
  assert.deepEqual(runs.antes.walk,[runs.antes.from[0]-4,runs.antes.from[1]],'native crossing through the open door');
  if(errors.length)throw Error(errors.join('\n'));
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({door:runs.antes.door,identical:true,states:runs.antes.rec,errors,pending:['owner visual approval','Stonekeep doors reuse this sheet: visual check there before applying']},null,2)+'\n');
  console.log('PASS side door sample',runs.antes.door,JSON.stringify(runs.antes.rec));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
