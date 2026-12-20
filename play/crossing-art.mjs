import * as T from 'three';

// Small procedural maps stay in this page. No additional image downloads.
function paint(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');
 let seed=359;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 draw(ctx,rng);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}
function radial(ctx,x,y,r,colors){
 const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
 colors.forEach(([stop,c])=>gradient.addColorStop(stop,c));
 ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2);
}
const halo=paint(128,128,c=>radial(c,64,64,64,[[0,'#fff7cb'],[.12,'#ffb15fdd'],[.32,'#ff50218c'],[.6,'#ff2f102c'],[1,'#fe250000']]));
const glass=[false,true].map(lit=>paint(128,128,ctx=>{
 radial(ctx,64,64,94,lit?[[0,'#ffd187'],[.21,'#ff7432'],[.48,'#ff3016'],[.67,'#ed0e0b'],[1,'#690205']]:[[0,'#60161b'],[.42,'#430a12'],[.73,'#210e19'],[1,'#160f19']]);
 for(let i=5;i<70;i+=4){
   ctx.beginPath();ctx.arc(64,64,i,0,Math.PI*2);ctx.lineWidth=1.8;
   ctx.strokeStyle=lit?'#b800003d':'#fa81712e';ctx.stroke();
 }
 for(let y=1;y<128;y+=7)for(let x=1;x<128;x+=7){
   ctx.fillStyle=lit?'#fff6c38c':'#eed2b523';ctx.fillRect(x,y,2,2);
 }
 ctx.beginPath();ctx.ellipse(48,29,31,10,-.38,0,Math.PI*2);
 ctx.fillStyle='#fff9e84a';ctx.fill();
}));
const face=glass.map(map=>new T.MeshBasicMaterial({map}));
const glow=new T.SpriteMaterial({opacity:.72,map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const rim=new T.MeshStandardMaterial({color:0x909caa,roughness:.28,metalness:.45});
const boltShape=new T.CylinderGeometry(.019,.019,.022,6).rotateX(Math.PI/2);
const lensRing=new T.TorusGeometry(1,.035,5,36);
const plate=new T.PlaneGeometry();
const stencil=paint(192,88,c=>{
 c.fillStyle='#f9f3d9';c.fillRect(0,0,192,88);c.fillStyle='#283541';c.fillRect(5,6,182,76);
 c.textAlign='center';c.fillStyle='#fff7d6';c.font='bold 31px sans-serif';c.fillText('ふみきり',96,38);
 c.font='bold 34px monospace';c.fillText('No. 01',96,74);
});
const badge=new T.MeshLambertMaterial({map:stencil});
export function detailGate(gate,config){
 const parts=[],lights=[];
 gate.group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}if(o.name)parts.push(o);});
 const fittings=[];
 function pin(obj,x,y,z){obj.updateWorldMatrix(true,false);fittings.push(new T.Matrix4().multiplyMatrices(obj.matrixWorld,new T.Matrix4().makeTranslation(x,y,z)));}
 for(const obj of parts){
   if(obj.name==='red-lens'){
     const square=config.lamp===2;
     const r=obj.scale.x/(square?1.71:.94);
     const panel=new T.Mesh(plate,face[0]);
     panel.position.copy(obj.position);panel.position.z+=square?.02:.079;
     if(square)panel.scale.set(obj.scale.x,obj.scale.y,1);
     else {
       panel.geometry=new T.CircleGeometry(r*.936,32);
       const ring=new T.Mesh(lensRing,rim);ring.scale.setScalar(r*1.058);
       ring.position.copy(panel.position);ring.position.z-=.078;obj.parent.add(ring);
     }
     obj.parent.add(panel);
     const bloom=new T.Sprite(glow);bloom.position.copy(panel.position);bloom.position.z+=.08;
     obj.parent.add(bloom);
     for(const x of [-1,1])for(const y of [-1,1])
       pin(obj.parent,x*r*(square?1.045:.81),y*r*(square?.65:.81),square?.16:.132);
     lights.push({panel,bloom,obj,r});
   }
   if(obj.name==='direction-indicator')for(const x of [-1,1])for(const y of [-1,1])pin(obj,x*.523,y*.177,.092);
   if(obj.name==='barrier-base'){
     for(const x of [-1,1])pin(obj,x*.19,.18,.22);
   }
   if(obj.name==='warning-mast'&&config.mast!==2&&config.lampLayout!==1){
     const sign=new T.Mesh(plate,badge);sign.position.set(0,1.68,.14);sign.scale.set(.39,.18,1);obj.add(sign);
   }
 }
 const bolts=new T.InstancedMesh(boltShape,rim,fittings.length);
 fittings.forEach((m,i)=>bolts.setMatrixAt(i,m));gate.group.add(bolts);
 const dispose=gate.dispose;
 gate.dispose=()=>{bolts.dispose();for(const l of lights)if(l.panel.geometry!==plate)l.panel.geometry.dispose();dispose();};
 gate.illuminate=(day,camera)=>{
   const scale=[4.4,5.25,6.8][day];
   for(const {panel,bloom,obj,r} of lights){
     const lit=obj.userData.active;
     panel.material=face[+lit];bloom.visible=lit&&camera.position.z*obj.matrixWorld.elements[14]>0;
     bloom.scale.setScalar(r*scale);
   }
 };
}
function grain(color,rock=false){
 return paint(384,384,(c,rng)=>{
   c.fillStyle=color;c.fillRect(0,0,384,384);
   for(let i=0;i<(rock?4700:30000);i++){
     const x=rng()*384,y=rng()*384;
     if(rock){
       const w=2+rng()*9,h=w*(.5+rng()*.55);
       c.fillStyle='#342f32';c.fillRect(x+1,y+1,w,h);
       const v=68+Math.floor(rng()*95);
       c.fillStyle='rgb('+v+','+(v-4)+','+(v-8)+')';
       c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w*.1,y);c.lineTo(x+w,y+h*.18);c.lineTo(x+w*.9,y+h);c.fill();
       c.fillStyle='#fff2d948';c.fillRect(x,y,w*.8,1);
     }else{
       c.fillStyle=rng()>.5?'#bab8ac40':'#1f1d283b';c.fillRect(x,y,1+rng()*2,1+rng());
     }
   }
 });
}
const asphalt=grain('#515963'), ballast=grain('#675f57',true);
const sidewalk=paint(256,256,(c,rng)=>{
 c.fillStyle='#898784';c.fillRect(0,0,256,256);
 for(let y=0;y<8;y++)for(let x=-1;x<4;x++){
   const v=155+Math.floor(rng()*26),left=x*64+(y%2)*32;
   c.fillStyle='rgb('+v+','+(v-5)+','+(v-12)+')';c.fillRect(left,y*32,63,31);
   c.fillStyle='#ffffff55';c.fillRect(left,y*32,63,1);
 }
});
const roof=paint(256,128,c=>{
 c.fillStyle='#313f53';c.fillRect(0,0,256,128);
 for(let y=0;y<128;y+=14)for(let x=0;x<256;x+=12){
   c.fillStyle='#566981';c.fillRect(x,y,10,12);c.fillStyle='#758098';c.fillRect(x,y,3,12);
 }
});
const garden=paint(256,256,(c,rng)=>{
 c.fillStyle='#7f9a51';c.fillRect(0,0,256,256);
 for(let i=0;i<14000;i++){
   c.fillStyle=['#cfce7055','#a7bf6566','#495b2844','#36582d55'][i%4];
   c.fillRect(rng()*256,rng()*256,1+rng()*3,1+rng()*5);
 }
});
const foliage=paint(256,256,(c,rng)=>{
 for(let i=0;i<2900;i++){
   const theta=i*2.39996,r=105*Math.sqrt(rng()),x=128+r*Math.cos(theta),y=128+r*Math.sin(theta);
   const l=Math.floor(21+(256-y)*.19+rng()*25);
   c.fillStyle='hsl('+(87+rng()*32)+',40%,'+l+'%)';
   c.beginPath();c.ellipse(x,y,3+12*rng(),2+8*rng(),theta,0,Math.PI*2);c.fill();
 }
});
function signMap(text,color){
 return paint(384,80,c=>{
   c.fillStyle=color;c.fillRect(0,0,384,80);
   c.fillStyle='#fff9da';c.fillRect(0,0,384,4);c.fillRect(0,76,384,4);
   c.font='bold 49px sans-serif';c.textAlign='center';c.fillText(text,192,58,356);
 });
}
const shops=[['あおぞら駅','#167473'],['こむぎパン','#ad4a2e'],['花 の 店','#498154'],['喫 茶 す ず','#816146'],['まちの本屋','#305b96']].map(v=>signMap(...v));
const flare=paint(128,128,c=>radial(c,64,64,64,[[0,'#fffdeb'],[.08,'#ffe7adf0'],[.18,'#ffc35db0'],[.44,'#ff942843'],[1,'#ff821800']]));
export const roadFlare=flare;
const pool=paint(128,128,c=>radial(c,64,64,64,[[0,'#fff7d4dd'],[.37,'#ffda8b80'],[1,'#ffca6500']]));
// Batch planes by material. All surfaces share a single geometry per landscape.
export function surfaces(Troot,day){
 const plane=new T.PlaneGeometry(),sheets=new Map(),item=new T.Object3D();
 function put(map,w,h,x,y,z,ry=0,rx=0,tint=0xffffff){
   if(!sheets.has(map))sheets.set(map,[]);
   item.position.set(x,y,z);item.rotation.set(rx,ry,0,'YXZ');item.scale.set(w,h,1);item.updateMatrix();
   sheets.get(map).push([item.matrix.clone(),new T.Color(tint)]);
 }
 function flat(map,x,y,z,w,h){put(map,w,h,x,y,z,0,-Math.PI/2);}
 return {
   road(w,walk,tracks,depth,sea){
     for(let i=-12;i<=12;i++){
       flat(walk?sidewalk:asphalt,0,.006,i*6,w,6);
       for(const z of tracks)flat(ballast,i*6,-.032,z,6,3.51);
     }
     for(const s of [-1,1])for(let i=0;i<20;i++){
       flat(sidewalk,s*(w/2+1),.123,s*(depth/2+2)+s*i*4,1.9,4);
     }
     for(let x=-5;x<=5;x++)for(let z=sea?-1:-5;z<=5;z++)flat(garden,x*8,-.121,z*8,8,8);
   },
   leaf(x,y,z,w,h,angle,tint){put(foliage,w,h,x,y,z,angle,0,tint);},
   sign(i,x,y,z,w,side){put(shops[i],w,w*.205,x,y,z,side===1?Math.PI:0);},
   tiles(x,y,z,w,h,slope){put(roof,w,h,x,y,z,0,slope);},
   glow(x,y,z,w=2,h=w){if(day)put(flare,w,h,x,y,z,-.34);},
   light(x,z,y=.032){if(day)flat(pool,x,y,z,6.4,7.5);},
   finish(){
     for(const [map,rows] of sheets){
       map.userData.shared=true;const mat=map===flare?new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,fog:false,opacity:day===2?.95:.56,depthWrite:false,side:T.DoubleSide}):map===pool?new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,opacity:day===2?.51:.24,depthWrite:false}):
          new T.MeshLambertMaterial({map,side:map===foliage?T.DoubleSide:T.FrontSide,alphaTest:map===foliage?.42:0});
       if(day&&shops.includes(map)){mat.emissiveMap=map;mat.emissive.setHex(0xffd092);mat.emissiveIntensity=.96;}
       const mesh=new T.InstancedMesh(plane,mat,rows.length);
       rows.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint);});
       mesh.castShadow=map===foliage;mesh.receiveShadow=map!==pool&&map!==flare;
       Troot.add(mesh);
     }
   }
 };
}
