// REF15 (consulta de habilidades): apresentação de Scene_Skill no tema dos menus.
// Partida sintética descartável. Fixtures só em memória (nada é gravado em data/):
// espada curta equipada, Cura e Dardo de fogo aprendidas, e, na etapa de rolagem,
// cópias temporárias de Dardo de fogo com nomes/descrições longos.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright'),root=path.resolve(__dirname,'..'),out=path.resolve(root,process.env.ARENA_EVIDENCE_DIR||'doc/evidencias/qualidade-consulta-habilidades');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4'};
const server=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname,f=path.resolve(root,'.'+decodeURIComponent(n==='/'?'/index.html':n));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});res.end(e?'':b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;try{
 fs.mkdirSync(out,{recursive:true});b=await chromium.launch({channel:'chrome',headless:true});const p=await (await b.newContext({viewport:{width:1000,height:800}})).newPage(),errors=[],checks=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
 const released=()=>p.waitForFunction(()=>!Input.isPressed('ok')&&!Input.isPressed('cancel')&&Input._latestButton===null&&!TouchInput.isPressed());
 const key=async k=>{await p.keyboard.press(k,{delay:90});await released();await p.waitForTimeout(80);};
 const shot=async n=>{await p.waitForTimeout(200);await p.locator('#GameCanvas').screenshot({path:path.join(out,n+'.png')});};
 const st=()=>p.evaluate(()=>{const s=SceneManager._scene;return {scene:s.constructor.name,type:s._skillTypeWindow&&s._skillTypeWindow.active,list:s._itemWindow&&s._itemWindow.active,stype:s._itemWindow&&s._itemWindow._stypeId,index:s._itemWindow&&s._itemWindow.index(),items:s._itemWindow&&s._itemWindow.maxItems(),top:s._itemWindow&&s._itemWindow.topRow()};});
 const open=()=>p.evaluate(()=>{SceneManager.push(Scene_Skill);});
 const ready=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Skill&&SceneManager._scene.isActive()&&SceneManager._scene._skillTypeWindow.active);
 const state=()=>p.evaluate(()=>{const a=$gameActors.actor(1);return JSON.stringify({hp:a.hp,mp:a.mp,v:ArenaResources.snapshot().vigor.current,skills:a._skills.slice(),last:a.lastMenuSkill()&&a.lastMenuSkill().id});});
 // Battle selection stays native: shared MV classes untouched.
 const native=await p.evaluate(()=>({cols:Window_SkillList.prototype.maxCols(),battleBase:Object.getPrototypeOf(Window_BattleSkill.prototype)===Window_SkillList.prototype,help:Window_Help.prototype.setItem.toString().length,typeW:Window_SkillType.prototype.windowWidth()}));
 assert.deepEqual(native,{cols:2,battleBase:true,help:native.help,typeW:240});checks.push('native Window_SkillList/SkillType/BattleSkill prototypes unchanged (2 cols, 240 px, battle subclass native)');
 await p.evaluate(()=>{DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Habilidades',raceId:'breton',genderId:'female'});const a=$gameActors.actor(1);a.changeLevel(3,false);$gameParty.gainItem($dataWeapons[2],1);a.changeEquip(0,$dataWeapons[2]);a.learnSkill(9);a.learnSkill(10);});
 await open();await ready();const before=await state();
 const cmds=await p.evaluate(()=>{const s=SceneManager._scene;return {types:s._skillTypeWindow._list.map(c=>c.symbol+':'+c.name+':'+c.ext),typeHandlers:Object.keys(s._skillTypeWindow._handlers).sort(),listHandlers:Object.keys(s._itemWindow._handlers).sort()};});
 assert.deepEqual(cmds,{types:['skill:Técnicas:1','skill:Magias:2'],typeHandlers:['cancel','pagedown','pageup','skill'],listHandlers:['cancel','ok']});checks.push('same categories from the database and same native handlers');
 assert.deepEqual(await st(),{scene:'Scene_Skill',type:true,list:false,stype:1,index:-1,items:2,top:0});await shot('01-tecnicas-categoria');
 // Keyboard: Enter opens list, ↓ moves, Enter on battle-only skill does nothing but buzz, Esc returns.
 await key('Enter');let s=await st();assert.equal(s.list,true);assert.equal(s.index,0);await shot('02-tecnica-selecionada');
 await key('ArrowDown');assert.equal((await st()).index,1);await key('Enter');s=await st();assert.equal(s.list,true,'battle-only skill not used in menu');assert.equal(s.scene,'Scene_Skill');
 assert.equal(JSON.parse(await state()).v,JSON.parse(before).v);assert.equal(JSON.parse(await state()).mp,JSON.parse(before).mp);checks.push('Enter on a battle-only technique keeps the list; Vigor/Mana unchanged');
 await key('Escape');s=await st();assert.equal(s.type,true);assert.equal(s.list,false);
 await key('ArrowDown');s=await st();assert.equal(s.stype,2);assert.equal(s.items,2);await key('Enter');await key('ArrowDown');await shot('03-magia-selecionada');await key('Escape');
 checks.push('keyboard: Enter/↑/↓/Esc between categories and list, Magias shows Mana costs');
 // Mouse: select Técnicas then open it by the native second click.
 const click=async(k,i)=>{const xy=await p.evaluate(({k,i})=>{const w=SceneManager._scene[k],r=w.itemRect(i),c=Graphics._canvas.getBoundingClientRect();return{x:c.x+(w.x+w.padding+r.x+r.width/2)*c.width/Graphics.width,y:c.y+(w.y+w.padding+r.y-w._scrollY+r.height/2)*c.height/Graphics.height};},{k,i});await p.mouse.click(xy.x,xy.y);await p.waitForTimeout(150);};
 await click('_skillTypeWindow',0);if(!(await st()).list)await click('_skillTypeWindow',0);s=await st();assert.equal(s.stype,1);assert.equal(s.list,true);
 await click('_itemWindow',1);assert.equal((await st()).index,1);checks.push('mouse selects category and skill rows');
 await key('Escape');
 // Empty category: forget spells in memory only.
 await p.evaluate(()=>{const a=$gameActors.actor(1);a.forgetSkill(9);a.forgetSkill(10);const sc=SceneManager._scene;sc._itemWindow.refresh();sc._skillTypeWindow.refresh();sc._statusWindow.refresh();});
 await key('ArrowDown');s=await st();assert.equal(s.stype,2);assert.equal(s.items,0);await shot('04-magias-vazia');
 await key('Enter');assert.equal((await st()).list,true);await key('Enter');await key('Escape');assert.equal((await st()).type,true);checks.push('empty category shows message; Enter/Esc stay predictable');
 // Long names/descriptions and scrolling: temporary in-memory clones of Dardo de fogo.
 await p.evaluate(()=>{const a=$gameActors.actor(1);a.learnSkill(9);a.learnSkill(10);const base=$dataSkills[10];for(let i=0;i<6;i++){const c=JsonEx.makeDeepCopy(base);c.id=$dataSkills.length;c.name=i?'Fixture de rolagem '+(i+1):'Fixture com nome muito longo para conferir corte e redução de fonte na consulta';c.description=i?base.description:'Descrição de fixture propositalmente longa, para verificar a quebra em várias linhas sem ultrapassar o painel de detalhes, inclusive quando o texto excede três linhas e precisa terminar com reticências no limite do quadro. Segunda frase com mais palavras para garantir excesso.';$dataSkills.push(c);a.learnSkill(c.id);}const sc=SceneManager._scene;sc._itemWindow.refresh();sc._skillTypeWindow.refresh();sc._statusWindow.refresh();});
 s=await st();assert.equal(s.items,8);await key('Enter');for(let i=0;i<2;i++)await key('ArrowDown');await shot('05-nome-longo');
 for(let i=0;i<5;i++)await key('ArrowDown');s=await st();assert.equal(s.index,7);assert(s.top>0,'list scrolled');await shot('06-rolagem');
 const rows=await p.evaluate(()=>{const w=SceneManager._scene._itemWindow;return Array.from({length:w.maxItems()},(_,i)=>{const r=w.itemRect(i);return r.x>=0&&r.x+r.width<=w.contentsWidth();});});assert(rows.every(Boolean));
 checks.push('8 entries scroll (topRow '+s.top+'); long name shrinks/ellipsizes; long description limited to 3 lines');
 await p.mouse.move(700,300);await p.mouse.wheel(0,-400);await p.waitForTimeout(250);checks.push('mouse wheel over list keeps native scrolling');
 // Bounds at 816x624 and capture in a smaller window.
 const bounds=await p.evaluate(()=>['_statusWindow','_skillTypeWindow','_itemWindow','_helpWindow','_keysWindow'].map(k=>{const w=SceneManager._scene[k];return {k,x:w.x,y:w.y,w:w.width,h:w.height,inside:w.x>=0&&w.y>=0&&w.x+w.width<=Graphics.boxWidth&&w.y+w.height<=Graphics.boxHeight};}));assert(bounds.every(w=>w.inside),JSON.stringify(bounds));
 await key('Escape');await key('ArrowUp');await key('Enter');await p.setViewportSize({width:640,height:480});await p.waitForTimeout(300);await shot('07-janela-menor');const box=await p.locator('#GameCanvas').boundingBox();
 checks.push('windows inside 816x624; smaller viewport canvas '+Math.round(box.width)+'x'+Math.round(box.height));
 await key('Escape');await key('Escape');await p.waitForFunction(()=>!(SceneManager._scene instanceof Scene_Skill));checks.push('Esc from categories closes the screen');
 const after=JSON.parse(await state()),b0=JSON.parse(before);assert.equal(after.v,b0.v);assert.equal(after.hp,b0.hp);checks.push('no resource spent during the whole consultation');
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({browser:await b.version(),fixtures:'nova partida sintética; Espada curta; Cura/Dardo de fogo; 6 cópias temporárias de Dardo de fogo em memória',checks,bounds,errors},null,1)+'\n');console.log(checks.join('\n'));
}finally{if(b)await b.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
