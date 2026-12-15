// Side-by-side boards for item 6: approved illustration (left) and map capture (right),
// same height. Inputs are existing files; nothing in the game is changed.
const fs=require('fs'),path=require('path');const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),ev='doc/evidencias/porta-inicial-shift-gate';
const boards=[['comparacao-porta-inicial.png','img/pictures/Arena_intro_R03_r02.png',ev+'/porta-inicial-fechada.png','R03 (ilustração aprovada)','Map008 · door.07 (porta da cela)'],
 ['comparacao-shift-gate.png','img/pictures/Arena_intro_R06_r02.png',ev+'/shift-gate.png','R06 (ilustração aprovada)','Map008 · Shift Gate (13,148)']];
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage();
 for(const [name,a,c,la,lc] of boards){const d=await p.evaluate(async({a,c,la,lc})=>{const L=async s=>{const im=new Image();im.src=s;await im.decode();return im;};const A=await L(a),C=await L(c),H=420,wa=Math.round(A.width*H/A.height),wc=Math.round(C.width*H/C.height);
  const k=document.createElement('canvas');k.width=wa+wc+24;k.height=H+40;const g=k.getContext('2d');g.fillStyle='#1d2124';g.fillRect(0,0,k.width,k.height);g.drawImage(A,8,8,wa,H);g.drawImage(C,16+wa,8,wc,H);g.fillStyle='#d8d2c0';g.font='14px sans-serif';g.fillText(la,10,H+30);g.fillText(lc,18+wa,H+30);return k.toDataURL();},{a:'data:image/png;base64,'+fs.readFileSync(path.join(root,a)).toString('base64'),c:'data:image/png;base64,'+fs.readFileSync(path.join(root,c)).toString('base64'),la,lc});
  fs.writeFileSync(path.join(root,ev,name),Buffer.from(d.split(',')[1],'base64'));}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
