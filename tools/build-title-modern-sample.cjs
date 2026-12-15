// Item 16 (REF16): ONE isolated title modernization sample. Same vector paths as the approved
// master (art/masters/ref16-logo-v01/title-logo-v01.svg), so spelling, line breaks, proportions
// and hierarchy (The Elder / Scrolls / Arena) are byte-identical; only the finish changes:
// cleaner polished-brass gradient with a soft horizon, thinner dark outline and a softer, deeper
// shadow. The approved master and img/titles2/Arena_logo_v01.png are NOT touched; the candidate
// lives in art/candidates/titulo-modernizacao-v01/ and is shown in the game only through a
// browser route in the capture (before/after at 1100×850 and 640×480).
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const R=path.resolve(__dirname,'..'),master=path.join(R,'art/masters/ref16-logo-v01/title-logo-v01.svg'),dir=path.join(R,'art/candidates/titulo-modernizacao-v01'),ev=path.join(R,'doc/evidencias/qualidade-titulo-modernizacao');
const approvedPng=path.join(R,'img/titles2/Arena_logo_v01.png'),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const before={svg:hash(master),png:hash(approvedPng)};
let svg=fs.readFileSync(master,'utf8');
const paths=s=>s.match(/<path [^>]*>/g).join('\n');const groups=s=>s.match(/<g aria-label[^>]*>/g).join('\n');
const defs='<defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7efd9"/><stop offset=".42" stop-color="#e3cc9a"/><stop offset=".5" stop-color="#b88d52"/><stop offset=".62" stop-color="#d1ad6c"/><stop offset="1" stop-color="#8c6232"/></linearGradient>'+
 '<filter id="shadow" x="-15%" y="-25%" width="130%" height="160%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="#050505" flood-opacity=".75"/><feDropShadow dx="0" dy=".4" stdDeviation=".2" flood-color="#0b0806" flood-opacity=".9"/></filter></defs>';
const cand=svg.replace(/<defs>[\s\S]*?<\/defs>/,defs).replace('stroke="#332015" stroke-width="1.25"','stroke="#1d140d" stroke-width=".8"').replace('<desc>','<desc>CANDIDATE item 16 (finish only, same paths as the approved V01). ');
assert.equal(paths(cand),paths(svg),'paths identical');assert.equal(groups(cand),groups(svg),'line placement identical');assert.notEqual(cand,svg);
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(ev,{recursive:true});const candSvg=path.join(dir,'title-logo-modern-v01.svg'),candPng=path.join(dir,'Arena_logo_modern_v01.png');fs.writeFileSync(candSvg,cand);
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css'};
const server=http.createServer((q,s)=>{const p=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{s.writeHead(e?404:200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(e?'':b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';const b=await chromium.launch({channel:'chrome',headless:true});try{
 // Same export recipe as tools/export-title-logo.cjs (1000×620 @2x, transparent).
 const p=await b.newPage({viewport:{width:1000,height:620},deviceScaleFactor:2});
 await p.setContent('<html><head><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>'+cand+'</body></html>');await p.locator('svg').screenshot({path:candPng,omitBackground:true});await p.close();
 const rows=[];
 for(const [vw,vh,size] of [[1100,850,'normal'],[640,480,'menor']])for(const v of ['aprovado','candidato']){
  const page=await b.newPage({viewport:{width:vw,height:vh}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(v==='candidato')await page.route('**/img/titles2/Arena_logo_v01.png',r=>r.fulfill({body:fs.readFileSync(candPng),contentType:'image/png'}));
  await page.goto(url);await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());await page.waitForTimeout(800);
  const geo=await page.evaluate(()=>{const s=SceneManager._scene._gameTitleSprite.children[0],w=SceneManager._scene._commandWindow;return {logo:[Math.round(s.x),Math.round(s.y),Math.round(s.width*s.scale.x),Math.round(s.height*s.scale.y)],menuY:w.y,bitmap:[s.bitmap.width,s.bitmap.height]};});
  await page.locator('canvas').first().screenshot({path:path.join(ev,`${size}-${v}.png`)});assert.deepEqual(errors,[]);rows.push({size,v,...geo});await page.close();}
 for(const size of ['normal','menor']){const a=rows.find(r=>r.size===size&&r.v==='aprovado'),c=rows.find(r=>r.size===size&&r.v==='candidato');assert.deepEqual(c.logo,a.logo,'same placement');assert.deepEqual(c.bitmap,a.bitmap,'same bitmap size');}
 // Detail board: both logos on the approved background area, 1:1 crops of "Arena".
 const img=f=>'data:image/png;base64,'+fs.readFileSync(path.join(ev,f)).toString('base64');const n=rows.find(r=>r.size==='normal'&&r.v==='aprovado').logo;
 const pg=await b.newPage();const data=await pg.evaluate(async([A,C,L])=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});const a=await ld(A),c=await ld(C);const cv=document.createElement('canvas');cv.width=L[2]*2+24;cv.height=L[3]+34;const x=cv.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#ddd';x.font='14px monospace';x.fillText('Aprovado V01 (901dfcb)',6,16);x.fillText('Candidato: mesmo traçado, novo acabamento',L[2]+18,16);const X=L[0]-L[2]/2,Y=L[1]-L[3]/2;x.drawImage(a,X,Y,L[2],L[3],0,26,L[2],L[3]);x.drawImage(c,X,Y,L[2],L[3],L[2]+24,26,L[2],L[3]);return cv.toDataURL();},[img('normal-aprovado.png'),img('normal-candidato.png'),n]);
 fs.writeFileSync(path.join(ev,'comparacao-logo.png'),Buffer.from(data.split(',')[1],'base64'));
 // Full-resolution detail of the master exports (2000×1240) on a dark plate: the word Arena.
 const png=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
 const det=await pg.evaluate(async([A,C])=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});const a=await ld(A),c=await ld(C);const cv=document.createElement('canvas');cv.width=1240;cv.height=360;const x=cv.getContext('2d');x.fillStyle='#2a2f3a';x.fillRect(0,0,1240,360);x.fillStyle='#ddd';x.font='16px monospace';x.fillText('Aprovado V01 · exportação 2000×1240, recorte 1:1',8,20);x.fillText('Candidato · mesmo recorte',632,20);x.drawImage(a,680,860,600,320,8,32,600,320);x.drawImage(c,680,860,600,320,632,32,600,320);return cv.toDataURL();},[png(approvedPng),png(candPng)]);
 fs.writeFileSync(path.join(ev,'detalhe-arena-1x1.png'),Buffer.from(det.split(',')[1],'base64'));
 assert.deepEqual({svg:hash(master),png:hash(approvedPng)},before,'approved files untouched');
 fs.writeFileSync(path.join(ev,'resultado.json'),JSON.stringify({aprovadoIntacto:before,candidato:{svg:hash(candSvg),png:hash(candPng)},posicionamento:rows},null,1)+'\n');
 console.log('PASS title modernization sample',JSON.stringify(rows));
}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
