import * as T from 'three';
import {fitFerry} from './harbor-model.mjs';

const names={suspended:'潮見海岸',island:'未来島ゲート'};
const other=id=>id==='island'?'suspended':'island';
import {startTransfer} from './transfer-ride.mjs';
const clamp=t=>Math.min(1,Math.max(0,t));
// Keep the bow clear of the breakwater. The island approach curves away from the quay.
export function harborPose(id,u,inbound=false){
 const d=145*clamp(u)**2,angle=Math.min(d/58,Math.PI/2),run=Math.max(0,d-29*Math.PI);
 const [x,y,z,heading]=id==='island'
   ?[-190-58*Math.sin(angle),-1.38,269+58*(1-Math.cos(angle))+run,angle-Math.PI/2]
   :[2201+d,-.55,69,Math.PI/2];
 return {x,y,z,heading:heading+(inbound?Math.PI:0)};
}
export function createCrossing({from,scene,renderer,camera,menu,phase,sound,updatePort,prepare,move,close}){
 const view=new T.PerspectiveCamera(48,camera.aspect,.16,4500);
 const boat=new T.Group(),box=new T.BoxGeometry(),mat=new T.MeshStandardMaterial(),light=new T.MeshBasicMaterial();
 const {panes,wake}=fitFerry(boat,{box},new T.Object3D(),mat,light);
 panes.visible=phase!=='day';
 const sea=new T.Scene(),waterGeo=new T.PlaneGeometry(4200,4200),waterMat=new T.MeshStandardMaterial({color:'#256e84',roughness:.65});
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
 sea.background=scene.background;sea.fog=new T.Fog(scene.fog.color,90,720);
 const illumination=scene.children.filter(o=>o.isLight).map(o=>o.clone());
 // No shadow casters on open water. A new shadow target per trip would outlive the ferry.
 for(const source of illumination)source.castShadow=false;
 sea.add(water,...illumination);
 const ramp=new T.Mesh(box,new T.MeshStandardMaterial({color:'#e4c89c'}));
 scene.add(ramp);
 return startTransfer({from,menu,sound,prepare,move,close},{names,other,
 rideLabel:port=>port==='island'?'モノレールにのる':'けんすい線にのる',
 dispose(){
  ramp.removeFromParent();ramp.material.dispose();boat.removeFromParent();boat.children.forEach(o=>o.dispose());
  for(const o of [box,mat,light,waterGeo,waterMat])o.dispose();
 },
 paint({port,state,mid,incoming,u,time:clock}){
  time.value=clock.value;
  const world=mid?sea:scene;
  if(boat.parent!==world)world.add(boat);
  const {x,y,z,heading}=mid?{x:0,y:0,z:0,heading:0}:harborPose(port,u,incoming);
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
  if(mid){
   view.position.set(-27*dist,15*dist,-44*dist);view.lookAt(0,3,3);
  }else{
   const away=port==='island'?1:-1;
   const angle=heading+(incoming?Math.PI:0);
   const along=(22+u*30)*dist,side=(38-u*25)*dist*away;
   view.position.set(x+Math.sin(angle)*along+Math.cos(angle)*side,16*dist+u*5,z+Math.cos(angle)*along-Math.sin(angle)*side);
   view.lookAt(x,4.5,z);
   updatePort(view,time.value);
  }
  renderer.render(world,view);
 }});
}
