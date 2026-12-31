import * as T from './vendor/three.module.js';
import {kit,board} from './america-detail.mjs';
const {PI,sin,cos}=Math, green='#61b49e',shade='#337d73',edge='#86ccb0',deep='#255e58',skin='#7abda4';
const V=(...a)=>new T.Vector3(...a);
export function liberty(root){
 const {put,box:b,cyl:c,oval:o,finish}=kit();
 // Elliptical cross sections. Vary the radius of the cloth around each ring.
 function loft(rings,color,fold=0,count=32,lit=false){
  const pos=[],indices=[];
  rings.forEach(([y,w,d,x=0,z=0,strength=1],i)=>{
   for(let j=0;j<count;j++){
    const a=j*2*PI/count,t=a+.023*y,r=1+fold*strength*(.54*sin(13*t)+.32*cos(19*t+.6)+.18*cos(7*a-y*.28));
    pos.push(x+sin(a)*w*r,y,z+cos(a)*d*r);
    if(i){const k=(i-1)*count+j,l=(i-1)*count+(j+1)%count;indices.push(k,l,k+count,l,l+count,k+count)}
   }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
  put(g,0,0,0,color,0,0,0,lit);
 }
 function cord(points,r,color=green){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  put(new T.TubeGeometry(path,points.length*3,r,7,false),0,0,0,color);
 }
 function taper(a,z,r0,r1,color,n=12){
  const start=V(...a),dir=V(...z).sub(start),p=start.addScaledVector(dir,.5);
  const g=new T.CylinderGeometry(r1,r0,dir.length(),n);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  put(g,...p.toArray(),color);
 }
 // Head, curls, diadem and seven rays.
 loft([[48,2.4,1.86],[51,1.53,1.45],[54,1.46,1.48]],shade);
 loft([[51.8,.26,.51,0,1.12],[52.07,.81,.88,0,.99],[52.73,1.46,1.5,0,.48],[53.7,1.87,1.86,0,.26],[54.42,2.04,1.98,0,.13],[55.04,1.99,1.88,0,.13],[55.5,2.05,2.05,0,.11],[56.67,2.01,1.89],[57.8,1.39,1.4],[58,.02,.02]],skin);
 o(0,55.63,-.8,4.66,5.9,4.01,shade);
 for(const s of [-1,1]){
  o(s*.85,54.87,1.899,1.03,.296,.19,deep,0,s*.39);
  o(s*.85,54.82,1.942,.77,.166,.19,edge,0,s*.39);
  o(s*.85,54.86,2.018,.169,.179,.075,deep);
  cord([[s*.21,55.17,2.014],[s*.75,55.32,2.015],[s*1.16,55.31,1.875],[s*1.55,55.14,1.5]],.112,shade);
  o(s*.246,53.94,2.112,.375,.231,.35,shade);
  o(s*2,54.1,.08,.51,1.18,.68,skin);
  for(let n=0;n<5;n++){
   cord([[-s*.125,56.35+n*.208,1.91],[s*1.29,56.25+n*.19,1.7-n*.09],[s*(2.04+n*.08),55.1+n*.18,.67-n*.41],[s*1.94,53.14,-.59-n*.22],[s*1.11,51.13,-1.03]],.244,n%2?shade:green);
  }
 }
 loft([[53.82,.12,.15,0,2.11],[53.99,.32,.39,0,2.12],[55.32,.204,.16,0,2.035]],skin,0,12);
 cord([[-.56,53.315,1.98],[-.186,53.39,2.08],[0,53.35,2.081],[.186,53.39,2.08],[.56,53.315,1.98]],.074,shade);
 o(0,53.18,2.027,.91,.16,.18,skin);
 c(0,57.87,0,5.44,1.62,5.19,green);
 for(const y of [57.12,58.55])c(0,y,0,5.87,.217,5.54,edge);
 for(let j=0;j<25;j++){
  const a=j*2*PI/25;
  b(2.71*sin(a),57.86,2.58*cos(a),.366,.82,.142,deep,0,a);
 }
 for(let j=-3;j<=3;j++){
  const a=j*.447;
  taper([2.34*sin(a),58.31,1.23*cos(a)],[7.11*sin(a),58.35+5.58*cos(a),1.2*cos(a)],.514,.018,edge,7);
 }
 o(0,58.61,0,5.08,.79,4.98,green);
 // Pleated tunic, slung mantle, sleeves and feet.
 loft([[24.39,5.7,4.21],[24.83,6.06,4.56],[27,5.75,4.31],[32,5.26,4,.26],[36,4.42,3.71,.47],[40,3.7,2.82,.3,0,.65],[42,3.55,2.95,0,0,.48],[46,4.54,3.13,0,0,.43],[48.84,5.15,2.46,0,0,.24],[50.09,3.85,2.23],[51.23,1.38,1.42]],green,.137,96);
 // Generate the wrap as a continuous pleated sheet fitted to the torso.
 const sheet=new T.PlaneGeometry(1,1,44,36),pts=sheet.attributes.position;
 for(let row=0;row<=36;row++)for(let col=0;col<=44;col++){
  const t=col/44,u=row/36,a=(t-.5)*3.57;
  const high=50.25-5*sin(t*PI)+1.17*cos(t*PI),low=36.5+5.3*t-3.5*sin(t*PI);
  const h=high+(low-high)*u,depth=.86+.24*cos(u*PI*12+.8*sin(PI*t*2))+u*.12;
  const w=4.17+.93*cos(u*PI*2)+.49*u;
  pts.setXYZ(row*45+col,(w+depth*.5)*sin(a),h,(3.03+depth)*cos(a));
 }
 sheet.computeVertexNormals();put(sheet,0,0,0,'#6bb9a2');
 for(let k=0;k<2;k++){
  const path=[];
  for(let j=0;j<=44;j+=2)path.push(V().fromBufferAttribute(pts,k*36*45+j).toArray());
  cord(path,.14,edge);
 }
 for(const s of [-1,1])o(s*2.21,24.64,3.05,2.29,1.47,3.22,shade);
 loft([[42.07,.01,.01,-5.16],[42.3,1.25,1.6,-5.51],[45.81,2.17,2.71,-5.59],[50.73,2.62,2.55,-6.01],[54.67,2.22,2.13,-6.87],[55.2,1.36,1.42,-6.94]],green,.112,56);

 taper([-6.87,54,.02],[-7.55,60.77,.43],1.46,1.22,skin);
 taper([-7.55,60.37,.43],[-7.8,65.81,.62],1.22,.84,skin);
 o(-7.8,66.5,.58,2.52,3.24,2.49,skin);
 for(let n=0;n<4;n++)o(-7.81,65.76+n*.54,1.51,1.94,.585,.75,skin,0,0,.08);
 o(-6.89,66.38,1.31,.61,2.28,.76,green,0,0,-.35);
 loft([[35.21,.04,.04,4.57],[35.41,1.24,1.26,5.03],[40.38,2.36,2.52,5.19],[44.32,2.03,2.4,5.12],[48.7,1.58,1.69,4.52],[49.76,.52,1.01,4.1]],green,.16,48);
 taper([6.27,40.28,.5],[6.04,43.18,3.72],1.46,1.02,skin);
 b(5.28,44.74,3.4,4.58,7.25,1.11,deep,-.21,-.25,-.33);
 b(5.19,44.78,3.98,4.16,6.79,.127,green,-.21,-.25,-.33);
 for(let n=0;n<4;n++)o(5.51+n*.49,42.1+n*.054,4.81,.5,1.58,.72,skin,0,0,-.39);
 // Torch, observation gallery and flame.
 c(-7.8,68.35,.61,1.24,4.25,1.24,shade);
 taper([-7.8,68.52,.61],[-7.8,70.31,.61],.86,2.04,green);
 for(const [y,w,h,col] of [[68.62,2,.31,edge],[70.32,4.74,.38,shade],[71.49,4.61,.17,edge],[71,2.78,1.44,'#b98735']])c(-7.8,y,.61,w,h,w,col);
 for(let i=0;i<16;i++)c(-7.8+2.18*sin(i*PI/8),70.93,.61+2.18*cos(i*PI/8),.123,1.16,.123,edge);
 for(let i of [-1,0,1]){
  const x=-7.8+i*.69,h=i===0?5.36:3.59;
  loft([[71.64,.62,.75,x,.61],[72.82,.93,1.02,x+.31,.61],[71.64+h*.7,.55,.6,x-.51,.61],[71.64+h,.012,.012,x+i*.62-.1,.61]],i?'#ffac24':'#fff283',.2,18,true);
 }
 // Fort, granite pedestal, recessed windows and railings.
 const stone='#c3a584',limestone='#ecd1a3',brick='#997a61';
 c(0,2,0,34,6,34,brick);
 for(let i=0;i<11;i++){
  const a=i*PI*2/11;
  b(14.25*sin(a),2.55,14.25*cos(a),7.27,5.5,7.27,stone,0,a+PI/4);
  b(14.25*sin(a),5.34,14.25*cos(a),7.55,.38,7.55,limestone,0,a+PI/4);
 }
 c(0,5.58,0,32,.72,32,'#788467');
 for(const [y,w,h,col] of [[6.6,20,1.5,brick],[7.72,18,.83,limestone],[9,16.61,2,stone],[10.15,17,.42,limestone],[15,14.63,9.74,stone],[18.91,15.6,.63,brick],[19.58,16.54,.83,limestone],[20.73,14.49,1.58,brick],[22.31,13.42,2,stone],[23.54,14.25,.65,limestone],[24.1,14.83,.52,shade]])b(0,y,0,w,h,w,col);
 for(let side=0;side<4;side++){
  const a=side*PI/2;
  function wall(x,y,z,w,h,d,col,on=false){b(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a),w,h,d,col,0,a,0,on)}
  for(let row=0;row<7;row++)wall(0,10.74+row*1.11,7.326,14.51,.048,.055,brick);
  for(let x=-6;x<=6;x+=2){
   wall(x,15.07,7.38,1.24,4.47,.18,brick);
   wall(x,15.36,7.51,.81,3.4,.14,'#50493f');
   wall(x,14.52,7.6,.53,1.41,.11,'#ffcf79',true);
   wall(x,17.44,7.59,1.38,.31,.39,limestone);
   wall(x,12.72,7.61,1.48,.31,.45,limestone);
   wall(x,20.5,8.01,.105,1.28,.12,shade);
  }
  for(let h of [20.42,21.08])wall(0,h,8.03,16.15,.095,.12,shade);
  for(let x=-6;x<=6;x+=3)wall(x,22.51,6.75,.63,.94,.11,brick);
  wall(0,8.93,8.39,2,2,.23,'#59473b');
 }
 const group=finish();group.name='自由の女神';group.position.set(1490,0,686);
 root.add(group);
 const statue=group.children[0];statue.material=statue.material.clone();
 statue.material.roughness=.77;statue.material.metalness=.09;
 const plaque=new T.Group();plaque.position.set(5.19,44.78,3.98);plaque.rotation.set(-.21,-.25,-.33,'YXZ');group.add(plaque);
 for(const [i,t] of ['JULY  IV','MDCCLXXVI'].entries())board(plaque,t,0,1.63-i*.88,.091,3.54,.68,0,green,deep);
 const sprite=new T.Sprite(new T.SpriteMaterial({color:0xffba41,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 if(typeof document!=='undefined'){
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'white');g.addColorStop(.33,'#ffffff64');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);sprite.material.map=new T.CanvasTexture(cv);
  sprite.position.set(-7.8,74,1);group.add(sprite);
 }
 const flood={value:0};
 statue.material.onBeforeCompile=shader=>{
  shader.uniforms.harborNight=flood;
  shader.fragmentShader='uniform float harborNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec3 key=normalize(mat3(viewMatrix)*vec3(-.48,-.32,1.));
   float wash=.14+.97*max(dot(normal,key),0.);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.06,1.0,.81)*wash*harborNight;
  `);
 };
 statue.material.side=T.DoubleSide;
 return (time,camera,phase)=>{
  const close=!camera||camera.position.distanceToSquared(group.position)<540**2;
  plaque.visible=sprite.visible=close;
  flood.value=phase===2?.88:phase===1?.21:.035;
  sprite.material.opacity=phase===2?.92:.28;
  sprite.scale.setScalar(11+.5*sin(3*time)+.27*sin(7*time));
 };
}
