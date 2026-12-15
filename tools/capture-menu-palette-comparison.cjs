// Item 13: localized menu palette comparison on the inventory screen only.
// "ativa" = the approved menu chrome (ArenaBattleUI.theme). "pedra-latao" = a candidate built
// from DIRECAO_DE_ARTE "Paleta-base" (charcoal/slate, aged brass, ivory, amber), injected only
// inside this browser page before the scene opens. No game file is changed; the active palette stays.
// Own static server on port 0, battle lab RAM session, no saves.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/qualidade-paleta-menus');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{s.writeHead(e?404:200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(e?'':b);});});
// Candidate chrome: same geometry, radii and line widths as menuChrome; only colours differ.
const candidate={back:['rgba(35,38,43,0.96)','rgba(23,25,29,0.95)','rgba(14,15,18,0.97)'],outer:'#a58a55',inner:'#343a40',top:'#d8ccaf',cursor:['#5c4232','#33261d'],cursorLine:'#d28b43',scene:['#1f2226','#0e0f12']};
const active={back:['rgba(18,32,34,0.96)','rgba(8,17,20,0.94)','rgba(4,10,13,0.97)'],outer:'#82775c',inner:'#34494b',top:'#b4a581',cursor:['#376669','#173539'],cursorLine:'#aa9b72',scene:['#142027','#080f13']};
function lum(h){const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2];}
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return Math.round((Math.max(x,y)+.05)/(Math.min(x,y)+.05)*100)/100;};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({channel:'chrome',headless:true});const shots=[];
 try{for(const [vw,vh,size] of [[1100,850,'normal'],[640,480,'menor']])for(const name of ['ativa','pedra-latao']){
  const page=await browser.newPage({viewport:{width:vw,height:vh}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForFunction(()=>window.ArenaInventory&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  await page.evaluate(()=>ArenaBattle.startLab());await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring());
  if(name!=='ativa')await page.evaluate(P=>{
   const rounded=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();};
   const base=ArenaBattleUI.theme;ArenaBattleUI.theme=function(w){base(w);
    w._refreshBack=function(){var b=new Bitmap(this.width,this.height),c=b._context,g=c.createLinearGradient(0,0,0,this.height);g.addColorStop(0,P.back[0]);g.addColorStop(.4,P.back[1]);g.addColorStop(1,P.back[2]);rounded(c,2,2,this.width-4,this.height-4,8);c.fillStyle=g;c.fill();b._setDirty();this._windowBackSprite.bitmap=b;this._windowBackSprite.setFrame(0,0,this.width,this.height);this._windowBackSprite.move(0,0);};
    w._refreshFrame=function(){var b=new Bitmap(this.width,this.height),c=b._context;rounded(c,1.5,1.5,this.width-3,this.height-3,8);c.strokeStyle=P.outer;c.lineWidth=1.5;c.stroke();rounded(c,4,4,this.width-8,this.height-8,5);c.strokeStyle=P.inner;c.lineWidth=1;c.stroke();c.strokeStyle=P.top;c.beginPath();c.moveTo(12,3);c.lineTo(this.width-12,3);c.stroke();b._setDirty();this._windowFrameSprite.bitmap=b;this._windowFrameSprite.setFrame(0,0,this.width,this.height);};
    var cur=w._refreshCursor;w._refreshCursor=function(){cur.call(this);var b=this._windowCursorSprite.bitmap;if(b&&b.width>1&&b.height>1){b.clear();b.gradientFillRect(0,0,b.width,b.height,P.cursor[0],P.cursor[1],true);b.fillRect(0,b.height-2,b.width,2,P.cursorLine);}};
    w._refreshAllParts();return w;};
   const bg=Scene_ArenaInventory.prototype.createBackground;Scene_ArenaInventory.prototype.createBackground=function(){bg.call(this);this._backgroundSprite.bitmap.gradientFillRect(0,0,Graphics.width,Graphics.height,P.scene[0],P.scene[1],true);};
  },candidate);
  await page.evaluate(()=>{$gameParty.gainItem($dataItems[1],3);$gameParty.gainItem($dataItems[2],2);$gameParty.gainItem($dataWeapons[2],1);ArenaInventory.open('inventory');});
  await page.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaInventory&&SceneManager._scene.isActive());await page.waitForTimeout(400);
  const shot=async v=>{const f=`${size}-${name}-${v}.png`;await page.locator('canvas').first().screenshot({path:path.join(out,f)});shots.push(f);};
  await shot('itens');
  await page.evaluate(()=>SceneManager._scene.setMode('equipment'));await page.waitForTimeout(300);await shot('equipamento');
  await page.evaluate(()=>{const w=SceneManager._scene._itemWindow;w.select(Math.max(0,w._data.findIndex(x=>x&&DataManager.isWeapon(x)&&x.id===2)));});await page.keyboard.press('Enter',{delay:90});
  await page.waitForFunction(()=>SceneManager._scene._confirm.visible,null,{timeout:6000}).catch(async e=>{console.log(await page.evaluate(()=>{const s=SceneManager._scene,w=s._itemWindow;return {idx:w.index(),active:w.active,item:w.item()&&w.item().name,help:s._helpWindow._text,data:w._data.map(x=>x&&x.name)};}));throw e;});await page.waitForTimeout(400);await shot('confirmacao');
  await page.keyboard.press('Escape',{delay:90});await page.waitForFunction(()=>!SceneManager._scene._confirm.visible);
  assert.deepEqual(errors,[]);await page.close();}
  const text={'texto comum #b7c1bc':'#b7c1bc','texto focado #fff3d0':'#fff3d0','título #e2cf9c':'#e2cf9c','dica #aeb9b4':'#aeb9b4'};
  const contrast={};for(const [k,P] of [['ativa',active],['pedra-latao',candidate]]){const bgMid='#'+P.back[1].match(/\d+/g).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('');contrast[k]={fundo:bgMid,cursor:P.cursor[0]};for(const [t,c] of Object.entries(text))contrast[k][t]={fundo:ratio(c,bgMid),cursor:ratio(c,P.cursor[0])};}
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({escopo:'Scene_ArenaInventory, só no navegador da captura',ativa:active,candidata:candidate,contraste:contrast,capturas:shots},null,1)+'\n');
  console.log('PASS',shots.length,'captures',JSON.stringify(contrast));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
