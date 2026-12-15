// REF08 candidate A: a cell-door sheet for door.07 only, coherent with the approved
// illustrations R01/R03/R05 (dark iron grate with rails), adapted to the orthographic map.
// Input: the approved shared sheet img/characters/!$Arena_Doors_M14_R03.png (432×576, 3×4 frames
// of 144×144), which is NOT modified. Output: a separate candidate with the same layout, frames,
// leaf positions, hinges and alpha footprint (plus nothing outside the original leaf envelope):
//  - side/diagonal leaves (the views door.07 uses): wood -> iron; seen from above, a grate reads as
//    the round tops of its vertical bars on a thin rail, so each leaf becomes a rail (≈3 px) with
//    bar sections every 8 px; the floor shows between bars; hinge ends stay solid iron.
//  - frontal faces (not used by door.07, converted for coherence): planks -> iron frame, two rails
//    and vertical bars over darkness, like the illustration.
const fs=require('fs'),path=require('path'),crypto=require('crypto');const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const R=path.resolve(__dirname,'..'),src=path.join(R,'img/characters/!$Arena_Doors_M14_R03.png'),out=path.join(R,'art/candidates/porta-cela-inicial-v01/!$Arena_Door_Cell_M14_v01.png');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');const before=hash(src);
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage();
 const res=await p.evaluate(async u=>{const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=u;});const W=img.width,H=img.height,F=144;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0);const s=x.getImageData(0,0,W,H),o=x.createImageData(W,H);const S=s.data,O=o.data;
  const lum=i=>(.299*S[i]+.587*S[i+1]+.114*S[i+2])/255;
  const iron=(t,a)=>{t=Math.max(0,Math.min(1,t));return [28+t*(132-28),31+t*(138-31),35+t*(146-35),a];}; // #1c1f23 .. #848a92
  const put=(px,py,col)=>{if(px<0||py<0||px>=W||py>=H)return;const k=(py*W+px)*4;O[k]=col[0];O[k+1]=col[1];O[k+2]=col[2];O[k+3]=col[3];};
  const report=[];
  for(let fy=0;fy<4;fy++)for(let fx=0;fx<3;fx++){
   const x0=fx*F,y0=fy*F,seen=new Uint8Array(F*F),comps=[];
   for(let yy=0;yy<F;yy++)for(let xx=0;xx<F;xx++){const k=((y0+yy)*W+x0+xx)*4;if(S[k+3]<8||seen[yy*F+xx])continue;const q=[[xx,yy]],pts=[];seen[yy*F+xx]=1;while(q.length){const [a,bq]=q.pop();pts.push([a,bq]);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=a+dx,ny=bq+dy;if(nx<0||ny<0||nx>=F||ny>=F||seen[ny*F+nx])continue;if(S[((y0+ny)*W+x0+nx)*4+3]<8)continue;seen[ny*F+nx]=1;q.push([nx,ny]);}}comps.push(pts);}
   for(const pts of comps){
    let mx=0,my=0;pts.forEach(([a,bq])=>{mx+=a;my+=bq;});mx/=pts.length;my/=pts.length;let sxx=0,syy=0,sxy=0;pts.forEach(([a,bq])=>{sxx+=(a-mx)**2;syy+=(bq-my)**2;sxy+=(a-mx)*(bq-my);});
    const ang=.5*Math.atan2(2*sxy,sxx-syy),ux=Math.cos(ang),uy=Math.sin(ang),vx=-uy,vy=ux;let lo=1e9,hi=-1e9,wid=0;pts.forEach(([a,bq])=>{const t=(a-mx)*ux+(bq-my)*uy,w=Math.abs((a-mx)*vx+(bq-my)*vy);lo=Math.min(lo,t);hi=Math.max(hi,t);wid=Math.max(wid,w);});
    const len=hi-lo,face=wid>14;report.push({frame:[fx,fy],pixels:pts.length,len:Math.round(len),halfWidth:+wid.toFixed(1),kind:face?'face':'leaf'});
    if(face){ // frontal: dark opening + iron frame, two rails, vertical bars, rivets
     let bx0=1e9,by0=1e9,bx1=-1,by1=-1;pts.forEach(([a,bq])=>{bx0=Math.min(bx0,a);by0=Math.min(by0,bq);bx1=Math.max(bx1,a);by1=Math.max(by1,bq);});
     const railY=[by0+Math.round((by1-by0)*.22),by0+Math.round((by1-by0)*.72)];
     pts.forEach(([a,bq])=>{const k=((y0+bq)*W+x0+a)*4,L=lum(k);const edge=a-bx0<4||bx1-a<4||bq-by0<4||by1-bq<4;const rail=railY.some(r=>Math.abs(bq-r)<=2);const bar=((a-bx0-6)%10+10)%10<3&&a-bx0>4&&bx1-a>4;
      if(edge||rail)put(x0+a,y0+bq,iron(.25+L*.9,255));else if(bar){const t=((a-bx0-6)%10+10)%10;put(x0+a,y0+bq,iron(t===1?.75:.35,255));}else put(x0+a,y0+bq,[10,11,13,235]);
      if((rail||edge)&&((a-bx0)%12===2)&&Math.abs(bq-(rail?railY.find(r=>Math.abs(bq-r)<=2):bq))<1)put(x0+a,y0+bq,iron(1,255));});
    }else{ // leaf seen from above: rail + bar sections; hinge ends solid
     const step=8,first=lo+5;pts.forEach(([a,bq])=>{const t=(a-mx)*ux+(bq-my)*uy,w=Math.abs((a-mx)*vx+(bq-my)*vy),k=((y0+bq)*W+x0+a)*4,L=lum(k);
      const nearEnd=t-lo<4||hi-t<4;let best=1e9;for(let c=first;c<=hi-4;c+=step)best=Math.min(best,Math.hypot(t-c,w));
      if(nearEnd)put(x0+a,y0+bq,iron(.3+L*.9,255));
      else if(best<=3.2)put(x0+a,y0+bq,iron(best<1.2?.95:.5-best*.06,255));
      else if(w<=1.5)put(x0+a,y0+bq,iron(.28+L*.5,255));});
    }}
  }
  x.putImageData(o,0,0);return {data:c.toDataURL(),W,H,report};},'data:image/png;base64,'+fs.readFileSync(src).toString('base64'));
 fs.writeFileSync(out,Buffer.from(res.data.split(',')[1],'base64'));
 if(hash(src)!==before)throw Error('approved sheet changed');
 fs.writeFileSync(path.join(R,'doc/evidencias/porta-cela-inicial-v01/folha.json'),JSON.stringify({source:'img/characters/!$Arena_Doors_M14_R03.png',sourceSha256:before,candidate:path.relative(R,out).replace(/\\/g,'/'),candidateSha256:hash(out),size:[res.W,res.H],components:res.report},null,1)+'\n');
 console.log('candidate',res.W,res.H,res.report.length,'components');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
