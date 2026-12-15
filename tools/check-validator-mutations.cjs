// Controlled, disposable invalid changes for tools/validate-battle-motion.cjs and tools/validate-narrative.cjs
// (doc/VALIDADORES_QUALIDADE.md). Each case rewrites one tracked file in this working tree, runs the validator,
// and restores the original bytes in finally; the run ends by checking that git sees no change in those files.
// Every case must make its validator fail; the clean tree must pass.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{spawnSync,execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');process.chdir(root);
const run=v=>{const r=spawnSync(process.execPath,['tools/'+v],{encoding:'utf8',maxBuffer:64e6});const err=(r.stderr||'').split(/\r?\n/);const i=err.findIndex(l=>/AssertionError|Error:/.test(l));const at=err.find(l=>/^\s*at .*validate-/.test(l))||'';const message=i<0?'':err.slice(i,i+8).filter(l=>l.trim()&&!/^\s*at /.test(l)&&!/Skipped lines/.test(l)).join(' / ').replace(/\s+/g,' ').slice(0,260);return {exit:r.status,message,where:at.trim().replace(/.*[\\/]tools[\\/]/,'').replace(')',''),stdout:(r.stdout||'').trim().slice(0,160)};};
const jsonEdit=(file,fn)=>({file,apply:t=>{const j=JSON.parse(t);fn(j);return JSON.stringify(j);}});
const textEdit=(file,fn)=>({file,apply:fn});
const BM='validate-battle-motion.cjs',NR='validate-narrative.cjs';
const cases=[
 [BM,'actor motion loses a frame (high_elf.female.base light)',jsonEdit('data/ArenaBattleMotion.json',j=>j.actors['high_elf.female.base'].motions.light.frames.pop())],
 [BM,'enemy profile removed (18, iron golem)',jsonEdit('data/ArenaBattleMotion.json',j=>delete j.enemies['18'])],
 [BM,'enemy frame count changed (9, spider idle 4->3)',jsonEdit('data/ArenaBattleMotion.json',j=>j.enemies['9'].motions.idle.frames.pop())],
 [BM,'wolf idle frame count changed (6, idle 5->6)',jsonEdit('data/ArenaBattleMotion.json',j=>j.enemies['6'].motions.idle.frames.push(JSON.parse(JSON.stringify(j.enemies['6'].motions.idle.frames[0]))))],
 [BM,'frame rect outside the atlas',jsonEdit('data/ArenaBattleMotion.json',j=>{j.enemies['10'].motions.strike.frames[0].rect[0]+=100000;})],
 [BM,'approved Bretã R02 hand moved',jsonEdit('data/ArenaBattleMotion.json',j=>{j.actors['breton.female.base'].motions.light.frames[2].hand[0]+=3;})],
 [BM,'Bretã weaponLayer rule broken',jsonEdit('data/ArenaBattleMotion.json',j=>{j.actors['breton.female.base'].motions.light.frames[1].weaponLayer='front';})],
 [BM,'cast frame carries a hand',jsonEdit('data/ArenaBattleMotion.json',j=>{j.actors['nord.male.base'].motions.cast.frames[0].hand=[1,1];})],
 [BM,'plugin order swapped (MV_MotionTimeline/Arena_BattleMotion)',textEdit('js/plugins.js',t=>{const a=t.indexOf('{"name":"MV_MotionTimeline"'),b=t.indexOf('{"name":"Arena_BattleMotion"');const la=t.indexOf('\n',a),lb=t.indexOf('\n',b);const A=t.slice(a,la),B=t.slice(b,lb);return t.slice(0,a)+B+t.slice(la,b)+A+t.slice(lb);})],
 [BM,'item existing since M01-10 changed (2)',jsonEdit('data/Items.json',j=>{j[2].price+=1;})],
 [BM,'Arena_Battle.js changed after audited baseline',textEdit('js/plugins/Arena_Battle.js',t=>t+'\n// mutation\n')],
 [BM,'engine file changed (rpg_sprites.js)',textEdit('js/rpg_sprites.js',t=>t+'\n// mutation\n')],
 [NR,'narrative section removed (14 -> 13)',jsonEdit('data/ArenaNarrative.json',j=>{j.sections.pop();})],
 [NR,'narrative section points to another picture',jsonEdit('data/ArenaNarrative.json',j=>{const s=j.sections.find(s=>s.picture);s.picture=j.sections.filter(x=>x.picture&&x.picture!==s.picture)[0].picture;})],
 [NR,'enemy existing since M01-18 changed (1, rat HP)',jsonEdit('data/Enemies.json',j=>{j[1].params[0]+=1;})],
 [NR,'troop existing since M01-18 changed (1)',jsonEdit('data/Troops.json',j=>{j[1].members[0].x+=1;})],
 [NR,'second gate-contact note on a refuge event',jsonEdit('data/Map008.json',j=>{j.events[241].note='ArenaQuest:gate-contact';})],
 [NR,'gate contact moved (236)',jsonEdit('data/Map008.json',j=>{j.events[236].x+=1;})],
 [NR,'gate contact trigger changed (237)',jsonEdit('data/Map008.json',j=>{j.events[237].pages[0].trigger=0;})],
 [NR,'canonical plugin parameters changed (Arena_Runtime)',textEdit('js/plugins.js',t=>t.replace('"Width":"816"','"Width":"817"'))],
 [NR,'canonical plugin removed from registry (Arena_QuestJournal disabled)',textEdit('js/plugins.js',t=>t.replace(/(\{"name":"Arena_QuestJournal","status":)true/,'$1false'))],
 [NR,'battle profile existing since M01-18 changed (enemy 2)',jsonEdit('data/ArenaBattleMotion.json',j=>{j.enemies['2'].ground+=1;})],
 [NR,'Arena_Recovery.js changed after audited baseline',textEdit('js/plugins/Arena_Recovery.js',t=>t+'\n// mutation\n')],
 [NR,'existing approved face file modified',textEdit('img/faces/Arena_nord_male_r02.png',null)],
 [NR,'MapInfos existing entry renamed (1)',jsonEdit('data/MapInfos.json',j=>{j[1].name+=' x';})],
];
const out={clean:{},cases:[]};
for(const v of [BM,NR]){out.clean[v]=run(v);assert.equal(out.clean[v].exit,0,v+' must pass on the clean tree');}
const touched=new Set();
for(const [v,name,m] of cases){const p=path.join(root,m.file),orig=fs.readFileSync(p);touched.add(m.file);
 try{if(m.apply)fs.writeFileSync(p,m.apply(orig.toString('utf8')));else{const b=Buffer.from(orig);b[b.length-20]^=0xff;fs.writeFileSync(p,b);}
  const r=run(v);out.cases.push({validator:v,case:name,file:m.file,detected:r.exit!==0,...r});}
 finally{fs.writeFileSync(p,orig);}}
const dirty=execFileSync('git',['status','--porcelain','--',...touched],{encoding:'utf8'});assert.equal(dirty,'','mutated files restored');
fs.mkdirSync('doc/evidencias/validadores-qualidade',{recursive:true});fs.writeFileSync('doc/evidencias/validadores-qualidade/mutacoes.json',JSON.stringify(out,null,1)+'\n');
const missed=out.cases.filter(c=>!c.detected);for(const c of out.cases)console.log(c.detected?'DETECTED':'MISSED  ',c.validator,'|',c.case,'|',c.where,'|',c.message.slice(0,150));
if(missed.length){console.error('MISSED',missed.length);process.exit(1);}console.log('PASS',out.cases.length,'controlled invalid changes detected; clean tree passes both validators; files restored');
