// REF08 candidate B: Shift Gate of Map008 coherent with the approved ending illustration
// (img/pictures/Arena_intro_R06_r02.png, used by R06 and by the ending F01 via endingPicture).
// Same 3×3 footprint (144×144 = tiles 36–38/44–46/52–54 of Arena_Dungeon_M14_R03), seen from above,
// approached from the north (contact row 145–146):
//  - north band: two stone steps up to the portal (the illustration's stairs), lit by the portal;
//  - west/east: stepped stone pillars (the illustration's tiered jambs), violet rim light inside;
//  - centre: azul-violeta turbulent energy with a dark core and lavender filaments (keeps blue
//    dominance and the square plan of the original print);
//  - south edge: the stone ring/oculus that crowns the illustration's arch, seen from above.
// Stone texture is reused from the approved tileset (current Gate frame and wall tile); no new
// generated image. The approved tileset is NOT modified: outputs are a 144×144 candidate and a
// capture-only preview tileset with only that 144×144 area replaced.
const fs=require('fs'),path=require('path'),crypto=require('crypto');const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const R=path.resolve(__dirname,'..'),ts=path.join(R,'img/tilesets/Arena_Dungeon_M14_R03.png'),dir=path.join(R,'art/candidates/shift-gate-v01');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');const before=hash(ts);
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage();
 const r=await p.evaluate(async u=>{const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=u;});
  const G=144,c=document.createElement('canvas');c.width=G;c.height=G;const x=c.getContext('2d');
  // deterministic noise
  let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  // 1) stone base: current Gate frame stone (outer ring) tiled under everything, darkened
  x.drawImage(img,192,192,G,G,0,0,G,G);
  // stone patterns at native scale (no stretching): wall block tile and the current Gate frame stone
  const tile=(sx,sy,sw,sh)=>{const t=document.createElement('canvas');t.width=sw;t.height=sh;t.getContext('2d').drawImage(img,sx,sy,sw,sh,0,0,sw,sh);return x.createPattern(t,'repeat');};
  const wall=tile(240,0,96,96),frame=tile(192,192,144,12);
  const fill=(pat,dx,dy,dw,dh,dark)=>{x.save();x.translate(dx,dy);x.fillStyle=pat;x.fillRect(0,0,dw,dh);x.restore();if(dark){x.fillStyle='rgba(6,6,12,'+dark+')';x.fillRect(dx,dy,dw,dh);}};
  // 2) steps (north band): two treads of wall stone with lit nosings and shadowed risers
  fill(wall,0,0,G,18,.30);fill(wall,10,18,G-20,18,.12);
  x.fillStyle='rgba(185,195,255,.45)';x.fillRect(0,17,G,1);x.fillRect(10,35,G-20,1);
  x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,18,G,2);x.fillRect(10,36,G-20,2);x.fillRect(9,18,1,20);x.fillRect(G-10,18,1,20);
  // 3) stepped pillars (west/east): outer tier darker, inner tier lighter, shadow between
  fill(wall,0,36,G,G-36,.45);fill(wall,10,40,16,G-48,0);fill(wall,G-26,40,16,G-48,0);x.fillStyle='rgba(150,160,255,.35)';x.fillRect(25,40,1,G-48);x.fillRect(G-26,40,1,G-48);
  x.fillStyle='rgba(0,0,0,.6)';x.fillRect(9,40,1,G-48);x.fillRect(G-10,40,1,G-48);x.fillRect(26,36,1,G-36);x.fillRect(G-27,36,1,G-36);
  // 4) portal opening: blue-dominant azul-violeta energy, dark core, lavender only in highlights
  const ox=27,oy=40,ow=90,oh=86,cx=ox+ow/2,cy=oy+oh/2;const id=x.getImageData(ox,oy,ow,oh),d=id.data;
  for(let j=0;j<oh;j++)for(let i=0;i<ow;i++){const u=(i-ow/2)/(ow/2),v=(j-oh/2)/(oh/2),rr=Math.max(Math.abs(u),Math.abs(v))*.6+Math.hypot(u,v)*.4;
   const n=Math.sin(i*.31+j*.17)*.5+Math.sin(i*.11-j*.29+1.7)*.5+Math.sin((i+j)*.53)*.25;const sw=Math.sin(Math.atan2(v,u)*4+rr*10+n*1.5);
   let t=Math.min(1,Math.max(0,(rr-.22)/.78));t=t*t*(3-2*t);const hi=Math.max(0,sw)*t;const br=t*(.62+.25*sw);
   const core=Math.max(0,1-rr/.36);
   let R0=10+br*55+hi*90,G0=14+br*70+hi*60,B0=50+br*185+hi*20;R0*=1-core*.85;G0*=1-core*.88;B0*=1-core*.7;
   const k=(j*ow+i)*4;d[k]=Math.min(255,R0);d[k+1]=Math.min(255,G0);d[k+2]=Math.min(255,B0);d[k+3]=255;}
  x.putImageData(id,ox,oy);
  // swirl filaments: thin arcs around the core
  for(let n=0;n<7;n++){const rad=16+rnd()*24,a0=rnd()*Math.PI*2,len=.4+rnd()*.7;x.beginPath();x.ellipse(cx,cy,rad,rad*.92,0,a0,a0+len);x.strokeStyle='rgba(205,200,255,'+(.15+rnd()*.2)+')';x.lineWidth=.8;x.stroke();}
  // rim: bright edge where energy meets stone
  x.strokeStyle='rgba(95,120,255,.95)';x.lineWidth=2;x.strokeRect(ox+1,oy+1,ow-2,oh-2);x.strokeStyle='rgba(215,215,255,.55)';x.lineWidth=1;x.strokeRect(ox+.5,oy+.5,ow-1,oh-1);
  // 5) oculus ring on the south edge (crown of the arch seen from above)
  x.fillStyle='rgba(0,0,0,.5)';x.beginPath();x.arc(cx,G-9,13,0,Math.PI*2);x.fill();
  x.save();x.beginPath();x.arc(cx,G-10,12,0,Math.PI*2);x.clip();fill(frame,cx-12,G-22,24,24,.05);x.restore();
  x.fillStyle='#050510';x.beginPath();x.arc(cx,G-10,6,0,Math.PI*2);x.fill();x.strokeStyle='rgba(120,130,255,.95)';x.lineWidth=1.5;x.beginPath();x.arc(cx,G-10,6,0,Math.PI*2);x.stroke();
  // 6) light spill: soft radial glow on steps and inner pillar faces (additive)
  x.globalCompositeOperation='lighter';const rg=x.createRadialGradient(cx,cy,30,cx,cy,78);rg.addColorStop(0,'rgba(70,80,200,.35)');rg.addColorStop(1,'rgba(70,80,200,0)');x.fillStyle=rg;
  x.fillRect(0,0,G,oy);x.fillRect(0,oy,ox,G-oy);x.fillRect(ox+ow,oy,G-ox-ow,G-oy);x.globalCompositeOperation='source-over';
  const cand=c.toDataURL();
  return {cand};},'data:image/png;base64,'+fs.readFileSync(ts).toString('base64'));
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'Arena_ShiftGate_M14_v01.png'),Buffer.from(r.cand.split(',')[1],'base64'));
 // preview tileset (capture only): approved bytes decoded with pngjs, only the Gate 144×144 area replaced
 const {PNG}=require('pngjs'),T=PNG.sync.read(fs.readFileSync(ts)),C=PNG.sync.read(fs.readFileSync(path.join(dir,'Arena_ShiftGate_M14_v01.png')));
 for(let y=0;y<144;y++)C.data.copy(T.data,((192+y)*T.width+192)*4,(y*144)*4,(y*144+144)*4);
 fs.writeFileSync(path.join(dir,'Arena_Dungeon_M14_R03_previa-gate-v01.png'),PNG.sync.write(T));
 if(hash(ts)!==before)throw Error('approved tileset changed');console.log('gate candidate ok');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
