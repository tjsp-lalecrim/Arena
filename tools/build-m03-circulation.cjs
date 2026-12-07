// Only existing detached RAM specimens. Never builds a MQ03 campaign map.
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..');
const read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
module.exports=function(){
 const sources=read('doc/arte/m03-circulation-v01/sources.json'),assets=read('doc/arte/m03-circulation-v01/exports.json');
 for(const mapId of [22,23]){
  const file='data/Map0'+mapId+'.json',m=require('./fortress-fittings-map.cjs')(read(file)),oldHeight=mapId===22?44:50,newHeight=oldHeight+24,w=m.width,n=w*oldHeight,N=w*newHeight;
  if(m.height!==oldHeight&&m.height!==newHeight)throw Error('M03 circulation: unexpected specimen dimensions');
  const old=m.data,oldN=w*m.height;m.height=newHeight;m.data=Array(N*6).fill(0);
  for(let z=0;z<6;z++)for(let i=0;i<n;i++)m.data[z*N+i]=old[z*oldN+i];
  const e=read('doc/arte/'+(mapId===22?'fortress-ice-v01':'labyrinthian-v01')+'/exports.json'),t=e.tiles,a=m.arenaArchitecture;
  function fill(r,f,solid=false){for(let y=r[1];y<r[3];y++)for(let x=r[0];x<r[2];x++){const i=y*w+x;m.data[i]=t[f+'.'+((x&1)+(y&1)*2)];m.data[2*N+i]=solid?t.solid:0;m.data[5*N+i]=solid?1:4;}}
  // New boards are separated from the old geometry by unwalkable cells.
  fill([0,oldHeight,w,newHeight],mapId===22?'frost':'slab',true);
  for(let i=n;i<N;i++)m.data[i]=t[(mapId===22?'m':'l')+'.cap.plain'];
  a.rooms=a.rooms.filter(v=>!v.id.startsWith('circulation.'));a.inspectionPoints=a.inspectionPoints.filter(p=>!p.name.startsWith('Circulação ·'));
  const stairs=[],overlays=[],pits=[];const y=oldHeight+6;
  fill([4,y,30,y+13],mapId===22?'frost':'slab');
  function source(level,original,resource){const l=sources.levels.find(l=>l.mif===(mapId===22?'42110737.MIF':'41418704.MIF')&&l.level===level),s=l.entries.find(e=>e.kind==='stairs'&&e.original.join()===original.join());if(!s||s.resource!==resource||s.approaches.length!==1)throw Error('M03 stair source ambiguous');return {mif:l.mif,level,INF:l.INF,...s};}
  const list=mapId===22?[[1,[7,24],'ISD.IMG',6,8,'down','frost'],[2,[7,24],'ISU.IMG',14,8,'up','ice'],[1,[3,1],'ISU.IMG',22,2,'up','green']]:[[1,[41,40],'STRDWN2.IMG',6,2,'down','slab'],[2,[41,40],'STRUP2.IMG',14,2,'up','slab'],[1,[50,51],'STRUP2.IMG',22,8,'up','cobble']];
  for(const[level,pos,resource,x,entry,kind,floor]of list){const rect=[x,y+4,x+5,y+9],s=source(level,pos,resource);fill(rect,floor);for(let yy=rect[1];yy<rect[3];yy++)for(let xx=rect[0];xx<rect[2];xx++){const end=entry===2?yy===rect[1]:yy===rect[3]-1;if(xx===rect[0]||xx===rect[2]-1||end){const i=yy*w+xx;m.data[2*N+i]=t.solid;m.data[5*N+i]=1;}}stairs.push({id:'circulation.'+mapId+'.'+level+'.'+pos.join('.'),rect,entry,kind,arched:mapId===23,floor:[0,1,2,3].map(k=>t[floor+'.'+k]),wall:{upper:t[(mapId===22?'i':level===1?'o':'l')+'.upper.plain'],lower:t[(mapId===22?'i':level===1?'o':'l')+'.lower.plain']},source:s});}
  a.rooms.push({id:'circulation.stairs',rect:[4,y,30,y+13],material:{upper:t[(mapId===22?'i':'l')+'.upper.plain'],lower:t[(mapId===22?'i':'l')+'.lower.plain'],cap:t[(mapId===22?'i':'l')+'.cap.plain']}});
  const point=(name,x,yy,direction=2)=>a.inspectionPoints.push({name:'Circulação · '+name,mapId,x,y:yy,direction});point('escadas / três contextos originais',12,y+10,8);
  if(mapId===22){
   // Existing source-grounded pit specimen keeps its collider and floor cells.
   a.pits[0].module='ice';a.pits[0].rimFloor=[0,1,2,3].map(k=>t['ice.'+k]);
  }else{
   // FLOORB#1 occurrences inside the already identified N2 lateral room.
   const level=sources.levels.find(l=>l.mif==='41418704.MIF'&&l.level===2);
   for(const e of level.entries.filter(e=>e.kind==='floor-detail'&&e.clearCell&&e.resource==='FLOORB.SET'&&e.frame===1&&e.original[0]>=27&&e.original[0]<=30&&e.original[1]>=5&&e.original[1]<=9)){
    const xx=17+(e.view[0]-69)*3,yy=8+(e.view[1]-5)*3;overlays.push({kind:'bones',rect:[xx,yy,xx+3,yy+3],source:{level:2,...e},solid:false});
   }
   const board=[38,y,57,y+13];fill(board,'cobble');a.rooms.push({id:'circulation.floor',rect:board,material:{upper:t['o.upper.plain'],lower:t['o.lower.plain'],cap:t['o.cap.plain']}});
   for(const[k,x,original,frame]of [['stain',40,[45,3],1],['grate',47,[53,3],2]]){
    const e=sources.levels[2].entries.find(e=>e.kind==='floor-detail'&&e.original.join()===original.join()&&e.frame===frame);if(!e?.clearCell)throw Error('M03 floor-detail source invalid');overlays.push({kind:k,rect:[x,y+2,x+3,y+5],solid:false,source:{level:1,...e}});
   }
   // Confirmed N2 chasm cell(16,3). Detached silhouette, no traversal claim.
   fill([42,y+7,49,y+13],'slab');fill([44,y+8,47,y+11],'pit',true);pits.push({rect:[44,y+8,47,y+11],module:'lab',rimFloor:[0,1,2,3].map(k=>t['slab.'+k]),sourceOriginal:[16,3],level:2});
   point('mancha, grelha e DNG2PIT',44,y+6,2);point('ossos FLOORB#1 / sala N2',25,10,6);
  }
  a.circulation={version:1,picture:assets.picture,rects:assets.rects,stairs,overlays,pits,source:'Source-bound surfaces and stair approaches; detached boards are NOT full source rooms or new connections. No transfers, falling, jump, risk or MQ03 effects.'};
  fs.writeFileSync(path.join(R,file),JSON.stringify(m)+'\n');
 }
 console.log('M03 source-bound circulation/floor modules: only Map022/023 RAM; campaign untouched.');require('./build-fortress-fittings.cjs')();
};
if(require.main===module)module.exports();
