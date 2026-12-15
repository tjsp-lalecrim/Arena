// REF03: generic lateral battle backdrop for the Imperial Dungeons area only.
// Montage/projection of the approved dungeon surfaces (superficies-r04): no new
// painting, no generated imagery, no cell narrative objects (key, slab, chains).
// Renders in a disposable Chrome canvas; writes the 2x master and the 816x459
// export, plus hashes. Usage: node tools/build-imperial-battle-backdrop.cjs
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const source='art/masters/integracao-r04/superficies-r04.png';
const master='art/masters/imperial-battle-v01/source.png';
const exported='img/pictures/Arena_Imperial_Battle_V01.png';
const W=1632,H=918; // master = 2x export (816x459, same 16:9 cover contract as rihad.outskirts)
const layout={
 horizon:300,     // vanishing line (master px)
 wallBase:494,    // wall/floor junction: screen y~224 after cover crop; above every enemy home (legacy top 266, contact ~386)
 wallTile:240,    // wall panel (2 block rows) drawn at 240x240
 floorTile:760,   // floor panel (2x2 flagstones) at the nearest row
 cameraHeight:989,// floor foreshortening: v/h ratio 0.625 at the bottom edge
 pilasters:[[0,150],[1482,1632]],
 light:[0.24,0.18]
};
function sha(f){return crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');}
(async()=>{
 const src='data:image/png;base64,'+fs.readFileSync(path.join(root,source)).toString('base64');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();
  const result=await page.evaluate(async({src,W,H,L})=>{
   const img=new Image();img.src=src;await img.decode();
   const half=img.height; // 887: [floor panel | wall panel]
   function panel(sx,size){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,sx,0,half,half,0,0,size,size);return c;}
   const floor=panel(0,L.floorTile),wall=panel(img.width-half,L.wallTile);
   const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');g.imageSmoothingQuality='high';
   // Back wall: running bond from the approved panel, centred so the seam is symmetric.
   const off=(W/2)%L.wallTile;
   // Each two-course band is shifted along its own seamless axis to break the repeat.
   function tile(x,y,i,j){g.drawImage(wall,x+Math.round(((j*0.37)%1)*L.wallTile),y);}
   for(let y=L.wallBase-L.wallTile,j=0;y>-L.wallTile;y-=L.wallTile,j++)for(let x=off-2*L.wallTile,i=0;x<W;x+=L.wallTile,i++)tile(x,y,i,j);
   // Floor: true ground-plane projection of the flagstone panel (one row at a time).
   const wide=document.createElement('canvas'),period=L.floorTile,span=Math.ceil(W*(H-L.horizon)/(L.wallBase-L.horizon)/period+2)*period;
   wide.width=span;wide.height=period;const wg=wide.getContext('2d');for(let x=0;x<span;x+=period)wg.drawImage(floor,x,0);
   const A=(H-L.horizon)*L.cameraHeight,cx=W/2;
   for(let y=L.wallBase;y<H;y++){
    const d=y-L.horizon,p=d/(H-L.horizon),v=((A/d)%period+period)%period,srcW=W/p,sx=(span-srcW)/2;
    g.drawImage(wide,sx,Math.floor(v),srcW,1,0,y,W,1);
   }
   // Plinth course: the bottom wall row casts a contact shadow on the floor.
   let s=g.createLinearGradient(0,L.wallBase,0,L.wallBase+70);s.addColorStop(0,'rgba(6,5,4,0.72)');s.addColorStop(1,'rgba(6,5,4,0)');g.fillStyle=s;g.fillRect(0,L.wallBase,W,70);
   g.fillStyle='rgba(0,0,0,0.55)';g.fillRect(0,L.wallBase-3,W,5);
   // Pilasters: the same wall masonry brought forward (lit face + shaded return).
   L.pilasters.forEach(([a,b],i)=>{
    g.save();g.beginPath();g.rect(a,0,b-a,L.wallBase+18);g.clip();
    for(let y=L.wallBase+18-L.wallTile,j=1;y>-L.wallTile;y-=L.wallTile,j++)for(let x=a-1.5*L.wallTile,k=i;x<b;x+=L.wallTile,k++)tile(x,y,k,j);
    g.fillStyle='rgba(255,236,200,0.09)';g.fillRect(a,0,b-a,L.wallBase+18);g.restore();
    const edge=i?a:b,dir=i?-1:1,r=g.createLinearGradient(edge,0,edge+dir*64,0);r.addColorStop(0,'rgba(0,0,0,0.62)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(Math.min(edge,edge+dir*64),0,64,L.wallBase);
    const f=g.createLinearGradient(0,L.wallBase+18,0,L.wallBase+60);f.addColorStop(0,'rgba(0,0,0,0.6)');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(a,L.wallBase+18,b-a,42);
   });
   // Ceiling falls into shadow; restrained, no black vignette over the staging lane.
   s=g.createLinearGradient(0,0,0,L.wallBase);s.addColorStop(0,'rgba(5,6,8,0.82)');s.addColorStop(0.45,'rgba(5,6,8,0.38)');s.addColorStop(1,'rgba(5,6,8,0.12)');g.fillStyle=s;g.fillRect(0,0,W,L.wallBase);
   s=g.createLinearGradient(0,L.wallBase,0,H);s.addColorStop(0,'rgba(5,6,8,0.18)');s.addColorStop(0.55,'rgba(5,6,8,0)');s.addColorStop(1,'rgba(5,6,8,0.28)');g.fillStyle=s;g.fillRect(0,L.wallBase,W,H-L.wallBase);
   // Diffuse warm light from the upper left keeps dark rats/armour readable.
   const lx=W*L.light[0],ly=H*L.light[1],r=g.createRadialGradient(lx,ly,40,lx,ly,W*0.75);
   r.addColorStop(0,'rgba(255,214,160,0.16)');r.addColorStop(0.6,'rgba(255,214,160,0.05)');r.addColorStop(1,'rgba(255,214,160,0)');
   g.globalCompositeOperation='soft-light';g.fillStyle=r;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
   const sides=g.createLinearGradient(0,0,W,0);sides.addColorStop(0,'rgba(4,5,7,0.30)');sides.addColorStop(0.12,'rgba(4,5,7,0)');sides.addColorStop(0.88,'rgba(4,5,7,0)');sides.addColorStop(1,'rgba(4,5,7,0.30)');g.fillStyle=sides;g.fillRect(0,0,W,H);
   const small=document.createElement('canvas');small.width=W/2;small.height=H/2;const sg=small.getContext('2d');sg.imageSmoothingQuality='high';sg.drawImage(out,0,0,W/2,H/2);
   return {master:out.toDataURL('image/png'),export:small.toDataURL('image/png')};
  },{src,W,H,L:layout});
  for(const [file,data] of [[master,result.master],[exported,result.export]]){fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});fs.writeFileSync(path.join(root,file),Buffer.from(data.split(',')[1],'base64'));}
  const record={source,sourceSha256:sha(source),master,masterSize:[W,H],masterSha256:sha(master),export:exported,size:[W/2,H/2],sha256:sha(exported),layout,
   method:'Canvas montage in disposable Chrome: approved wall panel tiled as back wall/pilasters, approved flagstone panel projected as a ground plane, gradients for shadow/light only; 2x master downscaled once. No generated or hand-painted imagery, no characters, text or cell narrative objects.',
   fit:'cover (ArenaBattleUI areaBackgrounds["imperial-dungeons"])'};
  const dir=path.join(root,'doc/arte/imperial-battle-v01');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'exports.json'),JSON.stringify(record,null,2)+'\n');
  console.log('Imperial backdrop built:',exported,record.sha256);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
