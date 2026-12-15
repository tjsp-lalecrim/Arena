// Item 10 (REF07-B): one narrative block (R06, Shift Gate) with backdrop composition.
// Captures normal (1100x850) and smaller (640x480) windows, before (base data/plugin via
// route) and after, walks R06 pages with the keyboard, returns with Escape and leaves to
// R07 (standard layout again). Own static server on port 0 (or ARENA_URL).
const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/qualidade-composicao-narrativa'),base=process.env.ARENA_BASE||'5e340ca';
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
const old=f=>cp.execFileSync('git',['show',base+':'+f],{cwd:root});
{const a=JSON.parse(old('data/ArenaNarrative.json')),b=JSON.parse(fs.readFileSync(path.join(root,'data/ArenaNarrative.json')));const r=b.sections.find(s=>s.id==='R06');assert.equal(r.composition,'backdrop');delete r.composition;delete r.focus;assert.deepEqual(b,a,'only R06 composition fields added');}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.ARENA_URL||`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const result={};
 try{for(const [vw,vh,tag] of [[1100,850,'normal'],[640,480,'menor']])for(const phase of ['antes','depois']){
  const page=await browser.newPage({viewport:{width:vw,height:vh}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(phase==='antes')for(const f of ['data/ArenaNarrative.json','js/plugins/Arena_Narrative.js'])await page.route('**/'+f,r=>r.fulfill({body:old(f),contentType:f.endsWith('.json')?'application/json':'application/javascript'}));
  await page.goto(url);await page.waitForFunction(()=>window.ArenaNarrative&&SceneManager._scene instanceof Scene_Title,null,{timeout:60000});
  await page.evaluate(()=>{DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Elara',raceId:'breton',genderId:'female'});ArenaNarrative.startCampaign();});
  const ready=()=>page.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaNarrative&&SceneManager._scene.isActive()&&!SceneManager._scene._awaitNeutral&&Date.now()>=SceneManager._scene._readyAt&&SceneManager._scene._art.bitmap&&SceneManager._scene._art.bitmap.isReady());
  await ready();
  // Jump to R06 (ria section 5) with a plausible history, then redraw.
  await page.evaluate(()=>{const s=ArenaNarrative.state();s.phase='ria';s.section=5;s.word=0;s.history=[{phase:'ria',section:4,word:0}];MVStateStore.replace('arenaNarrative',s);SceneManager._scene.draw();});
  await ready();await page.waitForTimeout(150);
  const probe=()=>page.evaluate(()=>{const sc=SceneManager._scene,b=sc._body,a=sc._art;const st=ArenaNarrative.state();return {state:[st.phase,st.section,st.word],box:[Graphics.width,Graphics.height],body:[b.x,b.y,b.width,b.height,b.opacity],lines:sc._page.lines.length,page:[sc._page.next,sc._page.total],art:[Math.round(a.x),Math.round(a.y),Math.round(a.bitmap.width*a.scale.x),Math.round(a.bitmap.height*a.scale.y)],buttons:sc._buttons.map(v=>[v.id,v.rect.x,v.rect.y,v.rect.width,v.rect.height]),focus:sc._focus,shade:!!(sc._shade&&sc._shade.visible)};});
  const shot=n=>page.locator('canvas').first().screenshot({path:path.join(out,`${tag}-${phase}-${n}.png`)});
  const rows=[];rows.push(await probe());await shot('r06-p1');
  const key=async k=>{await ready();await page.keyboard.press(k,{delay:70});await page.waitForTimeout(220);};
  if(rows[0].page[0]<rows[0].page[1]){await key('Enter');rows.push(await probe());await shot('r06-p2');}
  await key('Enter');rows.push(await probe());await shot('r07');
  await key('Escape');rows.push(await probe());
  assert.deepEqual(errors,[]);result[tag+'-'+phase]=rows;await page.close();}
  for(const tag of ['normal','menor']){const A=result[tag+'-antes'],D=result[tag+'-depois'];
   const st=D.map(r=>r.state);assert.deepEqual(st[st.length-2],['ria',6,0],'Continue leaves R06 to R07');assert.deepEqual(st[st.length-1],st[st.length-3],'Escape returns to the last R06 page');assert.deepEqual(st[st.length-2],A[A.length-2].state);
   const d0=D[0];assert.equal(d0.shade,true);assert.equal(d0.body[4],0,'frameless body');
   assert.deepEqual(d0.art.slice(0,0),[]);assert(d0.art[0]<=0&&d0.art[1]<=0&&d0.art[0]+d0.art[2]>=d0.box[0]&&d0.art[1]+d0.art[3]>=d0.box[1],'art covers scene');
   for(const r of D)for(const b of r.buttons)assert(b[1]>=0&&b[2]>=0&&b[1]+b[3]<=r.box[0]&&b[2]+b[4]<=r.box[1],'controls inside');
   const r07=D[D.length-2];assert.equal(r07.shade,false);assert.equal(r07.body[4],255,'R07 keeps approved frame');assert.deepEqual(r07.body,A[A.length-2].body);}
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base,block:'R06 (Shift Gate)',result,pending:['owner visual approval','physical small-screen/touch test','no other block changed']},null,1)+'\n');
  console.log('PASS narrative backdrop sample',JSON.stringify({normal:result['normal-depois'][0],menor:result['menor-depois'][0]}));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
