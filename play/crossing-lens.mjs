import * as T from 'three';

// Small procedural maps stay in this page. No additional image downloads.
export function paint(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');
 let seed=359;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 draw(ctx,rng);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}
export function radial(ctx,x,y,r,colors){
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
const warmFace=new T.MeshBasicMaterial({map:glass[1],color:0xb37159});
const cylinder=new T.CylinderGeometry(1.004,1.004,1,40,1,true);
const surround=[false,true].map(on=>new T.MeshBasicMaterial({map:paint(320,80,c=>{
 const sheen=c.createLinearGradient(0,0,0,80);
 sheen.addColorStop(0,on?'#aa1011':'#420e15');sheen.addColorStop(.46,on?'#ff3f20':'#741d25');sheen.addColorStop(1,on?'#af0d0c':'#240912');
 c.fillStyle=sheen;c.fillRect(0,0,320,80);
 c.fillStyle=on?'#fff1ac':'#ff937348';
 for(let y=5;y<80;y+=10)for(let x=5;x<320;x+=10){
  c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill();
 }
})}));
const glow=new T.SpriteMaterial({opacity:.72,map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const rim=new T.MeshStandardMaterial({color:0x909caa,roughness:.28,metalness:.45});
const boltShape=new T.CylinderGeometry(.019,.019,.022,6).rotateX(Math.PI/2);
const lensRing=new T.TorusGeometry(1,.035,5,36);
const plate=new T.PlaneGeometry();
const stencil=paint(192,88,c=>{
 c.fillStyle='#f9f3d9';c.fillRect(0,0,192,88);c.fillStyle='#283541';c.fillRect(5,6,182,76);
 c.textAlign='center';c.fillStyle='#fff7d6';c.font='bold 31px sans-serif';c.fillText('ふみきり',96,38);
 c.font='bold 31px sans-serif';c.fillText('とまれ',96,74);
});
const badge=new T.MeshLambertMaterial({map:stencil});
export function detailGate(gate,config){
 const parts=[],lights=[];
 gate.group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}if(o.name)parts.push(o);});
 // Fittings are instanced in gate space, including on rotated roads and the summit.
 gate.group.updateWorldMatrix(true,true);
 const inverse=gate.group.matrixWorld.clone().invert();
 const fittings=[];
 function pin(obj,x,y,z){fittings.push(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld).multiply(new T.Matrix4().makeTranslation(x,y,z)));}
 for(const obj of parts){
   if(obj.name==='red-lens'){
     if(config.lamp===4){
       const panel=new T.Mesh(cylinder,surround[0]);panel.position.copy(obj.position);panel.scale.copy(obj.scale);
       const bloom=new T.Sprite(glow);bloom.position.copy(panel.position);
       obj.parent.add(panel,bloom);
       lights.push({panel,bloom,obj,r:obj.scale.x,surrounding:true});
       continue;
     }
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
     lights.push({panel,bloom,obj,r,normal:new T.Vector3(0,0,1).transformDirection(obj.matrixWorld),center:new T.Vector3().setFromMatrixPosition(obj.matrixWorld)});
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
 const eye=new T.Vector3();
 const dispose=gate.dispose;
 gate.dispose=()=>{bolts.dispose();for(const l of lights)if(l.panel.geometry!==plate&&l.panel.geometry!==cylinder)l.panel.geometry.dispose();dispose();};
 gate.illuminate=(day,camera)=>{
   const scale=[4.4,5.25,6.8][day];
   for(const {panel,bloom,obj,r,normal,center,surrounding} of lights){
     const lit=obj.userData.active;
     const soft=lit&&obj.material.emissiveIntensity<1;
     panel.material=surrounding?surround[+lit]:soft?warmFace:face[+lit];
     bloom.visible=lit&&!soft&&(surrounding||eye.subVectors(camera.position,center).dot(normal)>0);
     bloom.scale.setScalar(r*scale);
   }
 };
}
