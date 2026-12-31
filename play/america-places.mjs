import * as T from './vendor/three.module.js';
import {board} from './america-detail.mjs';
const {sin,cos,PI}=Math;
const pearl='#f2eee0',steel='#496278',trim='#c2d1d2',glass='#27566b',gold='#f6bf56';

export function terminal(site,x,z,east){
 const {root,box,light,part,tube,people,vehicle}=site;
 const accent=east?'#1e627d':'#b34a34',lane=east?'E':'W';
 const b=(u,y,v,...args)=>box(x+u,y,z+v,...args);
 const glow=(u,y,v,...args)=>light(x+u,y,z+v,...args);
 const post=(u,y,v,...args)=>part(tube,x+u,y,z+v,...args);
 const label=(t,u,y,v,w,h,yaw=0,bg=accent,ink)=>board(root,t,x+u,y,z+v,w,h,yaw,bg,ink);
 b(0,8.02,-32,153,.29,23,'#919ea2');
 // Upper level has a through view from the waiting room down to the apron.
 b(0,10.87,-34,65,5.54,15,glass);
 b(0,13.69,-34,66,.42,16.5,pearl);b(0,13.96,-34,65,.12,15.8,'#cdb99d');
 b(0,16.52,-41.63,65,5.16,.3,'#dbd5c8');
 for(let j=-32;j<=32;j+=4){
  b(j,13.68,-26.34,.2,11.4,.34,trim);
  b(j,16.65,-41.28,.2,5.5,.28,steel);
  b(j,19.27,-34,.23,.38,16.3,steel);
  for(let k=0;k<3;k++)b(j+.23+k*1.18,11.1,-26.445,.08,4.3,.13,'#7893a1');
 }
 const panel=new T.Mesh(new T.BoxGeometry(64.4,5.29,.07),new T.MeshStandardMaterial({transparent:true,opacity:.16,color:0x79cdf6,roughness:.14,depthWrite:false}));
 panel.position.set(x,16.62,z-26.47);root.add(panel);
 for(let u of [-32.35,32.35]){
  let m=panel.clone();m.rotation.y=PI/2;m.scale.x=.234;m.position.set(x+u,16.62,z-34);root.add(m);
  for(let v=-41;v<-25;v+=3)b(u,16.57,v,.2,5.3,.19,steel);
 }
 for(let y of [9,12.9,14.1,15.08,18.92])b(0,y,-26.25,65,.13,.18,trim);
 for(let j=-8;j<=8;j++){
  const h=19.25+1.5*cos(j*PI/16);
  b(0,h,-34+j*1.12,68,.39,1.34,j%4===0?steel:pearl,0,.257*sin(j*PI/16));
  if(j%3===0)glow(0,19.02,-34+j*1.12,63,.085,.17,'#ffefcf');
 }
 for(let j=-15;j<=15;j++){
  b(j*2,19.66,-34,.14,1.15,14.8,trim);
 }
 b(0,19.49,-34,65,.19,14.3,pearl);
 for(let u of [-23,-8,8,23]){
  for(let k=0;k<3;k++)b(u-2+k*2,16.39,-41.37,1.82,4.65,.15,k%2?steel:accent);
  label('✈',u+1.98,16.93,-41.22,1.53,1.53,0,accent);
 }
 b(0,19.32,-24.81,68,.48,.43,accent);
 label((east?'東':'西')+'海岸空港     '+(east?'ATLANTIC':'PACIFIC')+'   /   '+lane,0,19.86,-24.54,28,2.38);
 for(const u of [-23,-8,8,23]){
  const gate=lane+(1+[-23,-8,8,23].indexOf(u));
  // Check-in, suspended boarding signs and vented seat backs.
  b(u,14.6,-38,4.15,1.18,1.15,accent);b(u,15.24,-38,4.39,.125,1.36,pearl);
  b(u-.91,15.54,-37.92,.94,.57,.092,steel);
  b(u,17.98,-37.7,5.43,1.16,.19,steel);
  for(let q of [-1,1])b(u+q*2,18.86,-37.7,.052,.69,.052,steel);
  label(gate+'   搭乗口  →',u,17.98,-37.59,5.35,1.04,0,'#123445','#ffe19b');
  label('↖  '+gate,u,17.98,-37.81,5.35,1.04,PI);
  for(let k=-2;k<=2;k++){
   b(u+k,14.53,-31,.93,.17,.74,accent);b(u+k,14.97,-31.31,.93,.87,.17,accent,-.12);
   b(u+k,14.26,-31,.12,.5,.39,steel);b(u+k+.48,14.7,-31.03,.064,.12,.57,steel);
  }
  people.add(x+u,14.02,z-39,0,3);people.add(x+u+.4,14.02,z-36.58,PI,2);
  people.add(x+u+2.4,14.02,z-27.6,.07);people.add(x+u+1.7,14.02,z-27.8,.24,4,0,.72);
  people.add(x+u,14.02,z-33.4,PI/2,undefined,4.2);
  for(let side of [-1,1])post(u+side*2,11,-24.42,.29,5.9,.29,steel);
  b(u,13.87,-24.38,5.6,.21,4.04,trim);
  b(u,12,-24.45,5.1,2.32,3.72,'#637c8a');b(u,12.12,-22.54,4.86,1.49,.14,glass);
  label(gate,u,12.27,-22.45,2.56,1.18,0,'#26364b','#ffc253');
 }
 for(let i=-30;i<=30;i+=2)b(i,14.025,-34,.017,.009,14.78,'#a58e76');
 for(let i=-41;i<=-27;i+=2)b(0,14.024,i,64,.009,.017,'#a58e76');
 for(let u of [-15,15]){
  post(u,14.46,-28.7,.8,.9,.8,pearl);
  for(let j=0;j<7;j++)part(site.ball,x+u+.25*cos(j),15.2,z-28.7+.25*sin(j),.35,1.16,.41,'#4f924d',j,0,.53);
 }
 label('↑  出発   DEPARTURES      ✈      手荷物  →',0,17.39,-41.43,10,1.12,0,steel);
 // Tapered control tower, access gallery and obstruction lights.
 for(const [y,w,h,col] of [[10,9,4,steel],[19,4.3,22,pearl],[26.9,6,1,accent],[28,10,1.1,steel],[30.2,8.9,3.5,glass],[32.3,10,.8,pearl],[33.1,5,1,steel],[35.3,.24,4,trim]])post(-43,y,-32,w,h,w,col);
 for(let j=0;j<12;j++)post(-43+4.4*cos(j*PI/6),30,-32+4.4*sin(j*PI/6),.18,4,.18,trim);
 glow(-43,37.54,-32,.48,.58,.48,'#ff503e');
 for(let j=0;j<5;j++){
  b(49+j*3,10,-34,2.89,3.6,8,'#f3e6ce');b(49+j*3,11.98,-34,3,.4,8.1,accent);
  b(49+j*3,9.75,-29.94,2.35,2.86,.19,glass);
 }
 for(let side of [-1,1]){
  b(0,8.48,side*6.43,144,.03,.18,pearl);
  for(let j=-68;j<70;j+=4)glow(j,8.24,side*9,.33,.08,.33,'#72cce9');
 }
 for(let j=-65;j<=65;j+=5)b(j,8.24,-15,3,.035,.16,gold);
 for(let i=0;i<4;i++){
  const u=36+i*2.7;
  b(u,8.68,-20,2.24,.41,1.26,steel);b(u,9.19,-20,2,.71,1.18,i%2?accent:gold);
  for(let k of [-1,1])post(u+k*.72,8.49,-20,.64,1.4,.64,'#233545',0,PI/2);
 }
 let bus;
 if(vehicle){bus=vehicle(2);root.add(bus);bus.rotation.y=PI/2}
 return t=>{if(bus){bus.position.set(x+59*Math.sin(t*.139),8.23,z-18);bus.rotation.y=PI/2*Math.tanh(9*cos(t*.139))}};
}

