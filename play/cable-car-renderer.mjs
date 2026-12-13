import * as T from 'three';
import {batchMountainBoxes} from './mountain-batching.mjs?v=rail-90';
import {createLightKit,setGlassGlow,LAMP_WARM,LAMP_WHITE,LAMP_RED} from './cableway-lights.mjs?v=cableway-1';
import {mountainSurfaceHeight} from './mountain-data.mjs?v=drive-view-1';
import {CABLE_LOWER,CABLE_UPPER,CABLE_PEAK,CABLE_DIRECTION,CABLE_YAW,CABLE_RUN,CABLE_SPAN,CABLE_LENGTH,CABLE_LOOP,CABLE_CARS,CABLE_STOP,cableSample,cableRun,cableLaneOffset,cableRailHeight,cableCarFrame} from './cable-car-data.mjs?v=cable-1';
export const CABLE_CAR_SLOPE=Math.atan(.5);// the car body is built for this gradient
// Funicular track, rope, two cars and both stations.
export function createCableCarRenderer(){
 const root=new T.Group();root.name='cable-car';const mats=[],geos=[],textures=[],obj=new T.Object3D();
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.85,...extra});mats.push(m);return m;};
 const geo=g=>(geos.push(g),g),cube=geo(new T.BoxGeometry(1,1,1));
 const ballast=mat('#b4b2a6'),tieMat=mat('#9d9b90'),trough=mat('#85847b'),steel=mat('#8f9a9d',{metalness:.7,roughness:.3}),ropeMat=mat('#2c3033',{metalness:.5,roughness:.5}),stone=mat('#a3a393'),wood=mat('#6a503b'),roofMat=mat('#7b3f33'),cream=mat('#eadfc4'),dark=mat('#30363a'),paving=mat('#c4c1ae'),white=mat('#f2efe2'),redMat=mat('#b5402f');
 const glass=mat('#9cc4cf',{transparent:true,opacity:.32,roughness:.2,depthWrite:false});
 // Lamps for dusk and night (hidden by day): see cableway-lights.mjs.
 const kit=createLightKit(),lights=kit.builder();
 function ribbon(points,width,lift,m,parent=root){const vs=[],ix=[];for(let i=0;i<points.length;i++){const p=points[i],q=points[Math.min(i+1,points.length-1)],a=points[Math.max(0,i-1)],yaw=Math.atan2(q[1]-a[1],q[0]-a[0]),w=(typeof width==='function'?width(i):width)/2;for(const side of[-1,1])vs.push(p[0]-Math.sin(yaw)*side*w,p[2]+lift,-p[1]-Math.cos(yaw)*side*w);if(i){const k=2*i;ix.push(k-2,k,k-1,k-1,k,k+1);}}const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;parent.add(o);return o;}
 // Like ribbon, but with both side faces as well: a raised strip `depth` tall whose top sits at `top`.
 function bar(points,width,top,depth,m){const vs=[],ix=[];points.forEach((p,i)=>{const q=points[Math.min(i+1,points.length-1)],a=points[Math.max(0,i-1)],yaw=Math.atan2(q[1]-a[1],q[0]-a[0]),w=(typeof width==='function'?width(i):width)/2,L=[p[0]+Math.sin(yaw)*w,-p[1]+Math.cos(yaw)*w],R=[p[0]-Math.sin(yaw)*w,-p[1]-Math.cos(yaw)*w],y=p[2]+top;vs.push(L[0],y,L[1],R[0],y,R[1],L[0],y,L[1],L[0],y-depth,L[1],R[0],y,R[1],R[0],y-depth,R[1]);if(i){const k=6*i;ix.push(k-6,k,k-5,k-5,k,k+1,k-3,k+3,k-4,k-4,k+3,k+2,k-1,k-2,k+5,k-2,k+4,k+5);}});const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;root.add(o);return o;}
 const lanePoints=(lane,step,from=0,to=CABLE_LENGTH)=>{const out=[];for(let s=from;s<to;s+=step){const p=cableSample(s,lane);out.push([p[0],p[1],p[3],s]);}const p=cableSample(to,lane);out.push([p[0],p[1],p[3],to]);return out;};
 // A concrete bed that widens with the passing loop, a shallow rope trough per track and two raised rails.
 const centre=lanePoints(0,2);bar(centre,i=>3.1+2*cableLaneOffset(centre[i][3]),-.17,1.5,ballast);
 const loopFrom=CABLE_LOOP.center-CABLE_LOOP.half,loopTo=CABLE_LOOP.center+CABLE_LOOP.half,tiePoses=[];
 for(const lane of[1,-1]){
  const from=lane>0?0:loopFrom+1,to=lane>0?CABLE_LENGTH:loopTo-1,points=lanePoints(lane,2,from,to);
  ribbon(points,.42,-.155,trough);
  for(const side of[-1,1])bar(points.map(p=>{const pose=cableSample(p[3],lane);return [p[0]-Math.sin(pose[2])*side*.53,p[1]+Math.cos(pose[2])*side*.53,p[2]];}),.08,.02,.19,steel);
  for(let s=from+.5;s<to;s+=1.1)tiePoses.push(cableSample(s,lane));
 }
 const ties=new T.InstancedMesh(cube,tieMat,tiePoses.length);tiePoses.forEach((p,i)=>{obj.position.set(p[0],p[3]-.15,-p[1]);obj.rotation.set(0,p[2],p[4]);obj.scale.set(.24,.1,1.5);obj.updateMatrix();ties.setMatrixAt(i,obj.matrix);});ties.instanceMatrix.needsUpdate=true;ties.receiveShadow=true;root.add(ties);
 // Rope rollers sit between the rails all the way up.
 const rollerGeo=geo(new T.CylinderGeometry(.11,.11,.34,8));rollerGeo.rotateX(Math.PI/2);const rollerPoses=[];for(const lane of[1,-1])for(let s=lane>0?6:loopFrom+6;s<(lane>0?CABLE_LENGTH-4:loopTo-4);s+=9)rollerPoses.push(cableSample(s,lane));
 const rollers=new T.InstancedMesh(rollerGeo,steel,rollerPoses.length);rollerPoses.forEach((p,i)=>{obj.position.set(p[0],p[3]-.02,-p[1]);obj.rotation.set(0,p[2],p[4]);obj.scale.set(1,1,1);obj.updateMatrix();rollers.setMatrixAt(i,obj.matrix);});rollers.instanceMatrix.needsUpdate=true;root.add(rollers);
 // One rope per car, drawn only from the car up to the summit wheel.
 const ROPE_STEP=1.5,ropes=CABLE_CARS.map(car=>{const points=lanePoints(car.lane,ROPE_STEP).map(p=>{const pose=cableSample(p[3],car.lane),shift=car.lane*.1*(1-cableLaneOffset(p[3])/CABLE_LOOP.offset);return [p[0]-Math.sin(pose[2])*shift,p[1]+Math.cos(pose[2])*shift,p[2]];});const mesh=ribbon(points,.06,.13,ropeMat);mesh.frustumCulled=false;return {mesh,segments:points.length-1};});
 // Stations are built in a frame that looks up the line: x = along the run, z = to the right.
 function frame(origin){const g=new T.Group();g.position.set(origin[0],origin[2],-origin[1]);g.rotation.y=CABLE_YAW;g.updateMatrix();root.add(g);const xf=p=>new T.Vector3(...p).applyMatrix4(g.matrix).toArray();const put=(x,y,z,w,h,d,m,tilt=0)=>{const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=tilt;o.receiveShadow=true;g.add(o);return o;};return {g,put,xf};}
 function sign(g,text,x,y,z,width,yaw=0,color='#294b3e'){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#f5ebcf';ctx.fillRect(0,0,512,128);ctx.strokeStyle=color;ctx.lineWidth=8;ctx.strokeRect(6,6,500,116);ctx.fillStyle=color;ctx.font='bold 64px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,86,480);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;textures.push(tex);const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});mats.push(m);const o=new T.Mesh(geo(new T.PlaneGeometry(width,width/4)),m);o.position.set(x,y,z);o.rotation.y=yaw;g.add(o);return o;}
 // Stepped platforms on both sides and a roof that follows the slope.
 function platforms(f,base,from,to,stop){const rel=u=>cableRailHeight(base+u)-cableRailHeight(base),mid=(from+to)/2,pitch=Math.atan2(rel(to)-rel(from),to-from),length=Math.hypot(to-from,rel(to)-rel(from));
  // One landing per level floor of the stopped car (six floors, 1.75 m apart), carried on past both ends as stairs.
  const pose=cableSample(stop,0),tilt=pose[4]-CABLE_CAR_SLOPE,centre=cableRun(stop)-base,floorAt=j=>{const x=(j+.5)*1.75,y=cableCarFloor(x);return [centre+x*Math.cos(tilt)-y*Math.sin(tilt),pose[3]-cableRailHeight(base)+x*Math.sin(tilt)+y*Math.cos(tilt)];};
  for(let j=-9;j<=8;j++){const [u,h]=floorAt(j);if(u>from-.9&&u<to+.9)for(const side of[-1,1])f.put(u,h-.06-1.3,side*2.55,1.78,2.6,2.3,stone);}
  f.put(mid,rel(mid)+5.1,0,length+2,.22,8.6,roofMat,pitch);f.put(mid,rel(mid)+5.28,0,length+2.4,.1,1.2,dark,pitch);
  for(let u=from+1;u<=to;u+=4.4)for(const side of[-1,1])f.put(u,rel(u)+3,side*3.55,.2,4.3,.2,wood);
  for(const side of[-1,1])for(let u=from+.7;u<to;u+=2.8)f.put(u,rel(u)+1.55,side*3.6,.08,1.1,.08,dark);
  // Night: a pool of light on every landing, and a lamp under the roof over every other one.
  lights.transform(f.xf);
  for(let j=-9;j<=8;j++){const [u,h]=floorAt(j);if(u<from-.9||u>to+.9)continue;for(const side of[-1,1]){lights.floor(u,h-.03,side*2.55,2.8,2.4);if(j%2===0){lights.box(u,rel(u)+4.86,side*1.85,.9,.06,.24,LAMP_WARM);lights.glow(u,rel(u)+4.78,side*1.85,LAMP_WARM);}}}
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
 // Night lamps off the platforms: the lower building's windows and door lamp, the covered walk, the winding room and the lookout.
 lights.transform(lower.xf);
 for(const s of[-1,1])lights.box(-6.5,2.3,s*5.012,4.3,1.4,.02,LAMP_WARM.map(v=>v*.55));
 lights.box(-10.12,2.85,0,.12,.08,.7,LAMP_WARM);lights.glow(-10.3,2.8,0,LAMP_WARM);lights.floor(-11.4,-.08,0,3.4,4);
 lights.transform(upper.xf);
 for(const z of[-2,2]){lights.box(8,4.36,z,10,.05,.25,LAMP_WARM);for(const x of[4.5,11.5])lights.glow(x,4.28,z,LAMP_WARM);}
 lights.floor(8,.53,0,12.4,8.4);
 for(const x of[-1,5,11]){lights.box(x,1.42,-11.6,.22,.2,.22,LAMP_WARM);lights.glow(x,1.42,-11.6,LAMP_WARM);lights.floor(x,-.03,-9.4,5.4,4.6);}
 lights.transform(null);
 for(const t of[.18,.5,.82]){const x=walkFrom[0]+(walkTo[0]-walkFrom[0])*t,y=walkFrom[1]+(walkTo[1]-walkFrom[1])*t;lights.box(x,walkBase+3.15,-y,.5,.06,.5,LAMP_WARM);lights.glow(x,walkBase+3.08,-y,LAMP_WARM);lights.floor(x,walkBase+.27,-y,3.8,3.8);}
 lights.build(root,'cable-car-night');
 // Cars: see buildCableCar below. Each car is four meshes (paint, glass, doors, lamps).
 const carMats=cableCarMaterials();mats.push(...Object.values(carMats));
 const cars=CABLE_CARS.map(car=>{const built=buildCableCar(car.id,carMats);root.add(built.g);geos.push(...built.geometries);
  // Glow round the head and tail lamps, recoloured with them.
  const glow=kit.builder();for(const spot of built.spots)glow.glow(...spot.p,LAMP_WHITE);const [points]=glow.build(built.g,'cable-car-lamps');
  return {...car,...built,points,dir:1};});
 const paintLamps=car=>{const lit=kit.level.lit,colors=car.points.geometry.attributes.color;car.setLamps(car.dir,lit);car.spots.forEach((spot,i)=>colors.setXYZ(i,...(spot.sx===car.dir?LAMP_WHITE:LAMP_RED)));colors.needsUpdate=true;};
 function update(time){
  const state=cableCarFrame(time);
  state.cars.forEach((c,i)=>{const car=cars[i],p=c.pose;car.g.position.set(p[0],p[3],-p[1]);car.g.rotation.set(0,p[2],p[4]-CABLE_CAR_SLOPE);car.setDoors(c.doors);car.setSpeed(state.speed);if(car.dir!==c.dir){car.dir=c.dir;paintLamps(car);}
   const rope=ropes[i],first=Math.min(rope.segments,Math.floor((c.s+5.9)/ROPE_STEP));rope.mesh.geometry.setDrawRange(first*6,(rope.segments-first)*6);});
  wheel.rotation.z=-state.rope/1.75;return state;
 }
 function setPhase(phase){const level=kit.setPhase(phase);setGlassGlow(carMats.glass,level,{strength:.55,clear:.4});for(const car of cars)paintLamps(car);return level;}
 update(0);setPhase('day');
 return {root,update,setPhase,cars,lights:kit,dispose(){for(const b of batches)b.dispose();ties.dispose();rollers.dispose();for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();kit.dispose();}};
}

// ---- The car ----------------------------------------------------------------------------------------------
// Two bodies joined in the middle. Seen from the side the whole car is one parallelogram: it is modelled as a
// level railcar and then sheared by the gradient (y += K·x), so roof and skirt run parallel to the rails while
// both end faces stay upright. Inside, six level floors step up the car. x = up the line, y = up, z = right.
const K=.5,CAR_W=1.25,CAR_L=5.2,CAR_GAP=.1,CAR_R=.22;
export const CABLE_CAR_BAYS=[-2.5,-1.5,-.5,.5,1.5,2.5].map(k=>k*1.75);// centres of the six floors
export const cableCarFloor=x=>K*x+1;// height of the floor of the bay centred at x
const CAR_PAINT={'cable-1':'#c1121c','cable-2':'#1e7550'};
// Heights above the rail line where the paint changes, then three rows that round the roof edge.
const CAR_ROWS=[[.42,0,0],[.66,0,0],[.9,0,0],[1.1,0,0],[1.5,0,0],[2.68,0,0],[3,0,0],[3.2,0,0],[3.3,.027,30],[3.373,.1,60],[3.4,.2,90]];
const DOOR=[1.78,3.28],DOOR_SLIDE=.73;
// How far the nose leans back at each height: tucked under at the bottom, upright to the sill, raked above it.
const noseRake=o=>o<.66?.02+.05*(.66-o)/.24:o<.9?.02*(.9-o)/.24:o<1.1?0:o<2.68?.22*(o-1.1)/1.58:.22+.35*(o-2.68);
const lin=hex=>new T.Color(hex).toArray();
const HEADLIGHT=[1,.96,.82];
function mesher(){
 const P=[],N=[],C=[];
 const tri=(a,b,c,col,out,norms)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n);if(l<1e-9)return;n=n.map(v=>v/l);const flip=n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0,pts=flip?[a,c,b]:[a,b,c],ns=norms?(flip?[norms[0],norms[2],norms[1]]:norms):null,cs=Array.isArray(col[0])?(flip?[col[0],col[2],col[1]]:col):[col,col,col];if(flip)n=n.map(v=>-v);for(let i=0;i<3;i++){P.push(...pts[i]);N.push(...(ns?ns[i]:n));C.push(...cs[i]);}};
 const quad=(p,col,out,norms)=>{const cs=Array.isArray(col[0])?col:[col,col,col,col];tri(p[0],p[1],p[2],[cs[0],cs[1],cs[2]],out,norms&&[norms[0],norms[1],norms[2]]);tri(p[0],p[2],p[3],[cs[0],cs[2],cs[3]],out,norms&&[norms[0],norms[2],norms[3]]);};
 // A box; with shear its floor and roof follow the gradient (y is then measured from the rail line).
 const box=(x0,x1,y0,y1,z0,z1,col,shear=false)=>{const v=(x,y,z)=>[x,y+(shear?K*x:0),z],c=[v(x0,y0,z0),v(x1,y0,z0),v(x1,y1,z0),v(x0,y1,z0),v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)];
  quad([c[0],c[1],c[2],c[3]],col,[0,0,z0-z1]);quad([c[4],c[5],c[6],c[7]],col,[0,0,z1-z0]);quad([c[0],c[3],c[7],c[4]],col,[x0-x1,0,0]);quad([c[1],c[2],c[6],c[5]],col,[x1-x0,0,0]);quad([c[3],c[2],c[6],c[7]],col,[0,1,0]);quad([c[0],c[1],c[5],c[4]],col,[0,-1,0]);};
 const wheel=(x,y,z,r,w,col)=>{const n=14;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,pa=[x+Math.cos(a)*r,y+Math.sin(a)*r],pb=[x+Math.cos(b)*r,y+Math.sin(b)*r];quad([[pa[0],pa[1],z-w],[pb[0],pb[1],z-w],[pb[0],pb[1],z+w],[pa[0],pa[1],z+w]],col,[Math.cos((a+b)/2),Math.sin((a+b)/2),0]);for(const s of[-1,1])tri([x,y,z+s*w],[pa[0],pa[1],z+s*w],[pb[0],pb[1],z+s*w],col,[0,0,s]);}};
 const geometry=size=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,size));return g;};
 return {P,tri,quad,box,wheel,geometry};
}
export function cableCarMaterials(){return {
 paint:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12}),
 glass:new T.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.06,metalness:.35,depthWrite:false}),
 lamp:new T.MeshBasicMaterial({vertexColors:true})};}
