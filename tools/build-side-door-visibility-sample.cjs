// Side door legibility sample (item 5 of the quality queue).
// Reads the approved sheet !$Arena_Doors_M14_R03 and, only in the east/west rows
// (rows 1 and 2), adds apparent thickness and contrast around the existing leaf:
// a dark iron rim (alpha dilation) and a short contact shadow on the floor.
// Every original opaque pixel is kept as is, on top, in the same place, so hinges,
// anchor, animation frames and projection stay identical. Front/back rows untouched.
// Output: art/candidates/porta-lateral-v01/!$Arena_Doors_M14_R03.png (not loaded by the game).
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),src='img/characters/!$Arena_Doors_M14_R03.png',dst='art/candidates/porta-lateral-v01/!$Arena_Doors_M14_R03.png';
const P={rim:2,rimColor:[24,18,14],rimAlpha:235,shadow:[3,3],shadowAlpha:120,shadowBlur:2};
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{const page=await browser.newPage();
 const res=await page.evaluate(async({data,P})=>{
  const im=new Image();im.src=data;await im.decode();const W=im.width,H=im.height;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const orig=g.getImageData(0,0,W,H),out=g.getImageData(0,0,W,H),o=orig.data,d=out.data;const stats=[];
  for(let row=1;row<=2;row++)for(let col=0;col<3;col++){
   const X=col*144,Y=row*144,A=new Float32Array(144*144);
   for(let y=0;y<144;y++)for(let x=0;x<144;x++)A[y*144+x]=o[((Y+y)*W+X+x)*4+3]/255;
   const solid=(x,y)=>x>=0&&y>=0&&x<144&&y<144&&A[y*144+x]>0.25;
   // shadow: offset mask, box-blurred
   const S=new Float32Array(144*144);
   for(let y=0;y<144;y++)for(let x=0;x<144;x++){let s=0,n=0;for(let dy=-P.shadowBlur;dy<=P.shadowBlur;dy++)for(let dx=-P.shadowBlur;dx<=P.shadowBlur;dx++){n++;if(solid(x-P.shadow[0]+dx,y-P.shadow[1]+dy))s++;}S[y*144+x]=s/n;}
   let rimPx=0,before=0,after=0;
   for(let y=0;y<144;y++)for(let x=0;x<144;x++){
    const i=((Y+y)*W+X+x)*4,a=A[y*144+x];if(a>0.25)before++;
    let rim=false;for(let dy=-P.rim;dy<=P.rim&&!rim;dy++)for(let dx=-P.rim;dx<=P.rim;dx++)if(dx*dx+dy*dy<=P.rim*P.rim+1&&solid(x+dx,y+dy)){rim=true;break;}
    // under layer: shadow then rim
    let r=0,gg=0,b=0,al=0;const sa=S[y*144+x]*P.shadowAlpha/255;if(sa>0){r=0;gg=0;b=0;al=sa;}
    if(rim){const ra=P.rimAlpha/255;r=P.rimColor[0]*ra+r*(1-ra);gg=P.rimColor[1]*ra+gg*(1-ra);b=P.rimColor[2]*ra+b*(1-ra);al=ra+al*(1-ra);if(a<=0.25)rimPx++;}
    // original on top (premultiplied compositing)
    const oa=a,orr=o[i],og=o[i+1],ob=o[i+2];const fa=oa+al*(1-oa);
    if(fa>0){d[i]=Math.round((orr*oa+r*(1-oa))/fa);d[i+1]=Math.round((og*oa+gg*(1-oa))/fa);d[i+2]=Math.round((ob*oa+b*(1-oa))/fa);}
    d[i+3]=Math.round(fa*255);if(fa>0.25)after++;
    if(a>=1&&(d[i]!==orr||d[i+1]!==og||d[i+2]!==ob||d[i+3]!==255))throw Error('opaque original pixel changed');
   }
   stats.push({row,col,opaqueBefore:before,opaqueAfter:after,rimPixels:rimPx});
  }
  g.putImageData(out,0,0);
  // review board: rows 1-2 before/after at 2x on the dungeon floor color
  const B=document.createElement('canvas');B.width=6*144*1+7*8;B.height=2*2*144+5*8+20;const bg=B.getContext('2d');bg.fillStyle='#1d2124';bg.fillRect(0,0,B.width,B.height);
  const floor='#5a3a24';
  for(let k=0;k<2;k++)for(let row=1;row<=2;row++)for(let col=0;col<3;col++){const x=8+(k*3+col)*152,y=8+(row-1)*(288+8);bg.fillStyle=floor;bg.fillRect(x,y,144,288);bg.imageSmoothingEnabled=false;bg.drawImage(k?c:im,col*144,row*144,144,144,x,y+72,144,144);}
  bg.fillStyle='#d8d2c0';bg.font='13px sans-serif';bg.fillText('Antes (oeste/leste, 3 quadros)                                                         Amostra',10,B.height-8);
  return {png:c.toDataURL('image/png'),board:B.toDataURL('image/png'),stats,size:[W,H]};
 },{data:'data:image/png;base64,'+fs.readFileSync(path.join(root,src)).toString('base64'),P});
 fs.writeFileSync(path.join(root,dst),Buffer.from(res.png.split(',')[1],'base64'));
 const ev=path.join(root,'doc/evidencias/porta-lateral-v01');fs.mkdirSync(ev,{recursive:true});fs.writeFileSync(path.join(ev,'quadros-antes-depois.png'),Buffer.from(res.board.split(',')[1],'base64'));
 fs.writeFileSync(path.join(root,'doc/arte/porta-lateral-v01.json'),JSON.stringify({reference:'Ressalva M01-14: porta lateral fina/pouco visível (APROVACAO_MAPA_M01_14.md)',status:'sample, not active; owner visual decision pending',source:src,sourceSha256:sha(src),candidate:dst,candidateSha256:sha(dst),size:res.size,params:P,rowsChanged:[1,2],frames:res.stats,invariant:'Every fully opaque source pixel kept identical in place; front/back rows byte-identical.'},null,2)+'\n');
 console.log(JSON.stringify(res.stats));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
