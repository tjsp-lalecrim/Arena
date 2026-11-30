// Authored two-plane geometry shared by the production map and RAM demonstration.
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
module.exports=function(map,atlas){
 const s=read('doc/mapas/FANG_LAVA_PROPOSTA_M02.json'),materials=read('doc/mapas/FANG_MATERIAIS_M02.json').levels[1],lava=read('doc/mapas/FANG_LAVA_M02.json');
 const w=map.width,h=map.height,n=w*h,world=([x,y])=>[3+3*(92-x),3+3*(y-53)],put=(x,y,t,r)=>{map.data[y*w+x]=t;map.data[5*n+y*w+x]=r;};
 if(w!==124||h!==142)throw Error('Lava passage: incompatible lower map dimensions');
 const chain=[s.entryBank,...s.lava.map(c=>c.original),s.exitBank],masks={};
 for(const c of s.lava){if(c.flor!==0xe00||c.map1&&c.map1>>>12!==8&&(c.map1&127)!==(c.map1>>8&127))throw Error('Unsupported lava volume');masks[c.original.join()]=new Set(['1,1']);}
 for(let i=1;i<chain.length;i++){const a=chain[i-1],b=chain[i],dx=b[0]-a[0],dy=b[1]-a[1];if(Math.abs(dx)+Math.abs(dy)!==1)throw Error('Lava chain disconnected');if(masks[a.join()])masks[a.join()].add([1-dx,1+dy].join());if(masks[b.join()])masks[b.join()].add([1+dx,1-dy].join());}
 for(const c of s.island){if(c.flor===0xe00||c.map1&&c.map1>>>12!==8)throw Error('Island dry source invalid');const[cx,cy]=world(c.original);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=cx+dx,y=cy+dy;put(x,y,atlas.floor(materials.floors[c.original[1]-53][92-c.original[0]]==='1'?'earth':'gravel',x,y),4);}}
 const pathTiles=[],roof=[],authored=new Set();
 for(const c of s.lava){const[cx,cy]=world(c.original);for(const k of masks[c.original.join()]){const[dx,dy]=k.split(',').map(Number),x=cx+dx-1,y=cy+dy-1;put(x,y,lava.tileBase,6);pathTiles.push([x,y]);authored.add(x+','+y);if(c.map1)roof.push({x,y,tileId:atlas.wall(materials.walls[c.original[1]-53][92-c.original[0]]||'x',0,0)});}}
 const table=JSON.parse(fs.readFileSync(path.join(R,'js/rpg_core.js'),'utf8').split('Tilemap.FLOOR_AUTOTILE_TABLE = ')[1].split(';')[0]),inside=[[2,4],[1,4],[2,3],[1,3]],concave=[[2,0],[3,0],[2,1],[3,1]];
 for(const[x,y]of pathTiles){const q=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([dx,dy],i)=>{const a=authored.has((x+dx)+','+y),b=authored.has(x+','+(y+dy));return a&&b?(authored.has((x+dx)+','+(y+dy))?inside[i]:concave[i]):[a?inside[i][0]:(dx<0?0:3),b?inside[i][1]:(dy<0?2:5)];});const shape=table.findIndex(t=>JSON.stringify(t)===JSON.stringify(q));if(shape<0)throw Error('Lava passage autotile');map.data[y*w+x]=lava.tileBase+shape;}
 for(const b of[s.entryBank,s.exitBank]){const[x,y]=world(b);if(map.data[5*n+y*w+x]!==4)throw Error('Missing bank');map.data[y*w+x]=atlas.floor('stair',x,y);}
 const xs=roof.map(p=>p.x),ys=roof.map(p=>p.y);map.arenaGhostPassage={id:'fang.lava-underpass',pathTiles,overheadTiles:roof,worldBounds:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],roofOpacityInside:48};
 return {routeTiles:pathTiles.length,overheadTiles:roof.length};
};
