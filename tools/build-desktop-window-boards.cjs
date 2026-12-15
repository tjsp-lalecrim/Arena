// Item 14: builds uso-da-tela-1920x1080.png and nitidez-1920x1080.png from the captures of measure-desktop-window-use.cjs.
const fs=require('fs'),path=require('path'),{chromium}=require(process.env.ARENA_PLAYWRIGHT||"playwright");
const dir=process.argv[2]||path.resolve(__dirname,"../doc/evidencias/qualidade-janela-desktop");
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage();
const img=f=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,f)).toString('base64');
const data=await p.evaluate(async([a,c])=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});const A=await load(a),C=await load(c);
 const cv=document.createElement('canvas');cv.width=1060;cv.height=262;const x=cv.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,1060,262);x.fillStyle='#ddd';x.font='14px monospace';
 x.fillText('Padrão (816×624, 1:1)',8,16);x.fillText('F3 esticado (×1,73, mesmo trecho)',330,16);
 x.drawImage(A,552,228,300,120,8,24,300,120);x.imageSmoothingEnabled=false;x.drawImage(C,254,0,519,208,330,24,519,208);
 x.fillText('Recorte em pixels reais do monitor 1920×1080; o esticado amplia a mesma imagem de 816×624.',8,252);return cv.toDataURL();},[img('1920x1080-tela-cheia-padrao.png'),img('1920x1080-tela-cheia-f3-esticado.png')]);
fs.writeFileSync(path.join(dir,'nitidez-1920x1080.png'),Buffer.from(data.split(',')[1],'base64'));
const data2=await p.evaluate(async([a,c])=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});const A=await load(a),C=await load(c);
 const cv=document.createElement('canvas');cv.width=980;cv.height=300;const x=cv.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,980,300);x.fillStyle='#ddd';x.font='14px monospace';
 x.drawImage(A,0,0,1920,1080,0,22,480,270);x.drawImage(C,0,0,1920,1080,496,22,480,270);x.fillText('1920×1080 sem interface: padrão (24,6% da tela)',4,16);x.fillText('F3 esticado (73,6%)',500,16);return cv.toDataURL();},[img('1920x1080-tela-cheia-padrao.png'),img('1920x1080-tela-cheia-f3-esticado.png')]);
fs.writeFileSync(path.join(dir,'uso-da-tela-1920x1080.png'),Buffer.from(data2.split(',')[1],'base64'));await b.close();})();
