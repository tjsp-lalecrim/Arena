// Racial portraits: inventory of the 16 active faces (cell 0 of each face sheet)
// and ONE standardization sample: a common lower-half oval bust mask with a short
// feather, so every portrait ends the same way at 144x144. No regeneration,
// mirroring, rescale or repaint; head/crests/ears/snouts (upper half) untouched.
// Writes candidates under art/candidates/retratos-padronizacao-v01/ (not loaded by
// the game), review boards and the inventory JSON.
// Usage: node tools/build-portrait-standardization-sample.cjs
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),cand='art/candidates/retratos-padronizacao-v01',ev='doc/evidencias/retratos-padronizacao-v01';
const visuals=Object.values(require(path.join(root,'data/ArenaCharacterVisuals.json')).visuals);
const mask={cx:72,cy:62,rx:72,ry:78,feather:3}; // bottom of the oval at y=140
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage();
 const items=visuals.map(v=>({id:v.id,face:v.face,src:'data:image/png;base64,'+fs.readFileSync(path.join(root,'img/faces',v.face+'.png')).toString('base64')}));
 const r=await page.evaluate(async({items,M})=>{
  const out=[];
  function measure(d){let minx=144,miny=144,maxx=-1,maxy=-1,bottom=0,left=0,right=0,top=0;for(let y=0;y<144;y++)for(let x=0;x<144;x++){const a=d[(y*144+x)*4+3];if(a>16){if(x<minx)minx=x;if(x>maxx)maxx=x;if(y<miny)miny=y;if(y>maxy)maxy=y;if(y===143)bottom++;if(x===0)left++;if(x===143)right++;}}
   return {alphaBox:[minx,miny,maxx,maxy],topMargin:miny,edgePixels:{bottom,left,right},bottomEdge:bottom>40?'corte reto na borda inferior':maxy<140?'oval/vinheta antes da borda':'toca a borda inferior parcialmente',leftEdge:left>10?'corte na borda esquerda':'margem'};}
  for(const it of items){
   const im=new Image();im.src=it.src;await im.decode();
   const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
   const d=g.getImageData(0,0,144,144),before=measure(d.data);
   for(let y=0;y<144;y++)for(let x=0;x<144;x++){if(y<=M.cy)continue;const nx=(x+0.5-M.cx)/M.rx,ny=(y+0.5-M.cy)/M.ry,dist=(1-Math.sqrt(nx*nx+ny*ny))*Math.min(M.rx,M.ry);const k=dist>=M.feather?1:dist<=0?0:dist/M.feather;const o=(y*144+x)*4+3;d.data[o]=Math.round(d.data[o]*k);}
   g.putImageData(d,0,0);const after=measure(g.getImageData(0,0,144,144).data);
   out.push({id:it.id,face:it.face,before,after,png:c.toDataURL('image/png')});
  }
  // Boards: active row vs sample row, 1x and a 2x detail of four representative faces.
  async function board(list,S,label){const W=144*S,cols=list.length>8?8:list.length,rows=Math.ceil(list.length/cols),c=document.createElement('canvas');c.width=cols*(W+8)+8;c.height=rows*2*(W+8)+rows*40+8;const g=c.getContext('2d');g.fillStyle='#1d2124';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=S===1;
   for(let i=0;i<list.length;i++){const col=i%cols,row=Math.floor(i/cols),x=8+col*(W+8),y=8+row*(2*(W+8)+40);
    for(const [k,src] of [[0,list[i].src],[1,list[i].png]]){const im=new Image();im.src=src;await im.decode();g.fillStyle='#2c3236';g.fillRect(x,y+k*(W+8),W,W);g.drawImage(im,0,0,144,144,x,y+k*(W+8),W,W);}
    g.fillStyle='#d8d2c0';g.font='12px sans-serif';g.fillText(list[i].id.replace('.base',''),x+2,y+2*(W+8)+14);}
   g.fillStyle='#d8d2c0';g.font='12px sans-serif';g.fillText(label,8,c.height-6);return c.toDataURL('image/png');}
  const merged=items.map((it,i)=>({id:it.id,src:it.src,png:out[i].png}));
  const all=await board(merged,1,'Linha superior: ativo · linha inferior: amostra (máscara oval comum na metade inferior)');
  const detail=await board(merged.filter(m=>['dark_elf.male.base','nord.male.base','argonian.male.base','khajiit.female.base'].includes(m.id)),2,'Detalhe 2x: ativo (cima) e amostra (baixo)');
  return {out,all,detail};
 },{items,M:mask});
 fs.mkdirSync(path.join(root,cand),{recursive:true});fs.mkdirSync(path.join(root,ev),{recursive:true});
 const inventory=[];for(const o of r.out){const f=cand+'/'+o.face+'.png';fs.writeFileSync(path.join(root,f),Buffer.from(o.png.split(',')[1],'base64'));inventory.push({id:o.id,active:'img/faces/'+o.face+'.png',activeSha256:sha('img/faces/'+o.face+'.png'),candidate:f,candidateSha256:sha(f),before:o.before,after:o.after});}
 for(const [n,d] of [['comparacao-16.png',r.all],['detalhe-2x.png',r.detail]])fs.writeFileSync(path.join(root,ev,n),Buffer.from(d.split(',')[1],'base64'));
 fs.writeFileSync(path.join(root,'doc/arte/retratos-padronizacao-v01.json'),JSON.stringify({reference:'Item 4 da fila de qualidade (retratos raciais)',status:'sample, not active; owner visual decision pending',mask,method:'Alpha multiplied by a common lower-half oval (cx,cy,rx,ry) with a feather; RGB, scale, position and direction unchanged. Upper half untouched so crests, ears and snouts are never clipped.',inventory},null,2)+'\n');
 console.log(inventory.map(i=>i.id+' | '+i.before.bottomEdge+' / '+i.before.leftEdge+' | top '+i.before.topMargin+' -> '+JSON.stringify(i.after.alphaBox)).join('\n'));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
