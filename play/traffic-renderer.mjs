import {readPackedModel} from './packed-model.mjs';
import {roadInterior,roadShade} from './road-cabin.mjs';
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {MOUNTAIN_BUS_ID,MOUNTAIN_MINIBUS_ID,MOUNTAIN_CAMPER_ID} from './mountain-road.mjs?v=drive-view-2';
import {carTex,sedanEndZ,vehicleRaw} from './vehicle-source.mjs?v=service-fleet-1';
import {loadRoadVehicle} from './road-vehicle-assets.mjs?v=packed-1';
import {selectedVehicles} from './traffic-selection.mjs?v=camp-kitchen-1';
import {TRAFFIC_VEHICLES,trafficFrame} from './traffic-route.mjs?v=camp-kitchen-1';
const wagonCabin={eye:[-.424,1.32,.46],drop:6.4};
const cabins=new Map([
 ['family-wagon',wagonCabin],['ambulance',wagonCabin],
 ['sports-car',{eye:[-.385,1.015,.06],drop:3.51,headlightHeight:.48}],
 ['srv',{eye:[-.45,1.46,.08],drop:6.4,headlightHeight:.93}],
 ['kei-truck',{eye:[-.33,1.39,.66],drop:6.4,headlightHeight:.72}],
 ['city-bus',{eye:[-.55,1.79,2.94],drop:3.07,headlightHeight:.78}],
 ['fire-engine',{eye:[-.51,1.85,1.76],drop:3.5,sideEye:[-.51,1.85,2.05],sideDrop:3,headlightHeight:.83}],
 ['refuse-truck',{eye:[-.416,1.75,1.50],drop:6.4,headlightHeight:.907}],
 ['camper-van',{eye:[-.455,1.555,1.70],drop:3.51,headlightHeight:.81}],
 ['food-truck',{eye:[-.40,1.50,1.12],drop:6.4,headlightHeight:.83}]
]);
const separateSeats={
 nbox:[-.32,1.39,.43],scania:[-.57,2.51,2.27],unic:[-.46,1.83,1.92],sedan:[-.34,1.14,.23],
 van:[-.41,1.55,1.46],work:[-.41,1.55,1.46],aerial:[-.46,1.83,1.92],marking:[-.51,1.87,2.37],
 [MOUNTAIN_BUS_ID]:[-.55,1.69,4.27],[MOUNTAIN_MINIBUS_ID]:[-.5,1.67,2.15]
};
separateSeats.taxi=separateSeats.police=separateSeats.sedan;
export const hasRoadCabin=id=>cabins.has(id)||Object.hasOwn(separateSeats,id);
export function createTrafficRenderer(){
 const root=new T.Group();root.name='street-traffic';
 const interior=roadInterior(root),shade=roadShade();
 // Sky and horizon bands on opaque windows. Keep the original palette and panel UV seams.
 function glazing(canvas,u,v){
  const ctx=canvas.getContext('2d'),w=canvas.width/8,x=u*w,y=v*w;
  const sky=ctx.createLinearGradient(x,y,x+w*.1,y+w);
  for(const [t,c] of [[0,'#7393aa'],[.41,'#39546b'],[.48,'#486377'],[.51,'#263747'],[1,'#101f30']])sky.addColorStop(t,c);
  ctx.fillStyle=sky;ctx.fillRect(x,y,w,w);
 }
 const skin=carTex();glazing(skin,1,1);glazing(skin,2,4);
 const texture=new T.CanvasTexture(skin);texture.flipY=false;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map:texture,roughness:.42,metalness:.14,side:T.DoubleSide});
 const roofLamp=mat.clone();
 roofLamp.emissive.set(0xffffff);
 roofLamp.emissiveMap=texture;
 const lamps=new T.MeshStandardMaterial({color:'#fff2cd',emissive:'#fff0ce',emissiveIntensity:2});
 const tails=new T.MeshStandardMaterial({color:'#a71d19',emissive:'#ff2318',emissiveIntensity:1.4});
 let items=[],selection=[],lastTime=0,selectionTicket=0;const cache=new Map();
 function headlight(group,z,height=.8){
  const beam=new T.SpotLight('#fff1cc',0,32,.48,.65,1.3),target=new T.Object3D();
  beam.position.set(0,height,z);target.position.set(0,-.25,z+15);beam.target=target;group.add(beam,target);
  return beam;
 }
 async function buildGlbVehicle(id){
  const asset=new URL(`./assets/road-vehicles/${id}.glb.packed.gz`,import.meta.url);
  const buffer=await readPackedModel(asset);
  const {scene}=await new GLTFLoader().parseAsync(buffer,'');
  scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;
   const m=o.material;
   if(/ライト|前照灯|ヘッドランプ|尾灯|テールランプ/.test(m.name)){m.emissive.copy(m.color);m.emissiveIntensity=.64;}
   if(m.transparent){m.roughness=.115;m.metalness=.12;}
   if(/窓ガラス|映り込み/.test(m.name)){m.emissive.set('#183446');m.emissiveIntensity=.48;}}});
  const body=new T.Group();
  body.name=id;body.add(scene);body.visible=false;root.add(body);
  const bounds=new T.Box3().setFromObject(body);
  shade(body,bounds);
  return {id,groups:[body],beam:headlight(body,bounds.max.z,cabins.get(id)?.headlightHeight??.86),bounds};
 }
 async function build(v){
  let material=mat,raw;
  if(['van','work','marking'].includes(v.id)){
   const asset=await loadRoadVehicle(v.id),c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');asset.colors.forEach((rgb,i)=>{ctx.fillStyle='rgb('+rgb.join(',')+')';ctx.fillRect(i%8*8,Math.floor(i/8)*8,8,8);});ctx.fillStyle='#dce4e7';ctx.fillRect(56,56,8,8);
   const glassIndex=v.id==='marking'?7:9;
   glazing(c,glassIndex%8,Math.floor(glassIndex/8));
   const tx=new T.CanvasTexture(c);tx.flipY=false;tx.colorSpace=T.SRGBColorSpace;tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearFilter;material=new T.MeshStandardMaterial({map:tx,roughness:.46,metalness:.13,side:T.DoubleSide});
   raw={v:[],i:[],n:0};for(const part of asset.parts){for(let i=0;i<part.n;i++){const row=part.v.slice(i*9,i*9+9);if(part.plain){row[6]=.9375;row[7]=.9375;}else if(Math.floor(row[6]*8)+8*Math.floor(row[7]*8)===glassIndex){
    const h=v.id==='marking'?2.36:1.81;
    row[7]=(Math.floor(glassIndex/8)+.1+.8*T.MathUtils.clamp((h-row[1])/.52,0,1))/8;
   }raw.v.push(...row);}for(const i of part.i)raw.i.push(i+raw.n);raw.n+=part.n;}
  }else raw=vehicleRaw(v.id);
  const groups=[new T.Group(),new T.Group()];
  groups.forEach((group,i)=>group.name=v.id+'-'+i);
  // The original renderer accepts both windings without flipping its supplied normals.
  // Align faces to those normals before Three's double-sided lighting is applied.
  for(let j=0;j<raw.i.length;j+=3){
   const [a,b,c]=raw.i.slice(j,j+3).map(i=>raw.v.slice(i*9,i*9+6)),u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);
   const dot=(u[1]*w[2]-u[2]*w[1])*a[3]+(u[2]*w[0]-u[0]*w[2])*a[4]+(u[0]*w[1]-u[1]*w[0])*a[5];
   if(dot<0)[raw.i[j+1],raw.i[j+2]]=[raw.i[j+2],raw.i[j+1]];
  }
  for(let part=0;part<(v.id==='scania'?2:1);part++){
   const vertices=[],normals=[],uv=[],indices=[];
   const localIndex=new Int32Array(raw.n).fill(-1);
   for(const i of raw.i){
    if(raw.scParts&&raw.scParts[i]!==part)continue;
    if(localIndex[i]===-1){
     localIndex[i]=vertices.length/3;
     const j=i*9;
     vertices.push(raw.v[j],raw.v[j+1],raw.v[j+2]);
     normals.push(raw.v[j+3],raw.v[j+4],raw.v[j+5]);
     uv.push(raw.v[j+6],raw.v[j+7]);
    }
    indices.push(localIndex[i]);
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(indices);
   g.computeBoundingSphere();
   if(raw.roofLampRange){
    const [start,end]=raw.roofLampRange;
    g.addGroup(0,start,0);
    g.addGroup(start,end-start,1);
    g.addGroup(end,indices.length-end,0);
   }
   const m=new T.Mesh(g,raw.roofLampRange?[material,roofLamp]:material);m.castShadow=true;m.receiveShadow=true;groups[part].add(m);groups[part].visible=false;root.add(groups[part]);
  }
  const bounds=new T.Box3().setFromObject(groups[0]),known={nbox:[.48,.81,1.71,-1.72],unic:[.65,.80,2.84,-2.86],scania:[1,.85,3.32,-11.59],van:[.72,.55,2.35,-2.42],work:[.72,.55,2.35,-2.394],sedan:[.60,.72,2.25,-2.25],aerial:[.65,.80,2.84,-2.86]};
  const [w,y,z,rear]=known[v.id]||[.65,.99,bounds.max.z+.012,bounds.min.z-.012];
  if(['sedan','taxi','police'].includes(v.id)){
   // Follow the sweep of the lens so the thin illuminated strip stays inside its housing.
   for(const side of [-1,1])for(const dir of [-1,1]){
    const vertices=[],indices=[];
    for(let i=0;i<=6;i++){
     const t=i/6,x=side*(.398+.349*t),y=.726+.021*t;
     for(const h of [y,y+(dir>0?.027:.037)])vertices.push(x,h,sedanEndZ(x,h,dir*2.257));
     if(i){const n=i*2;indices.push(n-2,n,n-1,n-1,n,n+1);}
    }
    if(side*dir<0)indices.reverse();
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
    groups[0].add(new T.Mesh(geo,dir>0?lamps:tails));
   }
  }else for(const side of[-1,1]){
   const head=new T.Mesh(new T.BoxGeometry(v.id==='nbox'?.18:.25,.08,.025),lamps);head.position.set(side*w,y,z);groups[0].add(head);
   const tail=new T.Mesh(new T.BoxGeometry(.12,.12,.025),tails);tail.position.set(side*w,.78,rear);groups[v.id==='scania'?1:0].add(tail);
  }
  shade(groups[0],bounds);
  if(v.id==='scania')shade(groups[1],new T.Box3().setFromObject(groups[1]));
  return{...v,groups,beam:headlight(groups[0],z),bounds};
 }
 function vehicle(id){
   if(!cache.has(id)){
    const loading=(cabins.has(id)||id===MOUNTAIN_BUS_ID||id===MOUNTAIN_MINIBUS_ID)?buildGlbVehicle(id):build(TRAFFIC_VEHICLES.find(v=>v.id===id));
    cache.set(id,loading.catch(e=>{cache.delete(id);throw e;}));
   }
   return cache.get(id);
 }
 async function shuttle(){
  const model=await vehicle(MOUNTAIN_BUS_ID);
  return model.groups[0].children[0].clone();
 }
 async function select(ids,{mountain=false}={}){
  const next=mountain?[MOUNTAIN_BUS_ID,MOUNTAIN_MINIBUS_ID,'nbox',MOUNTAIN_CAMPER_ID]:selectedVehicles(ids),ticket=++selectionTicket;
  const result=await Promise.all(next.map(vehicle));
  if(ticket!==selectionTicket)return;
  for(const item of items){item.groups.forEach(g=>g.visible=false);item.beam.intensity=0;}
  items=result;selection=mountain?[]:next;update(lastTime, mountain?frame:null);phase(currentPhase);
 }
 let currentPhase='day';
 let frame=[];
 let previousFrame=[],elapsed=0;
 function update(time,customFrame=null){
  interior.hide();previousFrame=frame;elapsed=time-lastTime;lastTime=time;frame=customFrame||trafficFrame(time,selection);for(let i=0;i<items.length;i++)for(let part=0;part<items[i].groups.length;part++){const f=frame.find(f=>f.id===items[i].id);items[i].groups[part].visible=!!f;if(!f)continue;const p=part?f.trailer:f.body;items[i].groups[part].position.set(p[0],Number.isFinite(p[3])?p[3]:-.415,-p[1]);items[i].groups[part].rotation.set(-(p[4]||0),p[2]+Math.PI/2,0,'YXZ');}}
 function camera(index,portrait=false,look="outside"){const id=typeof index==='string'?index:TRAFFIC_VEHICLES[index]?.id,f=frame.find(v=>v.id===id)||frame[0],item=items.find(v=>v.id===f?.id);if(!f)return null;const p=f.body,a=p[2],b=item?.bounds,length=b?b.max.z-b.min.z:6,large=f.id==='scania';
  // Both the in-car display and the controls use the distance travelled in the same simulation tick.
  const prev=previousFrame.find(v=>v.id===f.id)?.body;
  const kmh=prev&&elapsed>0&&elapsed<.5?Math.round(3.6*Math.hypot(p[0]-prev[0],p[1]-prev[1])/elapsed):0;
  const speed=kmh<150?kmh:0;
  if(item&&look!=='outside'){
   const seat=item.groups[0],side=look==='left'?1:look==='right'?-1:0;
   const cabin=cabins.get(f.id);
   const eye=new T.Vector3(...(cabin?(side&&cabin.sideEye||cabin.eye):separateSeats[f.id]));
   const position=seat.localToWorld(eye.clone());
   const target=seat.localToWorld(eye.add(new T.Vector3(side*25,side?-(cabin?.sideDrop??3):-(cabin?.drop??5.9),side?2:25)));
   if(!cabin)for(const group of item.groups)group.visible=false;
   interior.place(f.id,position,seat,speed);
   if(!cabin&&side<0){
    const shift=new T.Vector3(.11,.04,.035).applyQuaternion(seat.quaternion);
    position.add(shift);target.add(shift);target.y-=1.8;
   }
   return {speed,position,target,fov:side?60:portrait?72:64};
  }
  if(f.id===MOUNTAIN_BUS_ID){
   const d=portrait?14:10,side=portrait?12:8;
   return {speed,
    position:new T.Vector3(p[0]+d*Math.cos(a)+side*Math.sin(a),p[3]+6.5,-p[1]-d*Math.sin(a)+side*Math.cos(a)),
    target:new T.Vector3(p[0],p[3]+1.7,-p[1])
   };
  }
  const d=(large?20:Math.max(8,length*1.8))*(portrait?1.4:1),side=large?10:Math.max(7,length);return{speed,position:new T.Vector3(p[0]+d*Math.cos(a)+side*Math.sin(a),(p[3]||0)+(large?12:Math.max(7,(b?.max.y||3)*2)),-p[1]-d*Math.sin(a)+side*Math.cos(a)),target:new T.Vector3(p[0]-(large?4:0)*Math.cos(a),(p[3]||0)+1,-p[1]+(large?4:0)*Math.sin(a))};}
 function phase(value){currentPhase=value;roofLamp.emissiveIntensity=value==='night'?.95:value==='sunset'?.55:.14;lamps.emissiveIntensity=value==='night'?3:1;tails.emissiveIntensity=value==='night'?2:.5;for(const item of items)item.beam.intensity=value==='night'?25:value==='sunset'?5:0;}
 return{root,select,shuttle,update,camera,phase,get frame(){return frame;}};
}
