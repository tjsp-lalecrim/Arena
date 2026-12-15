// REF08 candidate B board (doc/evidencias/shift-gate-v01/comparacao-shift-gate.png): approved ending
// illustration (R06 / F01, crop of the portal), the current Gate 144×144 and the candidate (1:1 and 2×),
// and the real Map008 approach captures (current / candidate).
const fs=require('fs'),path=require('path');const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const R=path.resolve(__dirname,'..'),ev=path.join(R,'doc/evidencias/shift-gate-v01');const u=f=>'data:image/png;base64,'+fs.readFileSync(path.join(R,f)).toString('base64');
const A={r06:'img/pictures/Arena_intro_R06_r02.png',ts:'img/tilesets/Arena_Dungeon_M14_R03.png',cand:'art/candidates/shift-gate-v01/Arena_ShiftGate_M14_v01.png',ma:'doc/evidencias/shift-gate-v01/aproximacao-atual.png',mc:'doc/evidencias/shift-gate-v01/aproximacao-candidata.png'};
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage();const src={};for(const k in A)src[k]=u(A[k]);
 const d=await p.evaluate(async A=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});const I={};for(const k in A)I[k]=await ld(A[k]);
  const c=document.createElement('canvas');c.width=1240;c.height=800;const x=c.getContext('2d');x.fillStyle='#16181b';x.fillRect(0,0,c.width,c.height);x.font='14px monospace';const T=(s,a,y)=>{x.fillStyle='#ddd';x.fillText(s,a,y);};
  T('Ilustração aprovada R06 / F01',8,18);x.drawImage(I.r06,500,20,300,420,8,26,300,420);
  T('degraus, pilares escalonados, anel no topo,',8,466);T('vão azul-violeta com centro escuro',8,484);
  x.imageSmoothingEnabled=false;
  T('Atual (tiles 36–54)',330,18);x.drawImage(I.ts,192,192,144,144,330,26,144,144);x.drawImage(I.ts,192,192,144,144,330,180,288,288);
  T('Candidata v01',640,18);x.drawImage(I.cand,0,0,144,144,640,26,144,144);x.drawImage(I.cand,0,0,144,144,640,180,288,288);
  T('1:1 em cima, 2× embaixo · planta 3×3 e acesso pelo norte preservados',330,490);
  T('No mapa (Map008, aproximação real)',8,520);x.imageSmoothingEnabled=true;
  x.drawImage(I.ma,288,250,240,250,8,530,256,267);T('atual',270,545);x.drawImage(I.mc,288,250,240,250,330,530,256,267);T('candidata',592,545);
  return c.toDataURL();},src);
 fs.writeFileSync(path.join(ev,'comparacao-shift-gate.png'),Buffer.from(d.split(',')[1],'base64'));console.log('board ok');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
