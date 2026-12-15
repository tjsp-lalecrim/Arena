// Read-only captures for item 6: the initial cell door (door.07, locked record) and the
// Shift Gate of Map008 next to their approved narrative illustrations (R03, R06).
// Own static server on port 0 (or ARENA_URL). Nothing is changed in data or assets.
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/porta-inicial-shift-gate');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.ARENA_URL||`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[];
 try{const p=await browser.newPage({viewport:{width:1100,height:800}});p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>window.ArenaDungeon&&SceneManager._scene instanceof Scene_Title,null,{timeout:60000});
  await p.evaluate(()=>ArenaDungeon.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&$gameMap.mapId()===8&&!$gamePlayer.isTransferring());
  await p.waitForFunction(()=>!SceneManager._scene._fadeDuration&&!$gameMessage.isBusy()&&!$gameMap.isEventRunning(),null,{timeout:30000});await p.waitForTimeout(800);
  await p.evaluate(()=>{$gameTemp._arenaEncounterLock={id:'controlled-test-only'};}); // screenshots only
  const place=async(pos,focus)=>{await p.evaluate(({pos,focus})=>{$gameTemp.clearDestination();$gamePlayer.locate(...pos);$gamePlayer.center(...focus);},{pos,focus});await p.waitForTimeout(250);};
  const shot=n=>p.locator('#GameCanvas').screenshot({path:path.join(out,n+'.png')});
  const info=await p.evaluate(()=>({door:ArenaDungeon.door('door.07'),start:$arenaDungeon.start,gate:$arenaDungeon.gateCenter,approach:$arenaDungeon.gateApproach,key:$arenaDungeon.key}));
  await place(info.start,[info.door.center[0]+4,info.door.center[1]]);await p.evaluate(()=>$gamePlayer.setDirection(4));await shot('porta-inicial-cela');
  await place([info.door.center[0]+2,info.door.center[1]],info.door.center);await p.evaluate(()=>$gamePlayer.setDirection(4));await shot('porta-inicial-fechada');
  await place(info.approach,info.gate);await p.evaluate(()=>$gamePlayer.setDirection(2));await shot('shift-gate');
  await place([info.approach[0],info.approach[1]-4],[info.gate[0],info.gate[1]-2]);await p.evaluate(()=>$gamePlayer.setDirection(2));await shot('shift-gate-aproximacao');
  const gate=await p.evaluate(g=>{const rows=[];for(let y=g[1]-4;y<=g[1]+2;y++){const r=[];for(let x=g[0]-3;x<=g[0]+3;x++)r.push([$gameMap.regionId(x,y),[0,1,2,3].map(l=>$gameMap.tileId(x,y,l))]);rows.push(r);}return rows;},info.gate);
  if(errors.length)throw Error(errors.join('\n'));
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({info,gateTiles:gate,errors},null,1)+'\n');console.log(JSON.stringify(info));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
