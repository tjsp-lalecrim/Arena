// Fang Lair campaign and connected dry wings, using provisional runtime tiles.
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..');
const read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8')),write=(n,v,atlas)=>{if(n==='Map013'||n==='Map017')require('./m02-dungeon-objects.cjs')(n,v);if(n==='Map017'){require('./fang-lava.cjs')(v,atlas);require('./fang-lava-passage.cjs')(v,atlas);v.arenaLavaAccess={version:1};const sets=read('data/Tilesets.json');for(let i=2240;i<2288;i++)sets[11].flags[i]=0;fs.writeFileSync(path.join(R,'data/Tilesets.json'),'[\n'+sets.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');}return fs.writeFileSync(path.join(R,'data/'+n+'.json'),(Array.isArray(v)?'[\n'+v.map(x=>JSON.stringify(x)).join(',\n')+'\n]':v.data&&v.events?JSON.stringify(v):JSON.stringify(v,null,2))+'\n');};
const installAtlas=require('./m02-surface-atlas.cjs');
const materialSpec=require('../doc/arte/m02-tilesets/fang.json');
const materialPlan=require('../doc/mapas/FANG_MATERIAIS_M02.json');

function terrain(plan,s,m,atlas,stair){
 const rows=plan.rows, materials=materialPlan.levels[plan.level-1];
 const ghostPassage=require('./fang-ghost-access.cjs'),trench=ghostPassage.masks(plan);
 if(materials.crop.join()!==plan.crop.join()||materials.walls.length!==rows.length||
    materials.floors.length!==rows.length||
    rows.some((row,i)=>materials.walls[i].length!==row.length||materials.floors[i].length!==row.length)){
  throw Error('Materiais de Fang Lair não correspondem à planta do nível '+plan.level);
 }
 const at=(layer,x,y)=>materials[layer][Math.floor((y-m)/s)]?.[Math.floor((x-m)/s)];
 const w=rows[0].length*s+2*m,h=rows.length*s+2*m,data=Array(w*h*6).fill(0);
 const cell=(x,y)=>rows[Math.floor((y-m)/s)]?.[Math.floor((x-m)/s)]||'#';
 // 3×3 elbows. A closed side keeps its full border solid, including the
 // corner tile, so finer MV movement cannot connect a third source cell.
 const cornerMasks={'1':['#..','#..','###'],'2':['..#','..#','###'],
                    '3':['###','#..','#..'],'4':['###','..#','..#']};
 function solidAt(x,y){
  const value=cell(x,y),mask=cornerMasks[value];
  if(value==='t'){const key=[plan.crop[1]-Math.floor((x-m)/s),plan.crop[2]+Math.floor((y-m)/s)].join(),shape=trench[key];if(!shape)throw Error('Unregistered lower trench '+key);return !shape.has([(x-m)%s,(y-m)%s].join());}
  return mask?mask[(y-m)%s][(x-m)%s]==='#':value==='#';
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const value=cell(x,y),solid=solidAt(x,y);
  if(solid){
   const level=!solidAt(x,y+1)?2:!solidAt(x,y+2)?1:0;
   const edge=!solidAt(x-1,y)?1:!solidAt(x+1,y)?2:0;
   data[y*w+x]=atlas.wall(at('walls',x,y)||'x',level,edge);
  }else{
   const atStair=Math.abs(stair[0]-x)<=1&&Math.abs(stair[1]-y)<=1;
   const original=at('floors',x,y);
   const floor=atStair?'stair':value==='t'||value==='='||value==='+'||original==='2'?'cut':original==='1'?'earth':'gravel';
   data[y*w+x]=atlas.floor(floor,x,y);
  }
  data[(5*h+y)*w+x]=solid?1:value==='t'?5:4;
 }
 const result={width:w,height:h,data};if(plan.level===1)ghostPassage.apply(result,plan,atlas,materials);return result;
}
module.exports=function(){
 const hound=require('./build-fang-hell-hound.cjs')();
 const ghost=require('./build-fang-ghost.cjs')();
 const atlas=installAtlas(materialSpec);
 const c=read('data/ArenaFangCells.json');
 const [upperPlan,lowerPlan]=read('doc/mapas/FANG_COBERTURA_M02.json').levels;
 const toMap=(plan,[x,y])=>[3+3*(plan.crop[1]-x),3+3*(y-plan.crop[2])];
 const base=read('data/Map008.json').events[241].pages[0],event=(id,name,p,script,normal=false)=>{const page=JSON.parse(JSON.stringify(base));page.image.characterName='';page.priorityType=normal?1:0;page.through=true;page.trigger=0;page.list=script?[{code:355,indent:0,parameters:[script]},{code:0,indent:0,parameters:[]}]:[{code:0,indent:0,parameters:[]}];return{id,name,note:'M02-06A — arte provisória, fonte FANG1/42068779',x:p[0],y:p[1],pages:[page]};};
 const events=[null,event(1,'Retornar a Rihad',c.entry,'ArenaFangCells.leave(this);'),event(2,'Portal falante / enigma',[c.riddle[0],c.riddle[1]+1],'ArenaFangCells.interact(this);',true),event(3,'Chave dourada / fang.cell2.key',c.key,'ArenaFangCells.takeKey(this);'),event(4,'Descer para o segundo nível',c.limit,'ArenaFangCells.descend(this);')];
 function door(id,name,origin,direction){
  const e=event(id,name,[origin[0],origin[1]+1],null,true);
  const page=e.pages[0];
  page.image={characterName:'!$Arena_Doors_M14_R03',characterIndex:0,direction,pattern:0,tileId:0};
  page.walkAnime=false;page.directionFix=true;
  const open=JSON.parse(JSON.stringify(page));open.conditions.selfSwitchValid=true;open.conditions.selfSwitchCh='A';
  open.image.pattern=2;e.pages.push(open);return e;
 }
 c.gates.forEach(g=>{events[g.eventId]=door(g.eventId,'Porta provisória / '+g.id,g.origin,g.direction);});
 const optional=c.optionalTreasure;
 function collectible(id,name,origin,script,image){
  const e=event(id,name,origin,script),page=e.pages[0];
  page.image={...image};page.walkAnime=false;page.directionFix=true;
  const taken=JSON.parse(JSON.stringify(page));
  taken.conditions.selfSwitchValid=true;taken.conditions.selfSwitchCh='A';taken.image.characterName='';
  taken.list=[{code:0,indent:0,parameters:[]}];e.pages.push(taken);return e;
 }
 function addTreasure(chest){
  const position=toMap(upperPlan,chest.original);
  if(events[chest.eventId]||events.some(e=>e&&e.x===position[0]&&e.y===position[1])||
     upperPlan.rows[chest.original[1]-upperPlan.crop[2]][upperPlan.crop[1]-chest.original[0]]==='#'){
   throw Error('Fang: invalid treasure placement '+chest.id);
  }
  events[chest.eventId]=collectible(chest.eventId,'Tesouro / '+chest.id,position,'ArenaFangCells.takeTreasure(this);',
   read('data/Map008.json').events[138].pages[0].image);
 }
 for(const key of optional.keys){
  const position=toMap(upperPlan,key.original);
  const e=collectible(key.eventId,'Chave de latão',position,'ArenaFangCells.brass(this);',read('data/Map008.json').events[127].pages[0].image);
  // While the cell is closed or the key has been taken, keep its art hidden.
  const empty=e.pages[1];e.pages=[{...empty,conditions:{...empty.conditions,selfSwitchValid:false}},e.pages[0],empty];
  e.pages[1].conditions.selfSwitchValid=true;e.pages[1].conditions.selfSwitchCh='B';
  events[key.eventId]=e;
 }
 for(const cell of optional.cells){
  const planned=upperPlan.optionalTreasureCells.find(v=>v.id===cell.id);
  const {origin,approach}=cell;
  if(!planned||JSON.stringify(planned.treasures)!==JSON.stringify(cell.treasures)||
     origin.join()!==toMap(upperPlan,planned.original).join()||approach.join()!==toMap(upperPlan,planned.approachOriginal).join()){
   throw Error('Fang: optional cell differs from source plan '+cell.id);
  }
  const side=Math.sign(approach[0]-origin[0]);
  events[cell.doorEventId]=door(cell.doorEventId,'Cela de tesouro / '+cell.id,origin,side<0?6:4);
  const interact=event(cell.interactEventId,'Fechadura de latão',[origin[0]+side,origin[1]],'ArenaFangCells.openTreasureCell(this);',true);
  interact.pages[0].through=false;
  // Open state belongs to the actual door; runtime makes the access event passable.
  events[cell.interactEventId]=interact;
  cell.treasures.forEach(addTreasure);
 }
 events[7]=event(7,'Chegada à mina',c.arrivalText,'ArenaFangCells.describe(this, "arrival");');
 events[8]=event(8,'Sala das celas',c.cellsEntry,'ArenaFangCells.describe(this, "intro");');
 events[7].pages[0].trigger=1;
 events[8].pages[0].trigger=1;
 const profile=read('data/ArenaStonekeepWhole.json').encounters;
 const encounterTemplate=read('data/Map008.json').events[169];
 const species={34:3,37:7,38:4,39:8,40:9,41:5,42:hound.enemyId,43:ghost.enemyId};
 function addEncounters(plan,mapEvents,legacy){
  return plan.encounters.filter(row=>row.status!=='pending').map(row=>{
   const [x,y]=row.original,existing=legacy.find(e=>e.sourceOriginal[0]===x&&e.sourceOriginal[1]===y);
   if((row.status==='existing')!==!!existing)throw Error('Fang: legacy encounter mismatch at '+row.original);
   const origin=toMap(plan,row.original),enemyId=species[row.item];
   if(!enemyId||plan.rows[y-plan.crop[2]][plan.crop[1]-x]==='#')throw Error('Fang: invalid active encounter at '+row.original);
   const isHound=enemyId===hound.enemyId;
   const template=isHound?hound:enemyId===ghost.enemyId?ghost:profile.entries.find(e=>e.enemyId===enemyId);
   const data={id:existing?.id||`fang.${plan.level}.enemy.mif${x}.${y}`,eventId:existing?.eventId||row.eventId,
    origin,sourceOriginal:row.original,sourceFlat:`FANG${plan.level} flat${row.flat} ${row.resource} / ITEM${row.item}`,
    enemyId,troopId:template.troopId,questSpecific:true,radius:isHound?1:2,interval:90,regions:[4],scale:template.scale};
   if(mapEvents[data.eventId])throw Error('Fang: repeated event '+data.id);
   const e=JSON.parse(JSON.stringify(encounterTemplate)),page=e.pages[0];
   Object.assign(e,{id:data.eventId,name:row.resource+' / '+data.id,note:'ArenaEncounter:'+data.id,x:origin[0],y:origin[1]});
   if(plan.level===1&&existing){page.conditions.selfSwitchValid=true;page.conditions.selfSwitchCh='B';}
   page.list=[{code:355,indent:0,parameters:['ArenaEncounters.start('+JSON.stringify(data.id)+');']},{code:0,indent:0,parameters:[]}];
   mapEvents[data.eventId]=e;
   return data;
  });
 }
 const entries=addEncounters(upperPlan,events,c.spiders);
 const dryTreasures=upperPlan.treasures.filter(chest=>chest.status==='dry').map(({id,eventId,original})=>({id,eventId,original}));
 dryTreasures.forEach(addTreasure);
 write('ArenaFangCells',{...c,dryTreasures,ghostAccess:require('./fang-ghost-access.cjs').spec().preview});
 if(read('data/MapInfos.json')[13]&&read('data/MapInfos.json')[13].name!=='M02-06 Fang Lair — celas (provisório)')throw Error('Map013 ID occupied');
 write('Map013',{...read('data/Map001.json'),...terrain(upperPlan,3,2,atlas,c.limit),tilesetId:materialSpec.tilesetId,displayName:'',note:'Fang Lair: entrada, alas secas e celas, atlas da mina V01.',encounterList:[],scrollType:0,parallaxName:'',specifyBattleback:false,events});
 const infos=read('data/MapInfos.json');infos[13]={id:13,expanded:true,name:'M02-06 Fang Lair — celas (provisório)',order:13,parentId:0,scrollX:0,scrollY:0};
 const lower=c.lower,staff=lower.staffPiece,layout=read('doc/mapas/FANG_NIVEL2_M02.json');
 for(const name of ['entry','stair','approach','door','staffPiece']){
  const position=name==='staffPiece'?staff.position:lower[name];
  if(position.some((value,index)=>value!==toMap(lowerPlan,layout.anchors[name])[index]))throw Error('Fang: coordinate mismatch for '+name);
 }
 if(infos[lower.mapId]&&infos[lower.mapId].name!=='M02-07 Fang Lair — nível 2')throw Error('Lower map ID occupied');
 infos[lower.mapId]={id:lower.mapId,expanded:true,name:'M02-07 Fang Lair — nível 2',order:lower.mapId,parentId:13,scrollX:0,scrollY:0};
 write('MapInfos',infos);
 const lowerEvents=[null,
  event(1,'Subir para o primeiro nível',lower.stair,'ArenaFangCells.ascend(this);'),
  event(2,'Segundo enigma',[lower.approach[0],lower.approach[1]+1],'ArenaFangCells.lowerRiddle(this);',true)];
 const doorEvent=event(4,'Porta do segundo enigma',[lower.door[0],lower.door[1]+1],null);
 const doorPage=doorEvent.pages[0];
 doorPage.image={characterName:'!$Arena_Doors_M14_R03',characterIndex:0,direction:8,pattern:0,tileId:0};
 doorPage.walkAnime=false;
 doorPage.directionFix=true;
 const open=JSON.parse(JSON.stringify(doorPage));
 open.conditions.selfSwitchValid=true;
 open.conditions.selfSwitchCh='A';
 open.image.pattern=2;
 doorEvent.pages.push(open);
 lowerEvents[4]=doorEvent;
 const staffEvent=event(staff.eventId,'Primeiro fragmento / '+staff.sourceId,staff.position,'ArenaFangCells.takeStaffPiece(this);');
 staffEvent.note='FANG2 MAP1 0x8066 at (64,75): CHAOS1.DFA / ITEM13';
 lowerEvents[staff.eventId]=staffEvent;
 const lowerEntries=addEncounters(lowerPlan,lowerEvents,[{id:'fang.lower.approach.skeleton.01',eventId:3,sourceOriginal:layout.anchors.skeleton}]);
 const lava=read('data/ArenaFangLava.json');
 for(const chest of lava.treasures){
  if(lowerEvents[chest.eventId])throw Error('Lava treasure event occupied');
  const image={...read('data/Map008.json').events[138].pages[0].image};
  if(chest.chest)image.pattern=1;
  lowerEvents[chest.eventId]=collectible(chest.eventId,(chest.chest?'Baú':'Tesouro')+' / '+chest.id,chest.position,'ArenaFangLava.takeTreasure(this);',image);
 }
 const supply=event(lava.supply.eventId,'Provisão de resistência ao fogo',lava.supply.position,'ArenaFangLava.supply(this);',true);
 supply.note='Project adaptation: deterministic one-vial source; no original fixed potion placement claimed';
 supply.pages[0].image={...read('data/Map008.json').events[138].pages[0].image,pattern:2};
 supply.pages[0].through=false;
 lowerEvents[supply.id]=supply;

 write('Map'+String(lower.mapId).padStart(3,'0'),{...read('data/Map001.json'),...terrain(lowerPlan,3,2,atlas,lower.stair),
  tilesetId:materialSpec.tilesetId,displayName:'',note:'FANG2: escada, alas secas, segundo enigma e sala do fragmento. Atlas da mina V01.',
  encounterList:[],scrollType:0,parallaxName:'',specifyBattleback:false,events:lowerEvents},atlas);
 const items=read('data/Items.json');if(items[8]&&!items[8].note.includes('MQ02.gold-key'))throw Error('Item8 occupied');items[8]={...items[1],id:8,name:'Chave dourada de Fang Lair',description:'Chave da Cela 2. Abre o portal junto às celas de Fang Lair. Ícone provisório.',itypeId:2,consumable:false,price:0,note:'<ArenaQuest: MQ02>\n<ArenaUnique>\nMQ02.gold-key / fang.cell2.key; consumo somente no portal.'};
 const visuals=entries=>Object.fromEntries([...new Set(entries.map(e=>e.enemyId))].map(id=>[id,id===hound.enemyId?hound.mapVisual:id===ghost.enemyId?ghost.mapVisual:profile.mapVisuals[id]]));
 const campaign=read('data/ArenaCampaign.json');Object.assign(campaign.areas.find(a=>a.id===c.areaId),{mapId:c.mapId,encounters:{schemaVersion:1,mapId:c.mapId,areaId:c.areaId,completionQuestId:c.questId,mapVisuals:visuals(entries),entries}});campaign.sources.find(v=>v.id===c.sourceId).itemId=c.itemId;
 const staffSource=campaign.sources.find(source=>source.id===staff.sourceId);
 if(!staffSource||staffSource.areaId!==lower.areaId||staffSource.questId!==c.questId)throw Error('Invalid campaign source '+staff.sourceId);
 if(items[staff.itemId]&&!items[staff.itemId].note.includes(staffSource.itemKey))throw Error('Staff fragment item ID occupied');
 items[staff.itemId]={...items[8],id:staff.itemId,name:'Primeiro fragmento do Cajado do Caos',
  description:'Fragmento de ébano recuperado em Fang Lair. É a primeira das oito partes do Cajado do Caos.',
  note:'<ArenaQuest: MQ02>\n<ArenaUnique>\n'+staffSource.itemKey+' / '+staff.sourceId};
 staffSource.itemId=staff.itemId;
 if(items[optional.itemId]&&!items[optional.itemId].note.includes('fang.brass-key'))throw Error('Brass key item ID occupied');
 items[optional.itemId]={...items[8],id:optional.itemId,name:'Chave de latão de Fang Lair',
  description:'Abre uma das duas celas opcionais de tesouro. Uma chave é usada por fechadura.',
  note:'fang.brass-key'};
 if(items[lava.itemId]&&!items[lava.itemId].note.includes('ArenaLavaProtection'))throw Error('Fire potion item ID occupied');
 items[lava.itemId]={...items[2],id:lava.itemId,name:'Poção de resistência ao fogo',price:0,occasion:2,effects:[],
  description:'Líquido iridescente. Use no piso seco do nível 2 de Fang Lair. Protege a passagem da ilha, ida, volta e revisitas; não expira no combate. Sem efeito de combate.',
  note:'<ArenaLavaProtection>\nPotion of Resist Fire: original fire resistance, price75. Persistent local exploration effect and deterministic provision adapted.'};
 write('Items',items);
 Object.assign(campaign.areas.find(area=>area.id===lower.areaId),{mapId:lower.mapId,encounters:{
  schemaVersion:1,mapId:lower.mapId,areaId:lower.areaId,completionQuestId:c.questId,
  mapVisuals:visuals(lowerEntries),entries:lowerEntries
 }});
 write('ArenaCampaign',campaign);
};if(require.main===module)module.exports();
