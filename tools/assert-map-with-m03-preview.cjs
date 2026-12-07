// Preserve historical map guards while admitting ONLY this delivery's explicit
// RAM board additions. Campaign data and all prior event/geometry checks stay exact.
const assert=require('assert/strict');
module.exports=function(actual,previous,label){const m=require('./assert-map-with-m03-circulation.cjs')(actual,previous,label),p=m.arenaArchitecture?.objectPreview;
 if(p){const map=p.ids.length===1?22:23,ids=map===22?['mq03.tablet']:['mq03.key.mogrus','mq03.key.kanen','mq03.staff.fragment02'];assert.deepEqual(p.ids,ids,label+' preview IDs');assert.deepEqual(p.positions,map===22?[[36,25]]:[[13,40],[20,40],[27,40]]);
  const tail=m.events.splice(-ids.length);assert.equal(tail.length,ids.length);tail.forEach((e,i)=>{assert.equal(e.note,'M03ObjectPreview');assert.equal(e.pages[0].list[0].parameters[0],'ArenaArchitectureLab.inspectObject(this,'+JSON.stringify(ids[i])+');');assert.deepEqual([e.x,e.y],p.positions[i]);});assert(!m.events.some(e=>e?.note==='M03ObjectPreview'));
  const pt=m.arenaArchitecture.inspectionPoints.pop();assert.deepEqual(pt,{name:'Objetos MQ03 · cenário e ícones, sem coleta',mapId:map,x:map===22?36:20,y:map===22?27:42,direction:8});delete m.arenaArchitecture.objectPreview;
 }
 assert.deepEqual(m,previous,label);
};
