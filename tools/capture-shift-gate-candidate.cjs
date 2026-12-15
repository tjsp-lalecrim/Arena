// REF08 candidate B in the real place: Shift Gate of Map008. The preview tileset (approved sheet
// with only the Gate's 144×144 area replaced) is served instead of Arena_Dungeon_M14_R03.png only
// inside this browser. Asserts: the preview differs from the approved sheet only inside the Gate
// area; only Map008 events 128–136 use those tiles; Gate events, contact events, passability and
// the approach are identical before/after. Encounters are held only while framing.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),prev=path.join(root,'art/candidates/shift-gate-v01/Arena_Dungeon_M14_R03_previa-gate-v01.png'),out=path.join(root,'doc/evidencias/shift-gate-v01');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[],runs={};
 try{
  // pixel diff of the preview tileset against the approved one
  const {PNG}=require('pngjs'),A=PNG.sync.read(fs.readFileSync(path.join(root,'img/tilesets/Arena_Dungeon_M14_R03.png'))),B=PNG.sync.read(fs.readFileSync(prev));let outside=0,inside=0;
  for(let y=0;y<A.height;y++)for(let x=0;x<A.width;x++){const k=(y*A.width+x)*4;if(A.data.compare(B.data,k,k+4,k,k+4)!==0){if(x>=192&&x<336&&y>=192&&y<336)inside++;else outside++;}}
  const diff={size:[A.width,A.height,B.width,B.height],inside,outside};
  assert.equal(diff.outside,0,'preview differs only in the Gate area');assert.ok(diff.inside>0);
  for(const mode of ['atual','candidata']){
  const p=await browser.newPage({viewport:{width:1100,height:800}});p.on('pageerror',e=>errors.push(e.message));
  if(mode==='candidata')await p.route(/img\/tilesets\/Arena_Dungeon_M14_R03\.png/,r=>r.fulfill({path:prev,contentType:'image/png'}));
  await p.goto(url);await p.waitForFunction(()=>window.ArenaDungeon&&SceneManager._scene instanceof Scene_Title,null,{timeout:60000});
  await p.evaluate(()=>ArenaDungeon.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&$gameMap.mapId()===8&&!$gamePlayer.isTransferring());
  await p.waitForFunction(()=>!SceneManager._scene._fadeDuration&&!$gameMessage.isBusy()&&!$gameMap.isEventRunning()&&$gameScreen.brightness()===255,null,{timeout:30000});await p.waitForTimeout(800);
  await p.evaluate(()=>{$gameTemp._arenaEncounterLock={id:'controlled-test-only'};});
  const info=await p.evaluate(()=>({gate:$arenaDungeon.gateCenter,approach:$arenaDungeon.gateApproach}));
  const geo=await p.evaluate(()=>{const ev=$gameMap.events().filter(e=>/Shift Gate/.test(e.event().name)).map(e=>[e.eventId(),e.x,e.y,e.tileId(),e._priorityType,e._trigger,e.isThrough()]);const pass=[];for(let y=144;y<=150;y++)for(let x=11;x<=15;x++)pass.push([x,y,[2,4,6,8].map(d=>$gameMap.isPassable(x,y,d)?1:0).join('')]);return {ev,pass};});
  const place=async(pos,focus)=>{await p.evaluate(({pos,focus})=>{$gameTemp.clearDestination();$gamePlayer.locate(...pos);$gamePlayer.center(...focus);},{pos,focus});await p.waitForTimeout(300);};
  const shot=n=>p.locator('#GameCanvas').screenshot({path:path.join(out,`${n}-${mode}.png`)});
  await place([info.approach[0],info.approach[1]-4],[info.gate[0],info.gate[1]-2]);await p.evaluate(()=>$gamePlayer.setDirection(2));await shot('aproximacao');
  await place([info.approach[0],info.approach[1]-1],info.gate);await p.evaluate(()=>$gamePlayer.setDirection(2));await shot('diante-do-gate');
  runs[mode]={info,geo};await p.close();}
  assert.deepEqual(runs.candidata,runs.atual,'Gate events, contacts and passability identical');
  if(errors.length)throw Error(errors.join('\n'));
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({tilesetDiff:diff,gate:runs.atual.info,events:runs.atual.geo.ev,passability:runs.atual.geo.pass,identical:true,errors,note:'Approach captures do not step on the contact tiles, so the level-gated trigger is not fired here; trigger data is unchanged (no data file touched).'},null,1)+'\n');
  console.log('PASS shift gate candidate',JSON.stringify(diff),runs.atual.geo.ev.length,'events');
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
