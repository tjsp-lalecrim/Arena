// Item 7: same battle (ArenaSpider.startLab, Stonekeep spider, real battle scene) shown
// with the active sheet and with the first generation exported by the same rules.
// The first generation replaces the runtime sheet only inside this browser (page.route).
// Captures idle and the strike impact frame, plus a 1:1 atlas board. Nothing is switched.
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');const controls=require('./battle-test-controls.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/aranha-geracoes'),first=path.join(root,'art/candidates/aranha-geracoes/Arena_Combat_spider_first_v01.png');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.ARENA_URL||`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[],rec={};
 try{for(const mode of ['ativa','primeira']){
  const p=await browser.newPage({viewport:{width:1100,height:850}});p.on('pageerror',e=>errors.push(e.message));const ctl=controls(p);
  if(mode==='primeira')await p.route(/Arena_Combat_spider_v01\.png/,r=>r.fulfill({path:first,contentType:'image/png'}));
  await p.goto(url);await p.waitForFunction(()=>window.ArenaSpider&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive(),null,{timeout:60000});
  await p.evaluate(()=>ArenaSpider.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle,null,{timeout:30000});
  await ctl.ready();await p.waitForTimeout(600);
  const info=await p.evaluate(()=>{const s=SceneManager._scene._spriteset._enemySprites[0];return {enemy:$gameTroop.members()[0].enemyId(),home:[s._homeX,s._homeY],bitmap:decodeURIComponent(s._arenaMotionBitmap?s._arenaMotionBitmap._url:(s.bitmap&&s.bitmap._url)||''),frame:[s._frame.x,s._frame.y,s._frame.width,s._frame.height]};});
  await p.locator('#GameCanvas').screenshot({path:`${out}/batalha-${mode}.png`});
  // strike: let the spider act (actor defends) and catch the impact frame
  await p.evaluate(()=>{Math.random=()=>.5;});
  await p.evaluate(()=>{const s=SceneManager._scene,w=s._actorCommandWindow;w.selectSymbol('guard');w.processOk();});
  let got=false;for(let i=0;i<200&&!got;i++){const f=await p.evaluate(()=>{const s=SceneManager._scene._spriteset&&SceneManager._scene._spriteset._enemySprites[0];return s&&s._frame?s._frame.y:-1;});if(f===160){const x=await p.evaluate(()=>SceneManager._scene._spriteset._enemySprites[0]._frame.x);if(x===448){await p.locator('#GameCanvas').screenshot({path:`${out}/ataque-${mode}.png`});got=true;}}await p.waitForTimeout(16);}
  rec[mode]={info,strikeCaptured:got};await p.close();}
  if(errors.length)throw Error(errors.join('\n'));
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({rec,errors,note:'Same troop, home and frame rectangles; only the sheet image differs between runs.'},null,1)+'\n');console.log(JSON.stringify(rec));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
