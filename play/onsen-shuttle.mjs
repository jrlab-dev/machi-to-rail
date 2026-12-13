import * as T from 'three';
import {roadSample} from './mountain-road.mjs?v=drive-view-2';
import {center} from './san-kai-service.mjs';
import {startTransfer} from './transfer-ride.mjs';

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

function tunnel(){
 const world=new T.Scene(),box=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
 world.fog=new T.Fog('#212b39',18,94);world.background=world.fog.color;
 const parts=[],dummy=new T.Object3D();
 function strip(x,y,z,w,h,l,color,angle=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,l);dummy.rotation.z=angle;dummy.updateMatrix();
  parts.push([dummy.matrix.clone(),new T.Color(color)]);
 }
 strip(0,-.13,40,12,.24,160,'#464854');
 for(const s of [-1,1]){
  strip(s*5.5,1,40,.5,3,160,'#929194');
  strip(s*5.21,1.5,40,.12,.32,160,'#bd7044');
  strip(s*5,.09,40,.8,.19,160,'#5d6070');
  strip(s*4.15,.005,40,.12,.01,160,'#e3dfce');
 }
 for(let i=0;i<16;i++){
  const a=(i+.5)*Math.PI/16;
  strip(5.4*Math.cos(a),2.5+5.4*Math.sin(a),40,.35,1.14,160,i%2?'#585966':'#5e5f6a',a);
 }
 for(let z=-36;z<120;z+=8){
  strip(0,.01,z,.13,.01,4,'#ffe6b4');
  for(const s of [-1,1]){
   strip(s*5.14,.6,z,.12,.18,.35,'#ffca70');
   strip(s*3.45,6.25,z,.42,.18,3,'#fff1bc',-s*.68);
   strip(s*5.22,1.3,z,.08,2.4,.08,'#626778');
  }
 }
 const shell=new T.InstancedMesh(box,mat,parts.length);
 parts.forEach(([m,c],i)=>{shell.setMatrixAt(i,m);shell.setColorAt(i,c);});
 const lamp=new T.DirectionalLight('#ffe2b6',1.7);lamp.position.set(3,6,-2);
 world.add(shell,lamp,new T.HemisphereLight('#ffe6ce','#717187',1.3));
 return {world,dispose(){shell.dispose();box.dispose();mat.dispose();}};
}
export function createCrossing(options){
 const {scene,renderer,camera,model,updateRoad,rideLabel}=options;
 const view=new T.PerspectiveCamera(46,camera.aspect,.15,3800);
 const tube=tunnel(),bus=new T.Group();
 const shadow=new T.Mesh(new T.PlaneGeometry(2.5,10.6),new T.MeshBasicMaterial({color:0x111827,transparent:true,opacity:.48}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.032;bus.add(model,shadow);
 return startTransfer(options,{names,other,rideLabel,bus:true,
  dispose(){
   bus.removeFromParent();shadow.geometry.dispose();shadow.material.dispose();tube.dispose();
  },
  paint({port,mid,incoming,u,age,state}){
   const world=mid?tube.world:scene;
   if(bus.parent!==world)world.add(bus);
   view.aspect=camera.aspect;
   const portrait=view.aspect<1,zoom=Math.max(1,.46/view.aspect);
   view.fov=portrait?63:44;
   if(mid){
    const z=state==='error'?0:(age*19)%8;
    bus.position.set(2,0,z);bus.rotation.set(0,0,0);
    view.position.set(-1.6,4.35,z-(portrait?15*zoom:12));view.lookAt(1.9,1.35,z-2);
   }else{
    const [x,y,z,heading,slope]=roadPose(port,u,incoming);
    bus.position.set(x,y,z);bus.rotation.set(-slope,heading,0,'YXZ');
    const along=(portrait?17*zoom:10)*(1-1.9*u);
    const side=portrait?(14+11*Math.sin(Math.PI*u))*zoom:11+u*2;
    if(port==='mountain')view.position.set(x-along,y+5.6,z-side);
    else{
     const offset=(portrait?19*zoom:13)*(incoming?-1:1);
     view.position.set(x-7+(incoming?-1:1)*1.32,y+5.3+u*1.6,z+offset);
    }
    view.lookAt(x,y+1.65,z);updateRoad();
   }
   view.updateProjectionMatrix();renderer.render(world,view);
  }});
}
