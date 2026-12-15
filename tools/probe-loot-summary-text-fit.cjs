// Item 12 review: for every item/weapon/armor in the database, measures in the running game whether the loot
// summary help (2 lines, with "Item raro." when rare) and the row name (with "Reserva · " and the RARO tag) fit.
// Prints only the cases that do not fit. Own static server on port 0; loot lab RAM session only.
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require(process.env.ARENA_PLAYWRIGHT||"playwright");
const root=process.argv[2]||path.resolve(__dirname,"..");
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{s.writeHead(e?404:200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(e?'':b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1100,height:850}});
await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>window.ArenaLoot&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
await p.evaluate(()=>ArenaLoot.startLab());await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive());
await p.evaluate(()=>{$gameMessage.clear();BattleManager.setup(2,false,false);SceneManager.push(Scene_Battle);});
await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive());
await p.evaluate(()=>{$gameTroop.members().forEach(e=>e.setHp(0));BattleManager.processVictory();});
for(let n=0;n<150;n++){if(await p.evaluate(()=>!!(SceneManager._scene._arenaLootWindow&&SceneManager._scene._arenaLootWindow.visible)))break;if(await p.evaluate(()=>!!(SceneManager._scene._messageWindow&&SceneManager._scene._messageWindow.pause)))await p.keyboard.press('Enter');await p.waitForTimeout(100);}
const r=await p.evaluate(()=>{const w=SceneManager._scene._arenaLootWindow,cw=w.contentsWidth(),out=[];w.contents.fontSize=16;
 const lines=t=>{let line='',n=0;t.split(/\s+/).forEach(x=>{const nx=line?line+' '+x:x;if(w.textWidth(nx)>cw&&line){n++;line=x;}else line=nx;});return n+(line?1:0);};
 for(const [t,k] of [['$dataItems','item'],['$dataWeapons','weapon'],['$dataArmors','armor']])window[t].forEach(o=>{if(!o||!o.name)return;const rare=!!(o.meta&&o.meta.ArenaRare)||(k==='item'&&[5,6].includes(o.id));const plain=lines(o.description||''),pref=lines('Item raro. '+(o.description||''));
  w.contents.fontSize=19;const nm=w.textWidth('Reserva · '+o.name);w.contents.fontSize=15;const tag=Math.ceil(w.textWidth('RARO'))+24;w.contents.fontSize=16;const room=w.itemRect(0).width-135;
  out.push({k,id:o.id,name:o.name,rare,plain,pref,nameReserve:Math.round(nm),roomPlain:room,roomRare:room-tag});});
 return {cw,out};});
console.log(JSON.stringify(r.cw));r.out.forEach(o=>{if(o.plain>2||(o.rare&&o.pref>2)||o.nameReserve>(o.rare?o.roomRare:o.roomPlain)||o.pref>2)console.log(JSON.stringify(o));});console.log('total',r.out.length);
await b.close();server.close();})().catch(e=>{console.error(e);process.exit(1);});
