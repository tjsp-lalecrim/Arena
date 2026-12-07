// Remove ONLY the explicit appended specimen, for parent rebuilds/old guards.
const assert=require('assert/strict');
module.exports=function(m){const a=m.arenaArchitecture,f=a?.fittings;if(!f)return m;assert.equal(m.tilesetId,14);assert.equal(f.version,1);assert.equal(m.height,148);assert.equal(f.doors.length,9);assert.equal(f.panels.length,22);
 const tail=m.events.splice(-f.eventIds.length);assert.deepEqual(tail.map(e=>e.id),f.eventIds);assert(tail.every(e=>e.note==='FortressFittingsPreview'));const N=m.width*m.height,n=m.width*68;m.data=Array.from({length:6},(_,z)=>m.data.slice(z*N,z*N+n)).flat();m.height=68;
 a.rooms=a.rooms.filter(r=>!r.id.startsWith('fittings.'));a.doors=a.doors.filter(d=>!d.id.startsWith('fittings.'));a.inspectionPoints=a.inspectionPoints.filter(p=>!p.name.startsWith('Ferragens ·'));delete a.fittings;return m;};
