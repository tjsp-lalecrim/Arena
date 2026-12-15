// Item 8 (REF09): one concrete combination, High Elf female / Adaga (weapon 1) / light
// motion (Atacar and Corte leve — adaga). Runs the native battle twice: "antes" serves
// data/ArenaBattleMotion.json from origin/develop (route), "depois" uses the worktree.
// Checks one use/effect per command, same damage and Vigor, the corrected hand points
// and grip covers, and that every other identity/weapon/motion is byte-identical.
const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/qualidade-arma-maos'),base=process.env.ARENA_BASE||'5e340ca';
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
const oldJson=cp.execFileSync('git',['show',base+':data/ArenaBattleMotion.json'],{cwd:root});
// Data isolation: only weaponPoses['high_elf.female.base'] was added.
{const a=JSON.parse(oldJson),b=JSON.parse(fs.readFileSync(path.join(root,'data/ArenaBattleMotion.json')));const added=b.weaponPoses['high_elf.female.base'];delete b.weaponPoses['high_elf.female.base'];assert.deepEqual(b,a,'only the new weaponPoses entry may differ');assert.deepEqual(Object.keys(added),['1']);assert.deepEqual(Object.keys(added['1']),['light']);}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.ARENA_URL||`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const runs={};
 try{for(const phase of ['antes','depois']){
  const page=await browser.newPage({viewport:{width:1100,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(phase==='antes')await page.route('**/data/ArenaBattleMotion.json',r=>r.fulfill({body:oldJson,contentType:'application/json'}));
  await page.goto(url);await page.waitForFunction(()=>window.ArenaBattleMotion&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene.isActive(),null,{timeout:60000});
  await page.evaluate(()=>ArenaBattle.startLab('high_elf','female'));await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring());
  await page.evaluate(()=>{ArenaBattle.prepare();$gameActors.actor(1).changeEquip(0,$dataWeapons[1]);ArenaResources.rest();$dataEnemies[1].params[0]=500;Math.random=()=>.5;$dataSkills.forEach(s=>{if(s)s.damage.variance=0;});BattleManager.setup(1,false,false);SceneManager.push(Scene_Battle);});
  await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive()&&!SceneManager.isSceneChanging());
  const {ready,choose}=require('./battle-test-controls.cjs')(page);assert.equal(await ready(),'actor');await page.waitForFunction(()=>ImageManager.isReady());
  await page.evaluate(()=>{window.ev={cmd:null,frames:{},uses:[],effects:[]};
   const use=Game_Battler.prototype.useItem;Game_Battler.prototype.useItem=function(item){if(this.isActor())ev.uses.push(item.id);return use.apply(this,arguments);};
   const apply=Game_Action.prototype.apply;Game_Action.prototype.apply=function(t){const r=apply.apply(this,arguments);if(this.subject().isActor())ev.effects.push({skill:this.item().id,damage:t.result().hpDamage});return r;};
   const render=SceneManager.renderScene;SceneManager.renderScene=function(){render.apply(this,arguments);const sc=this._scene,s=sc._spriteset&&sc._spriteset._actorSprites&&sc._spriteset._actorSprites[0];if(!s||!s._arenaMotionSample||!ev.cmd)return;const m=s._arenaMotionSample,k=ev.cmd+':'+m.index;if(m.key!=='light'||ev.frames[k])return;const w=s._arenaHeldWeapon,c=s._arenaGripCover;
    const g=s.getGlobalPosition?s.toGlobal(new PIXI.Point(0,0)):{x:s.x,y:s.y};ev.frames[k]={index:m.index,weapon:[w.x,w.y,+w.rotation.toFixed(4)],cover:c&&c.visible?[c.x,c.y,c._frame.width,c._frame.height]:null,origin:[g.x,g.y],image:Graphics._canvas.toDataURL()};};});
  const identity=await page.evaluate(()=>({id:ArenaPersistence.identity().baseVisualId,weapon:$gameActors.actor(1).weapons()[0].id}));assert.deepEqual(identity,{id:'high_elf.female.base',weapon:1});
  const res=[];for(const [cmd,kind,id] of [['atacar','attack',null],['corte-leve','skill',5]]){
   const before=await page.evaluate(c=>{ev.cmd=c;ev.uses=[];ev.effects=[];return ArenaResources.snapshot().vigor.current;},cmd);
   assert.equal(await (kind==='attack'?(async()=>{await page.evaluate(()=>{const w=SceneManager._scene._actorCommandWindow;w.selectSymbol('attack');w.processOk();});await page.waitForTimeout(150);return ready();})():choose('skill',id)),'actor');await page.waitForTimeout(400);
   const r=await page.evaluate(()=>({uses:ev.uses.slice(),effects:ev.effects.slice(),vigor:ArenaResources.snapshot().vigor.current}));res.push({cmd,uses:r.uses,effects:r.effects,vigorSpent:before-r.vigor});}
  const frames=await page.evaluate(()=>ev.frames);
  for(const [k,f] of Object.entries(frames)){fs.writeFileSync(path.join(out,`${phase}-${k.replace(':','-q')}.png`),Buffer.from(f.image.split(',')[1],'base64'));delete f.image;}
  assert.deepEqual(errors,[]);runs[phase]={commands:res,frames};await page.close();}
  for(const r of runs.depois.commands)assert.equal(r.effects.length,1,'one effect per command');
  assert.deepEqual(runs.depois.commands,runs.antes.commands,'same uses, damage and Vigor');
  const covered=Object.entries(runs.depois.frames).filter(([,f])=>f.cover).map(([k])=>k).sort();
  assert.deepEqual(covered,['atacar:2','atacar:3','atacar:4','corte-leve:2','corte-leve:3','corte-leve:4']);
  for(const k of ['atacar:0','atacar:1','atacar:5'])assert.deepEqual(runs.depois.frames[k].weapon,runs.antes.frames[k].weapon,'untouched frames identical');
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base,combination:'high_elf.female.base / weapon 1 (Adaga) / light',runs,pending:['owner visual approval','Adaga rara (weapon 3) and other identities not covered']},null,1)+'\n');
  console.log('PASS high elf dagger grip',JSON.stringify(runs.depois.commands));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
