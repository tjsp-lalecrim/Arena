// REF15 (parcela visual): apresentação da distribuição de atributos.
// Partida sintética descartável; verifica navegação visual, foco, modal e limites.
// Regras/persistência continuam cobertas por test-attribute-campaign.cjs.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright'),root=path.resolve(__dirname,'..'),out=path.resolve(root,process.env.ARENA_EVIDENCE_DIR||'doc/evidencias/qualidade-tela-atributos');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4'};
const server=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname,f=path.resolve(root,'.'+decodeURIComponent(n==='/'?'/index.html':n));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});res.end(e?'':b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;try{
 fs.mkdirSync(out,{recursive:true});b=await chromium.launch({channel:'chrome',headless:true});const p=await (await b.newContext({viewport:{width:1000,height:800}})).newPage(),errors=[],checks=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
 await p.evaluate(()=>{DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Tela de atributos',raceId:'breton',genderId:'female'});const a=$gameActors.actor(1);a.changeLevel(3,false);$gameParty.gainItem($dataWeapons[2],1);a.changeEquip(0,$dataWeapons[2]);ArenaAttributes.open();});
 const released=()=>p.waitForFunction(()=>!Input.isPressed('ok')&&!Input.isPressed('cancel')&&Input._latestButton===null&&!TouchInput.isPressed());
 const key=async k=>{await p.keyboard.press(k,{delay:90});await released();await p.waitForTimeout(60);};
 const ready=()=>p.waitForFunction(()=>SceneManager._scene._draft&&SceneManager._scene._choices.active&&!SceneManager._scene._modal);
 const idx=()=>p.evaluate(()=>SceneManager._scene._choices.index()),shot=async n=>{await p.waitForTimeout(150);await p.locator('#GameCanvas').screenshot({path:path.join(out,n+'.png')});};
 const state=()=>p.evaluate(()=>JSON.stringify(ArenaAttributes.snapshot()));
 await ready();const before=await state();assert.equal(await idx(),0);
 const symbols=await p.evaluate(()=>SceneManager._scene._choices._list.map(c=>c.symbol+':'+(c.ext||'')));
 assert.deepEqual(symbols,['add:2','remove:2','add:3','remove:3','add:4','remove:4','add:5','remove:5','add:6','remove:6','add:7','remove:7','confirm:','clear:','back:']);checks.push('same 15 commands, order and handlers');
 await shot('01-inicial');
 // Keyboard: ↓ keeps + column, ← goes to −, → back to +, ↓ from last row reaches confirm, ←/→ along buttons, ↑ returns to last row.
 await key('ArrowDown');assert.equal(await idx(),2);await key('ArrowLeft');assert.equal(await idx(),3);await key('ArrowRight');assert.equal(await idx(),2);
 await key('ArrowUp');await key('ArrowUp');assert.equal(await idx(),0,'top row stays');
 for(let i=0;i<6;i++)await key('ArrowDown');assert.equal(await idx(),12);await key('ArrowRight');await key('ArrowRight');await key('ArrowRight');assert.equal(await idx(),14);await key('ArrowLeft');assert.equal(await idx(),13);await key('ArrowUp');assert.equal(await idx(),10);
 checks.push('visual keyboard map: ←/→ inside row and bottom buttons, ↑/↓ by row, no wrap');
 // Build a draft by keyboard: +MAT twice, +ATQ once, then − MAT once.
 for(let i=0;i<3;i++)await key('ArrowUp');assert.equal(await idx(),4);await key('Enter');await ready();await key('Enter');await ready();await key('ArrowUp');await key('ArrowUp');await key('Enter');await ready();
 assert.deepEqual(await p.evaluate(()=>SceneManager._scene._draft),{'2':1,'4':2});assert.equal(await state(),before,'draft only');
 await key('ArrowDown');await key('ArrowDown');await key('ArrowLeft');assert.equal(await idx(),5);await shot('02-foco-reduzir');await key('Enter');await ready();assert.deepEqual(await p.evaluate(()=>SceneManager._scene._draft),{'2':1,'4':1});
 await shot('03-previa');checks.push('keyboard add/remove updates draft and preview without applying');
 // Mouse on the − button rect (first click may only select).
 const click=async(key,index)=>{const xy=await p.evaluate(({key,index})=>{const w=SceneManager._scene[key],r=w.itemRect(index),c=Graphics._canvas.getBoundingClientRect();return{x:c.x+(w.x+w.padding+r.x+r.width/2)*c.width/Graphics.width,y:c.y+(w.y+w.padding+r.y+r.height/2)*c.height/Graphics.height};},{key,index});await p.mouse.click(xy.x,xy.y);await p.waitForTimeout(120);};
 await click('_choices',1);if(await idx()===1&&(await p.evaluate(()=>SceneManager._scene._draft[2]))===1)await click('_choices',1);await ready();assert.deepEqual(await p.evaluate(()=>SceneManager._scene._draft),{'4':1});
 await click('_choices',2);if((await p.evaluate(()=>SceneManager._scene._draft[3]))===undefined)await click('_choices',2);await ready();assert.deepEqual(await p.evaluate(()=>SceneManager._scene._draft),{'3':1,'4':1});checks.push('mouse hits the drawn −/+ buttons');
 // Modal: summary + confirm; Escape cancels whole set predictably.
 await p.evaluate(()=>SceneManager._scene._choices.select(12));await key('Enter');await p.waitForFunction(()=>SceneManager._scene._confirm.active);
 assert(await p.evaluate(()=>SceneManager._scene._prompt.visible&&!SceneManager._scene._choices.active));await shot('04-confirmacao');
 await key('Escape');await ready();assert.equal(await p.evaluate(()=>SceneManager._scene.count()),0);assert.equal(await p.evaluate(()=>SceneManager._scene._prompt.visible),false);assert.equal(await state(),before);checks.push('confirmation shows summary; Escape cancels set, nothing applied');
 // Confirm by keyboard applies once.
 await p.evaluate(()=>SceneManager._scene._choices.select(4));await key('Enter');await ready();await p.evaluate(()=>SceneManager._scene._choices.select(12));await key('Enter');await p.waitForFunction(()=>SceneManager._scene._confirm.active);await key('Enter');await ready();
 const after=JSON.parse(await state());assert.equal(after.available,JSON.parse(before).available-1);assert.equal(after.rows[2].increase,1);checks.push('keyboard confirm applies one point through the existing apply()');
 // Zero balance: adds disabled and readable.
 await p.evaluate(()=>{const s=ArenaAttributes.snapshot();ArenaAttributes.apply(ArenaAttributes.preview({'6':s.available}));SceneManager._scene.refresh();});await ready();await shot('05-saldo-zero');
 // Bounds at 816x624 and in a smaller viewport.
 const bounds=await p.evaluate(()=>['_info','_choices','_help','_prompt','_confirm'].map(k=>{const w=SceneManager._scene[k];return {k,x:w.x,y:w.y,w:w.width,h:w.height,inside:w.x>=0&&w.y>=0&&w.x+w.width<=Graphics.boxWidth&&w.y+w.height<=Graphics.boxHeight};}));assert(bounds.every(w=>w.inside),JSON.stringify(bounds));
 const items=await p.evaluate(()=>{const w=SceneManager._scene._choices;return Array.from({length:15},(_,i)=>{const r=w.itemRect(i);return r.x>=0&&r.y>=0&&r.x+r.width<=w.contentsWidth()&&r.y+r.height<=w.contentsHeight();});});assert(items.every(Boolean),'buttons inside table');
 await p.setViewportSize({width:640,height:480});await p.waitForTimeout(250);await shot('06-janela-menor');const box=await p.locator('#GameCanvas').boundingBox();
 checks.push('windows/buttons inside 816x624; smaller viewport canvas '+Math.round(box.width)+'x'+Math.round(box.height));
 // Back without applying returns to the previous scene (title fixture here: map/menu stack not used).
 await key('Escape');await p.waitForFunction(()=>!SceneManager._scene._draft);checks.push('Escape on table leaves the screen');
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({browser:await b.version(),checks,bounds,errors},null,1)+'\n');console.log(checks.join('\n'));
}finally{if(b)await b.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
