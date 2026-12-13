import * as T from 'three';
import {fitFerry} from './harbor-model.mjs';

const names={suspended:'潮見海岸',island:'未来島ゲート'};
const other=id=>id==='island'?'suspended':'island';
import {chase,beacon,scenery} from './passage.mjs';
import {startTransfer,passagePose} from './transfer-ride.mjs';
const clamp=t=>Math.min(1,Math.max(0,t));
// Keep the bow clear of the breakwater. The island approach curves away from the quay.
export function harborPose(id,u,inbound=false){
 const d=145*clamp(u)**2,angle=Math.min(d/58,Math.PI/2),run=Math.max(0,d-29*Math.PI);
 const [x,y,z,heading]=id==='island'
   ?[-190-58*Math.sin(angle),-1.38,269+58*(1-Math.cos(angle))+run,angle-Math.PI/2]
   :[2201+d,-.55,69,Math.PI/2];
 return {x,y,z,heading:heading+(inbound?Math.PI:0)};
}
function strait(sea){
 const {add,finish}=scenery(sea);
 for(let i=0;i<12;i++){
  const x=-42-(i*37%42),z=(i%5-2)*12;
  add('rock',x,-2,z,28,11+i%3*2,25,'#847f6e',.15,i);
  add('rock',x,2,z,22,6,19,'#608044',.08,i);
  if(x<-58)add('pine',x,7,z,4,8,4,'#365644');
 }
 add('rock',-32,1,0,21,12,28,'#988f78');
 beacon(add,-32,6,0);
 add('box',-55,7,5,9,5,7,'#fff2cb');add('box',-55,9.9,5,10,1.1,8,'#a94732');
 for(let i=0;i<22;i++){
  const s=i%2?1:-1;
  add('rock',s*(115+i*13),-15,(i*157%660)-330,132,43+i%4*16,130,'#63876f',.15*s,i);
 }
 for(const s of [-1,1])for(let i=-4;i<=4;i++){
  const z=i*47,x=s*21,c=s>0?'#ce4126':'#25835c';
  add('round',x,.37,z,3,1.23,3,c);
  add('round',x,1.9,z,.67,2.3,.67,'#fffdeb');
  add('pine',x,3.23,z,1.6,1.56,1.6,c);
 }
 const rotors=[];
 for(let i=0;i<5;i++){
  const x=93+i*17,z=-156+i*65;
  add('round',x,21,z,2.3,42,2.3,'#e8ebdf');
  add('round',x,3,z,4.2,6,4.2,'#eca943');
  const hub=new T.Group();hub.position.set(x,42,z);sea.add(hub);
  hub.rotation.y=-Math.PI*.36;
  const rotor=new T.Group();hub.add(rotor);rotor.position.z=2.2;
  const batch=scenery(rotor);
  for(let j=0;j<3;j++){
   const a=2*j*Math.PI/3;
   batch.add('box',-Math.sin(a)*10,Math.cos(a)*10,0,1.52,20,.62,'#fffdf5',a);
  }
  rotors.push({rotor,dispose:batch.finish()});
 }
 const dispose=finish();
 return {spin:t=>rotors.forEach(({rotor},i)=>rotor.rotation.z=.48*t+i),dispose(){dispose();rotors.forEach(r=>r.dispose());}};
}
export function createCrossing({from,scene,renderer,camera,menu,phase,sound,updatePort,prepare,move,close}){
 const view=new T.PerspectiveCamera(48,camera.aspect,.16,4500);
 const boat=new T.Group(),box=new T.BoxGeometry(),mat=new T.MeshStandardMaterial(),light=new T.MeshBasicMaterial();
 const {panes,wake}=fitFerry(boat,{box},new T.Object3D(),mat,light);
 panes.visible=phase!=='day';
 const sea=new T.Scene(),waterGeo=new T.PlaneGeometry(4200,4200),waterMat=new T.MeshStandardMaterial({color:'#3196a3',roughness:.65});
 const time={value:0};
 waterMat.onBeforeCompile=s=>{
  s.uniforms.sailing=time;
  s.fragmentShader='uniform float sailing;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    float v=vViewPosition.z+sailing*22.;
    float a=sin(v*.74+sin(vViewPosition.x*.49))+sin(v*.35-vViewPosition.x*.28);
    diffuseColor.rgb*=.9+.09*a;
    diffuseColor.rgb+=smoothstep(1.67,2.,a)*.23;
  `);
 };
 const water=new T.Mesh(waterGeo,waterMat);water.rotation.x=-Math.PI/2;
 sea.background=scene.background;sea.fog=new T.Fog(scene.fog.color,158,680);
 const illumination=scene.children.filter(o=>o.isLight).map(o=>o.clone());
 // No shadow casters on open water. A new shadow target per trip would outlive the ferry.
 for(const source of illumination)source.castShadow=false;
 sea.add(water,...illumination);
 const channel=strait(sea);
 const ramp=new T.Mesh(box,new T.MeshStandardMaterial({color:'#e4c89c'}));
 scene.add(ramp);
 return startTransfer({from,menu,sound,prepare,move,close,renderer},{names,other,
 rideLabel:port=>port==='island'?'モノレールにのる':'けんすい線にのる',
 dispose(){
  channel.dispose();ramp.removeFromParent();ramp.material.dispose();boat.removeFromParent();boat.children.forEach(o=>o.dispose());
  for(const o of [box,mat,light,waterGeo,waterMat])o.dispose();
 },
 paint({port,state,mid,incoming,u,time:clock,progress,origin}){
  time.value=clock.value;
  const world=mid?sea:scene;
  if(boat.parent!==world)world.add(boat);
  const {x,y,z,heading}=mid?{x:0,y:0,...passagePose(origin,false,progress)}:harborPose(port,u,incoming);
  boat.position.set(x,y+.055*Math.sin(time.value*1.7),z);boat.rotation.set(0,heading,.013*Math.sin(time.value*1.28));
  ramp.visible=state==='dock'||state==='arrived';
  if(ramp.visible){
   const island=port==='island';
   ramp.position.set(x+(incoming?-1:1)*(island?-12:12),island?1.1:2.05,island?262:74.7);
   ramp.rotation.x=island?.025:-.07;ramp.scale.set(2.1,.24,island?6.7:4.3);
  }
  const speed=clamp(u*2);wake.visible=speed>.05;wake.scale.z=Math.max(.01,speed);wake.scale.x=.48+.52*speed;wake.position.z=-12*(1-speed);
  const ratio=camera.aspect;
  view.aspect=ratio;view.fov=ratio<1?63:45;view.updateProjectionMatrix();
  const dist=Math.max(1,.81/ratio);
  const t=mid?1:T.MathUtils.smoothstep(u,.1,.96);
  const side=origin==='island'?1:-1;
  const focus=mid?T.MathUtils.smoothstep(progress,0,.4)*(1-T.MathUtils.smoothstep(progress,.53,.9)):0;
  const angle=mid?side*(.24-1.13*focus):
    T.MathUtils.lerp(Math.atan2((port==='island'?1:-1)*(incoming?-38:38),incoming?-22:22),side*(Math.PI-.24),t);
  const range=dist*(44+7*t+focus*11);
  // At the cut the heading, apparent size and camera offset match on both maps.
  const offset=Math.sin(angle);
  const along=mid?-Math.cos(angle):Math.cos(angle);
  chase(view,x,y,z,heading,offset*range,along*range,16*dist,4.6);
  if(mid){
   view.lookAt(-12*focus,4.6+2*focus,z);
   channel.spin(time.value);
  }
  else updatePort(view,time.value);
  renderer.render(world,view);
 }});
}
