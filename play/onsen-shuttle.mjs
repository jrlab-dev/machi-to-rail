import * as T from 'three';
import {roadSample} from './mountain-road.mjs?v=drive-view-2';
import {center} from './san-kai-service.mjs';
import {beacon,chase,scenery} from './passage.mjs';
import {passagePose,startTransfer} from './transfer-ride.mjs';

const names={mountain:'温泉街','san-kai':'山海温泉港'};
const other=id=>id==='mountain'?'san-kai':'mountain';
export function roadPose(id,u,incoming){
 const d=70*u*u,side=incoming?-1:1;
 if(id==='mountain'){
  const [x,m,a,y,slope]=roadSample(38+d);
  return [x-1.65*side*Math.sin(a),y,-m-1.65*side*Math.cos(a),a+side*Math.PI/2,slope*side];
 }
 // Match the straight 100 m road sections alongside the port station.
 const m=18005-d,start=Math.floor(m/100)*100,dx=(center(start+100)-center(start))/100;
 return [center(start)+(m-start)*dx-24+side*1.32,-.145,-m,-Math.atan(dx)+(incoming?Math.PI:0),0];
}

function pass(scene,phase){
 const world=new T.Scene(),{add,finish}=scenery(world),dark=phase==='night';
 world.background=scene.background||new T.Color(dark?'#152338':phase==='sunset'?'#e4ae86':'#b1dbeb');
 world.fog=new T.Fog(scene.fog.color,63,172);
 const sky=new T.HemisphereLight(dark?'#b1cdff':'#fff7ef','#788a74',dark?.68:1.65);
 const sun=new T.DirectionalLight(phase==='sunset'?'#ffbb74':'#fff5e3',dark?.5:2.1);
 sun.position.set(-80,120,40);world.add(sky,sun);
 const strip=(...args)=>add('box',...args);
 strip(0,-.16,0,10,.3,560,'#555965');
 strip(0,-.18,0,9.1,.3,61,'#292f3a');
 strip(0,-2,0,10.7,3.5,560,'#938e85');
 for(let z=-238;z<=238;z+=8)strip(0,.005,z,.13,.015,4,'#f3cf85');
 for(const s of [-1,1]){
  strip(s*4.12,0,0,.13,.015,560,'#eee8d1');
  strip(s*4.93,.09,0,1.3,.22,560,'#959696');
  for(let z=-166;z<166;z+=4)strip(s*4.53,.58,z,.11,.94,.14,'#78848b');
  strip(s*4.53,.94,0,.16,.2,360,'#d1dbdb');
  strip(s*5.5,1.2,0,.55,3.2,64,'#777476');
  strip(s*5.19,1.73,0,.12,.38,64,'#d17b45');
  for(let z=-28;z<=28;z+=7){
   strip(s*3.38,6.23,z,.4,.21,3,'#ffdd92',-s*.72);
   strip(s*5.12,.86,z,.14,.3,.44,'#ffca6e');
  }
  for(const face of [-1,1]){
   const z=face*32;
   strip(s*9.1,4.65,z,7.8,10,2.5,'#9c9688');
   strip(s*5.62,1.37,z,1.12,2.76,3,'#d9d2bb');
   strip(s*5.09,1.27,z+face*1.52,.52,2.55,.15,'#ffad46');
   for(let j=0;j<4;j++)strip(s*5.09,.36+j*.6,z+face*1.62,.55,.28,.07,'#222b34',-.3*s);
   for(let j=0;j<4;j++)add('rock',s*(14+j*7),1,z-face*(5+j),16+j*4,26+j*7,28,'#58774e',.3*s,j);
  }
 }
 for(const face of [-1,1]){
  strip(0,9.2,face*32,26,3.3,2.48,'#9c9688');
  strip(0,10.87,face*32,26.5,.37,2.7,'#dad2b8');
  strip(0,9.25,face*33.3,3.4,.86,.12,'#235560');
 }
 for(let i=0;i<20;i++){
  const a=(i+.5)*Math.PI/20,x=Math.cos(a),y=Math.sin(a);
  strip(5.39*x,2.5+5.39*y,0,.35,.9,65,i%2?'#545866':'#484c57',a);
  for(const face of [-1,1]){
   strip(5.65*x,2.5+5.65*y,face*33,1.1,.95,1.5,i%2?'#d3cbb9':'#b5ad9e',a);
   strip(6.7*x,2.5+6.7*y,face*32,1.7,1.2,2.5,'#948d7f',a);
  }
 }
 add('rock',0,17,0,66,17,72,'#57744b');
 for(let i=0;i<19;i++){
  const s=i%2?1:-1;
  add('rock',s*(41+i*6),-9,-60-i*9,75+i*4,62+i*5,106,'#628565',.24*s,i);
 }
 for(let i=0;i<145;i++){
  const s=i%2?1:-1,z=-39-(i*37%127),x=s*(8.5+i*19%25),h=5+i*13%9;
  strip(x,.65,z,.45,3,.42,'#75533c');
  for(let n=0;n<3;n++)add('pine',x,1+h*(.3+n*.22),z,h*(.57-n*.08),h*.61,h*(.57-n*.08),['#294f42','#356650','#487952'][n]);
 }
 strip(0,-2.4,-140,110,4,220,'#699252');
 strip(0,-14,140,950,.3,475,'#3399a9');
 for(let i=0;i<12;i++){
  add('rock',-34,-2,42+i*14,49,27+i%4*11,47,'#527454',.32,i);
  add('rock',52+i*17,-14,143+i%4*33,63,18+i%5*9,61,'#68927a',.1,i);
 }
 for(let i=0;i<8;i++)strip(0,-8,41+16*i,6,15,1.8,'#acafa5');
 add('rock',21,-13,112,23,15,27,'#8f9682');beacon(add,21,-6,112);
 for(let i=0;i<85;i++)strip(12+i*71%180,-13.78,42+i*37%160,2+i%6,.04,.5,'#a5dadc');
 return {world,dispose:finish(),sky,sun};
}
export function createCrossing(options){
 const {scene,renderer,camera,model,updateRoad,rideLabel}=options;
 const view=new T.PerspectiveCamera(46,camera.aspect,.15,3800);
 const tube=pass(scene,options.phase),bus=new T.Group();
 const shadow=new T.Mesh(new T.PlaneGeometry(2.5,10.6),new T.MeshBasicMaterial({color:0x111827,transparent:true,opacity:.48}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.032;bus.add(model,shadow);
 return startTransfer(options,{names,other,rideLabel,bus:true,
  dispose(){
   bus.removeFromParent();shadow.geometry.dispose();shadow.material.dispose();tube.dispose();
  },
  paint({port,mid,incoming,u,progress,origin}){
   const world=mid?tube.world:scene;
   if(bus.parent!==world)world.add(bus);
   view.aspect=camera.aspect;
   const portrait=view.aspect<1,zoom=Math.max(1,.46/view.aspect);
   view.fov=portrait?63:44;
   const distance=(portrait?18:13)*zoom;
   if(mid){
    const {direction,z,heading}=passagePose(origin,true,progress);
    bus.position.set(direction*1.78,0,z);bus.rotation.set(0,heading,0);
    const shade=1-T.MathUtils.smoothstep(Math.abs(z),21,35);
    tube.sun.intensity=(options.phase==='night'?.5:2.1)*(1-shade*.78);
    tube.sky.intensity=(options.phase==='night'?.68:1.65)*(1-shade*.38);
    const coast=T.MathUtils.smoothstep(z,46,76)*(1-T.MathUtils.smoothstep(z,75,96));
    const side=2.95*(2*T.MathUtils.smoothstep(progress,.24,.76)-1)-direction*coast*6.4;
    chase(view,bus.position.x,0,z,heading,side,-distance-coast*5,4.8+coast*5,1.65);
    if(coast)view.lookAt(bus.position.x+coast*2.2,1.65,z);
   }else{
    const [x,y,z,heading,slope]=roadPose(port,u,incoming);
    bus.position.set(x,y,z);bus.rotation.set(-slope,heading,0,'YXZ');
    const mountain=port==='mountain',t=T.MathUtils.smoothstep(u,.08,.94);
    const start=mountain?(incoming?2.38:-.76):(incoming?.43:-.5);
    const angle=T.MathUtils.lerp(start,(incoming?1:-1)*(Math.PI-Math.atan2(2.95,distance)),t);
    const sweep=Math.sin(Math.PI*t);
    const range=T.MathUtils.lerp(portrait?22*zoom:15,Math.hypot(distance,2.95),t)+(portrait?6:0)*sweep;
    const height=4.8+.8*(1-t)+sweep*(mountain?3:14);
    chase(view,x,y,z,heading,Math.sin(angle)*range,Math.cos(angle)*range,height,1.65);
    updateRoad();
   }
   view.updateProjectionMatrix();renderer.render(world,view);
  }});
}
