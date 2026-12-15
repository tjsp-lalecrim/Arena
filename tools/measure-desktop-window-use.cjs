// Item 14 (REF14, desktop part): measures how the game uses a desktop browser window.
// Read-only diagnosis, nothing in the game is changed. For each window size it records the
// canvas CSS size, MV _realScale, share of the window area, backing-store resolution and
// device pixels per game pixel, with stretch off (MV desktop default) and with F3 (stretch on).
// F4 (Fullscreen API) is attempted and its outcome recorded; headless Chrome cannot show a real
// fullscreen, so "fullscreen" sizes are emulated as the bare monitor size without browser chrome.
// Own static server on port 0; battle lab RAM session; inventory scene as the text-heavy sample.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/qualidade-janela-desktop');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{s.writeHead(e?404:200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(e?'':b);});});
// Windowed sizes subtract a typical Chrome tab strip + toolbar (~ 87 px) and the Windows taskbar (40 px).
const cases=[
 {id:'1366x768-janela',w:1366,h:641,dpr:1,note:'notebook 1366×768, Chrome em janela maximizada'},
 {id:'1536x864-janela',w:1536,h:737,dpr:1.25,note:'monitor 1920×1080 com escala do Windows 125%, janela maximizada'},
 {id:'1920x1080-janela',w:1920,h:953,dpr:1,note:'monitor 1920×1080 (100%), janela maximizada'},
 {id:'1920x1080-tela-cheia',w:1920,h:1080,dpr:1,note:'monitor 1920×1080 sem interface do navegador (equivale a F11/F4)'},
 {id:'2560x1440-janela',w:2560,h:1313,dpr:1,note:'monitor 2560×1440 (100%), janela maximizada'},
 {id:'1100x850-janela',w:1100,h:850,dpr:1,note:'janela média usada nas capturas do projeto'}];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({channel:'chrome',headless:true});const rows=[];
 try{for(const c of cases){const ctx=await browser.newContext({viewport:{width:c.w,height:c.h},deviceScaleFactor:c.dpr}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForFunction(()=>window.ArenaInventory&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  await page.evaluate(()=>ArenaBattle.startLab());await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring());
  await page.evaluate(()=>{$gameParty.gainItem($dataItems[2],2);ArenaInventory.open('inventory');});await page.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaInventory&&SceneManager._scene.isActive());await page.waitForTimeout(300);
  const probe=()=>page.evaluate(()=>{const r=Graphics._canvas.getBoundingClientRect(),W=innerWidth,H=innerHeight,dpr=devicePixelRatio;return {stretch:Graphics._stretchEnabled,realScale:+Graphics._realScale.toFixed(3),game:[Graphics.width,Graphics.height],css:[Math.round(r.width),Math.round(r.height)],areaPct:+(100*r.width*r.height/(W*H)).toFixed(1),backing:[Graphics._canvas.width,Graphics._canvas.height],devicePxPerGamePx:+(r.width*dpr/Graphics.width).toFixed(2),fullscreen:!!document.fullscreenElement};});
  const off=await probe();await page.screenshot({path:path.join(out,c.id+'-padrao.png')});
  await page.keyboard.press('F3',{delay:60});await page.waitForTimeout(250);const on=await probe();await page.screenshot({path:path.join(out,c.id+'-f3-esticado.png')});
  await page.keyboard.press('F3',{delay:60});await page.waitForTimeout(250);const back=await probe();assert.deepEqual(back.css,off.css,'F3 toggles back');
  await page.keyboard.press('F4',{delay:60});await page.waitForTimeout(400);const f4=await probe();
  assert.deepEqual(errors,[]);rows.push({...c,padrao:off,f3:on,f4AfterKey:{fullscreen:f4.fullscreen,css:f4.css}});await ctx.close();}
  // 1:1 crop of the same text area at default and stretched sizes, for sharpness comparison.
  fs.writeFileSync(path.join(out,'medidas.json'),JSON.stringify(rows,null,1)+'\n');
  for(const r of rows)console.log(r.id.padEnd(22),'padrão',r.padrao.css.join('×'),r.padrao.areaPct+'%','| F3',r.f3.css.join('×'),r.f3.areaPct+'%','escala',r.f3.realScale,'px/px',r.f3.devicePxPerGamePx,'| F4 fullscreen:',r.f4AfterKey.fullscreen);
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
