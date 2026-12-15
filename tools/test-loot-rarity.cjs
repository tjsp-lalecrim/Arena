// Rare highlight in the battle loot summary. Own static server, disposable Chrome
// profile, loot lab RAM session only (no personal saves, no data changes).
// FIXTURE rows are injected only into the summary window/test memory and are labelled as such.
// Optional ARENA_EVIDENCE_DIR (default doc/evidencias/qualidade-destaque-loot).
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.ARENA_EVIDENCE_DIR||path.join(root,'doc/evidencias/qualidade-destaque-loot'));
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname,f=path.resolve(root,'.'+decodeURIComponent(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(e?'':b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const checks=[],errors=[];
try{
 fs.mkdirSync(out,{recursive:true});browser=await chromium.launch({channel:'chrome',headless:true});
 async function session(viewport){
  const context=await browser.newContext({viewport,hasTouch:true}),p=await context.newPage();p.setDefaultTimeout(16000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await p.goto('http://127.0.0.1:'+server.address().port+'/');
  await p.waitForFunction(()=>window.ArenaLoot&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  await p.evaluate(()=>ArenaLoot.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive());
  await p.evaluate(()=>{$gameMessage.clear();});return {context,p};
 }
 const shot=(p,name)=>p.locator('#GameCanvas').screenshot({path:path.join(out,name)});
 // Record what each summary refresh writes, to assert the tag text per row.
 const instrument=p=>p.evaluate(()=>{const w=SceneManager._scene._arenaLootWindow;if(w._probe)return;w._probe=true;const draw=w.drawItem;w.drawItem=function(n){const c=this.contents,orig=c.drawText,texts=[];c.drawText=function(t){texts.push(String(t));return orig.apply(this,arguments);};try{draw.call(this,n);}finally{c.drawText=orig;}(this._drawn||(this._drawn={}))[n]=texts;};});
 const drawn=p=>p.evaluate(()=>{const w=SceneManager._scene._arenaLootWindow;return w._rows.map((r,i)=>({kind:r.kind,id:r.id,quantity:r.quantity,rare:!!r.rare,waiting:!!r.waiting,tag:(w._drawn[i]||[]).includes('RARO'),texts:w._drawn[i]||[]}));});
 async function battleTo(p){
  await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive());
  await p.evaluate(()=>{$gameTroop.members().forEach(e=>e.setHp(0));BattleManager.processVictory();});
  for(let n=0;n<150;n++){if(await p.evaluate(()=>!!(SceneManager._scene._arenaLootWindow&&SceneManager._scene._arenaLootWindow.visible)))break;if(await p.evaluate(()=>!!(SceneManager._scene._messageWindow&&SceneManager._scene._messageWindow.pause)))await p.keyboard.press('Enter',{delay:80});await p.waitForTimeout(100);}
  assert.equal(await p.evaluate(()=>SceneManager._scene._arenaLootWindow.visible),true);await instrument(p);await p.evaluate(()=>SceneManager._scene._arenaLootWindow.refresh());
 }

 // 1. Classification uses only metadata, never names (pure checks in the running game).
 let {context,p}=await session({width:1100,height:850});
 const rules=await p.evaluate(()=>{
  const free=$dataWeapons.length;$dataWeapons[free]=Object.assign(JsonEx.makeDeepCopy($dataWeapons[1]),{id:free,name:'Espada rara (FIXTURE sem metadado)'});
  try{return {
   gold:ArenaLoot.isRareRow({kind:'gold',quantity:5,rare:false}),
   rareBranchBook:ArenaLoot.isRareRow({kind:'item',id:5,quantity:1,category:'rare',rare:true}),
   sameBookNoFlag:ArenaLoot.isRareRow({kind:'item',id:5,quantity:1,category:'quest',rare:false}),
   potion:ArenaLoot.isRareRow({kind:'item',id:2,quantity:1,rare:false}),
   normalWeapon:ArenaLoot.isRareRow({kind:'weapon',id:1,quantity:1,rare:false}),
   legacyTagged:[[ 'weapon',3],['weapon',4],['armor',3],['armor',4]].map(([k,id])=>ArenaLoot.isRareRow({kind:k,id,quantity:1,rare:false})),
   nameOnly:ArenaLoot.isRareRow({kind:'weapon',id:free,quantity:1,rare:false}),
   tagged:['$dataItems','$dataWeapons','$dataArmors'].flatMap(t=>window[t].filter(x=>x&&x.meta&&x.meta.ArenaRare).map(x=>t+':'+x.id))
  };}finally{$dataWeapons.length=free;}});
 assert.deepEqual(rules,{gold:false,rareBranchBook:true,sameBookNoFlag:false,potion:false,normalWeapon:false,legacyTagged:[true,true,true,true],nameOnly:false,tagged:['$dataWeapons:3','$dataWeapons:4','$dataArmors:3','$dataArmors:4']});
 checks.push('Rare = roll rare flag or <ArenaRare> in the database only; gold, potion, same book without flag, normal weapon and a name containing "rara" without metadata are not rare');

 // 2. Real battle, real tables, forced roll (rng 0 = every category hits): gold, gear, potion and rare-branch book.
 const before=await p.evaluate(()=>({gold:$gameParty.gold(),items:JsonEx.makeDeepCopy($gameParty._items),weapons:JsonEx.makeDeepCopy($gameParty._weapons),armors:JsonEx.makeDeepCopy($gameParty._armors)}));
 await p.evaluate(()=>{const roll=MVLootRules.roll;window.restoreRoll=()=>{MVLootRules.roll=roll;};MVLootRules.roll=t=>roll(t,()=>0);BattleManager.setup(2,false,false);SceneManager.push(Scene_Battle);});
 await battleTo(p);await p.evaluate(()=>restoreRoll());
 const real=await drawn(p),record=await p.evaluate(()=>BattleManager._arenaLootResult);
 const book=real.find(r=>r.rare);assert.ok(book,'rare-branch book present');assert.equal(book.tag,true);assert.ok([5,6].includes(book.id));
 assert.deepEqual(real.filter(r=>r.tag).map(r=>r.kind+':'+r.id),[book.kind+':'+book.id]);
 assert.ok(real.some(r=>r.kind==='gold'&&!r.tag)&&real.some(r=>(r.kind==='weapon'||r.kind==='armor')&&!r.tag)&&real.some(r=>r.kind==='item'&&r.id===2&&!r.tag),'normal rows stay plain');
 const names=await p.evaluate(rows=>rows.map(r=>r.kind==='gold'?'Ouro':ArenaInventory.resolve(r).name),real);
 real.forEach((r,i)=>{assert.ok(r.texts.includes('×'+r.quantity),'quantity drawn');assert.ok(r.texts.includes((r.waiting?'Reserva · ':'')+names[i])||r.kind==='gold','name drawn');});
 const help=async()=>p.evaluate(()=>{const w=SceneManager._scene._arenaLootWindow,c=w.contents,orig=c.drawText,texts=[];c.drawText=function(t){texts.push(String(t));return orig.apply(this,arguments);};try{w.updateHelp();}finally{c.drawText=orig;}return texts.join(' ');});
 await p.evaluate(i=>SceneManager._scene._arenaLootWindow.select(i),real.indexOf(book));assert.match(await help(),/^Item raro\. /);
 await shot(p,'01-batalha-real-livro-raro.png');
 await p.evaluate(i=>SceneManager._scene._arenaLootWindow.select(i),real.findIndex(r=>r.kind==='gold'));assert.doesNotMatch(await help(),/raro/i);
 checks.push('Real goblin battle with forced roll: only the rare-branch book shows the RARO tag and gold frame; gold, gear and potion unchanged; help line says "Item raro." only on it');
 // Single grant and unchanged quantities: inventory delta equals the record; closing/reopening does not grant again.
 const delta=await p.evaluate(b=>{const d={gold:$gameParty.gold()-b.gold};for(const [k,t] of [['items','item'],['weapons','weapon'],['armors','armor']])for(const id of Object.keys($gameParty['_'+k]))if(($gameParty['_'+k][id]||0)!==(b[k][id]||0))d[t+':'+id]=$gameParty['_'+k][id]-(b[k][id]||0);return d;},before);
 const expected={};for(const r of record.received){const k=r.kind==='gold'?'gold':r.kind+':'+r.id;expected[k]=(expected[k]||0)+r.quantity;}
 assert.deepEqual(delta,expected);
await p.keyboard.press('ArrowDown',{delay:60});await p.keyboard.press('ArrowUp',{delay:60});
 await p.keyboard.press('Enter',{delay:80});await p.waitForFunction(()=>!SceneManager._scene._arenaLootWindow.visible);
 assert.deepEqual(await p.evaluate(b=>{const d={gold:$gameParty.gold()-b.gold};for(const [k,t] of [['items','item'],['weapons','weapon'],['armors','armor']])for(const id of Object.keys($gameParty['_'+k]))if(($gameParty['_'+k][id]||0)!==(b[k][id]||0))d[t+':'+id]=$gameParty['_'+k][id]-(b[k][id]||0);return d;},before),expected);
 assert.equal(await p.evaluate(()=>Object.keys(ArenaLoot.snapshot().receipts).length),1);
 checks.push('Grant happens once: inventory/gold delta equals the receipt; arrow navigation and Enter close keep the same totals');
 await context.close();

 // 3. FIXTURE (summary only, nothing granted): legacy <ArenaRare> gear in reserve plus normal rows, long names, scrolling.
 ({context,p}=await session({width:1100,height:850}));
 await p.evaluate(()=>{BattleManager.setup(2,false,false);SceneManager.push(Scene_Battle);});
 await battleTo(p);
 const inv0=await p.evaluate(()=>JSON.stringify([$gameParty._gold,$gameParty._items,$gameParty._weapons,$gameParty._armors,ArenaLoot.snapshot()]));
 await p.evaluate(()=>{BattleManager._arenaLootDisplay={exp:12,origins:[],sources:[],
  received:[{kind:'gold',quantity:9,rare:false},{kind:'item',id:2,quantity:2,rare:false},{kind:'item',id:6,quantity:1,category:'rare',rare:true},{kind:'weapon',id:1,quantity:1,rare:false},{kind:'armor',id:3,quantity:1,rare:false}],
  pending:[{kind:'weapon',id:4,quantity:1,rare:true},{kind:'item',id:5,quantity:1,rare:false}]};SceneManager._scene._arenaLootWindow._drawn={};SceneManager._scene._arenaLootWindow.hide();});
 await p.waitForFunction(()=>SceneManager._scene._arenaLootWindow.visible);await instrument(p);await p.evaluate(()=>SceneManager._scene._arenaLootWindow.refresh());
 const fx=await drawn(p);
 assert.deepEqual(fx.slice(0,6).map(r=>r.tag),[false,false,true,false,true,true]);
 assert.ok(fx[5].texts.includes('Reserva · Espada curta rara'));
 assert.deepEqual(fx.map(r=>r.quantity),[9,2,1,1,1,1,1]);
 await p.evaluate(()=>{const w=SceneManager._scene._arenaLootWindow;w.select(4);w.refresh();});await shot(p,'02-fixture-legado-reserva.png');
 for(let i=0;i<4&&await p.evaluate(()=>SceneManager._scene._arenaLootWindow.index())<6;i++){await p.keyboard.press('ArrowDown',{delay:60});await p.waitForTimeout(120);}
 assert.equal(await p.evaluate(()=>SceneManager._scene._arenaLootWindow.index()),6);assert.ok(await p.evaluate(()=>SceneManager._scene._arenaLootWindow.topRow()>0));await shot(p,'03-fixture-rolagem.png');
 const scrolled=await drawn(p);assert.equal(scrolled[6].tag,false);assert.ok(scrolled[6].texts.includes('Reserva · Livro de Cura'));
 assert.equal(await p.evaluate(()=>JSON.stringify([$gameParty._gold,$gameParty._items,$gameParty._weapons,$gameParty._armors,ArenaLoot.snapshot()])),inv0);
 checks.push('FIXTURE summary (no grant): legacy <ArenaRare> armour/weapon (also in reserve) and the rare-branch book tagged; same book without flag, gold, potion and normal gear plain; quantities kept; scroll to the last row');
 // Tag and name stay inside the row; quantity column unchanged.
 const geometry=await p.evaluate(()=>{const w=SceneManager._scene._arenaLootWindow,r=w.itemRect(2);return {row:r.width,name:r.width-135-(Math.ceil(w.textWidth('RARO'))+24),tagRight:r.x+r.width-91,qtyLeft:r.x+r.width-85,inside:w.x>=0&&w.y>=0&&w.x+w.width<=Graphics.boxWidth&&w.y+w.height<=Graphics.boxHeight};});
 assert.ok(geometry.tagRight<=geometry.qtyLeft&&geometry.name>300&&geometry.inside);
 await context.close();

 // 4. Smaller browser window: same fixture at 640×480.
 ({context,p}=await session({width:640,height:480}));
 await p.evaluate(()=>{BattleManager.setup(2,false,false);SceneManager.push(Scene_Battle);});await battleTo(p);
 await p.evaluate(()=>{BattleManager._arenaLootDisplay={exp:12,origins:[],sources:[],received:[{kind:'gold',quantity:9,rare:false},{kind:'item',id:6,quantity:1,category:'rare',rare:true},{kind:'armor',id:3,quantity:1,rare:false}],pending:[{kind:'weapon',id:4,quantity:1,rare:true}]};SceneManager._scene._arenaLootWindow.hide();});
 await p.waitForFunction(()=>SceneManager._scene._arenaLootWindow.visible);await p.waitForTimeout(100);await p.evaluate(()=>{const w=SceneManager._scene._arenaLootWindow;w.select(1);w.refresh();});await shot(p,'04-fixture-janela-640x480.png');
 checks.push('640×480 window: same layout scaled with the canvas, tag and names readable (see capture)');
 await context.close();

 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({date:new Date().toISOString(),browser:browser.version(),checks,screenshots:fs.readdirSync(out).filter(f=>f.endsWith('.png')).sort(),fixtures:'Rows in groups 3/4 are FIXTURES injected only into the summary display; nothing granted or saved.'},null,2)+'\n');
 console.log('PASS',checks.length,'loot rarity groups');
}catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();server.close();}})();
