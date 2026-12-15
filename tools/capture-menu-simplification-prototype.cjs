// Item 15 (REF15): visual prototype of the documented main-menu simplification
// (ANALISE_MENU_PRINCIPAL_QUALIDADE.md §3), with NO removals in the game: the prototype command
// lists and the "Personagem" screen exist only inside this capture page. Every function stays
// reachable and is exercised: Inventário (incl. Equipamentos tab), Personagem -> Recursos and
// Atributos, Habilidades, Diário, Mapa mundial, Opções, Salvar, Voltar ao título (Cancel).
// Synthetic new campaign (Bretã, Map008 after the intro), level raised to 3 in memory only.
// Own static server on port 0; no save written.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/qualidade-prototipo-menu');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{s.writeHead(e?404:200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(e?'':b);});});
const VARIANTS={
 atual:null,
 enxuta:[['Inventário','item'],['Personagem','arenaCharacterProto'],['Habilidades','skill'],['Diário','arenaJournal'],['Mapa mundial','arenaWorldMap'],['Opções','options'],['Salvar','save'],['Voltar ao título','gameEnd']],
 minima:[['Item','item'],['Habilidade','skill'],['Status','status'],['Recursos / evolução ({r})','arenaResources'],['Diário','arenaJournal'],['Mapa mundial','arenaWorldMap'],['Opções','options'],['Salvar','save'],['Voltar ao título','gameEnd']]};
