// Explicit appended RAM boards only. Preserve exact comparisons of old layers.
const assert=require('assert/strict');
module.exports=function(actual,previous,label){const m=require('./fortress-fittings-map.cjs')(JSON.parse(JSON.stringify(actual))),c=m.arenaArchitecture?.circulation;if(!c||previous.arenaArchitecture?.circulation)return m;
 const map=m.tilesetId===14?22:23,h=map===22?44:50,w=m.width,N=w*m.height,n=w*h;
 assert.equal(m.height,h+24,label+' appended board height');assert.equal(c.version,1);assert.equal(c.picture,'Arena_M03_Circulation_V01');assert.equal(c.stairs.length,3);assert.equal(c.overlays.length,map===22?0:6);assert.equal(c.pits.length,map===22?0:1);
 m.data=Array.from({length:6},(_,z)=>m.data.slice(z*N,z*N+n)).flat();m.height=h;
 assert.deepEqual(m.arenaArchitecture.rooms.filter(r=>r.id.startsWith('circulation.')).map(r=>r.id),map===22?['circulation.stairs']:['circulation.stairs','circulation.floor']);m.arenaArchitecture.rooms=m.arenaArchitecture.rooms.filter(r=>!r.id.startsWith('circulation.'));
 const points=m.arenaArchitecture.inspectionPoints.filter(p=>p.name.startsWith('Circulação ·'));assert.deepEqual(points.map(p=>p.name),map===22?['Circulação · escadas / três contextos originais']:['Circulação · escadas / três contextos originais','Circulação · mancha, grelha e DNG2PIT','Circulação · ossos FLOORB#1 / sala N2']);m.arenaArchitecture.inspectionPoints=m.arenaArchitecture.inspectionPoints.filter(p=>!p.name.startsWith('Circulação ·'));
 if(map===22){delete m.arenaArchitecture.pits[0].module;delete m.arenaArchitecture.pits[0].rimFloor;}
 delete m.arenaArchitecture.circulation;return m;
};