// Adapt the wide town wheel to the Las Vegas hillside. Coordinates stay local
// so the main game's wheel-ride interior and boarding logic can be used directly.
export function park({root,box:base,people}){
 const anchor=new T.Group();root.add(anchor);anchor.position.set(552,13,706);anchor.rotation.y=-.46;anchor.scale.setScalar(3);
 const lit=[],pools=[],stone=[],faces=[];
 const box=(...a)=>stone.push(a);
 function batch(list,geo,material){
  const mesh=new T.InstancedMesh(geo,material,list.length),dummy=new T.Object3D();
  list.forEach(([x,y,z,w,h,d,c,ry=0,rx=0,rz=0],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(c));
  });
  anchor.add(mesh);return mesh;
 }
  function wheel(x,z){
    const hub=13, radius=10;
    const rim=[],spokes=[],pods=[],panes=[];
    const paint=['#e15b40','#eeb13a','#189b94','#407baf'];
    box(x,.08,z,17,.62,7,'#c99466');
    box(x,.45,z,16,.2,6,'#f7db9a');
    for(const sign of [-1,1]){
      const u=x+sign*6;
      box(u,1.94,z+2.91,3.1,2.8,1.85,'#27767b');
      box(u,2.23,z+3.86,2.48,1.35,.1,'#174256');
      lit.push([u,2.29,z+3.93,2.24,1,.09,'#ffdb8d']);
      box(u,3.38,z+2.91,3.84,.28,2.54,'#d55742');
      for(const a of [-1,1])box(u+a*.52,2.3,z+4,.07,1.23,.09,'#346066');
      lit.push([u,3.25,z+4.2,3.6,.13,.14,'#ffeeb1']);
      pools.push([u,-.11,z+5,12,12,1,'#ffc764',0,-Math.PI/2]);
      for(let i=0;i<4;i++)box(x+sign*2.45,.23-i*.125,z+3.3+i*.44,4.7,.53-i*.125,.48,'#e2c598');
    }
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      lit.push([x+9.62*Math.cos(a),hub+9.62*Math.sin(a),z+1,.31,.31,.31,i%2?'#fff0a5':'#ff907b']);
    }
    for(const side of [-1,1]){
      const depth=z+side*1.65;
      for(const a of [-1,1])stone.push([x+3*a,6.78,depth,.66,14,.55,'#297374',0,0,a*.448]);
      rim.push([x,hub,z-1.31+side*.22,radius,radius,1,'#23818a']);
      rim.push([x,hub,z-1.31+side*.22,radius-.75,radius-.75,1,'#f38846']);
      faces.push([x,hub,z+side*1.87,1.6,.55,1.6,'#f7b341',0,Math.PI/2]);
      faces.push([x,hub,z+side*2.18,.89,.12,.89,'#fff6d7',0,Math.PI/2]);
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      spokes.push([x+5*Math.cos(a),hub+5*Math.sin(a),z,.16,10,.19,'#c38d55',0,0,a-Math.PI/2]);
      pods.push([x,hub,z,2.4,.93,1.88,paint[i%4]]);
      panes.push([x,hub,z,2.24,1.03,1.74,'#508999']);
    }
    batch(rim,new T.TorusGeometry(1,.014,5,48),new T.MeshBasicMaterial());
    const rods=batch(spokes,new T.BoxGeometry(),new T.MeshBasicMaterial());
    const cabins=batch(pods,new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.7}));
    const glass=batch(panes,new T.BoxGeometry(),new T.MeshBasicMaterial());
    const cap=batch(pods.map(r=>[x,hub,z,2.48,.25,1.98,r[6]]),new T.BoxGeometry(),new T.MeshBasicMaterial());
    const frames=batch(Array.from({length:24},()=>[x,hub,z,.11,1.12,1.84,'#ffefbe']),new T.BoxGeometry(),new T.MeshBasicMaterial());
    const obj=new T.Object3D();
    for(const m of [rods,cabins,glass,cap,frames])m.boundingSphere=new T.Sphere(new T.Vector3(x,hub,z),14);
    let time=0,riding=-1;// riding: 乗っているかご（外側の箱とスポークを隠す。中は wheel-ride.mjs が描く）
    anchor.userData.turnWheel=dt=>{
      time=(time+dt)%72;
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6+time*Math.PI/36,u=radius*Math.cos(a),v=radius*Math.sin(a);
        obj.rotation.z=a-Math.PI/2;obj.scale.set(.16,10,.19);if(i===riding)obj.scale.setScalar(0);
        obj.position.set(x+u/2,hub+v/2,z);obj.updateMatrix();rods.setMatrixAt(i,obj.matrix);
        obj.rotation.z=0;
        obj.position.set(x+u,hub+v-1.58,z);obj.scale.set(2.4,.93,1.88);obj.updateMatrix();cabins.setMatrixAt(i,obj.matrix);
        obj.position.y+=.98;obj.scale.set(2.24,1.03,1.74);obj.updateMatrix();glass.setMatrixAt(i,obj.matrix);
        obj.scale.set(.11,1.12,1.84);
        for(const j of [0,1]){obj.position.x=x+u+(j?1:-1)*1.04;obj.updateMatrix();frames.setMatrixAt(2*i+j,obj.matrix);}
        obj.position.x=x+u;obj.position.y+=.6;obj.scale.set(2.48,.25,1.98);obj.updateMatrix();cap.setMatrixAt(i,obj.matrix);
        if(i===riding){obj.scale.setScalar(0);obj.updateMatrix();for(const m of [cabins,glass,cap])m.setMatrixAt(i,obj.matrix);frames.setMatrixAt(2*i,obj.matrix);frames.setMatrixAt(2*i+1,obj.matrix);}
      }
      frames.instanceMatrix.needsUpdate=rods.instanceMatrix.needsUpdate=cabins.instanceMatrix.needsUpdate=glass.instanceMatrix.needsUpdate=cap.instanceMatrix.needsUpdate=true;
    };
    anchor.userData.turnWheel(0);
    // 観覧車に乗る（wheel-ride.mjs）ための位置。かごの床の中心と、今の角度を返す。
    anchor.userData.wheel={x,z,hub,radius,count:12,paint,
      ride(i){riding=i??-1;anchor.userData.turnWheel(0);},
      angle:i=>i*Math.PI/6+time*Math.PI/36,
      cabin:i=>{const a=i*Math.PI/6+time*Math.PI/36;return [x+radius*Math.cos(a),hub+radius*Math.sin(a)-1.58,z];}};
  }

 wheel(0,0);
 batch(stone,new T.BoxGeometry(),new T.MeshLambertMaterial());
 batch(lit,new T.BoxGeometry(),new T.MeshBasicMaterial());
 batch(faces,new T.CylinderGeometry(.5,.5,1,16),new T.MeshStandardMaterial());
 base(552,5.88,706,54,13.2,23,'#934931',-.46);
 for(let s of [-1,1]){
  board(anchor,'TICKETS',6*s,3.02,3.91,2.45,.42,0,'#154e58');
  for(let i=0;i<5;i++)people.add(552+s*(10+i*1.2)*cos(.46)-5*sin(.46),14.67,706+5*cos(.46)+s*(10+i*1.2)*sin(.46),PI-.46,i);
 }
 return anchor;
}

