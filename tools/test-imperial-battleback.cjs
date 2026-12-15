// REF03 focal check: Imperial Dungeons battles use the generic backdrop; every
// other area keeps its configuration; combatant positions are unchanged.
// Own static server (port 0) and disposable Chrome profile; no personal saves.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=process.env.ARENA_EVIDENCE_DIR||path.join(root,'doc/evidencias/imperial-battle-v01');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff','.ogg':'audio/ogg','.m4a':'audio/mp4'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname,f=path.resolve(root,'.'+decodeURIComponent(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});res.end(e?'':b);});});
// Homes measured on develop c8abc67 with the previous backdrop: must not move.
const expected={
 um:{troop:2,origin:false,enemies:[[650,388,-1]]},
 'trio-legado':{troop:4,origin:false,enemies:[[550,266,-1],[700,353,-1],[540,438,-1]]},
 'trio-contato':{troop:4,origin:true,enemies:[[448,386,-0.937],[736,387,-0.937],[581,387,-0.937]]}
};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await browser.newPage({viewport:{width:1100,height:850}}),errors=[],missing=[],checks=[],layouts=[],ctl=require('./battle-test-controls.cjs')(p);
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
 const onMap=id=>p.waitForFunction(id=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&$gameMap.mapId()===id&&!$gamePlayer.isTransferring(),id);
 await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
 await p.evaluate(()=>ArenaDungeon.startLab());await onMap(8);
 const areas=await p.evaluate(()=>{const id=m=>{const a=ArenaCampaignConfig.forMap(m);return a.ok?a.config.id:null;};const r={};[8,9,10,11,12,13,17,18].forEach(m=>r[m]={area:id(m),file:ArenaBattleUI.backgroundForArea(id(m)).file});r.none=ArenaBattleUI.backgroundForArea(null).file;r.unknown=ArenaBattleUI.backgroundForArea('unknown').file;r.global=$arenaBattleUI.background.file;return r;});
 assert.equal(areas[8].area,'imperial-dungeons');assert.equal(areas[8].file,'Arena_Imperial_Battle_V01');
 assert.equal(areas[10].file,'Arena_Rihad_Outskirts_Battle_V01');assert.equal(areas.global,'arena_dungeon_estudo_r02');
 for(const m of [9,11,12,13,17,18])assert.equal(areas[m].file,areas.global,'map '+m+' keeps global default');assert.equal(areas.none,areas.global);assert.equal(areas.unknown,areas.global);
 checks.push('Only imperial-dungeons (Map008) selects Arena_Imperial_Battle_V01; Stonekeep, Fang Lair upper/lower, Rihad city/court/inn keep the global arena_dungeon_estudo_r02; outskirts keeps its own; null/unknown fall back to global.');
 async function battle(name,spec){
  await p.evaluate(({troop,origin})=>{BattleManager.setup(troop,false,false);if(origin)$gameTroop.members().forEach((e,i)=>e._arenaEncounterOrigin={id:'ref03.'+i,areaId:'imperial-dungeons',generation:0});SceneManager.push(Scene_Battle);},spec);
  await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager.isCurrentSceneStarted());assert.equal(await ctl.ready(),'actor');
  const s=await p.evaluate(()=>{const sp=SceneManager._scene._spriteset;return {area:BattleManager._arenaBattleAreaId,url:sp._back1Sprite.bitmap._url,enemies:sp._enemySprites.map(s=>[Math.round(s._homeX),Math.round(s._homeY),Math.round(s.scale.x*1000)/1000]),names:$gameTroop.members().map(e=>e.name()),actor:sp._actorSprites.filter(s=>s._actor).map(s=>[s._homeX,s._homeY])};});
  assert.equal(s.area,'imperial-dungeons');assert.match(s.url,/Arena_Imperial_Battle_V01/);
  // _enemySprites is sorted by y for drawing; compare as sets.
  const key=a=>a.map(v=>v.join()).sort();assert.deepEqual(key(s.enemies),key(spec.enemies),name+' enemy homes unchanged');assert.deepEqual(s.actor,[[160,388]]);
  for(const viewport of [{width:1100,height:850},{width:640,height:480}]){
   await p.setViewportSize(viewport);await p.waitForTimeout(450);
   const cover=await p.evaluate(()=>{const s=SceneManager._scene._spriteset._back1Sprite,top=Graphics.boxHeight-$arenaBattleUI.commandHeight-$arenaBattleUI.hotbarHeight;return {uniform:s.scale.x===s.scale.y,w:s.bitmap.width*s.scale.x,h:s.bitmap.height*s.scale.y,x:s.x,y:s.y,top};});
   assert(cover.uniform&&cover.w>=816&&cover.h>=cover.top,'cover fills visible field');
   const rect=await p.locator('#GameCanvas').boundingBox();assert(rect.width<=viewport.width+1&&rect.height<=viewport.height+1,'canvas inside window');
   layouts.push({battle:name,viewport,canvas:rect,cover});
   await p.screenshot({path:path.join(out,name+'-'+viewport.width+'.png')});
  }
  await p.setViewportSize({width:1100,height:850});
  return s;
 }
 const results={};for(const [name,spec] of Object.entries(expected)){results[name]=await battle(name,spec);await p.evaluate(()=>BattleManager.abort());await onMap(8);await p.waitForTimeout(200);}
 checks.push('One goblin, legacy trio (rat/goblin/lizardman: three sprite sizes) and contact-formation trio: area id imperial-dungeons, backdrop loaded, actor and enemy homes/scales identical to develop c8abc67.');
 // Real contact on Map008: the normal encounter path selects the area too, then native victory returns to the map.
 const v=await p.evaluate(()=>ArenaEncounters.currentConfiguration().config.entries.find(e=>e.troopId===2)||ArenaEncounters.currentConfiguration().config.entries[0]);
 await p.evaluate(v=>{const e=$gameMap.event(v.eventId);e.locate(...v.origin);e._arenaPatrolTick=0;$gamePlayer.locate(v.origin[0]-1,v.origin[1]);$gamePlayer.center(...v.origin);$gameTemp.clearDestination();},v);
 await p.keyboard.press('ArrowRight',{delay:85});await p.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager.isCurrentSceneStarted());assert.equal(await ctl.ready(),'actor');
 assert.equal(await p.evaluate(()=>BattleManager._arenaBattleAreaId),'imperial-dungeons');assert.match(await p.evaluate(()=>SceneManager._scene._spriteset._back1Sprite.bitmap._url),/Arena_Imperial_Battle_V01/);
 await p.waitForTimeout(450);await p.screenshot({path:path.join(out,'contato-real-1100.png')});
 await p.evaluate(()=>{$gameTroop.members().forEach(e=>e.setHp(0));BattleManager.processVictory();});await p.waitForTimeout(350);assert.equal(await ctl.ready(),'map');await onMap(8);
 assert(await p.evaluate(id=>ArenaPersistence.snapshot().enemies[id].defeated,v.id));
 checks.push('Real Map008 contact ('+v.id+') opens the battle with the generic backdrop; victory returns to Map008 with the enemy recorded as defeated.');
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({browser:await browser.version(),areas,results,layouts,checks,errors,missing,ownerEvaluation:'Visual assessment pending (REF03); single proposal, no variants.'},null,2)+'\n');
 console.log('Imperial battleback focal validation passed.');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
