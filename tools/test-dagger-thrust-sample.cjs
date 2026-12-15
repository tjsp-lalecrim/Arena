// Item 9 (REF09): Breton female / Adaga / Estocada pesada (skill 6) thrust sample.
// "antes" serves ArenaBattleMotion.json and Arena_BattleMotion.js from the base commit;
// "depois" uses this worktree. Same native battle, same random/variance controls.
// Checks: one use/effect, same damage and 12 Vigor, same tick count and impact frame,
// the six body frames actually shown, and the short sword heavy (skill 8) unchanged.
const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process'),assert=require('assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'doc/evidencias/qualidade-estocada-adaga'),base=process.env.ARENA_BASE||'5e340ca';
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff'};
const server=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
const old=f=>cp.execFileSync('git',['show',base+':'+f],{cwd:root});
{const a=JSON.parse(old('data/ArenaBattleMotion.json')),b=JSON.parse(fs.readFileSync(path.join(root,'data/ArenaBattleMotion.json')));const h=b.weaponPoses['breton.female.base']['1'].heavy;b.weaponPoses['breton.female.base']['1'].heavy=a.weaponPoses['breton.female.base']['1'].heavy;assert.deepEqual(b,a,'only Breton/Adaga/heavy may differ');assert.equal(h.length,6);}
async function run(browser,url,phase,weapon,skill){
 const page=await browser.newPage({viewport:{width:1100,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(phase==='antes')for(const f of ['data/ArenaBattleMotion.json','js/plugins/Arena_BattleMotion.js'])await page.route('**/'+f,r=>r.fulfill({body:old(f),contentType:f.endsWith('.json')?'application/json':'application/javascript'}));
 await page.goto(url);await page.waitForFunction(()=>window.ArenaBattleMotion&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene.isActive(),null,{timeout:60000});
 await page.evaluate(()=>ArenaBattle.startLab('breton','female'));await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isActive()&&!$gamePlayer.isTransferring());
 await page.evaluate(w=>{ArenaBattle.prepare();$gameActors.actor(1).changeEquip(0,$dataWeapons[w]);ArenaResources.rest();$dataEnemies[1].params[0]=500;Math.random=()=>.5;$dataSkills.forEach(s=>{if(s)s.damage.variance=0;});BattleManager.setup(1,false,false);SceneManager.push(Scene_Battle);},weapon);
 await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive()&&!SceneManager.isSceneChanging());
 const {ready,choose}=require('./battle-test-controls.cjs')(page);assert.equal(await ready(),'actor');await page.waitForFunction(()=>ImageManager.isReady());
 await page.evaluate(()=>{window.ev={frames:{},ticks:0,impactIndex:null,uses:[],effects:[]};
  const use=Game_Battler.prototype.useItem;Game_Battler.prototype.useItem=function(item){if(this.isActor())ev.uses.push(item.id);return use.apply(this,arguments);};
  const apply=Game_Action.prototype.apply;Game_Action.prototype.apply=function(t){const r=apply.apply(this,arguments);if(this.subject().isActor()){ev.effects.push({skill:this.item().id,damage:t.result().hpDamage});const s=SceneManager._scene._spriteset._actorSprites[0];ev.impactIndex=s._arenaMotionSample.index;}return r;};
  const render=SceneManager.renderScene;SceneManager.renderScene=function(){render.apply(this,arguments);const s=this._scene._spriteset&&this._scene._spriteset._actorSprites&&this._scene._spriteset._actorSprites[0];if(!s||!s._arenaMotionSample)return;const m=s._arenaMotionSample;if(m.key!=='heavy')return;ev.ticks=Math.max(ev.ticks,m.total);if(ev.frames[m.index])return;const w=s._arenaHeldWeapon,b=s._mainSprite;ev.frames[m.index]={body:[b._frame.x,b._frame.y,b._frame.width,b._frame.height],weapon:[w.x,w.y,+w.rotation.toFixed(4)],cover:!!(s._arenaGripCover&&s._arenaGripCover.visible),image:Graphics._canvas.toDataURL()};};});
 const vigor=await page.evaluate(()=>ArenaResources.snapshot().vigor.current);assert.equal(await choose('skill',skill),'actor');await page.waitForTimeout(500);
 const r=await page.evaluate(()=>({uses:ev.uses,effects:ev.effects,ticks:ev.ticks,impactIndex:ev.impactIndex,frames:ev.frames,vigor:ArenaResources.snapshot().vigor.current}));
 assert.deepEqual(errors,[]);await page.close();r.vigorSpent=vigor-r.vigor;delete r.vigor;return r;}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.ARENA_URL||`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({channel:'chrome',headless:true});const res={};
 try{for(const phase of ['antes','depois']){res[phase]={adaga:await run(browser,url,phase,1,6),espada:await run(browser,url,phase,2,8)};
   for(const [k,f] of Object.entries(res[phase].adaga.frames)){fs.writeFileSync(path.join(out,`${phase}-adaga-q${k}.png`),Buffer.from(f.image.split(',')[1],'base64'));delete f.image;}
   for(const f of Object.values(res[phase].espada.frames))delete f.image;}
  const A=res.antes.adaga,D=res.depois.adaga;
  assert.deepEqual(D.uses,[6]);assert.equal(D.effects.length,1);assert.deepEqual(D.effects,A.effects,'same damage');assert.equal(D.vigorSpent,12);assert.equal(A.vigorSpent,12);
  assert.equal(D.ticks,A.ticks,'same total duration');assert.equal(D.impactIndex,A.impactIndex,'same impact frame');
  assert.deepEqual(Object.keys(D.frames),['0','1','2','3','4','5']);
  assert.deepEqual(Object.values(D.frames).map(f=>f.body.slice(0,2)),[[0,224],[128,112],[256,112],[384,224],[512,112],[640,224]]);
  assert.deepEqual(res.depois.espada,res.antes.espada,'short sword heavy unchanged');
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base,combination:'breton.female.base / weapon 1 (Adaga) / heavy (skill 6)',res,pending:['owner visual approval','name decision (kept: Estocada pesada — adaga)','other identities not covered']},null,1)+'\n');
  console.log('PASS dagger thrust sample',JSON.stringify({damage:D.effects[0].damage,vigor:D.vigorSpent,ticks:D.ticks,impact:D.impactIndex}));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
