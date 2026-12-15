// REF17 candidate: moderate tonal separation of the Stonekeep mottled floor
// (FLOR2/3 -> FLCASC, region 0..191 of Arena_Shared_Castle_Stone_V01_C) so the
// grey wolf reads at real scale. Writes a SEPARATE candidate sheet; the active
// tileset, maps and other materials are untouched. Same hue/material: one
// luminance curve that lowers mid-tones and strongly compresses the white veins.
// Usage: node tools/build-stonekeep-floor-contrast-ref17.cjs
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const active='img/tilesets/Arena_Shared_Castle_Stone_V01_C.png';
const candidate='img/tilesets/Arena_Shared_Castle_Stone_V01_C_REF17.png';
const wolf='img/characters/$Arena_wolf_walk_v01.png';
const curve={region:[0,0,192,192],midScale:0.82,knee:0.35,highlightSlope:0.3};
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const data=f=>'data:image/png;base64,'+fs.readFileSync(path.join(root,f)).toString('base64');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage();
 const r=await page.evaluate(async({sheet,wolf,C})=>{
  const load=async s=>{const i=new Image();i.src=s;await i.decode();return i;};
  const img=await load(sheet),w=await load(wolf);
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
  const [x,y,W,H]=C.region,d=g.getImageData(x,y,W,H),p=d.data;
  const lum=(r,gr,b)=>(0.2126*r+0.7152*gr+0.0722*b)/255;
  function stats(px,alphaOnly){let n=0,s=0,s2=0,hi=0;for(let i=0;i<px.length;i+=4){if(alphaOnly&&px[i+3]<128)continue;const L=lum(px[i],px[i+1],px[i+2]);n++;s+=L;s2+=L*L;if(L>0.6)hi++;}const m=s/n;return {mean:+m.toFixed(4),std:+Math.sqrt(s2/n-m*m).toFixed(4),highlightShare:+(hi/n).toFixed(4)};}
  const before=stats(p);
  for(let i=0;i<p.length;i+=4){const L=lum(p[i],p[i+1],p[i+2]);if(L<=0)continue;
   const L2=L<=C.knee?L*C.midScale:C.knee*C.midScale+(L-C.knee)*C.highlightSlope,k=L2/L;
   for(let j=0;j<3;j++)p[i+j]=Math.max(0,Math.min(255,Math.round(p[i+j]*k)));}
  g.putImageData(d,x,y);const after=stats(p);
  const wc=document.createElement('canvas');wc.width=w.width;wc.height=w.height;const wg=wc.getContext('2d');wg.drawImage(w,0,0);const wolfStats=stats(wg.getImageData(0,0,w.width,w.height).data,true);
  return {png:c.toDataURL('image/png'),before,after,wolf:wolfStats};
 },{sheet:data(active),wolf:data(wolf),C:curve});
 fs.writeFileSync(path.join(root,candidate),Buffer.from(r.png.split(',')[1],'base64'));
 const record={reference:'REF17',status:'candidate, not active; owner visual evaluation pending',active,activeSha256:sha(active),candidate,candidateSha256:sha(candidate),curve,
  luminance:{floorBefore:r.before,floorAfter:r.after,wolf:r.wolf,deltaWolfMinusFloor:{before:+(r.wolf.mean-r.before.mean).toFixed(4),after:+(r.wolf.mean-r.after.mean).toFixed(4)}},
  method:'Per-pixel luminance curve on the mottled floor region only, RGB scaled by the same factor (hue and saturation ratio kept); no repaint, no generation. Other regions of the sheet are byte-identical in pixels.'};
 const dir=path.join(root,'doc/arte/stonekeep-floor-contrast-ref17');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'candidate.json'),JSON.stringify(record,null,2)+'\n');
 console.log(JSON.stringify(record.luminance));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