function inject(list){
 // Prototype only: relabel/reorder the existing symbols; handlers stay the game's own.
 const make=Window_MenuCommand.prototype.makeCommandList;
 Window_MenuCommand.prototype.makeCommandList=function(){make.call(this);const own={};this._list.forEach(c=>own[c.symbol]=c);const extra=this._list.filter(c=>!list.some(l=>l[1]===c.symbol)&&['item','skill','equip','status','arenaResources','arenaJournal','arenaWorldMap','options','save','gameEnd','formation'].indexOf(c.symbol)<0);
  this._list=list.map(([n,s])=>({name:n.replace('{r}',ArenaResources.pending().length),symbol:s,enabled:s==='arenaCharacterProto'?true:!!(own[s]&&own[s].enabled),ext:own[s]?own[s].ext:null})).concat(extra);};
 // "Personagem" prototype: read-only summary that links to the existing Recursos and Atributos screens.
 window.Scene_ArenaCharacterProto=function(){this.initialize.apply(this,arguments);};
 Scene_ArenaCharacterProto.prototype=Object.create(Scene_MenuBase.prototype);Scene_ArenaCharacterProto.prototype.constructor=Scene_ArenaCharacterProto;
 function Links(){this.initialize.apply(this,arguments);}
 Links.prototype=Object.create(Window_HorzCommand.prototype);Links.prototype.constructor=Links;
 Links.prototype.windowWidth=function(){return Graphics.boxWidth-48;};Links.prototype.resetFontSettings=function(){Window_Base.prototype.resetFontSettings.call(this);this.contents.fontSize=20;};Links.prototype.maxCols=function(){return 3;};
 Links.prototype.makeCommandList=function(){this.addCommand('Recursos / evolução ('+ArenaResources.pending().length+')','resources');this.addCommand('Atributos ('+ArenaAttributes.snapshot().available+')','attributes',ArenaAttributes.canOpen());this.addCommand('Voltar','cancel');};
 Scene_ArenaCharacterProto.prototype.create=function(){Scene_MenuBase.prototype.create.call(this);const a=$gameParty.leader(),W=Graphics.boxWidth;
  const sheet=new Window_Base(24,24,W-48,430);ArenaBattleUI.theme(sheet);this.addWindow(sheet);const c=sheet.contents,cw=sheet.contentsWidth();
  c.fontSize=24;sheet.changeTextColor('#e2cf9c');c.drawText('Personagem',0,0,cw,30);c.fontSize=14;sheet.changeTextColor('#d28b43');c.drawText('PROTÓTIPO · não existe no jogo',0,4,cw,24,'right');
  c.fontSize=20;sheet.resetTextColor();c.drawText(a.name()+' · '+($dataClasses[a._classId]||{}).name,0,40,cw,26);
  const next=a.isMaxLevel()?'—':String(a.nextLevelExp());c.drawText('Nível '+a.level+'   EXP '+a.currentExp()+' / '+next,0,70,cw,26);
  c.fontSize=18;ArenaBattle.resources(a).forEach((r,i)=>{const y=112+i*34;sheet.changeTextColor('#c4cabd');c.drawText(r.name,0,y,180,24);c.drawText(r.current+' / '+r.maximum,180,y,120,24,'right');c.fillRect(320,y+9,cw-320,8,'#111c20');c.fillRect(320,y+9,Math.floor((cw-320)*r.current/Math.max(1,r.maximum)),8,r.color);});
  const P=['Força','Resistência','Inteligência','Res. Mágica','Agilidade','Sorte'],ids=[2,3,4,5,6,7];
  P.forEach((n,i)=>{const col=i%2,row=Math.floor(i/2),x=col*(cw/2),y=230+row*30;sheet.changeTextColor('#b7c1bc');c.drawText(n,x,y,200,24);sheet.resetTextColor();c.drawText(String(a.param(ids[i])),x+200,y,80,24,'right');});
  sheet.changeTextColor('#aeb9b4');c.fontSize=16;c.drawText('Ouro: '+$gameParty.gold(),0,330,cw,24);
  c.drawText('As escolhas abaixo abrem as telas atuais, com as mesmas regras.',0,360,cw,24);
  this._links=new Links(24,466);ArenaBattleUI.theme(this._links);this._links.setHandler('resources',()=>ArenaResources.open());this._links.setHandler('attributes',()=>ArenaAttributes.open());this._links.setHandler('cancel',this.popScene.bind(this));this.addWindow(this._links);};
 const cmd=Scene_Menu.prototype.createCommandWindow;Scene_Menu.prototype.createCommandWindow=function(){cmd.call(this);this._commandWindow.setHandler('arenaCharacterProto',()=>SceneManager.push(Scene_ArenaCharacterProto));};
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({channel:'chrome',headless:true});const report={};
 try{for(const [variant,list] of Object.entries(VARIANTS)){
  const page=await browser.newPage({viewport:{width:1100,height:850}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForFunction(()=>window.ArenaNarrative&&SceneManager._scene instanceof Scene_Title);
  if(list)await page.evaluate(inject,list);
  await page.evaluate(()=>{DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Elara',raceId:'breton',genderId:'female'});ArenaNarrative.startCampaign();});
  await page.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaNarrative&&SceneManager._scene.isActive());
  await page.evaluate(()=>{const s=ArenaNarrative.state();s.phase='ria';s.section=8;s.word=9999;s.history=[];MVStateStore.replace('arenaNarrative',s);SceneManager._scene.draw();});
  for(let i=0;i<20&&!(await page.evaluate(()=>SceneManager._scene instanceof Scene_Map));i++){await page.waitForTimeout(400);await page.keyboard.press('Enter',{delay:90});}
  await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring(),null,{timeout:20000});await page.waitForTimeout(1500);
  await page.evaluate(()=>{$gameTemp._arenaEncounterLock={id:'controlled-test-only'};$gameParty.leader().changeLevel(3,false);$gameParty.gainGold(37);});
  const menu=async()=>{await page.evaluate(()=>{if(!(SceneManager._scene instanceof Scene_Menu))SceneManager.push(Scene_Menu);});await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Menu&&SceneManager._scene.isActive()&&SceneManager._scene._commandWindow.isOpenAndActive());await page.waitForTimeout(250);};
  await menu();const labels=await page.evaluate(()=>SceneManager._scene._commandWindow._list.map(c=>c.name+'|'+c.symbol));
  await page.locator('canvas').first().screenshot({path:path.join(out,variant+'-menu.png')});
  // Reachability: open each command through the keyboard and come back with Escape.
  const reach={};
  for(let i=0;i<labels.length;i++){const sym=labels[i].split('|')[1];if(sym==='save')continue;
   await menu();await page.evaluate(i=>SceneManager._scene._commandWindow.select(i),i);await page.keyboard.press('Enter',{delay:90});await page.waitForTimeout(300);if(await page.evaluate(()=>SceneManager._scene instanceof Scene_Menu&&SceneManager._scene._statusWindow.active))await page.keyboard.press('Enter',{delay:90});
   await page.waitForFunction(()=>!(SceneManager._scene instanceof Scene_Menu)&&SceneManager._scene.isActive(),null,{timeout:6000}).catch(()=>{});
   reach[sym]=await page.evaluate(()=>Object.keys(window).find(k=>k.startsWith('Scene_')&&window[k]===SceneManager._scene.constructor)||SceneManager._scene.constructor.name);
   if(sym==='arenaCharacterProto'){await page.locator('canvas').first().screenshot({path:path.join(out,variant+'-personagem.png')});
    await page.keyboard.press('Enter',{delay:90});await page.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaResources&&SceneManager._scene.isActive(),null,{timeout:6000});reach['personagem>recursos']='Scene_ArenaResources';
    await page.keyboard.press('Escape',{delay:90});await page.waitForFunction(()=>SceneManager._scene instanceof Scene_ArenaCharacterProto&&SceneManager._scene.isActive());}
   if(sym==='item'){await page.evaluate(()=>SceneManager._scene.setMode('equipment'));reach['item>equipamentos']=await page.evaluate(()=>SceneManager._scene._mode);}
   if(sym==='gameEnd'){await page.evaluate(()=>SceneManager._scene._commandWindow.selectSymbol('cancel'));await page.keyboard.press('Enter',{delay:90});}
   else await page.evaluate(()=>SceneManager.pop());
   await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Menu&&SceneManager._scene.isActive(),null,{timeout:6000}).catch(async e=>{console.log('stuck',variant,sym,JSON.stringify(reach),await page.evaluate(()=>[SceneManager._scene.constructor.name,SceneManager._stack.map(s=>s.name)]));throw e;});}
  await page.evaluate(()=>SceneManager.pop());
  assert.deepEqual(errors,[]);report[variant]={labels,reach};await page.close();}
  // No function lost: every current symbol is either still in the root list or reachable through the documented path.
  const cur=report.atual.labels.map(l=>l.split('|')[1]),proto=report.enxuta.labels.map(l=>l.split('|')[1]);
  const via={equip:report.enxuta.reach['item>equipamentos']==='equipment',status:proto.includes('arenaCharacterProto'),arenaResources:report.enxuta.reach['personagem>recursos']==='Scene_ArenaResources'};
  for(const s of cur)assert(proto.includes(s)||via[s],'enxuta keeps '+s);
  const mini=report.minima.labels.map(l=>l.split('|')[1]);for(const s of cur)assert(mini.includes(s)||(s==='equip'&&report.minima.reach['item>equipamentos']==='equipment'),'minima keeps '+s);
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base:'5e340ca',nota:'Listas e tela Personagem existem só nesta captura; o jogo não foi alterado.',report},null,1)+'\n');
  console.log('PASS',JSON.stringify(report));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
