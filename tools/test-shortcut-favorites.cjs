// REF01 focal check: favorites for the battle shortcut picker. Own static server
// (port 0), disposable Chrome profile, technical battle lab; no personal saves.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=process.env.ARENA_EVIDENCE_DIR||path.join(root,'doc/evidencias/qualidade-favoritos-atalhos');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff','.ogg':'audio/ogg','.m4a':'audio/mp4'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname,f=path.resolve(root,'.'+decodeURIComponent(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});res.end(e?'':b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1100,height:800}}),errors=[],checks=[],url='http://127.0.0.1:'+server.address().port+'/';
 page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 const controls=require('./battle-test-controls.cjs')(page),key=controls.key,ready=controls.ready,ev=(f,a)=>page.evaluate(f,a);
 const title=()=>page.waitForFunction(()=>window.ArenaBattleUI&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
 const lab=()=>page.waitForFunction(()=>$gameMap.mapId()===7&&SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring()&&$gamePlayer.canMove());
 const snap=()=>ev(()=>{const s=ArenaPersistence.snapshot();return {favorites:s.favorites,hotbar:s.hotbar};});
 async function enter(){await ev(()=>{$gameSelfSwitches.setValue([7,2,'A'],false);$gamePlayer.locate(7,6);$gamePlayer.setDirection(8);});await key('Enter');await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive());assert.equal(await ready(),'actor');
  await ev(()=>{const e=$gameTroop.members()[0];e._paramPlus[0]+=3000;e.recoverAll();window.uses=[];if(!window.usePatched){window.usePatched=true;const use=Game_Battler.prototype.useItem;Game_Battler.prototype.useItem=function(item){if(this.isActor())uses.push({kind:DataManager.isItem(item)?'item':'skill',id:item.id});return use.apply(this,arguments);};}});}
 async function openPicker(slot){await key('c');await page.waitForFunction(()=>SceneManager._scene._arenaHotbar.active&&SceneManager._scene._arenaConfiguring);await ev(s=>SceneManager._scene._arenaHotbar.select(s),slot);await key('Enter');await page.waitForFunction(()=>SceneManager._scene._arenaPicker.active);}
 const pickerData=()=>ev(()=>SceneManager._scene._arenaPicker._data.map(i=>i?(DataManager.isItem(i)?'item:':'skill:')+i.id:null));
 const pick=ref=>ev(ref=>{const w=SceneManager._scene._arenaPicker;const i=w._data.findIndex(x=>x&&(DataManager.isItem(x)?'item:':'skill:')+x.id===ref);if(i<0)throw Error('not listed '+ref);w.select(i);return i;},ref);
 const help=()=>ev(()=>SceneManager._scene._helpWindow._text);
 const inventory=()=>ev(()=>({items:$gameParty.items().map(i=>[i.id,$gameParty.numItems(i)]),vigor:ArenaResources.snapshot().vigor.current,mp:$gameActors.actor(1).mp}));

 await page.goto(url);await title();await ev(()=>ArenaBattle.startLab());await lab();await ev(()=>{ArenaBattle.prepare();Math.random=()=>.5;});
 assert.deepEqual((await snap()).favorites,[]);checks.push('New game: favorites start as an empty list in the existing arena namespace.');
 // Synthetic current-build fixture with favorites removed; not an actual prior-build save.
 await ev(()=>{ArenaPersistence.setShortcut('battle.4',{kind:'item',id:2});const st=$gameSystem._persistentState.namespaces.arena;delete st.data.favorites;$gameSystem.onBeforeSave();if(!DataManager.saveGame(19))throw Error('save');});
 const legacy=await ev(()=>JSON.parse(StorageManager.load(19)));assert.equal('favorites' in legacy.system._persistentState.namespaces.arena.data,false);
 await page.reload();await title();await ev(()=>{if(!DataManager.loadGame(19))throw Error('load');$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await lab();
 let s=await snap();assert.deepEqual(s.favorites,[]);assert.deepEqual(s.hotbar['battle.4'],{kind:'item',id:2});
 checks.push('Synthetic current-build save without favorites loads with favorites=[]; its shortcut association and other data are preserved.');

 await enter();const before=await inventory();
 // Keyboard: mark in the picker; order stays fixed while open; cancel associates nothing.
 await openPicker(0);const first=await pickerData();await pick('skill:6');await key('f');assert.deepEqual((await snap()).favorites,[{kind:'skill',id:6}]);assert.match(await help(),/Técnica · [^\n]*\nFavorito · F: desmarcar/);
 assert.deepEqual(await pickerData(),first,'cursor list does not jump while the picker is open');
 await pick('item:2');await key('f');await pick('skill:10');await key('f');await key('f');
 assert.deepEqual((await snap()).favorites,[{kind:'skill',id:6},{kind:'item',id:2}],'unmark removes only that favorite');
 await page.locator('#GameCanvas').screenshot({path:path.join(out,'01-seletor-marcacao.png')});
 await key('Escape');assert.equal(await ev(()=>SceneManager._scene._arenaHotbar.active),true);assert.equal((await snap()).hotbar['battle.1']===undefined||(await snap()).hotbar['battle.1']===null,true);await key('Escape');
 assert.deepEqual(await inventory(),before);assert.equal(await ev(()=>uses.length),0);
 checks.push('Keyboard F marks/unmarks in the picker; help names kind, cost and state; list order fixed while open; Esc leaves the slot empty with no use or payment.');
 // Reopen: favorites first, then the previous list without duplicates.
 await openPicker(0);const data=await pickerData();assert.deepEqual(data.slice(0,3),[null,'skill:6','item:2']);assert.equal(new Set(data.filter(Boolean)).size,data.filter(Boolean).length);
 await page.locator('#GameCanvas').screenshot({path:path.join(out,'02-favoritos-primeiro.png')});
 await ev(()=>SceneManager._scene._arenaPicker.select(1));await key('Enter');await key('Escape');assert.deepEqual((await snap()).hotbar['battle.1'],{kind:'skill',id:6});
 await openPicker(1);await ev(()=>SceneManager._scene._arenaPicker.select(2));await key('Enter');await key('Escape');assert.deepEqual((await snap()).hotbar['battle.2'],{kind:'item',id:2});
 checks.push('Reopened picker lists favorites first (marking order) and the rest once; Enter associates the chosen favorite to the slot.');
 // Mouse: the card star toggles without selecting the action or using the item.
 await ev(()=>{const s=SceneManager._scene;s._actorCommandWindow.selectSymbol('item');s._actorCommandWindow.processOk();});await page.waitForFunction(()=>SceneManager._scene._itemWindow.active);
 const starAt=async(win,ref)=>{const p=await ev(({win,ref})=>{const w=SceneManager._scene[win],i=w._data.findIndex(x=>x&&(DataManager.isItem(x)?'item:':'skill:')+x.id===ref),r=w.itemRect(i);return {x:w.x+w.padding+r.x+r.width-22,y:w.y+w.padding+r.y+22};},{win,ref});const box=await page.locator('#GameCanvas').boundingBox(),k=box.width/816;return {x:box.x+p.x*k,y:box.y+p.y*k};};
 let at=await starAt('_itemWindow','item:3');await page.mouse.click(at.x,at.y);await page.waitForTimeout(250);
 assert.equal(await ev(()=>ArenaPersistence.isFavorite({kind:'item',id:3})),true);assert.equal(await ev(()=>SceneManager._scene._itemWindow.active),true);assert.equal(await ev(()=>uses.length),0);
 await page.locator('#GameCanvas').screenshot({path:path.join(out,'03-itens-estrela-mouse.png')});
 await page.mouse.click(at.x,at.y);await page.waitForTimeout(250);assert.equal(await ev(()=>ArenaPersistence.isFavorite({kind:'item',id:3})),false);
 await key('Escape');assert.deepEqual(await inventory(),before);
 checks.push('Mouse click on the card star in Itens marks and unmarks without confirming, targeting or consuming the item.');
 // Unmarking never deletes an association.
 await ev(()=>{const s=SceneManager._scene;s._actorCommandWindow.selectSymbol('skill');s._actorCommandWindow.processOk();});await page.waitForFunction(()=>SceneManager._scene._skillWindow.active);
 await ev(()=>{const w=SceneManager._scene._skillWindow;w.select(w._data.findIndex(x=>x.id===6));});await key('f');assert.equal(await ev(()=>ArenaPersistence.isFavorite({kind:'skill',id:6})),false);await key('Escape');
 s=await snap();assert.deepEqual(s.hotbar['battle.1'],{kind:'skill',id:6});assert.deepEqual(s.favorites,[{kind:'item',id:2}]);
 checks.push('F in Habilidades unmarks the heavy technique; its shortcut 1 stays associated.');
 // Single use through the shortcut: one native use, one vigor payment.
 const vigor=(await inventory()).vigor,cost=await ev(()=>Number($dataSkills[6].meta.ArenaVigorCost||0));await key('1');assert.equal(await ready(),'actor');
 assert.equal(await ev(()=>uses.filter(u=>u.kind==='skill'&&u.id===6).length),1);assert.equal((await inventory()).vigor,vigor-cost);
 checks.push('Shortcut 1 executes the heavy technique once with a single vigor debit ('+cost+').');
 // Exhaustion: the last potion is used once; the slot stays, shows ×0 and blocks execution.
 await ev(()=>{const p=$dataItems[2];$gameParty.loseItem(p,$gameParty.numItems(p)-1);const a=$gameActors.actor(1);a.setHp(Math.max(1,a.mhp-30));});await key('2');assert.equal(await ready(),'actor');
 assert.equal(await ev(()=>$gameParty.numItems($dataItems[2])),0);assert.equal(await ev(()=>uses.filter(u=>u.kind==='item'&&u.id===2).length),1);
 let n=await ev(()=>uses.length);await key('2');assert.equal(await ev(()=>uses.length),n);assert.match(await help(),/Item esgotado/);await key('Escape');
 assert.deepEqual((await snap()).hotbar['battle.2'],{kind:'item',id:2});
 await openPicker(2);const card=await ev(()=>{const w=SceneManager._scene._arenaPicker,i=w._data.findIndex(x=>x&&DataManager.isItem(x)&&x.id===2);w.select(i);return {i,usable:ArenaBattleUI.resolve({kind:'item',id:2},$gameActors.actor(1)).usable,enabled:w.isCurrentItemEnabled()};});
 assert.equal(card.i,1);assert.equal(card.usable,false);assert.equal(card.enabled,true);assert.match(await help(),/×0[\s\S]*Item esgotado/);
 await page.locator('#GameCanvas').screenshot({path:path.join(out,'04-favorito-esgotado.png')});await key('Escape');await key('Escape');
 checks.push('Last potion used once through shortcut 2; the association remains as ×0 "Item esgotado" and a second press uses nothing. The exhausted favorite stays first in the picker, dimmed, still assignable.');
 // Lack of resource: listed dimmed, assignable, execution still blocked by the existing guard.
 await ev(()=>{ArenaPersistence.setFavorite({kind:'skill',id:10},true);$gameActors.actor(1).setMp(0);});await openPicker(3);await pick('skill:10');
 assert.equal(await ev(()=>SceneManager._scene._arenaPicker.isCurrentItemEnabled()),true);assert.match(await help(),/Mana insuficiente/);await key('Enter');await key('Escape');
 n=await ev(()=>uses.length);await key('4');assert.equal(await ev(()=>uses.length),n);assert.match(await help(),/Mana insuficiente/);await key('Escape');
 checks.push('Favorite spell with Mana 0: dimmed and assignable (existing rule); shortcut 4 is blocked with "Mana insuficiente" and uses nothing.');
 // Win, then swap the weapon on the map: the favorite technique remains a favorite but cannot be associated.
 await ev(()=>{ArenaPersistence.setFavorite({kind:'skill',id:6},true);$gameTroop.members().forEach(e=>e.setHp(0));BattleManager.processVictory();});await page.waitForTimeout(400);assert.equal(await ready(),'map');await lab();
 await ev(()=>{const a=$gameActors.actor(1);$gameParty.gainItem($dataWeapons[2],1);a.changeEquip(0,$dataWeapons[2]);a.recoverAll();});
 s=await snap();assert.equal(s.hotbar['battle.1'],null,'M01-09 still clears the incompatible technique shortcut');assert(s.favorites.some(f=>f.kind==='skill'&&f.id===6));
 await enter();await openPicker(0);await pick('skill:6');assert.equal(await ev(()=>SceneManager._scene._arenaPicker.isCurrentItemEnabled()),false);assert.match(await help(),/incompatível com a arma/);
 await key('Enter');assert.equal(await ev(()=>SceneManager._scene._arenaPicker.active),true);assert.equal((await snap()).hotbar['battle.1'],null);
 await page.locator('#GameCanvas').screenshot({path:path.join(out,'05-restricao-arma.png')});await key('Escape');await key('Escape');
 checks.push('After switching weapon the heavy technique stays favorite, listed dimmed with "Técnica incompatível com a arma"; Enter buzzes and associates nothing.');
 // Save/load keeps favorites and associations.
 await ev(()=>{$gameTroop.members().forEach(e=>e.setHp(0));BattleManager.processVictory();});await page.waitForTimeout(400);assert.equal(await ready(),'map');await lab();
 const saved=await snap();await ev(()=>{$gameSystem.onBeforeSave();if(!DataManager.saveGame(19))throw Error('save');});
 await page.reload();await title();await ev(()=>{if(!DataManager.loadGame(19))throw Error('load');$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await lab();
 assert.deepEqual(await snap(),saved);checks.push('Save/load keeps favorites order and every shortcut association.');
 // Smaller window: picker fits.
 await page.setViewportSize({width:640,height:480});await enter();await openPicker(0);await page.waitForTimeout(300);await page.screenshot({path:path.join(out,'06-janela-640x480.png')});
 const rect=await page.locator('#GameCanvas').boundingBox();assert(rect.width<=641&&rect.height<=481);await key('Escape');await key('Escape');
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({browser:await browser.version(),checks,favorites:saved.favorites,hotbar:saved.hotbar,errors,ownerEvaluation:'Pending: visual/functional approval by the owner; physical touch device not tested.'},null,2)+'\n');
 console.log('PASS shortcut favorites: '+checks.length+' checks');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
