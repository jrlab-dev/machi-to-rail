import {entries} from './island-entry.mjs?v=heli-slide-1';
import {airlinerPose,offshoreFlight} from './island-air-traffic.mjs?v=island-air-1';
import {createHelicopter} from './island-helicopter.mjs?v=heli-slide-1';
import * as T from 'three';
import {buildAirportLounge} from './island-airport-lounge.mjs?v=heli-slide-1';

import {createAirlinerFactory} from './island-airliner.mjs';

export function createAirport(root,box,round,resources){
  // A reclaimed island with chamfered breakwaters and flat operational surfaces.
  const shape=new T.Shape();
  const coast=[[785,-93],[820,-168],[870,-190],[1448,-190],[1510,-147],[1510,46],[1465,99],[1390,110],[840,110],[785,72]];
  coast.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  const land=new T.ExtrudeGeometry(shape,{depth:3.5,bevelEnabled:false});land.rotateX(-Math.PI/2);
  const grass=new T.MeshStandardMaterial({color:'#91a779'}),island=new T.Mesh(land,grass);island.position.y=-2.2;root.add(island);resources.push(land,grass);
  for(let i=0;i<coast.length;i++){
    const [x,z]=coast[i],[u,v]=coast[(i+1)%coast.length];
    box((x+u)/2,-.22,(z+v)/2,Math.hypot(x-u,z-v),3.35,2.5,'#acb4a4',Math.atan2(z-v,u-x));
  }
  const runwayZ=-125;
  box(1150,1.36,runwayZ,604,.12,35,'#46545b');
  box(1150,1.38,-69,598,.13,12,'#738185');
  box(1158,1.38,-23,236,.13,79,'#a5a79e');
  for(const x of [875,1418]){
    box(x,1.39,-97,13,.13,56,'#768286');box(x,1.49,-97,.35,.035,56,'#ebca67');
  }
  box(1150,1.49,-69,551,.035,.35,'#ebca67');
  for(const side of [-1,1]){
    box(1150,1.45,runwayZ+side*16.7,599,.045,.38,'#f1efdb');
    for(let x=855;x<1450;x+=20)round(x,1.57,runwayZ+side*18,.48,.19,.48,'#e6edc6');
    for(const x of [861,1439])for(let j=1;j<=4;j++)box(x,1.46,runwayZ+side*(2+j*2.8),14,.06,1.4,'#eeeadd');
    for(const x of [928,1372])box(x,1.46,runwayZ+side*8.4,16,.05,3.2,'#f1efdf');
  }
  for(let x=906;x<=1396;x+=23)box(x,1.46,runwayZ,10,.05,.64,'#f1efdf');
  function sign(text,x,h,z,width,height,color,rotationX=0,rotationZ=0){
    const c=document.createElement('canvas');c.width=768;c.height=128;
    const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.font='bold 84px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,68,740);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),g=new T.PlaneGeometry(width,height),mesh=new T.Mesh(g,m);
    mesh.position.set(x,h,z);mesh.rotation.set(rotationX,0,rotationZ);root.add(mesh);resources.push(tex,m,g);
  }
  sign('09',884,1.49,runwayZ,39,12,'#f4f0dd',-Math.PI/2,-Math.PI/2);
  sign('27',1416,1.49,runwayZ,39,12,'#f4f0dd',-Math.PI/2,Math.PI/2);
  // Landside terminal with a glazed front and a ribbed, arched departure hall.
  box(1220,7.9,22,93,13.2,24,'#487385');
  for(let x=1174;x<=1267;x+=4.2)box(x,8.1,22,.35,13.4,24.3,'#cad7d4');
  for(const h of [4.7,9.0])box(1220,h,22,94,.32,24.6,'#c0d2cf');
  for(let j=0;j<15;j++){
    const dz=(j-7)*1.85;
    box(1220,14.75+2.15*Math.cos(dz/14*Math.PI/2),22+dz,97,.55,2.08,j%3===0?'#689097':'#cbdad5');
  }
  box(1220,12.1,34.4,75,3.9,.24,'#244953');sign('未来島空港　 YUME AIRPORT',1220,12.15,34.56,72,3.65,'#fff5d7');
  // Level boarding link from the platform to the departure hall.
  box(1176,12.79,44,4,.4,21,'#a1b2af');
  box(1176,16.35,44,4.45,.4,21,'#cddad1');
  for(const x of [1174,1178])for(let z=35;z<53;z+=3)box(x,14.48,z,.16,3.51,.17,'#6e8686');
  // Airside gate pier, passenger bridges and three occupied stands.
  box(1167,5.9,5,148,8.8,11,'#738e98');box(1167,10.62,5,151,.7,12.5,'#d6ded3');
  for(const x of [1100,1116,1132,1148,1164,1180,1196,1212,1228]){
    box(x,7.75,10.56,14.25,2.85,.08,'#547c88');
    for(const dx of [-4.7,0,4.7])box(x+dx,7.75,10.63,.12,2.9,.12,'#c1cdc7');
  }
  const makePlane=createAirlinerFactory(resources);
  function aircraft(x,z,yaw){
    const mesh=makePlane();mesh.position.set(x,1.47,z);mesh.rotation.y=yaw;root.add(mesh);return mesh;
  }
  // An open apron beside the pier keeps one aircraft in view from the train.
  box(1070,1.4,-1,57,.13,62,'#aaa99d');
  box(1075,2.43,9,58,2.03,48,'#a3a69d');
  const {origin:[gx,gy,gz],yaw,scale}=entries.plane;
  const gatePlane=aircraft(gx,gz,yaw);
  gatePlane.name='未来島・搭乗口01の旅客機';gatePlane.position.y=gy;gatePlane.scale.setScalar(scale);
  // Soft contact shadows give the wheels and skids a clear place on the pavement.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
  const shadowCtx=shadowCanvas.getContext('2d');
  const shade=shadowCtx.createRadialGradient(64,64,1,64,64,64);
  shade.addColorStop(0,'rgba(23,39,43,.72)');shade.addColorStop(.50,'rgba(23,39,43,.36)');shade.addColorStop(1,'rgba(23,39,43,0)');
  shadowCtx.fillStyle=shade;shadowCtx.fillRect(0,0,128,128);
  const shadowMap=new T.CanvasTexture(shadowCanvas);shadowMap.colorSpace=T.SRGBColorSpace;
  const shadowMaterial=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false});
  const shadowGeo=new T.PlaneGeometry();resources.push(shadowMap,shadowMaterial,shadowGeo);
  function shadow(x,y,z,w,d,yaw){
    const m=new T.Mesh(shadowGeo,shadowMaterial);m.position.set(x,y,z);
    m.rotation.set(-Math.PI/2,yaw,0,'YXZ');m.scale.set(w,d,1);root.add(m);return m;
  }
  shadow(1080,3.466,12.5,49,12,-.70);
  shadow(1076.4,3.468,10.3,14,38,-.70);
  for(const [x,z] of [[9.8,0],[-1.9,1.46],[-1.9,-1.46]]){
    const point=gatePlane.localToWorld(new T.Vector3(x,0,z));
    shadow(point.x,3.471,point.z,3.65,2.5,-.70);
  }
  for(let x=1049;x<=1100;x+=7.5)box(x,3.451,9,.043,.008,47,'#909a95');
  for(let z=-12;z<32;z+=7.5)box(1075,3.452,z,56,.008,.043,'#909a95');
  for(const z of [29,30.2])box(1068,3.456,z,32,.008,.16,'#e1dbbd');
  for(let x=1054;x<1084;x+=3.8)box(x,3.457,29.6,.16,.008,1.2,'#e1dbbd');
  const padShadow=shadow(1111,7.165,27,13,5.5,0);
  for(const z of [-17,-24]){
    box(1083,3.05,z,9.6,2.85,2.7,'#e6e7d4');box(1083,3.62,z,9.15,.98,2.78,'#375864');
    for(const dx of [-3,3])round(1083+dx,1.74,z,1,.54,2.8,'#485258');
  }
  for(let j=0;j<18;j++)box(1043+j*2.9,1.51,36,1.45,.045,.22,'#ebe8d5');
  for(const x of [1110,1161,1212]){
    aircraft(x,-28,-Math.PI/2);
    box(x+2.35,5.15,-8,2.9,2.7,17,'#c5d1cc');
    round(x+2.35,2.62,-14,.7,2.5,.7,'#728581');
    box(x,1.49,-53,.32,.04,25,'#e9c963');
    box(x-13,2.12,-13,3.5,1.3,1.6,'#e4b854');
  }
  // Control tower, maintenance hangars and apron floodlights.
  round(1034,17,-2,4.8,31.6,4.8,'#d7d9c9');round(1034,32.8,-2,11,1.2,11,'#64808b');
  round(1034,35.65,-2,9.6,4.7,9.6,'#30596c');round(1034,38.4,-2,12,.85,12,'#dce3d5');round(1034,41,-2,.3,5,.3,'#a6b4b0');
  for(const x of [1341,1391]){box(x,7.4,-18,41,12,34,'#b4c3c3');box(x,13.9,-18,43,.8,36,'#dae1d8');box(x,6.3,-35.2,32,9.6,.35,'#71848b');}
  for(const x of [1070,1137,1190,1260]){round(x,9,-4,.32,15.5,.32,'#879394');box(x,16.9,-4,3.3,.85,.65,'#e4dfc8');}
  buildAirportLounge(root,box,round,resources);
  const helicopters=createHelicopter(root,box,round,resources);
  const flyer=aircraft(1130,runwayZ,0);flyer.name='未来島・運航旅客機';
  const offshore=aircraft(0,0,0);offshore.name='未来島・沖合旅客便';
  // A landside shuttle loops in front of the terminal, beneath the elevated link.
  box(1180,1.36,43,192,.12,9,'#828889');
  const shuttleGeo=new T.BoxGeometry(),shuttleMat=new T.MeshStandardMaterial();
  const shuttle=new T.InstancedMesh(shuttleGeo,shuttleMat,8),part=new T.Object3D();
  const blocks=[[0,1.25,0,7.8,1.5,2.3,'#f2ecdb'],[0,2.43,0,7.45,1.12,2.18,'#234a62'],[0,3.09,0,7.87,.23,2.4,'#e7ad4c'],[0,1.15,0,7.86,.28,2.34,'#147573'],[3.93,1.30,0,.06,.19,1.91,'#fff4c7']];
  for(const x of [-2.55,2.55])blocks.push([x,.49,0,.85,.82,2.36,'#374149']);
  blocks.push([2.08,2.44,0,.16,1.16,2.24,'#f3dfac']);
  blocks.forEach(([x,y,z,w,h,d,color],i)=>{part.position.set(x,y,z);part.scale.set(w,h,d);part.updateMatrix();shuttle.setMatrixAt(i,part.matrix);shuttle.setColorAt(i,new T.Color(color));});
  shuttle.name='未来島・空港連絡車';root.add(shuttle);resources.push(shuttle,shuttleGeo,shuttleMat);
  const emitters=[...helicopters.aircraft.map(c=>({kind:'heli',position:c.position})),{kind:'jet',position:flyer.position,level:0},
    {kind:'jet',position:offshore.position},{kind:'car',position:shuttle.position}];
  function update(time,body,oppositeBody,flightPose,heliPose,surface=0,hideBoardedHeli=false){
    helicopters.update(time,body,oppositeBody,heliPose,hideBoardedHeli);
    const cabin=helicopters.aircraft[0];
    padShadow.visible=cabin.visible&&cabin.position.y<10.55&&Math.abs(cabin.position.x-1111)<12&&Math.abs(cabin.position.z-27)<12;
    if(padShadow.visible){
      padShadow.position.x=cabin.position.x;padShadow.position.z=cabin.position.z;padShadow.rotation.y=cabin.rotation.y;
    }
    const pose=flightPose??airlinerPose(time);
    flyer.visible=pose.scale>0;
    flyer.userData.animate(time,pose.y-surface);
    flyer.position.set(pose.x,pose.y,pose.z);flyer.scale.setScalar(pose.scale);
    flyer.rotation.set(pose.bank??0,pose.yaw,pose.pitch,'YZX');
    emitters[3].level=pose.scale*(pose.y>1.6?1:(time%184>=108?.45:0));
    const flight=offshoreFlight(time);offshore.position.set(flight.x,flight.y,flight.z);offshore.rotation.y=flight.yaw;offshore.userData.animate(time,flight.y);
    const lane=168,radius=2.7,arc=Math.PI*radius,d=((time*5)%(2*lane+2*arc)+2*lane+2*arc)%(2*lane+2*arc);
    let x,z,heading;
    if(d<lane){x=1096+d;z=43+radius;heading=0;}
    else if(d<lane+arc){heading=(d-lane)/radius;x=1264+radius*Math.sin(heading);z=43+radius*Math.cos(heading);}
    else if(d<2*lane+arc){x=1264-(d-lane-arc);z=43-radius;heading=Math.PI;}
    else{heading=Math.PI+(d-2*lane-arc)/radius;x=1096+radius*Math.sin(heading);z=43+radius*Math.cos(heading);}
    shuttle.position.set(x,1.44,z);shuttle.rotation.y=heading;
  }
  return {update,emitters,get deckAircraft(){return [flyer,helicopters.aircraft[0]];}};
}
