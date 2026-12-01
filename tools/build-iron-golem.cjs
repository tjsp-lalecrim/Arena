// Reusable asset catalog, not MQ03 combat balancing or map distribution.
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
module.exports=function(){
 const c=read('doc/arte/iron-golem-v01/config.json'),motion=read('doc/arte/iron-golem-v01/profile.json');
 const enemies=read('data/Enemies.json'),troops=read('data/Troops.json'),battle=read('data/ArenaBattle.json'),motions=read('data/ArenaBattleMotion.json'),loot=read('data/ArenaLoot.json');
 if(enemies[c.enemyId]&&enemies[c.enemyId].name!==c.name)throw Error('Iron Golem: enemy ID occupied');
 if(troops[c.troopId]&&troops[c.troopId].name!==c.name)throw Error('Iron Golem: troop ID occupied');
 if(c.campaign!==null)throw Error('Iron Golem: campaign configuration requires a separate implementation/assessment');
 enemies[c.enemyId]={...enemies[8],id:c.enemyId,name:c.name,params:c.params,exp:0,gold:0,traits:[{code:22,dataId:0,value:.9}],note:c.source};
 troops[c.troopId]={...troops[9],id:c.troopId,name:c.name,members:[{enemyId:c.enemyId,x:240,y:360,hidden:false}]};
 battle.enemies[c.enemyId]={file:motion.file,cell:motion.cell,ground:motion.ground,speed:8,rows:{wait:0,action:1,hurt:2,defeat:3}};
 motions.enemies[c.enemyId]=motion;loot.enemies[c.enemyId]=c.labLoot;
 for(const[name,value]of Object.entries({Enemies:enemies,Troops:troops,ArenaBattle:battle,ArenaBattleMotion:motions,ArenaLoot:loot,ArenaIronGolem:c})){
  const json=Array.isArray(value)?'[\n'+value.map(v=>JSON.stringify(v)).join(',\n')+'\n]':JSON.stringify(value,null,2);
  fs.writeFileSync(path.join(root,'data',name+'.json'),json+'\n');
 }
 return c;
};
if(require.main===module)module.exports();
