// MAGE5 ground hall, detached from campaign; original coordinates remain metadata.
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8')),write=(f,v)=>fs.writeFileSync(path.join(R,f),JSON.stringify(v)+'\n');
module.exports=function(){
 const e=read('doc/arte/winterhold-guild-v01/exports.json'),s=read('doc/mapas/WINTERHOLD_GUILD_M03.json'),small=read('data/ArenaM03Objects.json'),t=e.tiles,sets=read('data/Tilesets.json'),infos=read('data/MapInfos.json'),lab=read('data/ArenaArchitectureLab.json');
 if(sets[17]&&sets[17].name!=='Winterhold Guild — RAM V01')throw Error('Guild: Tileset17 ocupado');if(infos[25]&&infos[25].name!=='Winterhold Guild (RAM)')throw Error('Guild: Map025 ocupado');
 const set={...sets[4],id:17,name:'Winterhold Guild — RAM V01',flags:sets[4].flags.slice(),tilesetNames:sets[4].tilesetNames.slice()};set.tilesetNames[6]=e.sheet;set.tilesetNames[7]=e.props;for(const[k,id]of Object.entries(t))set.flags[id]=['cap','upper','lower','solid'].includes(k)?15:0;set.flags.fill(16,512,768);sets[17]=set;
 const w=37,h=64,n=w*h,m={...read('data/Map019.json'),width:w,height:h,tilesetId:17,data:Array(n*6).fill(0),events:[null],note:'WinterholdGuild: isolated RAM; MQ03 inactive',displayName:'',arenaArchitecture:null,arenaArchitectureEntries:[],arenaEntranceSections:[]};
 const cell=(x,y)=>s.cells[y]&&s.cells[y][x],xy=([x,y])=>[2+(24-x-s.cropView[0])*3,2+(y-s.cropView[1])*3],center=p=>xy(p).map(v=>v+1),base=read('data/Map019.json').events[1].pages[0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=cell(Math.floor((x-2)/3),Math.floor((y-2)/3)),i=y*w+x,solid=!c||c.solid;m.data[i]=solid?t.cap:t['blue.'+((x&1)+(y&1)*2)];m.data[2*n+i]=solid?t.solid:0;m.data[5*n+i]=solid?1:4;
  if(c&&c.floor===2&&!solid)m.data[i]=t['rug.'+((x-2)%3+((y-2)%3)*3)];
 }
 function event(name,at,script,visual){const id=m.events.length,p=JSON.parse(JSON.stringify(base));Object.assign(p,{priorityType:1,trigger:0,through:false,directionFix:true,stepAnime:false,image:{characterName:visual||'',characterIndex:0,direction:2,pattern:1,tileId:0},list:[{code:355,indent:0,parameters:[script]},{code:0,indent:0,parameters:[]}]});m.events.push({id,name,note:'Technical presentation; no quest effects',x:at[0],y:at[1],pages:[p]});return id;}
 function prop(name,x,y,layer=3){const r=e.objects[name].rect;for(let yy=0;yy<r[3]/48;yy++)for(let xx=0;xx<r[2]/48;xx++){const sx=r[0]/48+xx,sy=r[1]/48+yy;m.data[layer*n+(y+yy)*w+x+xx]=512+(sx<8?0:128)+sx%8+sy*8;}}
 function block(x,y){m.data[2*n+y*w+x]=t.solid;m.data[5*n+y*w+x]=1;}
 const faces=[],panels=[];
 for(let cy=0;cy<s.cells.length;cy++)for(let cx=0;cx<s.cells[cy].length;cx++){
  const c=cell(cx,cy),x=2+cx*3,y=2+cy*3;if(!c.solid)continue;
  if(c.counter){for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++)m.data[(y+yy)*w+x+xx]=t.counterTop;prop('counter',x,y+2,1);continue;}
  const free=(dx,dy)=>cell(cx+dx,cy+dy)&&!cell(cx+dx,cy+dy).solid,N=free(0,-1),S=free(0,1),W=free(-1,0),E=free(1,0);
  for(const[side,exposed]of [[8,N],[2,S],[4,W],[6,E]]){if(!exposed)continue;const ends=side===2||side===8?[W,E]:[N,S];if(ends[0]&&ends[1])continue;const a=ends[0]?2:0,b=ends[1]?2:0;let q;
   if(side===8)q=[[x+a,y+2],[x+3-b,y+2],[x+3,y],[x,y]];if(side===2)q=[[x+3-b,y+1],[x+a,y+1],[x,y+3],[x+3,y+3]];if(side===6)q=[[x+1,y+a],[x+1,y+3-b],[x+3,y+3],[x+3,y]];if(side===4)q=[[x+2,y+3-b],[x+2,y+a],[x,y],[x,y+3]];
   faces.push({cell:[cx+s.cropView[0],cy+s.cropView[1]],side,q,upper:t.upper,lower:t.lower});
   if(c.raw===0x1b1b||[0x1e1e,0x1f1f,0x2020].includes(c.raw))panels.push({rect:[x,y,x+3,y+3],side,object:e.objects[c.raw===0x1b1b?'chart':'shelf'].rect,source:{view:[cx+s.cropView[0],cy+s.cropView[1]]}});
   if(c.raw===0x1d1d)panels.push({rect:[x,y,x+3,y+3],side,object:e.objects.windowMU2.rect,keepAspect:true,source:{view:[cx+s.cropView[0],cy+s.cropView[1]],resource:'MU.SET#2'}});
  }
  if(c.raw===0x3333||c.raw===0x3434)prop('shelfW',x+1,y);
 }
 for(const o of s.objects){const b=xy(o.original),[x,y]=center(o.original);
  if(o.resource==='BRAZIER.DFA'){prop('brazier',x,y);block(x,y);}
  if(o.resource==='BEAKERS3.IMG'){prop('table',b[0],b[1]+1);prop('beakers',b[0],b[1]+1);block(b[0],b[1]+2);block(b[0]+1,b[1]+2);}
 }
 const npc=center(s.thelenOriginal);event('Thelen Kaarn · apresentação técnica',npc,'ArenaArchitectureLab.guildTalk(this);',e.thelen.character);
 const ex=xy(s.exitOriginal),exit=[ex[0]+1,ex[1]],arrival=center(s.arrivalOriginal);
 event('Saída da Guilda → exterior RAM',exit,'ArenaArchitectureLab.guildExit();');m.arenaArchitectureEntries.push({id:'winterhold.guild.exit',x:exit[0],y:exit[1],side:8,approach:[exit[0],exit[1]-1],rect:[ex[0],ex[1],ex[0]+3,ex[1]+3],floorRect:[exit[0],ex[1],exit[0]+1,ex[1]+3],wallAtlas:e.sheet,upper:t.upper,lower:t.lower,cap:t.cap,threshold:t['blue.0'],doorAtlas:e.props,module:{tile:640}});
 for(const o of s.objects.filter(o=>o.resource==='CANDLE.DFA')){const id=event('Vela · MIF('+o.original+')',center(o.original),'',small.candle.character),p=m.events[id].pages[0];p.list=[{code:0,indent:0,parameters:[]}];p.stepAnime=true;p.walkAnime=false;}
 const point=(name,x,y,direction=2)=>({name,mapId:25,x,y,direction});
 m.arenaArchitecture={title:'Mages Guild · MAGE5 · amostra RAM / MQ03 inativa',rooms:[],buildings:[],doors:[],materials:{wallAtlas:e.sheet,upper:t.upper,lower:t.lower,cap:t.cap,floor:t['blue.0'],threshold:t['blue.0'],door:'!$Arena_Fortress_Door_V01',urbanAtlas:e.props},winterholdFaces:faces,winterholdWindows:panels,inspectionPoints:[point('Entrada / saída MIF(11,24)',...arrival,2),point('Thelen Kaarn / apresentação',npc[0],npc[1]+1,8),point('Estantes / alvenaria da Guilda',25,30,6),{name:'Voltar à entrada exterior',mapId:24,x:45,y:25,direction:2}],source:{...s.variant,file:s.file,crop:s.cropView,thelenOriginal:s.thelenOriginal,thelenMV:npc,exitMV:exit,limits:s.limits,unrepresented:'Secondary MU ornament variants and services/quest MQ03 still pending. Four CANDLE placements and four connected MU2 cells implemented; isolated original(2,11) niche excluded.'}};
 m.arenaArchitecture.inspectionPoints.push(point('Velas CANDLE · quatro bases físicas',18,23,8),point('Janela MU#2 · parede lateral',8,28,4));m.arenaArchitecture.source.smallAssetsRevision=1;
 write('data/Map025.json',m);infos[25]={id:25,name:'Winterhold Guild (RAM)',order:25,parentId:0,expanded:true,scrollX:0,scrollY:0};for(const[f,v]of [['Tilesets',sets],['MapInfos',infos]])fs.writeFileSync(path.join(R,'data/'+f+'.json'),'[\n'+v.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
 lab.mapIds=[19,20,22,23,24,25];lab.guild={version:1,mapId:25,tilesetId:17,entry:{id:'technical.winterhold.guild.arrival',mapId:25,x:arrival[0],y:arrival[1],direction:8},exterior:{mapId:24,x:45,y:25,direction:8},portrait:e.thelen.face,blocks:[{id:'M03.GUILD.TECH.01',order:1,speaker:'Thelen Kaarn',text:'Sou Thelen Kaarn, responsável pela Guilda de Winterhold. Seja bem-vindo.',kind:'Apresentação adaptada; papel confirmado na fonte, não transcrição literal.'},{id:'M03.GUILD.TECH.02',order:2,speaker:'Sistema',text:'Esta amostra apresenta o salão e o atendimento da Guilda. Os serviços e a missão de MQ03 serão integrados depois.',kind:'Aviso técnico; sem quest ou recompensa.'}]};write('data/ArenaArchitectureLab.json',lab);
 const ext=read('data/Map024.json'),gate=ext.events.find(v=>v&&v.name==='Mages Guild / MIF(53,11)');if(!gate)throw Error('Guild: entrada exterior ausente');gate.pages[0].list=[{code:355,indent:0,parameters:['ArenaArchitectureLab.guildEnter();']},{code:0,indent:0,parameters:[]}];ext.arenaArchitecture.source.guildInterior='MAGE5 technical connected; no MQ03 effects';write('data/Map024.json',ext);console.log('MAGE5 Map025/Tileset17 connected only to Winterhold RAM; Thelen presentation, no MQ03.');
 require('./build-m03-object-preview.cjs')();
};
if(require.main===module)module.exports();