// Dark glass that catches a little sky towards the top.
const glassAt=o=>{const t=Math.max(0,Math.min(1,(o-.6)/2.5))**1.6;return [.01+.09*t,.022+.145*t,.038+.19*t,.61-.1*t];};
export function buildCableCar(id,materials=cableCarMaterials()){
 const red=lin(CAR_PAINT[id]),roofRed=red.map(v=>v*.6),white=lin('#e9ecec'),dark=lin('#141618'),under=lin('#26292c'),lining=lin('#d3d5ce'),floorCol=lin('#827765'),seat=lin('#305464'),seatBack=lin('#3c7681'),rail=lin('#d5dadb');
 const op=mesher(),gl=mesher(),lamp=mesher(),ends=[],spots=[],needles=[];
 // What each strip of the skin is, by its place along the body (tag) and its height band.
 const paint=(tag,o)=>{
  if(tag==='inner')return dark;if(o>=3.1)return red;
  if(tag==='white')return white;
  if(tag==='pillar')return o<.66?white:red;
  if(tag==='front')return o<.66?white:o>=1.1&&o<2.68?'glass':red;
  if(tag==='cab')return o<.66?white:o>=3?red:'glass';
  if(o<.9||o>=3)return red;
  return tag==='side'?'glass':tag==='door'?null:dark;};
 for(const sx of[-1,1]){
  // Plan outline of one body: the right-hand side from the joint to the nose, round the nose, and back.
  const first=[[0,'post'],[.1,'side'],[.89,'mull'],[.93,'side'],[DOOR[0]-.06,'mull'],[DOOR[0],'door'],[DOOR[1],'mull'],[DOOR[1]+.06,'side'],[3.96,'white'],[4.26,'cab'],[CAR_L-CAR_R,'pillar']].map(([t,tag])=>({t,z:CAR_W,nt:0,nz:1,tag,skew:t===3.96||t===4.26,arc:t===CAR_L-CAR_R}));
  for(const deg of[30,60,90]){const a=deg*Math.PI/180;first.push({t:CAR_L-CAR_R+CAR_R*Math.sin(a),z:CAR_W-CAR_R+CAR_R*Math.cos(a),nt:Math.sin(a),nz:Math.cos(a),arc:true,tag:deg<90?'pillar':'front'});}
  const cols=[...first];for(let i=first.length-1;i>=0;i--)cols.push({...first[i],z:-first[i].z,nz:-first[i].nz,tag:i?first[i-1].tag:'inner'});
  // Insetting (roof edge, inner lining) shrinks the corner radius; past the radius the corner becomes a point.
  const at=(c,row,inset=0)=>{const [o,roofIn]=row,inn=roofIn+inset,rr=Math.max(0,CAR_R-inn),side=Math.sign(c.z);let t,z;
   if(c.arc){t=CAR_L-inn-rr+rr*c.nt-noseRake(o);z=side*(CAR_W-inn-rr+rr*Math.abs(c.nz));}
   else{t=c.t+(c.skew?.6*Math.max(0,Math.min(1,(1.5-o)/.84)):0);z=c.z-c.nz*inn;}
   const x=sx*(CAR_GAP+t);return [x,o+K*x,z];};
  const normal=(c,row)=>{const a=row[2]*Math.PI/180,m=[sx*c.nt*Math.cos(a),Math.sin(a),c.nz*Math.cos(a)],n=[m[0]-K*m[1],m[1],m[2]],l=Math.hypot(...n);return n.map(v=>v/l);};
  cols.forEach((c,i)=>{const d=cols[(i+1)%cols.length];for(let b=0;b<CAR_ROWS.length-1;b++){const lo=CAR_ROWS[b],hi=CAR_ROWS[b+1],kind=paint(c.tag,lo[0]);if(!kind)continue;
   const pts=[at(c,lo),at(d,lo),at(d,hi),at(c,hi)],flat=c.tag==='inner',ns=flat?null:[normal(c,lo),normal(d,lo),normal(d,hi),normal(c,hi)],out=flat?[-sx,0,0]:ns[0].map((v,k)=>v+ns[2][k]);
   if(kind==='glass'){gl.quad(pts,[glassAt(lo[0]),glassAt(lo[0]),glassAt(hi[0]),glassAt(hi[0])],out,ns);continue;}
   op.quad(pts,kind,out,ns);
   if(!flat)op.quad([at(c,lo,.05),at(d,lo,.05),at(d,hi,.05),at(c,hi,.05)],lining,out.map(v=>-v),ns.map(n=>n.map(v=>-v)));}});
  // Roof panel and the ceiling under it.
  const top=CAR_ROWS.at(-1),ring=cols.map(c=>at(c,top)),up=[-K,1,0].map(v=>v/Math.hypot(K,1));
  for(const f of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(p[0],p[2])),[])){op.tri(ring[f[0]],ring[f[1]],ring[f[2]],roofRed,up,[up,up,up]);const low=f.map(i=>[ring[i][0],ring[i][1]-.1,ring[i][2]]);op.tri(low[0],low[1],low[2],lining,[0,-1,0]);}
  const X=(t0,t1)=>[sx*(CAR_GAP+t0),sx*(CAR_GAP+t1)].sort((a,b)=>a-b);
  op.box(...X(1,3.7),3.4,3.5,-.74,.74,roofRed.map(v=>v*.8),true);// cooler on the roof
  op.box(...X(0,CAR_L-.12),.4,.43,-1.2,1.2,under,true);// belly pan
  // Louvres and a fine cream coach line below the glass.
  for(let i=0;i<8;i++)op.box(...X(1.2+i*.32,1.3+i*.32),3.49,3.515,-.58,.58,under,true);
  for(const sd of [-1,1])for(const [a,b] of [[.04,1.75],[3.31,4.78]]){
   const z=sd*1.254;op.box(...X(a,b),.77,.822,z-.004,z+.004,white,true);
  }
  // Nose: grille in the lower panel, coupler, and two headlights in the pale band.
  const nose=o=>sx*(CAR_GAP+CAR_L-noseRake(o)+.012);
  op.quad([[nose(.7),.7+K*nose(.7),sx*.2],[nose(.7),.7+K*nose(.7),sx*.82],[nose(1.02),1.02+K*nose(1.02),sx*.82],[nose(1.02),1.02+K*nose(1.02),sx*.2]],dark,[sx,0,0]);
  for(let i=0;i<4;i++){const o=.75+i*.075;op.quad([[nose(o)+sx*.004,o+K*nose(o),sx*.23],[nose(o)+sx*.004,o+K*nose(o),sx*.79],[nose(o)+sx*.004,o+.02+K*nose(o),sx*.79],[nose(o)+sx*.004,o+.02+K*nose(o),sx*.23]],under.map(v=>v*2.2),[sx,0,0]);}
  op.box(...X(CAR_L-.15,CAR_L+.14),.2,.36,-.1,.1,under,true);
  const lampFrom=lamp.P.length/3;
  for(const z of[-.8,.8]){const a=nose(.48),b=nose(.62);lamp.quad([[a,.48+K*a,z-.2],[a,.48+K*a,z+.2],[b,.62+K*b,z+.2],[b,.62+K*b,z-.2]],HEADLIGHT,[sx,0,0]);const c=nose(.55)+sx*.12;spots.push({sx,p:[c,.55+K*c,z]});}
  ends.push({sx,first:lampFrom,last:lamp.P.length/3});
 }
 // Gangway bellows between the bodies, underframe, bogies and wheels.
 op.box(-CAR_GAP-.01,CAR_GAP+.01,.5,3.32,-1.14,1.14,dark,true);
 op.box(-5.05,5.05,.13,.41,-.98,.98,under,true);
 for(const c of[-2.7,2.7]){for(const z of[-1,1])op.box(c-1.5,c+1.5,.08,.3,z*.6-.05,z*.6+.05,dark,true);for(const dx of[-1.05,1.05])for(const z of[-.53,.53])op.wheel(c+dx,K*(c+dx)+.27,z,.27,.06,lin('#4a4f52'));}
 // A sloping console at either end. Gauge faces sit in the same buffers as the shell and lamps.
 for(const side of [-1,1]){
  const up=side>0,cy=up?4.103:-.91,cx=side*(up?4.8:4.96);
  const point=(z,h,d=0)=>[cx+side*((up?0:.75)*h-(up?1:.66)*d),cy+(up?1:.66)*h+(up?0:.75)*d,z];
  const normal=[-side,up?0:1,0];
  const plate=(m,z,h,w,t,d,col)=>m.quad([point(z-w,h-t,d),point(z+w,h-t,d),point(z+w,h+t,d),point(z-w,h+t,d)],col,normal);
  const desk=(a,b,y0,y1,z0,z1,col)=>op.box(...[a*side,b*side].sort((a,b)=>a-b),y0,y1,z0,z1,col);
  desk(up?4.73:4.78,5.07,cy-.43,cy-.122,-.86,.86,under);
  desk(up?4.81:5.052,5.081,cy-.13,cy+.096,-.68,.68,lin('#273541'));
  plate(op,0,0,.68,.125,0,lin('#516272'));
  plate(op,0,0,.65,.111,.004,lin('#162331'));
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,b=a+Math.PI/16,v=(r,a,d)=>point(r*Math.cos(a),r*Math.sin(a),d);
   op.quad([v(.091,a,.006),v(.105,a,.006),v(.105,b,.006),v(.091,b,.006)],rail,normal);
   if(i<21||i>27)lamp.quad([v(i%4?.078:.065,a,.009),v(.089,a,.009),v(.089,a+.052,.009),v(i%4?.078:.065,a+.052,.009)],(up?i<3:i>12&&i<16)?[1,.58,.19]:[.52,.94,1],normal);
  }
  const offset=lamp.P.length/3;
  lamp.tri(point(-.006,0,.012),point(.006,0,.012),point(0,.08,.012),[1,.56,.08],normal);
  needles.push({offset,point,side});
  for(const z of [-1,1]){
   for(let i=0;i<4;i++){
    const x=z*(.148+.058*i);plate(op,x,0,.024,.04,.012,lining);
    plate(lamp,x,.015,.019,.014,.014,i===2?[1,.67,.19]:[.16,.95,.68]);
    plate(op,x,-.018,.018,.011,.014,dark);
   }
   desk(4.76,4.9,cy-.13,cy+.02,z*.48-.06,z*.48+.06,dark);
   desk(4.79,4.826,cy,cy+.118,z*.48-.019,z*.48+.019,rail);
   desk(4.77,4.851,cy+.094,cy+.147,z*.48-.09,z*.48+.09,z===side?red:under);
  }
 }
 // Inside: stepped floors, benches facing the valley, grab poles by the doors, a desk at each end.
 CABLE_CAR_BAYS.forEach((c,k)=>{const f=cableCarFloor(c),x0=Math.max(c-.875,-5.02),x1=Math.min(c+.875,5.02),pit=k===0?.45:0;
  op.box(k===0?-4.5:x0,x1,f-.1,f,-1.17,1.17,floorCol);op.box((k===0?-4.5:x0),(k===0?-4.5:x0)+.04,f-.875,f,-1.17,1.17,floorCol);
  if(k===0){op.box(x0,-4.5,f-pit-.1,f-pit,-1.17,1.17,floorCol);}
  if(k===5)op.box(4.86,5.04,f+.55,f+.8,-.95,.95,under);
  const edge=k===0?-4.5:x0;
  op.box(edge,edge+.046,f,f+.006,-1.16,1.16,lin('#efbd58'));
  for(const z of[-.29,.29])op.box(edge,x1,f+.001,f+.004,z-.008,z+.008,rail);
  const rows=k===0?[.35]:k===5?[-.45]:k===1||k===4?[]:[-.45,.35];
  for(const dx of rows)for(const z of[-1,1]){op.box(c+dx-.22,c+dx+.22,f+.36,f+.45,z*.3,z*1.13,seat);op.box(c+dx+.17,c+dx+.24,f+.45,f+.95,z*.3,z*1.13,seatBack);
   op.box(c+dx+.15,c+dx+.25,f+.87,f+.97,z*.34,z*1.09,lin('#f7e2bb'));
   op.box(c+dx+.137,c+dx+.246,f+.77,f+.79,z*.305,z*1.12,lin('#e9ad4d'));
   op.box(c+dx-.16,c+dx+.16,f,f+.36,z*.4,z*1.1,under);}
  if(k===1||k===4)for(const dx of[-.82,.82])for(const z of[-.48,.48])op.box(c+dx-.02,c+dx+.02,f,K*(c+dx)+3.3,z-.02,z+.02,rail);
  lamp.box(Math.max(c-.6,-4.3),Math.min(c+.6,4.3),3.3,3.33,-.1,.1,[1,.93,.74],true);});
 // Door leaves: glass panels that slide apart along the body. Kept as records so setDoors can move them.
 const leafVerts=[],leafCols=[];
 const leafQuad=(sx,zs,t0,t1,o0,o1,dir,cols,lift=0)=>{const v=[[t0,o0],[t1,o0],[t1,o1],[t0,o1]],order=sx*zs>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const i of order){leafVerts.push({sx,zs,t:v[i][0],o:v[i][1],dir,lift});leafCols.push(...(Array.isArray(cols[0])?cols[i]:cols));}};
 const frame=[.02,.022,.026,1];
 for(const sx of[-1,1])for(const zs of[-1,1])for(const dir of[-1,1]){const mid=(DOOR[0]+DOOR[1])/2,t0=dir<0?DOOR[0]:mid,t1=dir<0?mid:DOOR[1],a=glassAt(.9),b=glassAt(3);
  leafQuad(sx,zs,t0,t1,.9,3,dir,[a,a,b,b]);
  for(const [u0,u1,o0,o1] of[[t0,t0+.035,.9,3],[t1-.035,t1,.9,3],[t0,t1,.9,.96],[t0,t1,2.95,3]])leafQuad(sx,zs,u0,u1,o0,o1,dir,frame,.004);}
 const doorGeo=new T.BufferGeometry(),doorPos=new Float32Array(leafVerts.length*3),doorNormal=new Float32Array(leafVerts.length*3);leafVerts.forEach((v,i)=>doorNormal[i*3+2]=v.zs);
 doorGeo.setAttribute('position',new T.BufferAttribute(doorPos,3));doorGeo.setAttribute('normal',new T.BufferAttribute(doorNormal,3));doorGeo.setAttribute('color',new T.Float32BufferAttribute(leafCols,4));
 let shown=-1;
 const setDoors=open=>{if(open===shown)return;shown=open;const out=.014+.05*Math.min(1,open*5);leafVerts.forEach((v,i)=>{const x=v.sx*(CAR_GAP+v.t+v.dir*DOOR_SLIDE*open);doorPos[i*3]=x;doorPos[i*3+1]=v.o+K*x;doorPos[i*3+2]=v.zs*(CAR_W+out+v.lift);});doorGeo.attributes.position.needsUpdate=true;};
 setDoors(0);
 const g=new T.Group(),geometries=[op.geometry(3),gl.geometry(4),doorGeo,lamp.geometry(3)],[body,glass,doors,lamps]=[materials.paint,materials.glass,materials.glass,materials.lamp].map((m,i)=>{const mesh=new T.Mesh(geometries[i],m);mesh.frustumCulled=false;g.add(mesh);return mesh;});
 body.castShadow=true;body.receiveShadow=true;glass.renderOrder=2;doors.renderOrder=3;
 // From dusk on the two lamps at the leading end shine white and those at the trailing end red; by day both ends stay as built.
 let lampKey=null;const lampColors=geometries[3].attributes.color;
 const setLamps=(dir,lit)=>{const key=lit?dir:0;if(key===lampKey)return;lampKey=key;for(const e of ends){const col=!lit?HEADLIGHT:e.sx===dir?LAMP_WHITE:LAMP_RED;for(let i=e.first;i<e.last;i++)lampColors.setXYZ(i,...col);}lampColors.needsUpdate=true;};
 const needlePos=geometries[3].attributes.position;
 function setSpeed(speed){
  const a=3.85-4.55*Math.min(1,speed/9);
  for(const {point,offset,side} of needles)for(const [i,z,h] of [[0,0,side*.007],[1,0,-side*.007],[2,.083,0]])
   needlePos.setXYZ(offset+i,...point(side*z*Math.cos(a)-h*Math.sin(a),z*Math.sin(a)+side*h*Math.cos(a),.012));
  needlePos.needsUpdate=true;
 }
 setSpeed(0);
 return {g,setDoors,setSpeed,setLamps,spots,geometries,triangles:geometries.reduce((n,x)=>n+x.attributes.position.count/3,0)};
}
