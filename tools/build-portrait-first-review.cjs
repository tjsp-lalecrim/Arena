// Portrait cadence correction: ONE representative portrait (Nord male) for the first evaluation.
// Board only: active img/faces/Arena_nord_male_r02.png cell 0 vs the existing (not approved)
// candidate, 1:1 and 2×, plus the existing character-creation captures before/after.
// Nothing active is changed and no new candidate is produced.
const fs=require('fs'),path=require('path');const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const R=path.resolve(__dirname,'..'),ev=path.join(R,'doc/evidencias/retratos-padronizacao-v01');const u=f=>'data:image/png;base64,'+fs.readFileSync(path.join(R,f)).toString('base64');
const A={act:'img/faces/Arena_nord_male_r02.png',cand:'art/candidates/retratos-padronizacao-v01/Arena_nord_male_r02.png',ca:'doc/evidencias/retratos-padronizacao-v01/criacao-nord-male-antes-retrato.png',cd:'doc/evidencias/retratos-padronizacao-v01/criacao-nord-male-depois-retrato.png'};
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage();const src={};for(const k in A)src[k]=u(A[k]);
 const d=await p.evaluate(async A=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});const I={};for(const k in A)I[k]=await ld(A[k]);
  const W=Math.max(1000,I.ca.width*2+40),c=document.createElement('canvas');c.width=W;c.height=360+Math.max(I.ca.height,I.cd.height)+16;const x=c.getContext('2d');x.fillStyle='#16181b';x.fillRect(0,0,c.width,c.height);x.font='14px monospace';const T=(s,a,y)=>{x.fillStyle='#ddd';x.fillText(s,a,y);};
  const plate=(img,dx,dy,s)=>{x.fillStyle='#3a3f46';x.fillRect(dx,dy,144*s,144*s);x.imageSmoothingEnabled=false;x.drawImage(img,0,0,144,144,dx,dy,144*s,144*s);};
  T('Nórdico M · retrato ativo (célula 0)',8,18);plate(I.act,8,26,1);plate(I.act,170,26,2);
  T('Candidato não aprovado (máscara oval inferior)',480,18);plate(I.cand,480,26,1);plate(I.cand,642,26,2);
  T('Criação de personagem: antes',8,350);x.imageSmoothingEnabled=true;x.drawImage(I.ca,8,360);T('depois (candidato só no navegador)',320,350);x.drawImage(I.cd,320,360);
  return c.toDataURL();},src);
 fs.writeFileSync(path.join(ev,'primeira-avaliacao-nord-m.png'),Buffer.from(d.split(',')[1],'base64'));console.log('ok');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
