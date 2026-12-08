// Source-based urban clip only. No campaign route, quest, enemy or save changes.
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..');
const read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8')),write=(f,v)=>fs.writeFileSync(path.join(R,f),JSON.stringify(v)+'\n');
module.exports=function(){
 const e=read('doc/arte/winterhold-exterior-v01/exports.json'),s=read('doc/mapas/WINTERHOLD_AMOSTRA_M03.json'),t=e.tiles,sets=read('data/Tilesets.json'),infos=read('data/MapInfos.json'),lab=read('data/ArenaArchitectureLab.json');
 if(sets[16]&&sets[16].name!=='Winterhold — exterior RAM V01')throw Error('Winterhold: Tileset16 ocupado');
 if(infos[24]&&infos[24].name!=='Winterhold — exterior (RAM)')throw Error('Winterhold: Map024 ocupado');
 if(fs.existsSync(path.join(R,'data/Map024.json'))&&read('data/Map024.json').note!=='WinterholdExterior: isolated RAM; MQ03 inactive')throw Error('Winterhold: Map024 não pertence à amostra');
 const set={...sets[4],id:16,name:'Winterhold — exterior RAM V01',note:'MCN/MCS materials; source urban clip and technical snow board only.',flags:sets[4].flags.slice(),tilesetNames:sets[4].tilesetNames.slice()};set.tilesetNames[6]=e.sheet;set.tilesetNames[7]=e.props;
 for(const[n,id]of Object.entries(t))set.flags[id]=n==='solid'||/\.(cap|upper|lower)\./.test(n)?15:0;set.flags.fill(16,512,768);set.flags.fill(0,568,584);sets[16]=set;
 const w=76,h=62,n=w*h,m={...read('data/Map019.json'),width:w,height:h,tilesetId:16,data:Array(n*6).fill(0),events:[null],note:'WinterholdExterior: isolated RAM; MQ03 inactive',displayName:'',arenaArchitecture:null,arenaArchitectureEntries:[],arenaArchitectureDeferred:[],arenaEntranceSections:[]};
 const fields=Array(n);
 function floor(x,y,f,solid=false){const i=y*w+x;fields[i]=f;m.data[i]=t[f+'.'+((x&1)+(y&1)*2)];m.data[n*2+i]=solid?t.solid:0;m.data[n*5+i]=solid?1:4;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)floor(x,y,'road',true);
 const xy=([x,y])=>[2+(x-s.cropView[0])*3,2+(y-s.cropView[1])*3],cell=(x,y)=>s.cells[y]&&s.cells[y][x];
 for(let cy=0;cy<s.cells.length;cy++)for(let cx=0;cx<s.cells[cy].length;cx++){
  const c=cell(cx,cy),bx=2+cx*3,by=2+cy*3;if(c.floor>2)throw Error('Winterhold crop: unsupported floor '+c.floor);
  for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){
   const x=bx+dx,y=by+dy;floor(x,y,['road','walk','grass'][c.floor],c.solid);
   if(c.solid){let height='cap';if(cell(cx,cy+1)&&!cell(cx,cy+1).solid)height=dy===2?'lower':dy===1?'upper':'cap';m.data[y*w+x]=t[c.wall+'.'+height+'.plain'];}
  }
 }
 const base=read('data/Map019.json').events[1].pages[0];
 function event(name,x,y,list){const id=m.events.length,p=JSON.parse(JSON.stringify(base));Object.assign(p,{priorityType:1,trigger:0,through:false,image:{tileId:0,characterName:'',direction:2,pattern:1,characterIndex:0},list});m.events.push({id,name,note:'Technical source-based inspection; no campaign effect',x,y,pages:[p]});return id;}
 const message=text=>[{code:101,indent:0,parameters:['',0,0,2]},{code:401,indent:0,parameters:[text]},{code:0,indent:0,parameters:[]}];
 const windows=[],faces=[],thin=[];const occupied=new Set(),entryPoints=[];
 // Continuous boundary strips use the existing two-row face / one-row cap.
 // Insets occur only at exposed corners, never at every repeating tile.
 for(let cy=0;cy<s.cells.length;cy++)for(let cx=0;cx<s.cells[cy].length;cx++){
  const c=cell(cx,cy);if(!c.solid)continue;const x=2+cx*3,y=2+cy*3,free=(dx,dy)=>cell(cx+dx,cy+dy)&&!cell(cx+dx,cy+dy).solid,N=free(0,-1),S=free(0,1),W=free(-1,0),E=free(1,0);
  for(const[side,exposed]of [[8,N],[2,S],[4,W],[6,E]]){if(!exposed)continue;const ends=side===2||side===8?[W,E]:[N,S];
   if(ends[0]&&ends[1]){thin.push({view:[cx+s.cropView[0],cy+s.cropView[1]],side,reason:'Two opposed exposed sides in a3tile cell: cannot fit two2tile faces plus cap; keep provisional source footprint.'});continue;}
   const a=ends[0]?2:0,b=ends[1]?2:0;let q;
   if(side===8)q=[[x+a,y+2],[x+3-b,y+2],[x+3,y],[x,y]];
   if(side===2)q=[[x+3-b,y+1],[x+a,y+1],[x,y+3],[x+3,y+3]];
   if(side===6)q=[[x+1,y+a],[x+1,y+3-b],[x+3,y+3],[x+3,y]];
   if(side===4)q=[[x+2,y+3-b],[x+2,y+a],[x,y],[x,y+3]];
   faces.push({cell:[cx+s.cropView[0],cy+s.cropView[1]],side,q,upper:t[c.wall+'.upper.plain'],lower:t[c.wall+'.lower.plain']});
  }
 }
 for(const d of s.entries){
  const b=xy(d.view),side=d.side,x=b[0]+(side===4?0:side===6?2:1),y=b[1]+(side===8?0:side===2?2:1),approach=[x+(side===4?-1:side===6?1:0),y+(side===8?-1:side===2?1:0)],r=[b[0],b[1],b[0]+3,b[1]+3];
  const id='winterhold.entry.'+d.original.join('.'),guild=d.menu===2;
  const item={id,x,y,side,approach,rect:r,floorRect:side===4||side===6?[r[0],y,r[2],y+1]:[x,r[1],x+1,r[3]],wallAtlas:e.sheet,upper:t[d.wall+'.upper.plain'],lower:t[d.wall+'.lower.plain'],cap:t[d.wall+'.cap.plain'],threshold:t['walk.0'],doorAtlas:e.props,module:{tile:guild?642:640},source:d};
  m.arenaArchitectureEntries.push(item);occupied.add(d.view.join());event((guild?'Mages Guild':'Casa')+' / MIF('+d.original+')',x,y,message(guild?'Mages Guild · entrada confirmada. Interior e MQ03 ainda fora desta amostra.':'Casa · interior indisponível nesta amostra de materiais.'));entryPoints.push({name:(guild?'Mages Guild':'Casa')+' · MIF('+d.original+') · '+({2:'frontal',4:'oeste',6:'leste',8:'norte'}[side]),mapId:24,x:approach[0],y:approach[1],direction:10-side,source:d});
 }
 for(const d of s.windows){if(occupied.has(d.view.join()))continue;const b=xy(d.view);windows.push({id:'winterhold.window.'+d.original.join('.'),rect:[...b,b[0]+3,b[1]+3],floorRect:[...b,b[0]+3,b[1]+3],side:d.side,upper:t[d.wall+'.upper.plain'],lower:t[d.wall+'.lower.plain'],cap:t[d.wall+'.cap.plain'],object:e.objects[d.object].rect,source:d});}
 function prop(name,x,y,layer=3){const r=e.objects[name].rect;for(let yy=0;yy<r[3]/48;yy++)for(let xx=0;xx<r[2]/48;xx++){const sx=r[0]/48+xx,sy=r[1]/48+yy,id=512+(sx<8?0:128)+sx%8+sy*8;m.data[layer*n+(y+yy)*w+x+xx]=id;}}
 // Original TMU is TRANSWALKTHRU: suspended emblem never adds a collider.
 for(const d of s.banners){const b=xy(d.view);prop('guildBanner',b[0],b[1]-1);}
 // Detached material board, explicitly not invented urban geometry or weather.
 for(let y=48;y<60;y++)for(let x=3;x<73;x++)floor(x,y,'road');
 for(const[f,x0]of [['grass',4],['walk',15],['snowroad',26],['snowwalk',37],['snowgrass',48]])for(let y=49;y<57;y++)for(let x=x0;x<x0+9;x++)floor(x,y,f);
 prop('gateLeft',61,49);prop('gateRight',64,49);
 for(let x=61;x<67;x++){m.data[2*n+51*w+x]=t.solid;m.data[5*n+51*w+x]=1;}
 event('Portão urbano · prancha DLGT/DRGT',63,51,message('Portão urbano · exemplar fechado de materiais, sem viagem ou efeito de campanha.'));
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,f=fields[i];if((f!=='walk'&&f!=='snowwalk')||m.data[5*n+i]===1)continue;let mask=0;for(const[dx,dy,bit]of [[0,-1,1],[1,0,2],[0,1,4],[-1,0,8]]){const j=(y+dy)*w+x+dx;if(fields[j]!==f&&m.data[5*n+j]!==1)mask|=bit;}if(mask)m.data[n+i]=568+mask;}
 const point=(name,x,y,direction=2)=>({name,mapId:24,x,y,direction});
 const guild=entryPoints.find(p=>p.source.menu===2),front=entryPoints.find(p=>p.source.view.join()==='80,8'),lateral=entryPoints.find(p=>p.source.side===4&&p.source.view[0]>60);
 if(!guild||!front||!lateral)throw Error('Winterhold: source inspection anchors missing');
 const points=[guild,front,lateral,point('Rua / direção norte da Guilda',45,17,2),point('Prancha · normal e variantes com neve',32,58,8),point('Prancha · portão urbano DLGT / DRGT',63,52,8)];
 const warrior=read('data/ArenaWarrior.json').mapVisual.file;
 for(const[x,y]of [[45,20],[32,58]]){const id=event('Referência humana de escala · não é NPC canônico',x,y,[{code:0,indent:0,parameters:[]}]);Object.assign(m.events[id].pages[0],{through:true,image:{tileId:0,characterName:warrior,characterIndex:0,direction:2,pattern:1}});}
 m.arenaArchitecture={title:'Winterhold · exterior V01 · amostra RAM / avaliação visual pendente',rooms:[],buildings:[],doors:[],materials:{wallAtlas:e.sheet,upper:t['guild.upper.plain'],lower:t['guild.lower.plain'],cap:t['guild.cap.plain'],floor:t['road.0'],threshold:t['walk.0'],door:'!$Arena_Fortress_Door_V01',urbanAtlas:e.props},winterholdFaces:faces,winterholdWindows:windows,inspectionPoints:points,source:{file:'CITYW1.MIF + reconstructed blocks',guildBlock:'MGBD2A.MIF',crop:s.cropView,transform:s.coordinates,entries:entryPoints.map(p=>({source:p.source,mv:[p.x,p.y]})),thinWallExceptions:thin,limits:['Crop boundaries are technical; building continues beyond the crop. No MQ03 quest or interiors.','Upper wall/cap uses orthogonal condensation; no source proof of a pitched roof.','Snow board is a variant preview, not perpetual Winterhold weather.','CITYWALL uses artistic CASK compatibility, not exact original resource identity.']}};
 require('./winterhold-npcs.cjs')(m);
 write('data/Map024.json',m);infos[24]={id:24,name:'Winterhold — exterior (RAM)',order:24,parentId:0,expanded:true,scrollX:0,scrollY:0};
 for(const[f,v]of [['Tilesets',sets],['MapInfos',infos]])fs.writeFileSync(path.join(R,'data/'+f+'.json'),'[\n'+v.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
 lab.mapIds=[19,20,22,23,24];lab.winterhold={version:1,mapId:24,tilesetId:16,entry:{id:'technical.winterhold.exterior.arrival',mapId:24,x:guild.x,y:guild.y,direction:guild.direction}};write('data/ArenaArchitectureLab.json',lab);console.log('Winterhold Map024/Tileset16, confirmed Guild clip + variant board; MQ03 inactive.');
 require('./build-winterhold-guild.cjs')();
};
if(require.main===module)module.exports();
