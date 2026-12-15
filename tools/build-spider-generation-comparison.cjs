// Item 7: export the FIRST spider battle generation (sheet-v01) with exactly the same
// rules as tools/export-stonekeep-spider.py (cutouts of 16 figures, alpha<=16 cleared,
// scale = 144 / width of idle frame 0, body-core axis centred at x112, ground 152,
// cells 224x160) so both generations can be seen at the same scale and context.
// Output is a comparison file only; the active runtime sheet is not touched.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const jobs=[['art/masters/stonekeep-spider-v01/sheet-v01.png','art/candidates/aranha-geracoes/Arena_Combat_spider_first_v01.png'],['art/masters/stonekeep-spider-v01/sheet-v04-alpha.png','art/candidates/aranha-geracoes/Arena_Combat_spider_active_reexport.png']];
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const report=[];try{const p=await b.newPage();
 for(const [src,dst] of jobs){const r=await p.evaluate(async data=>{
  const im=new Image();im.src=data;await im.decode();const W=im.width,H=im.height,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const id=g.getImageData(0,0,W,H),px=id.data;for(let i=3;i<px.length;i+=4)if(px[i]<=16)px[i]=0;
  // connected components (8-neighbour via runs overlapping like the python version: run overlap on previous row)
  const lab=new Int32Array(W*H).fill(-1),parent=[];const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
  let prev=[];const runs=[];
  for(let y=0;y<H;y++){const cur=[];let x=0;while(x<W){if(px[(y*W+x)*4+3]>16){let s=x;while(x<W&&px[(y*W+x)*4+3]>16)x++;const e=x;const l=parent.length;parent.push(l);
     // python: edges via diff -> run [start,end) ; overlap test uses inclusive end (pe<start skip, ps>end break)
     for(const [ps,pe,pl] of prev){if(pe<s)continue;if(ps>e)break;parent[root(l)]=root(pl);}
     runs.push([y,s,e,l]);cur.push([s,e,l]);}else x++;}prev=cur;}
  const groups=new Map();for(const [y,s,e,l] of runs){const k=root(l);if(!groups.has(k))groups.set(k,[]);groups.get(k).push([y,s,e]);}
  let G=[...groups.values()].filter(g=>g.reduce((n,[,s,e])=>n+e-s,0)>4).sort((a,b)=>b.reduce((n,[,s,e])=>n+e-s,0)-a.reduce((n,[,s,e])=>n+e-s,0));
  if(G.length<16)throw Error('joined figures '+G.length);
  const center=g=>{let n=0,cx=0,cy=0;for(const [y,s,e] of g){const w=e-s;n+=w;cx+=(s+e)/2*w;cy+=y*w;}return [cx/n,cy/n];};
  const main=G.slice(0,16),cs=main.map(center);for(const g of G.slice(16)){const [x,y]=center(g);let bi=0,bd=1e18;cs.forEach((c,i)=>{const d=(x-c[0])**2+(y-c[1])**2;if(d<bd){bd=d;bi=i;}});main[bi]=main[bi].concat(g);}
  main.sort((a,b)=>center(a)[1]-center(b)[1]);let ordered=[];for(let s=0;s<16;s+=4)ordered=ordered.concat(main.slice(s,s+4).sort((a,b)=>center(a)[0]-center(b)[0]));
  const cuts=ordered.map(g=>{const x0=Math.min(...g.map(r=>r[1])),x1=Math.max(...g.map(r=>r[2])),y0=Math.min(...g.map(r=>r[0])),y1=Math.max(...g.map(r=>r[0]))+1;const cc=document.createElement('canvas');cc.width=x1-x0;cc.height=y1-y0;const cg=cc.getContext('2d',{willReadFrequently:true});const d=cg.createImageData(cc.width,cc.height);for(const [y,s,e] of g)for(let x=s;x<e;x++){const i=(y*W+x)*4,o=((y-y0)*cc.width+x-x0)*4;for(let k=0;k<4;k++)d.data[o+k]=px[i+k];}cg.putImageData(d,0,0);return {c:cc,rect:[x0,y0,x1,y1]};});
  const scale=144/cuts[0].c.width;const sheet=document.createElement('canvas');sheet.width=896;sheet.height=640;const sg=sheet.getContext('2d');const frames=[];
  cuts.forEach(({c:cut,rect},i)=>{const row=Math.floor(i/4),col=i%4;
   // body core: alpha>128 eroded by 17x17 (MinFilter 17 -> radius 8)
   const cd=cut.getContext('2d').getImageData(0,0,cut.width,cut.height).data,w=cut.width,h=cut.height,m=new Uint8Array(w*h);for(let k=0;k<w*h;k++)m[k]=cd[k*4+3]>128?1:0;
   const er=(src,horiz)=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let ok=1;for(let d=-8;d<=8&&ok;d++){const xx=horiz?x+d:x,yy=horiz?y:y+d;if(xx<0||yy<0||xx>=w||yy>=h||!src[yy*w+xx])ok=0;}o[y*w+x]=ok;}return o;};
   const core=er(er(m,true),false);let cx0=w,cx1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(core[y*w+x]){if(x<cx0)cx0=x;if(x+1>cx1)cx1=x+1;}
   const axis=(cx0+cx1)/2,bw=Math.round(w*scale),bh=Math.round(h*scale),x=Math.round(112-axis*scale),y=152-bh;
   sg.imageSmoothingQuality='high';sg.drawImage(cut,0,0,w,h,col*224+x,row*160+y,bw,bh);frames.push({row,col,sourceRect:rect,axis,placement:[x,y],size:[bw,bh]});});
  return {png:sheet.toDataURL('image/png'),scale,frames,idle0Width:cuts[0].c.width};
 },'data:image/png;base64,'+fs.readFileSync(path.join(root,src)).toString('base64'));
 fs.writeFileSync(path.join(root,dst),Buffer.from(r.png.split(',')[1],'base64'));report.push({source:src,sourceSha256:sha(src),output:dst,outputSha256:sha(dst),scale:r.scale,idle0SourceWidth:r.idle0Width,frames:r.frames});}
 fs.writeFileSync(path.join(root,'doc/arte/aranha-geracoes.json'),JSON.stringify({reference:'doc/arte/spider-v01/comparacao-futura.json',status:'comparison only; active asset unchanged',activeRuntime:'img/enemies/Arena_Combat_spider_v01.png',activeRuntimeSha256:sha('img/enemies/Arena_Combat_spider_v01.png'),note:'Canvas port of export-stonekeep-spider.py (LANCZOS replaced by browser high-quality smoothing); the active re-export is included only to show the port matches the runtime placement.',exports:report},null,1)+'\n');
 console.log(report.map(r=>r.output+' scale '+r.scale.toFixed(4)+' idle0 '+r.idle0SourceWidth).join('\n'));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
