// Read-only check of the delimited Fang Lair reference research (doc/FANG_CELAS_M02_06A.md, 15/12/2026).
// Reads the original installation (ARENA_ORIGINAL, default Steam path) and the ignored local extractions
// tmp/fang-review/{FANG1-decoded.txt,layers.json} and tmp/m02-objects/FANG2.INF. Writes nothing to the game.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const R=path.resolve(__dirname,'..'),I=process.env.ARENA_ORIGINAL||'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA';
const local=p=>[path.join(R,p),path.join(process.env.ARENA_MAIN||R,p)].find(fs.existsSync);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFileSync(path.join(I,f));
const out={install:I,files:{}};
// 1. Arrival text: DUNGEON.TXT, entry "Fang Lair"
const dt=read('DUNGEON.TXT');out.files['DUNGEON.TXT']=sha(dt);const txt=dt.toString('latin1').replace(/\r/g,'');const entry=txt.split('#').map(s=>s.trim()).find(s=>s.startsWith('Fang Lair'));assert(entry&&/dragon gate of Fang Lair/.test(entry));out.arrivalTextEntry='DUNGEON.TXT · Fang Lair';
// 2. "Dragon Gate" is also one of Hammerfell's 32 settlement names in CITYDATA.00
const cd=read('CITYDATA.00');out.files['CITYDATA.00']=sha(cd);const names=cd.toString('latin1').split(/[^\x20-\x7e]+/).filter(s=>s.length>2);const h=names.indexOf('Hammerfell'),list=names.slice(h+1,names.indexOf('Skyrim',h));
assert.equal(list.length,34);assert.equal(list.indexOf('Dragon Gate'),30);assert.deepEqual(list.slice(32),['Fang Lair','Stonekeep']);out.hammerfell={settlements:32,dragonGateIndex:30,dungeons:list.slice(32)};
// 3. Original start point of 42068779.MIF: MHDR start (576,320)/128 -> voxel (4,2), facing MSU at (4,1)
const mif=read('42068779.MIF');out.files['42068779.MIF']=sha(mif);const m=mif.indexOf('MHDR')+6;const start=[mif.readUInt16LE(m+2),mif.readUInt16LE(m+10)];assert.deepEqual(start,[576,320]);
const layers=JSON.parse(fs.readFileSync(local('tmp/fang-review/layers.json'),'utf8')),M=layers.MAP1;assert.equal(M[1][4],0x1515);assert.equal(M[2][4],0);out.start={raw:start,voxel:[4,2],mv:[3+3*(99-4),3+3*2],northFace:'MAP1 0x1515 = MSU (LEVELUP) at (4,1)'};
// 4. Flats placed on level 1: no statue, cart or tram flat; INF declare none with cart/tram
const inf1=fs.readFileSync(local('tmp/fang-review/FANG1-decoded.txt'),'utf8'),inf2=fs.readFileSync(local('tmp/m02-objects/FANG2.INF'),'latin1');
for(const t of [inf1,inf2])assert(!/cart|tram|wagon/i.test(t));const lines=inf1.split(/\r?\n/),s=lines.findIndex(l=>/@FLATS/.test(l)),flats=[];for(const l of lines.slice(s+1)){if(!l.trim()||l.startsWith('*'))continue;if(l.startsWith('@'))break;flats.push(l.trim().split(/\s+/)[0]);}
const placed={};for(let y=0;y<100;y++)for(let x=0;x<100;x++){const v=M[y][x];if((v&0xFF00)===0x8000)(placed[flats[v&0xff]]=placed[flats[v&0xff]]||[]).push([x,y]);}
assert(!Object.keys(placed).some(n=>/statue|cart|tram/i.test(n)));out.level1PlacedFlats=Object.fromEntries(Object.entries(placed).map(([n,p])=>[n,p.length]));out.nearStart=Object.entries(placed).flatMap(([n,p])=>p.filter(([x,y])=>Math.abs(x-4)<=4&&y<=8).map(q=>n+'@'+q.join(',')));
// 5. Earlier candidates (87,21)/(88,21): raised boxes; Fang mine textures are MINEA..F/A1..C1 sets (rock/timber/lava), none named or drawn as a cart
assert.equal(M[21][87],0x4065);assert.equal(M[21][88],0x5865);out.candidates={'87,21':'0x4065','88,21':'0x5865',note:'raised volumes; all Fang box/wall textures are mine rock, timber or lava sets (visual inspection), no cart texture'};
fs.mkdirSync(path.join(R,'doc/evidencias/fang-pesquisa-referencias'),{recursive:true});fs.writeFileSync(path.join(R,'doc/evidencias/fang-pesquisa-referencias/resultado.json'),JSON.stringify(out,null,1)+'\n');
console.log('PASS fang reference research',JSON.stringify(out.start),out.nearStart.join(' '));
