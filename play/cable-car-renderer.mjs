import * as T from 'three';
import {batchMountainBoxes} from './mountain-batching.mjs?v=rail-90';
import {mountainSurfaceHeight} from './mountain-data.mjs?v=cable-1';
import {CABLE_LOWER,CABLE_UPPER,CABLE_PEAK,CABLE_DIRECTION,CABLE_YAW,CABLE_RUN,CABLE_SPAN,CABLE_LENGTH,CABLE_LOOP,CABLE_CARS,CABLE_STOP,cableSample,cableRun,cableLaneOffset,cableRailHeight,cableCarFrame} from './cable-car-data.mjs?v=cable-1';
export const CABLE_CAR_SLOPE=Math.atan(.5);// the stepped body is built for this gradient
const COLORS={'cable-1':['#c8452f','#f1e6c8'],'cable-2':['#2f7d5b','#f1e6c8']};
// Funicular track, rope, two cars and both stations. Everything is drawn from boxes and ribbons.
export function createCableCarRenderer(){
 const root=new T.Group();root.name='cable-car';const mats=[],geos=[],textures=[],obj=new T.Object3D();
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.85,...extra});mats.push(m);return m;};
 const geo=g=>(geos.push(g),g),cube=geo(new T.BoxGeometry(1,1,1));
 const ballast=mat('#77756a'),tieMat=mat('#5b4a3c'),steel=mat('#7f8d90',{metalness:.6,roughness:.35}),ropeMat=mat('#2c3033',{metalness:.5,roughness:.5}),stone=mat('#a3a393'),wood=mat('#6a503b'),roofMat=mat('#7b3f33'),cream=mat('#eadfc4'),dark=mat('#30363a'),paving=mat('#c4c1ae'),white=mat('#f2efe2'),redMat=mat('#b5402f');
 const glass=mat('#9cc4cf',{transparent:true,opacity:.32,roughness:.2,depthWrite:false});
 function ribbon(points,width,lift,m,parent=root){const vs=[],ix=[];for(let i=0;i<points.length;i++){const p=points[i],q=points[Math.min(i+1,points.length-1)],a=points[Math.max(0,i-1)],yaw=Math.atan2(q[1]-a[1],q[0]-a[0]),w=(typeof width==='function'?width(i):width)/2;for(const side of[-1,1])vs.push(p[0]-Math.sin(yaw)*side*w,p[2]+lift,-p[1]-Math.cos(yaw)*side*w);if(i){const k=2*i;ix.push(k-2,k,k-1,k-1,k,k+1);}}const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;parent.add(o);return o;}
 const lanePoints=(lane,step,from=0,to=CABLE_LENGTH)=>{const out=[];for(let s=from;s<to;s+=step){const p=cableSample(s,lane);out.push([p[0],p[1],p[3],s]);}const p=cableSample(to,lane);out.push([p[0],p[1],p[3],to]);return out;};
 // Ballast widens with the passing loop.
 const centre=lanePoints(0,2);ribbon(centre,i=>3+2*cableLaneOffset(centre[i][3]),-.32,ballast);
 const loopFrom=CABLE_LOOP.center-CABLE_LOOP.half,loopTo=CABLE_LOOP.center+CABLE_LOOP.half,tiePoses=[];
 for(const lane of[1,-1]){
  const from=lane>0?0:loopFrom+1,to=lane>0?CABLE_LENGTH:loopTo-1,points=lanePoints(lane,2,from,to);
  for(const side of[-1,1])ribbon(points.map(p=>{const pose=cableSample(p[3],lane);return [p[0]-Math.sin(pose[2])*side*.53,p[1]+Math.cos(pose[2])*side*.53,p[2]];}),.075,.02,steel);
  for(let s=from+.5;s<to;s+=1.1)tiePoses.push(cableSample(s,lane));
 }
 const ties=new T.InstancedMesh(cube,tieMat,tiePoses.length);tiePoses.forEach((p,i)=>{obj.position.set(p[0],p[3]-.12,-p[1]);obj.rotation.set(0,p[2],p[4]);obj.scale.set(.2,.13,1.9);obj.updateMatrix();ties.setMatrixAt(i,obj.matrix);});ties.instanceMatrix.needsUpdate=true;root.add(ties);
 // Rope rollers sit between the rails all the way up.
 const rollerGeo=geo(new T.CylinderGeometry(.11,.11,.34,8));rollerGeo.rotateX(Math.PI/2);const rollerPoses=[];for(const lane of[1,-1])for(let s=lane>0?6:loopFrom+6;s<(lane>0?CABLE_LENGTH-4:loopTo-4);s+=9)rollerPoses.push(cableSample(s,lane));
 const rollers=new T.InstancedMesh(rollerGeo,steel,rollerPoses.length);rollerPoses.forEach((p,i)=>{obj.position.set(p[0],p[3]-.02,-p[1]);obj.rotation.set(0,p[2],p[4]);obj.scale.set(1,1,1);obj.updateMatrix();rollers.setMatrixAt(i,obj.matrix);});rollers.instanceMatrix.needsUpdate=true;root.add(rollers);
 // One rope per car, drawn only from the car up to the summit wheel.
 const ROPE_STEP=1.5,ropes=CABLE_CARS.map(car=>{const points=lanePoints(car.lane,ROPE_STEP).map(p=>{const pose=cableSample(p[3],car.lane),shift=car.lane*.1*(1-cableLaneOffset(p[3])/CABLE_LOOP.offset);return [p[0]-Math.sin(pose[2])*shift,p[1]+Math.cos(pose[2])*shift,p[2]];});const mesh=ribbon(points,.06,.13,ropeMat);mesh.frustumCulled=false;return {mesh,segments:points.length-1};});
 // Stations are built in a frame that looks up the line: x = along the run, z = to the right.
 function frame(origin){const g=new T.Group();g.position.set(origin[0],origin[2],-origin[1]);g.rotation.y=CABLE_YAW;root.add(g);const put=(x,y,z,w,h,d,m,tilt=0)=>{const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=tilt;o.receiveShadow=true;g.add(o);return o;};return {g,put};}
 function sign(g,text,x,y,z,width,yaw=0,color='#294b3e'){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#f5ebcf';ctx.fillRect(0,0,512,128);ctx.strokeStyle=color;ctx.lineWidth=8;ctx.strokeRect(6,6,500,116);ctx.fillStyle=color;ctx.font='bold 64px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,86,480);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;textures.push(tex);const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});mats.push(m);const o=new T.Mesh(geo(new T.PlaneGeometry(width,width/4)),m);o.position.set(x,y,z);o.rotation.y=yaw;g.add(o);return o;}
 // Stepped platforms on both sides and a roof that follows the slope.
 function platforms(f,base,from,to,stop){const rel=u=>cableRailHeight(base+u)-cableRailHeight(base),mid=(from+to)/2,pitch=Math.atan2(rel(to)-rel(from),to-from),length=Math.hypot(to-from,rel(to)-rel(from));
  // Landings sit exactly at the floor of each compartment of the stopped car, with a half step between them.
  const pose=cableSample(stop,0),tilt=pose[4]-CABLE_CAR_SLOPE,centre=cableRun(stop)-base,floorAt=i=>{const x=i*3.5,y=i*1.75+1;return [centre+x*Math.cos(tilt)-y*Math.sin(tilt),pose[3]-cableRailHeight(base)+x*Math.sin(tilt)+y*Math.cos(tilt)];};
  for(let i=-3;i<=3;i++){const [u,h]=floorAt(i),[u2,h2]=floorAt(i+1);for(const side of[-1,1]){if(u>from-1&&u<to+1)f.put(u,h-.06-1.3,side*2.55,2.1,2.6,2.3,stone);const um=(u+u2)/2;if(um>from&&um<to)f.put(um,(h+h2)/2-.06-1.3,side*2.55,1.5,2.6,2.3,stone);}}
  f.put(mid,rel(mid)+5.1,0,length+2,.22,8.6,roofMat,pitch);f.put(mid,rel(mid)+5.28,0,length+2.4,.1,1.2,dark,pitch);
  for(let u=from+1;u<=to;u+=4.4)for(const side of[-1,1])f.put(u,rel(u)+3,side*3.55,.2,4.3,.2,wood);
  for(const side of[-1,1])for(let u=from+.7;u<to;u+=2.8)f.put(u,rel(u)+1.55,side*3.6,.08,1.1,.08,dark);
 }
 // Lower station, beside the terminus of the mountain railway.
 const lower=frame(CABLE_LOWER);
 platforms(lower,0,1.5,19.7,CABLE_STOP);
 lower.put(-6,-.35,0,13,.5,13,paving);lower.put(-6.5,2.05,0,7,4.3,10,cream);lower.put(-6.5,4.45,0,8.4,.5,11.4,roofMat);lower.put(-6.5,4.95,0,5,.5,8,roofMat);
 lower.put(-2.98,1.3,0,.06,2.6,3.2,dark);lower.put(-10.02,1.3,0,.06,2.6,3.2,dark);for(const z of[-3.4,3.4])lower.put(-6.5,2.3,z*1.48,4.4,1.5,.06,glass);
 lower.put(.3,.55,0,.5,1.1,1.6,redMat);// buffer stop
 sign(lower.g,'ケーブルカー のりば',-10.08,3.55,0,7,-Math.PI/2);sign(lower.g,'見晴らし',-2.9,3.6,0,4.6,Math.PI/2);
 // Covered walk from the railway platform.
 const walkGroup=new T.Group();root.add(walkGroup);const wput=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(cube,m);o.position.set(x,y,-z);o.scale.set(w,h,d);walkGroup.add(o);};
 const walkFrom=[632,727],walkTo=[CABLE_LOWER[0]-CABLE_DIRECTION[0]*11,CABLE_LOWER[1]-CABLE_DIRECTION[1]*11],walkBase=CABLE_LOWER[2]-.45;
 {const dx=walkTo[0]-walkFrom[0],dy=walkTo[1]-walkFrom[1],len=Math.hypot(dx,dy),yaw=Math.atan2(dy,dx),g=new T.Group();g.position.set((walkFrom[0]+walkTo[0])/2,walkBase,-(walkFrom[1]+walkTo[1])/2);g.rotation.y=yaw;root.add(g);const put=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);};put(0,.12,0,len,.25,4,paving);put(0,3.3,0,len,.18,4.8,roofMat);for(let x=-len/2+1;x<len/2;x+=4.5)for(const z of[-2,2])put(x,1.7,z,.16,3.1,.16,wood);batchMountainBoxes(g,cube);}
 // Summit station with the winding room behind glass.
 const upper=frame(CABLE_UPPER);
 platforms(upper,CABLE_RUN,-19.7,-1.5,CABLE_LENGTH-CABLE_STOP);
 upper.put(.3,.55,0,.5,1.1,1.6,redMat);
 upper.put(7,-.25,0,15,.4,16,paving);upper.put(8,4.6,0,13.6,.4,9.6,roofMat);upper.put(8,5.1,0,9,.5,6,roofMat);
 for(const x of[1.6,14.4])for(const z of[-4.3,4.3])upper.put(x,2.2,z,.35,4.5,.35,cream);
 for(const z of[-4.3,4.3])upper.put(8,2.3,z,12.4,3.6,.08,glass);upper.put(14.4,2.3,0,.08,3.6,8.4,glass);upper.put(8,.25,0,12.8,.5,8.8,stone);
 upper.put(9.6,1.2,-2.2,2.4,1.4,1.6,redMat);upper.put(9.6,1.25,2.2,1.6,1.5,1.2,dark);
 const wheelGeo=geo(new T.TorusGeometry(1.75,.16,8,28)),spokeGeo=cube,wheel=new T.Group();wheel.position.set(6,2.45,0);upper.g.add(wheel);{const rim=new T.Mesh(wheelGeo,redMat);wheel.add(rim);for(let i=0;i<4;i++){const spoke=new T.Mesh(spokeGeo,steel);spoke.scale.set(3.4,.14,.14);spoke.rotation.z=i*Math.PI/4;wheel.add(spoke);}const hub=new T.Mesh(geo(new T.CylinderGeometry(.3,.3,.6,12)),dark);hub.rotation.x=Math.PI/2;wheel.add(hub);}
 for(const z of[-.55,.55])upper.put(6,1.2,z,.3,2.4,.2,dark);
 for(const z of[-.1,.1]){const a=new T.Vector3(0,.15,z),b=new T.Vector3(6,z<0?4.2:.7,z),o=new T.Mesh(cube,ropeMat);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(a.distanceTo(b),.06,.06);o.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);upper.g.add(o);}
 sign(upper.g,'頂上',1.5,5.6,0,5,-Math.PI/2,'#7b3f33');sign(upper.g,'ロープをまく大きなくるま',8,3.6,4.36,5.4,0,'#7b3f33');
 // Lookout on the valley side, with benches; the west side stays empty for a later ropeway.
 for(let x=-3;x<=15;x+=2)upper.put(x,.65,-11.6,.12,1.3,.12,wood);upper.put(6,1.25,-11.6,18,.12,.12,wood);upper.put(6,.7,-11.6,18,.1,.1,wood);upper.put(6,-.22,-9,18,.34,5.4,paving);
 for(const x of[1,7,12])upper.put(x,.25,-9.6,2.4,.3,.7,wood);
 // Steps to the very top and the summit post.
 const top=CABLE_SPAN-CABLE_RUN;for(let x=14.5;x<top-1;x+=.9){const wx=CABLE_UPPER[0]+CABLE_DIRECTION[0]*x,wy=CABLE_UPPER[1]+CABLE_DIRECTION[1]*x;upper.put(x,mountainSurfaceHeight(wx,wy)-CABLE_UPPER[2]+.1,0,.9,.36,2.2,stone);}
 const peakY=mountainSurfaceHeight(CABLE_PEAK[0],CABLE_PEAK[1])-CABLE_UPPER[2];upper.put(top,peakY+.15,0,6,.4,6,stone);upper.put(top,peakY+1.6,0,.3,2.6,.3,wood);upper.put(top+1.4,peakY+.6,1.4,1,.9,1,stone);upper.put(top+1.5,peakY+1.25,1.4,.7,.5,.7,stone);
 sign(upper.g,'頂上',top-.2,peakY+2.5,0,2.4,-Math.PI/2,'#7b3f33');
 const pole=upper.put(top-1.6,peakY+3.2,-1.8,.1,6,.1,steel),flag=new T.Mesh(cube,redMat);flag.position.set(top-1.6,peakY+5.7,-2.55);flag.scale.set(.04,.9,1.4);upper.g.add(flag);
 const batches=[...batchMountainBoxes(lower.g,cube),...batchMountainBoxes(upper.g,cube)];
 // Cars: three level compartments stepped along a sloped underframe.
 // All boxes of one material become a single instanced mesh, so a car costs a handful of draw calls.
 function instanced(parent,rows,m){const mesh=new T.InstancedMesh(cube,m,rows.length);rows.forEach((r,i)=>{obj.position.set(r[0],r[1],r[2]);obj.rotation.set(0,0,r[6]||0);obj.scale.set(r[3],r[4],r[5]);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=!m.transparent;mesh.receiveShadow=true;mesh.frustumCulled=false;parent.add(mesh);instances.push(mesh);return mesh;}
 const lampMat=mat('#fff3c4',{emissive:'#ffe9a3',emissiveIntensity:.8}),lampGeo=geo(new T.SphereGeometry(.13,10,8)),instances=[];
 function buildCar(id){
  const [bodyColor,bandColor]=COLORS[id],body=mat(bodyColor),band=mat(bandColor),g=new T.Group(),parts=new Map(),doorRows=[],doorGlassRows=[];
  const put=(x,y,z,w,h,d,m,tilt=0)=>{if(!parts.has(m))parts.set(m,[]);parts.get(m).push([x,y,z,w,h,d,tilt]);};
  put(0,.38,0,12.6,.5,1.9,dark,CABLE_CAR_SLOPE);
  for(const i of[-1,0,1]){const x=i*3.5,floor=i*1.75+1;
   put(x,floor-.45,0,3.5,1.1,2.1,dark);put(x,floor+.45,0,3.5,.9,2.4,body);put(x,floor+.98,0,3.52,.22,2.42,band);put(x,floor+2.15,0,3.5,.5,2.4,body);put(x,floor+2.5,0,3.7,.2,2.56,band);
   for(const side of[-1,1]){for(const dx of[-1.2,1.2]){put(x+dx,floor+1.5,side*1.19,.95,.85,.05,glass);put(x+dx+Math.sign(dx)*.52,floor+1.5,side*1.17,.12,.85,.06,body);}
    doorRows.push([x,floor+1.02,side*1.21,1.25,2.02,.06]);doorGlassRows.push([x,floor+1.45,side*1.245,.8,.8,.02]);put(x-.68,floor+1.5,side*1.17,.1,.85,.06,body);put(x+.68,floor+1.5,side*1.17,.1,.85,.06,body);}
   if(i<1)put(x+1.72,floor+1.9,0,.06,.75,2.4,body);
  }
  const lamps=[];
  for(const end of[-1,1]){const x=end*5.27,floor=end*1.75+1;put(x,floor+.45,0,.06,.9,2.4,body);put(x,floor+1.5,0,.05,.85,2.0,glass);for(const z of[-1.1,1.1])put(x,floor+1.5,z,.08,.85,.2,body);
   for(const z of[-.75,.75])lamps.push([x+end*.04,floor+.55,z]);
   put(x-end*.9,floor+1.05,-.55,.5,.5,.6,dark);// driver's desk
  }
  for(const [m,rows] of parts)instanced(g,rows,m);
  const lampMesh=new T.InstancedMesh(lampGeo,lampMat,lamps.length);lamps.forEach((p,i)=>{obj.position.set(...p);obj.rotation.set(0,0,0);obj.scale.set(1,1,1);obj.updateMatrix();lampMesh.setMatrixAt(i,obj.matrix);});lampMesh.frustumCulled=false;g.add(lampMesh);instances.push(lampMesh);
  const doorMesh=instanced(g,doorRows,band),doorGlass=instanced(g,doorGlassRows,glass);let shown=-1;
  const setDoors=open=>{if(open===shown)return;shown=open;for(const [mesh,rows] of [[doorMesh,doorRows],[doorGlass,doorGlassRows]]){rows.forEach((r,i)=>{obj.position.set(r[0]+1.05*open,r[1],r[2]);obj.rotation.set(0,0,0);obj.scale.set(r[3],r[4],r[5]);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});mesh.instanceMatrix.needsUpdate=true;}};
  root.add(g);return {g,setDoors};
 }
 const cars=CABLE_CARS.map(car=>({...car,...buildCar(car.id)}));
 function update(time){
  const state=cableCarFrame(time);
  state.cars.forEach((c,i)=>{const car=cars[i],p=c.pose;car.g.position.set(p[0],p[3],-p[1]);car.g.rotation.set(0,p[2],p[4]-CABLE_CAR_SLOPE);car.setDoors(c.doors);
   const rope=ropes[i],first=Math.min(rope.segments,Math.ceil((c.s+5.6)/ROPE_STEP));rope.mesh.geometry.setDrawRange(first*6,(rope.segments-first)*6);});
  wheel.rotation.z=-state.rope/1.75;return state;
 }
 update(0);
 return {root,update,cars,dispose(){for(const b of batches)b.dispose();for(const b of instances)b.dispose();ties.dispose();rollers.dispose();for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();}};
}