// x, deck level, z, destination, type, viewing point and target in local axes
export const landmarks={
 1:[164,9,449,'湾岸の桟橋','pier',[8,3,8],[-24,15,-48]],
 2:[639,123,234,'雪山ロッジ','snow',[-9,2,8],[2,4,-4]],
 3:[808,8,513,'牧場の風車','farm',[18,4,18],[-5,5,-4]],
 4:[1248,5,370,'湖の灯台','beacon',[15,4.6,13],[-3,8,-6]],
 5:[1490,11,706,'女神の港','statue',[11,20,52],[0,27,-20]],
 7:[247,9,784,'映画村の広場','studio',[-9,2.3,8],[1,3,-4]],
 9:[685,43,883,'峡谷展望デッキ','canyon',[3,3,6],[26,2,-4]],
 11:[1384,7,1210,'湿地の観察小屋','marsh',[-1,1.9,4],[5,1.42,-3]]
};
export function sights({root,box,beam,part,light,tube,ball,people}){
 for(const [x,y,z,name,kind] of Object.values(landmarks)){
  const wood='#a86941',red='#ae402a',rail='#593933',green='#226862',snow=kind==='snow';
  const at=(u,h,v)=>[x+u,y+h,z+v];
  const b=(u,h,v,...r)=>box(...at(u,h,v),...r),p=(u,h,v,...r)=>part(tube,...at(u,h,v),...r);
  const sign=(t,u,h,v,w,d,bg)=>board(root,t,...at(u,h,v),w,d,0,bg);
  b(0,-.53,0,30,.86,21,rail);
  for(let u=-14.75;u<15;u+=.5)b(u,-.061,0,.482,.12,21,Math.round(u*2)%3?wood:'#b77d54');
  for(let s of [-1,1]){
   for(let u=-14;u<=14;u+=4){
    b(u,-y*.5-5,s*9.9,.7,y+10,.7,rail);
    b(u,.56,s*9.9,.113,1.13,.113,steel);
   }
   for(let h of [.55,1.12]){
    b(0,h,9.9*s,29,.09,.11,pearl);b(s*14.35,h,0,.11,.1,19.9,pearl);
   }
   for(let v of [-9,8]){
    p(13*s,1.75,v,.12,3.5,.12,steel);light(...at(13*s,3.69,v),.48,.71,.48,'#ffe4a4');
    b(13*s,4.1,v,.63,.12,.63,steel);
   }
   b(s*10,.53,5,3,.16,.72,wood);b(s*10,.94,5.32,3,.72,.13,wood);
   for(let d of [-1,1])b(s*10+d,.24,5,.24,.48,.48,steel);
  }
  if(kind!=='marsh'){
   people.add(...at(0,0,3.4),PI/2,6,6.5);
   people.add(...at(4,0,kind==='studio'?2:1),PI,1);
   people.add(...at(5,0,kind==='studio'?2.3:1.4),PI,3,0,.74);
  }else{people.add(...at(7,0,2),PI,5);people.add(...at(7.8,0,2.2),PI,6,0,.73)}
  if(kind==='statue'||kind==='pier'||kind==='canyon'){
   for(let u of [-8,0,8]){
    p(u,.63,-7,.17,1.25,.17,steel);p(u,1.17,-7,.34,.36,.34,trim);
    p(u,1.49,-7,.47,.94,.47,green,0,PI/2+.18);
    p(u,1.56,-7.47,.62,.14,.62,steel,0,PI/2+.18);
    people.add(...at(u+.41,0,-6.29),PI);
   }
   b(-7,1.24,-3,5.3,2.47,.32,rail);sign(name,-7,1.58,-2.822,5.08,.86,green);
   sign('←   VIEW POINT    01',-7,.79,-2.822,5.08,.54,rail);
   if(kind==='pier')for(let j=0;j<11;j++)b(-15-j*1.3,.3*j,-3,1.42,.43,4,wood);
  }else if(kind==='beacon'){
   for(let i=0;i<5;i++)p(-4,1.55+i*3.1,-4,6-.46*i,3.1,6-.46*i,i%2?red:pearl);
   p(-4,15.63,-4,5.6,.41,5.6,steel);p(-4,17,-4,3.19,2.48,3.19,glass);
   light(...at(-4,17,-2.4),1.52,1.53,.22,'#fff9b9');
   p(-4,18.36,-4,4.36,.33,4.36,red);p(-4,19,-4,.16,1.32,.16,steel);
   b(-4,1.39,-1,1.76,2.8,.29,green);
  }else if(kind==='marsh'){
   for(let s of [-1,1]){
    for(let u=-12;u<=12;u+=4)p(u,2.81,s*6,.19,5.62,.19,wood);
    b(0,6.52,s*3.55,27,.34,7.6,green,0,.28*s);
    b(0,1.02,s*6,24,.22,.19,wood);
   }
   sign(name,0,4.81,-5.8,9.43,1.24,green);
   for(let i=0;i<36;i++){
    let u=-15+i*.88,v=-12-1.6*sin(i);
    p(u,-3.8,v,.12,9.6+sin(i),.12,'#829b39');
    p(u,.91+.5*sin(i),v,.24,.61,.24,wood);
   }
   for(let i=0;i<5;i++){
    const u=3.2+i*1.63,v=-3+sin(i*3);
    for(let s of [-1,1])p(u+s*.135,.58,v,.046,1.16,.046,'#b97054');
    part(ball,...at(u,1.23,v),1.15,.63,.62,'#f49789');
    p(u+.4,1.66,v,.139,1.06,.14,'#fbac96');
    part(ball,...at(u+.44,2.19,v),.36,.36,.32,'#ffb6a4');
    part(ball,...at(u+.59,2.11,v+.04),.35,.12,.16,steel);
    part(ball,...at(u+.48,2.23,v+.13),.07,.07,.07,steel);
   }
  }else{
   for(let j of [-1,0,1]){
    const u=j*8.45,h=j===0?7:5.2,col=kind==='studio'?[green,red,'#ac7949'][j+1]:kind==='farm'?red:wood;
    b(u,h/2,-5,8.32,h,7.45,col);
    for(let v=.15;v<h;v+=.48)b(u,v,-1.25,8.31,.037,.11,rail);
    for(let s of [-1,1]){
     b(u+s*2.18,h+.99,-5,5.03,.37,8.64,snow?'#f5ffff':steel,0,0,-s*.49);
     b(u+s*2.67,2.36,-1.16,2.23,2.5,.16,pearl);
     b(u+s*2.67,2.36,-1.06,2,2.31,.11,glass);
     b(u+s*2.67,2.36,-.99,.1,2.38,.1,pearl);b(u+s*2.67,2.36,-.98,2.1,.11,.11,pearl);
     b(u+s*3.85,2.04,-.34,.2,4.09,.22,pearl);
    }
    for(let i=0;i<11;i++)b(u,h+i*.197,-5,8.17-i*.74,.23,7.45,col);
    b(u,1.77,-1.1,1.78,3.51,.34,rail);b(u,2.36,-.9,1.44,1.72,.14,glass);
    b(u,4.21,-.56,8.41,.23,2.43,j===0?green:pearl,0,.14);
    sign(j===0?name:kind==='studio'?(j<0?'CINEMA':'STUDIO  3'):j<0?'CAFE':'GIFT SHOP',u,j===0?5.6:4.83,-1.01,7.41,j===0?1.56:1.08,rail);
    if(snow){
     p(u+2,8,-6,1.08,6,1.08,rail);p(u+2,11,-6,1.3,.4,1.3,pearl);
     for(let l=0;l<7;l++)part(ball,...at(u+l-3,4.42,.5),1.95,.49,1.18,'#f7fbff');
     for(let side of [-1,1])b(u+side*.3+2,1.67,.6,.19,3.36,.12,side>0?red:green,0,0,side*.26);
    }
    if(kind==='studio')for(let r=-5;r<=5;r++)light(...at(u+r*.66,4.18,.69),.18,.18,.19,'#ffdc69');
   }
   if(kind==='studio'){
    const u=-3,v=2;
    for(let i=0;i<3;i++)beam(at(u,1.83,v),at(u+cos(i*2.094)*.84,0,v+sin(i*2.094)*.84),.092,.092,steel);
    b(u,2.3,v,1.61,.87,.67,steel);
    for(let s of [-1,1]){
     p(u+s*.44,3.04,v,.86,.42,.86,rail,0,PI/2);
     p(u+s*.44,3.04,v+.23,.67,.09,.67,trim,0,PI/2);
     p(u+s*.44,3.04,v+.3,.17,.1,.17,steel,0,PI/2);
    }
    p(u+.98,2.38,v,.42,.7,.42,steel,0,0,PI/2);
    b(5,1.21,1,3.15,2.4,.15,steel);sign('SCENE  07',5,1.24,1.09,2.96,.82,steel);
    for(let k=0;k<10;k++)b(3.66+k*.3,2.16,1.11,.22,.39,.1,k%2?pearl:steel,0,0,-.4);
   }
   if(kind==='farm'){
    for(let a=0;a<3;a++)for(let j=0;j<3-a;j++)p(-6+j*2.05+a,1+1.71*a,4,2,2.19,2,'#e1ad59',0,PI/2);
    for(let u=-13;u<14;u+=2)b(u,.77,7.3,.19,1.54,.16,pearl);
    for(let h of [.41,1.23])b(0,h,7.3,26,.14,.11,pearl);
    p(-10,7,1,.54,14,.54,steel);
    const rot=new T.Group();rot.position.set(...at(-10,14,1));root.add(rot);root.userData.mill=rot;
    batchBlades(rot);
    p(-10,14,1.15,.98,.28,.98,red,0,PI/2);
   }
  }
 }
}

function batchBlades(root){
 const m=new T.InstancedMesh(new T.BoxGeometry(4.8,.55,.1),new T.MeshLambertMaterial({color:pearl}),12),d=new T.Object3D();
 for(let i=0;i<12;i++){
  let a=i*PI/6;d.position.set(2.55*cos(a),2.55*sin(a),0);d.rotation.z=a;d.updateMatrix();m.setMatrixAt(i,d.matrix);
 }
 root.add(m);
}
