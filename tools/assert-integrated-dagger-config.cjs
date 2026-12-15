// Exact two authorized samples; all other motion data stays unchanged.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
module.exports=function(root,base){
 const from=sha=>JSON.parse(cp.execFileSync('git',['show',sha+':data/ArenaBattleMotion.json'],{cwd:root}));
 const expected=from(base),elf=from('98b6588dbcba7ca71b873ece249759fa6c2a2ea6'),breton=from('bf4d794f4ca0a260159529067c046c7603e59a63');
 expected.weaponPoses['high_elf.female.base']=elf.weaponPoses['high_elf.female.base'];
 expected.weaponPoses['breton.female.base']['1'].heavy=breton.weaponPoses['breton.female.base']['1'].heavy;
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'data/ArenaBattleMotion.json'))),expected,'only the exact two authorized dagger samples may differ from base');
};
