// Character creation before/after for the portrait standardization sample.
// Candidates replace img/faces/* only inside this browser (page.route); the game
// files stay untouched. Own static server on port 0 (or ARENA_URL).
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),cand=path.join(root,'art/candidates/retratos-padronizacao-v01'),out=path.join(root,'doc/evidencias/retratos-padronizacao-v01');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
const races=[['dark_elf','male'],['nord','male'],['argonian','female']];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.ARENA_URL||`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[];
 try{for(const mode of ['antes','depois']){
  const page=await browser.newPage({viewport:{width:1100,height:850}});page.on('pageerror',e=>errors.push(e.message));
  if(mode==='depois')await page.route('**/img/faces/*.png',r=>{const f=path.join(cand,decodeURIComponent(path.basename(new URL(r.request().url()).pathname)));fs.existsSync(f)?r.fulfill({path:f,contentType:'image/png'}):r.continue();});
  await page.goto(url);
  await page.waitForFunction(()=>window.SceneManager&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive(),null,{timeout:60000});
  await page.evaluate(()=>{const w=SceneManager._scene._commandWindow;w.selectSymbol('newGame');w.processOk();});
  await page.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaCharacterCreation&&SceneManager._scene.isActive()&&ImageManager.isReady());
  for(const [race,gender] of races){
   await page.evaluate(({race,gender})=>{const s=SceneManager._scene;s._race.selectSymbol(race);s._gender.selectSymbol(gender);s.refreshDraft();},{race,gender});
   await page.waitForFunction(()=>ImageManager.isReady());await page.waitForTimeout(150);
   const rect=await page.evaluate(()=>{const c=document.querySelector('canvas').getBoundingClientRect(),s=SceneManager._scene._face,k=c.width/Graphics.width,p=s.getGlobalPosition?s.toGlobal(new PIXI.Point(0,0)):{x:s.x,y:s.y};return {x:c.left+(p.x-16)*k,y:c.top+(p.y-16)*k,w:176*k,h:176*k};});
   await page.screenshot({path:path.join(out,`criacao-${race}-${gender}-${mode}.png`)});
   await page.screenshot({path:path.join(out,`criacao-${race}-${gender}-${mode}-retrato.png`),clip:{x:Math.max(0,rect.x),y:Math.max(0,rect.y),width:rect.w,height:rect.h}});
  }
  await page.close();}
 if(errors.length)throw Error(errors.join('\n'));console.log('PASS capture');
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
