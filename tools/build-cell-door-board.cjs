// REF08 candidate A board (doc/evidencias/porta-cela-inicial-v01/comparacao-porta-cela.png):
// approved illustration R03 (crop of the cell grate), the door.07 frames of the current shared sheet
// and of the candidate (closed / intermediate / open, 1:1 and 2×), and the real map captures.
const fs=require('fs'),path=require('path');const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const R=path.resolve(__dirname,'..'),ev=path.join(R,'doc/evidencias/porta-cela-inicial-v01');const u=f=>'data:image/png;base64,'+fs.readFileSync(path.join(R,f)).toString('base64');
const A={r03:'img/pictures/Arena_intro_R03_r02.png',cur:'img/characters/!$Arena_Doors_M14_R03.png',cand:'art/candidates/porta-cela-inicial-v01/!$Arena_Door_Cell_M14_v01.png'};
for(const s of ['fechada','intermediaria','aberta'])for(const m of ['atual','candidata'])A[s+'-'+m]='doc/evidencias/porta-cela-inicial-v01/'+s+'-'+m+'.png';
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage();const src={};for(const k in A)src[k]=u(A[k]);
 const d=await p.evaluate(async A=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});const I={};for(const k in A)I[k]=await ld(A[k]);
  const c=document.createElement('canvas');c.width=1260;c.height=1300;const x=c.getContext('2d');x.fillStyle='#16181b';x.fillRect(0,0,c.width,c.height);x.font='14px monospace';
  const T=(s,a,y)=>{x.fillStyle='#ddd';x.fillText(s,a,y);};
  T('Ilustração aprovada R03',8,18);x.drawImage(I.r03,40,60,230,380,8,26,230,380);T('grade de ferro, travessas,',8,424);T('vão arqueado',8,442);
  const st=['fechada','intermediária','aberta'];x.imageSmoothingEnabled=false;
  [['Atual: folha compartilhada (madeira)',I.cur,26],['Candidata: folha própria da cela (ferro)',I.cand,250]].forEach(([n,img,y])=>{T(n+' · quadro 144×144 ampliado 1,25×',260,y-8);for(let k=0;k<3;k++){x.fillStyle='#5e4430';x.fillRect(260+k*190,y,180,180);x.drawImage(img,k*144,288,144,144,260+k*190,y,180,180);T(st[k],262+k*190,y+196);}});
  T('No mapa: door.07 na posição real, recorte 2× (atual em cima, candidata embaixo)',8,500);
  const keys=['fechada','intermediaria','aberta'];keys.forEach((s,k)=>{T(st[k],8+k*416,526);x.drawImage(I[s+'-atual'],336,220,160,180,8+k*416,534,320,360);x.drawImage(I[s+'-candidata'],336,220,160,180,8+k*416,906,320,360);});
  x.imageSmoothingEnabled=true;return c.toDataURL();},src);
 fs.writeFileSync(path.join(ev,'comparacao-porta-cela.png'),Buffer.from(d.split(',')[1],'base64'));console.log('board ok');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
