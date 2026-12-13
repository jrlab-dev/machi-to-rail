import * as T from 'three';
import {fitFerry} from './harbor-model.mjs';

const names={suspended:'潮見海岸',island:'未来島ゲート'};
const other=id=>id==='island'?'suspended':'island';
const leg=7,openWater=3;
const clamp=t=>Math.min(1,Math.max(0,t));
// Keep the bow clear of the breakwater. The island approach curves away from the quay.
export function harborPose(id,u,inbound=false){
 const d=145*clamp(u)**2,angle=Math.min(d/58,Math.PI/2),run=Math.max(0,d-29*Math.PI);
 const [x,y,z,heading]=id==='island'
   ?[-190-58*Math.sin(angle),-1.38,269+58*(1-Math.cos(angle))+run,angle-Math.PI/2]
   :[2201+d,-.55,69,Math.PI/2];
 return {x,y,z,heading:heading+(inbound?Math.PI:0)};
}
function engine(audio){
 if(!audio)return ()=>{};
 const {context:c,output}=audio,amp=c.createGain(),motor=c.createOscillator();
 amp.gain.value=0;motor.type='triangle';motor.frequency.value=49;
 motor.connect(amp);amp.connect(output);motor.start();
 return speed=>{
  const now=c.currentTime;
  amp.gain.setTargetAtTime(speed===null||speed<0?0:.025+.055*speed,now,.12);
  motor.frequency.setTargetAtTime(49+28*speed,now,.25);
  if(speed<0){motor.onended=()=>{motor.disconnect();amp.disconnect();};motor.stop(now+.45);}
 };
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
 const throttle=engine(sound);
 const quiet=()=>{if(document.hidden)throttle(null);};
 document.addEventListener('visibilitychange',quiet);
 const ramp=new T.Mesh(box,new T.MeshStandardMaterial({color:'#e4c89c'}));
 scene.add(ramp);
 let port=from,state='',age=0,ready=null,finished=false,paused=false;
 const status=document.createElement('strong'),actions=document.createElement('div');
 status.setAttribute('aria-live','polite');menu.replaceChildren(status,actions);
 document.body.classList.add('on-ferry');menu.showModal();
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;actions.append(b);
 }
 function enter(next){
  state=next;age=0;paused=false;menu.dataset.leg=next;actions.replaceChildren();
  const there=other(port);
  if(next==='dock'||next==='arrived'){
   status.textContent=names[port]+(next==='dock'?'　船のりば':'に着きました');
   const ride=()=>button(port==='island'?'モノレールにのる':'けんすい線にのる',exit);
   if(next==='arrived')ride();
   button(names[there]+'へ出航',depart);
   if(next==='dock')ride();
  }else if(next==='error'){
   status.textContent='船の行き先を準備できませんでした';
   button('もう一度試す',()=>{preload();enter('sea');});
   button(names[port]+'に戻る',()=>enter('in'));
  }else{
   status.textContent=next==='out'?names[port]+'を出港　→　'+names[there]:next==='in'?names[port]+'に入港します':names[there]+'へ航行中';
   if(next!=='sea')button('一時停止',e=>{paused=!paused;e.currentTarget.textContent=paused?'つづける':'一時停止';});
   button('先へ',()=>{age=next==='sea'?openWater:leg;paused=false;});
  }
 }
 function preload(){
  finished=false;
  ready=new Promise(resolve=>{
   const timeout=setTimeout(()=>resolve(false),18000);
   prepare(other(port)).then(()=>resolve(true),()=>resolve(false)).finally(()=>clearTimeout(timeout));
  });
 }
 function depart(){preload();enter('out');}
 async function cross(){
  const target=other(port);
  if(!await ready){enter('error');return;}
  try{
   await move(target);
   port=target;finished=true;
  }catch{enter('error');}
 }
 function cancel(e){e.preventDefault();if(state==='dock'||state==='arrived')exit();}
 function exit(){
  menu.removeEventListener('cancel',cancel);menu.close();delete menu.dataset.leg;
  document.body.classList.remove('on-ferry');document.removeEventListener('visibilitychange',quiet);throttle(-1);
  ramp.removeFromParent();ramp.material.dispose();boat.removeFromParent();boat.children.forEach(o=>o.dispose());
  for(const o of [box,mat,light,waterGeo,waterMat])o.dispose();
  close();
 }
 menu.addEventListener('cancel',cancel);enter('dock');
 function draw(dt){
  if(!paused){age+=dt;time.value+=dt;}
  if(state==='out'&&age>=leg)enter('sea');
  else if(state==='in'&&age>=leg)enter('arrived');
  else if(state==='sea'&&finished&&age>=openWater)enter('in');
  const mid=state==='sea'||state==='error',incoming=state==='in'||state==='arrived';
  const world=mid?sea:scene;
  if(boat.parent!==world)world.add(boat);
  const u=mid?1:state==='out'?age/leg:state==='in'?1-age/leg:0;
  const {x,y,z,heading}=mid?{x:0,y:0,z:0,heading:0}:harborPose(port,u,incoming);
  boat.position.set(x,y+.055*Math.sin(time.value*1.7),z);boat.rotation.set(0,heading,.013*Math.sin(time.value*1.28));
  ramp.visible=state==='dock'||state==='arrived';
  if(ramp.visible){
   const island=port==='island';
   ramp.position.set(x+(incoming?-1:1)*(island?-12:12),island?1.1:2.05,island?262:74.7);
   ramp.rotation.x=island?.025:-.07;ramp.scale.set(2.1,.24,island?6.7:4.3);
  }
  const speed=clamp(u*2);wake.visible=speed>.05;wake.scale.z=Math.max(.01,speed);wake.scale.x=.48+.52*speed;wake.position.z=-12*(1-speed);
  throttle(paused||state==='error'?null:speed);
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
  if(state==='sea'&&ready&&age>.16){void cross();ready=null;}
  if(state==='sea'&&!finished&&age>=openWater&&actions.childElementCount){status.textContent='入港の準備中…';actions.replaceChildren();}
 }
 return {draw};
}
