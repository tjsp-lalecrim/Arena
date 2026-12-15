// REF17 comparison: same Stonekeep spot, same 816x624 resolution, wolf + player,
// active floor (antes) vs candidate sheet served in place of it (depois).
// The candidate is substituted only in this disposable browser; no data changes.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=process.env.ARENA_EVIDENCE_DIR||path.join(root,'doc/evidencias/stonekeep-floor-contrast-ref17');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname,f=path.resolve(root,'.'+decodeURIComponent(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(e?'':b);});});
// Wolf 01 origin [90,51]; player two tiles to the right, on the same mottled floor.
const spots=[{name:'lobo-01',wolf:19,at:[90,51],player:[92,51]},{name:'lobo-03',wolf:21,at:[99,54],player:[101,54]}];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true});const result={spots:[],errors:[]};try{
 for(const mode of ['antes','depois']){
  const ctx=await browser.newContext({viewport:{width:816,height:624}}),p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>result.errors.push(e.message));
  if(mode==='depois')await p.route('**/img/tilesets/Arena_Shared_Castle_Stone_V01_C.png',r=>r.fulfill({contentType:'image/png',body:fs.readFileSync(path.join(root,'img/tilesets/Arena_Shared_Castle_Stone_V01_C_REF17.png'))}));
  await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  await p.evaluate(()=>{const w=SceneManager._scene._commandWindow;w.selectSymbol('arenaDebugHub');w.processOk();});await p.waitForFunction(()=>SceneManager._scene._categories&&SceneManager._scene._categories.active);
  await p.evaluate(()=>{const w=SceneManager._scene._categories;w.selectSymbol('campaign');w.processOk();});await p.waitForFunction(()=>SceneManager._scene._entries.active);await p.evaluate(()=>{const w=SceneManager._scene._entries;w.selectSymbol('arenaWolfPatrol');w.processOk();});
  await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring()&&$gameMap.mapId()===12);
  for(const s of spots){
   const info=await p.evaluate(s=>{const e=$gameMap.event(s.wolf);e.locate(...s.at);e._locked=true;e.setDirection(6);$gamePlayer.locate(...s.player);$gamePlayer.setDirection(4);$gamePlayer.center(...s.player);$gameMap.events().forEach(v=>{if(v!==e)v._locked=true;});return {tile:[0,1,2,3].map(z=>$gameMap.tileId(s.at[0],s.at[1],z)),passable:$gameMap.isPassable(s.at[0],s.at[1],2)};},s);
   await p.waitForTimeout(700);const shot=path.join(out,s.name+'-'+mode+'.png');await p.screenshot({path:shot});
   const zoom=await p.evaluate(s=>{const x=$gameMap.adjustX(s.at[0])*48,y=$gameMap.adjustY(s.at[1])*48;return {x:Math.round(x-72),y:Math.round(y-72),width:240,height:192};},s);
   await p.screenshot({path:path.join(out,s.name+'-'+mode+'-recorte.png'),clip:zoom});
   result.spots.push({mode,...s,info});
  }
  const sheet=await p.evaluate(()=>ImageManager.loadTileset('Arena_Shared_Castle_Stone_V01_C')._url);result[mode]=sheet;await ctx.close();
 }
 const by=m=>result.spots.filter(s=>s.mode===m).map(s=>JSON.stringify(s.info));assert.deepEqual(by('antes'),by('depois'),'same tiles/passability in both captures');assert.deepEqual(result.errors,[]);
 fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({browser:await browser.version(),resolution:[816,624],...result,ownerEvaluation:'Pending: visual comparison REF17; candidate not active.'},null,2)+'\n');console.log('REF17 captures written');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
