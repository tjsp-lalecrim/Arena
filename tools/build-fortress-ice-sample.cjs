// Bounded asset inspection only; not a Fortress campaign map or destination.
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..');
const read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8')),write=(f,v)=>fs.writeFileSync(path.join(R,f),JSON.stringify(v)+'\n');
module.exports=function(){
 const e=read('doc/arte/fortress-ice-v01/exports.json'),t=e.tiles,sets=read('data/Tilesets.json'),infos=read('data/MapInfos.json'),lab=read('data/ArenaArchitectureLab.json');
 if(sets[14]&&sets[14].name!=='Fortress of Ice — materiais RAM V01')throw Error('Fortress: Tileset14 ocupado');
 if(infos[22]&&infos[22].name!=='Fortress of Ice — materiais (RAM)')throw Error('Fortress: Map022 ocupado');
 const oldFile='data/Map022.json';if(fs.existsSync(path.join(R,oldFile))&&read(oldFile).note!=='FortressIceMaterials: isolated RAM; no MQ03 campaign')throw Error('Fortress: Map022 existente não pertence à amostra');
 const set={...sets[4],id:14,name:'Fortress of Ice — materiais RAM V01',note:'C: Fortress V01; A1/B mantidos por compatibilidade, não usados nesta amostra.',flags:sets[4].flags.slice(),tilesetNames:sets[4].tilesetNames.slice()};set.tilesetNames[6]=e.sheet;
 for(const[name,id]of Object.entries(t))set.flags[id]=name==='solid'||/\.(cap|upper|lower)\./.test(name)?15:0;
 sets[14]=set;fs.writeFileSync(path.join(R,'data/Tilesets.json'),'[\n'+sets.map(v=>JSON.stringify(v)).join(',\n')+'\n]\n');
 const m={...read('data/Map019.json'),width:64,height:44,tilesetId:14,data:Array(64*44*6).fill(0),events:[null],note:'FortressIceMaterials: isolated RAM; no MQ03 campaign',displayName:'',arenaArchitecture:null};
 function cell(x,y,family,solid){const i=y*m.width+x,n=m.width*m.height;m.data[i]=t[family+'.'+((x&1)+(y&1)*2)];m.data[2*n+i]=solid?t.solid:0;m.data[5*n+i]=solid?1:4;}
 function fill(r,f,solid=false){for(let y=r[1];y<r[3];y++)for(let x=r[0];x<r[2];x++)cell(x,y,f,solid);}
 fill([0,0,64,44],'pit',true);
 for(let i=0;i<64*44;i++)m.data[i]=t['m.cap.plain'];
 // Clear floor: 3 tiles/MIF. Shared wall grows from3 to5 tiles in this RAM
 // specimen only, to fit two faces of2 + cap1 without narrowing either floor.
 fill([9,9,18,27],'ice');fill([23,9,26,36],'green');
 const page=read('data/Map019.json').events[1].pages[0],events=[];
 for(let y=12;y<15;y++)for(let x=18;x<23;x++){
  cell(x,y,'ice',false);const id=m.events.length;events.push(id);const p=JSON.parse(JSON.stringify(page));p.list=[{code:355,indent:0,parameters:['ArenaArchitectureLab.toggle("fortress.sample.l1.door");']},{code:0,indent:0,parameters:[]}];
  m.events.push({id,name:'Fortress · IDOOR5 · inspeção',note:'RAM adaptation of MIF(59,3), view(36,3); no quest effect',x,y,pages:[p]});
 }
 fill([17,12,24,15],'ice');
 // MV_ArchitecturePlanes.rect is the CLEAR FLOOR boundary. Its face unfolds
 // outwards by2 tiles, with the existing cap another1 beyond that. Do not
 // inset the floor again: that would leave a spurious roof band in the room.
 function room(id,r,f){return{id,rect:r,material:{upper:t[f+'.upper.plain'],lower:t[f+'.lower.plain'],cap:t[f+'.cap.plain']}};}
 const rooms=[room('l1.room',[9,9,18,27],'a'),room('l1.corridor',[23,9,26,36],'m'),room('l2.pit-corridor',[36,10,57,13],'i'),room('board.only',[33,22,60,30],'n')];
 fill([36,10,57,13],'ice');fill([45,10,48,13],'pit',true);
 // Detached swatches: intentional material board, NOT invented dungeon rooms.
 fill([33,22,60,30],'granular');for(const[f,i]of ['frost','veins','granular','green','ice'].map((f,i)=>[f,i]))fill([34+i*5,24,37+i*5,27],f);
 // The two existing creatures are noninteractive scale references, not encounters.
 for(const[f,x,y]of [['$Arena_snow_wolf_walk_v01',12,19],['$Arena_ice_golem_walk_v01',16,23]]){const p=JSON.parse(JSON.stringify(page));p.image={characterIndex:0,characterName:f,direction:2,pattern:1,tileId:0};Object.assign(p,{priorityType:1,through:true,stepAnime:false,list:[{code:0,indent:0,parameters:[]}]});const id=m.events.length;m.events.push({id,name:'Escala somente / '+f,note:'Technical visual reference; no contact battle, rewards or campaign placement',x,y,pages:[p]});}
 const point=(name,x,y,direction=2)=>({name,mapId:22,x,y,direction});
 m.arenaArchitecture={title:'Fortress of Ice · materiais V01 · avaliação visual pendente',rooms,buildings:[],doors:[{id:'fortress.sample.l1.door',rect:[18,12,23,15],axis:'x',width:3,events,segments:[{surface:'l1.room',side:'E',center:13.5},{surface:'l1.corridor',side:'W',center:13.5,frameOnly:true}],floorRect:[17,12,24,15]}],
  materials:{wallAtlas:e.sheet,upper:t['a.upper.plain'],lower:t['a.lower.plain'],cap:t['a.cap.plain'],floor:t['ice.0'],threshold:t['ice.0'],pit:t['pit.0'],door:'!$Arena_Fortress_Door_V01',urbanAtlas:'Arena_Rihad_Lateral_Exterior_V01_D'},
  pits:[{rect:[45,10,48,13],sourceOriginal:[10,34],level:2}],inspectionPoints:[point('N1 · aposento / porta lateral',16,13,6),point('N1 · corredor / face inversa',24,13,4),point('N1 · escala Lobo da Neve / Golem de Gelo',14,22),point('N2 · borda do poço seco (margem oeste)',43,11,6),point('N2 · borda do poço seco (margem leste)',50,11,4),point('Prancha técnica · cinco pisos efetivos',44,28,8)],
  source:{mif:'42110737.MIF',dimensions:[96,80],transform:'viewX=95-originalX; Y unchanged; clear floors 3 MV tiles/MIF',l1:{room:{view:[33,2,35,7],original:[60,2,62,7],mv:[9,9,18,27]},corridor:{view:[37,2,37,10],mv:[23,9,26,36]},door:{original:[59,3],view:[36,3],mv:[18,12,23,15],texture:'IDOOR5.IMG'},wallAdaptation:'Shared wall3→5 MV tiles only in inspection specimen; keeps both clear floors and continuous threshold. Not final MQ03 map scale/layout.'},l2:{corridorView:[82,34,88,34],pitView:[85,34],pitOriginal:[10,34],mv:[45,10,48,13],adaptation:'Detached 1-cell corridor/pit detail; nontraversable safe rim, no new fall/jump/Passwall rules.'},board:'Detached technical swatches, not source topology'}};
 write('data/Map022.json',m);infos[22]={id:22,name:'Fortress of Ice — materiais (RAM)',order:22,parentId:0,expanded:true,scrollX:0,scrollY:0};fs.writeFileSync(path.join(R,'data/MapInfos.json'),'[\n'+infos.map(v=>JSON.stringify(v)).join(',\n')+'\n]\n');
 lab.mapIds=[19,20,22];lab.fortress={version:1,mapId:22,tilesetId:14,entry:{id:'technical.fortress.materials.arrival',mapId:22,x:16,y:13,direction:6}};write('data/ArenaArchitectureLab.json',lab);
 console.log('Fortress Map022/tileset14, existing architecture RAM service. No campaign maps/destinations modified.');
 require('./build-labyrinthian-sample.cjs')();
};
if(require.main===module)module.exports();
