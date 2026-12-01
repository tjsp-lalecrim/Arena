// Asset catalog only. MQ03 maps, quests and campaign placement are not introduced.
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
module.exports=function(){
 const c=read('doc/arte/snow-wolf-v01/config.json'),motion=read('doc/arte/snow-wolf-v01/profile.json');
 const enemies=read('data/Enemies.json'),troops=read('data/Troops.json'),battle=read('data/ArenaBattle.json'),motions=read('data/ArenaBattleMotion.json'),loot=read('data/ArenaLoot.json');
 if(enemies[c.enemyId]&&enemies[c.enemyId].name!==c.name)throw Error('Snow Wolf: enemy ID occupied');
 if(troops[c.troopId]&&troops[c.troopId].name!==c.name)throw Error('Snow Wolf: troop ID occupied');
 if(c.campaign!==null)throw Error('Snow Wolf: campaign configuration requires its own implementation/assessment');
 enemies[c.enemyId]={...enemies[6],id:c.enemyId,name:c.name,params:c.params,exp:0,gold:0,traits:[{code:22,dataId:0,value:.9}],note:c.source};
 troops[c.troopId]={...troops[7],id:c.troopId,name:c.name,members:[{enemyId:c.enemyId,x:240,y:360,hidden:false}]};
 battle.enemies[c.enemyId]={file:motion.file,cell:motion.cell,ground:motion.ground,speed:8,rows:{wait:0,action:1,hurt:2,defeat:3}};motions.enemies[c.enemyId]=motion;loot.enemies[c.enemyId]=c.labLoot;
 for(const[name,data]of Object.entries({Enemies:enemies,Troops:troops,ArenaBattle:battle,ArenaBattleMotion:motions,ArenaLoot:loot,ArenaSnowWolf:c}))fs.writeFileSync(path.join(R,'data',name+'.json'),(Array.isArray(data)?'[\n'+data.map(v=>JSON.stringify(v)).join(',\n')+'\n]':JSON.stringify(data,null,2))+'\n');
 return c;
};if(require.main===module)module.exports();
