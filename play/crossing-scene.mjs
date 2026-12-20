import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {readPackedModel} from './packed-model.mjs';
import {createSky} from './sky.mjs?v=rail-90';
import {preparePaint} from './train-paint.mjs?v=rail-90';
import {decoratePaint} from './train-decorated-paint.mjs?v=train-lamps-1';
import {isLimitedExpress,hasNamedParts} from './train-types.mjs?v=rail-90';
import {setTrainWindowLights} from './train-lighting.mjs?v=rail-90';
import {layout,roadStep} from './crossing-run.mjs?v=crossing-1';

const loader=new GLTFLoader();
const bounds=o=>new T.Box3().setFromObject(o);
function release(root){
 const set=new Set();
 root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh){set.add(o.geometry);for(const m of [].concat(o.material)){set.add(m);if(m.map)set.add(m.map);}}});
 for(const item of set)item.dispose();
 root.removeFromParent();
}
// Use the same named parts, colours, lettering, wraps and decorations as the train workshop.
export async function consist({type,design}){
 let model;
 if(isLimitedExpress(type)){
   const {createLimitedExpress}=await import('./limited-express-model.mjs?v=train-lamps-1');
   model=createLimitedExpress(type,{count:1,cars:[{kind:'cab',orientation:'front',roofVariant:'plain'}]},design);
 }else{
   const spec=(await (await fetch('./assets/consist-models.json')).json()).trains[type];
   const url='./assets/'+spec.cab.asset;
   const {scene}=type==='express-long'?await loader.parseAsync(await readPackedModel(url+'.packed.gz'),''):await loader.loadAsync(url);
   const root=new T.Group(),parts={};scene.updateMatrixWorld(true);
   for(const name of ['body','bogieFront','bogieBack']){
     const group=parts[name]=new T.Group();root.add(group);
     if(!hasNamedParts(type))scene.traverse(o=>{
       if(o.isMesh&&(o.name===name||o.name.startsWith(name+'_'))){
         const m=new T.Mesh(o.geometry,o.material);m.applyMatrix4(o.matrixWorld);group.add(m);
       }
     });
     if(!group.children.length)group.add(scene.getObjectByName(name).clone(true));
   }
   const cars=[{parts}];
   model={root,cars,train:type,length:spec.cab.bodyLength,paint:preparePaint(root,cars,design,spec.paintProfile)};
 }
 const {root,paint}=decoratePaint(model,design);
 const dispose=()=>{paint?.dispose();release(root);};
 if(paint?.ready&&!await paint.ready()){dispose();throw Error('ラッピングをよみこめません');}
 const b=bounds(root),size=b.getSize(new T.Vector3()),unit=new T.Group();
 const scale=Math.min(3.15/size.z,22/size.x);
 root.position.copy(b.getCenter(new T.Vector3())).multiplyScalar(-scale);
 root.position.y=.09-b.min.y*scale;root.scale.setScalar(scale);unit.add(root);
 const len=size.x*scale,train=new T.Group();
 unit.position.x=-len/2;train.add(unit);
 if(!['tram','steam','freight'].includes(type)){
   const tail=unit.clone();tail.rotation.y=Math.PI;tail.position.x-=len+.24;train.add(tail);
 }
 train.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 return {type,models:[train,train.clone()],length:len*train.children.length+.24,dispose};
}
export async function motor(){
 return Promise.all(['family-wagon','city-bus','kei-truck'].map(async(id,i)=>{
   const {scene}=await loader.parseAsync(await readPackedModel('./assets/road-vehicles/'+id+'.glb.packed.gz'),'');
   const b=bounds(scene),length=[4.3,8,3.6][i],k=length/(b.max.z-b.min.z);
   scene.scale.setScalar(k);scene.position.set(-(b.max.x+b.min.x)*k/2,.04-b.min.y*k,-b.max.z*k);
   scene.traverse(o=>{if(o.isMesh)o.castShadow=true;});
   const group=new T.Group();group.add(scene);return {group,length};
 }));
}
export function landscape(scene,kind,place,day){
 const root=new T.Group(),{width:w,depth:d,single,walk}=layout(kind),night=day===2;
 scene.add(root);
 const sky=createSky(night|| (day===1?'sunset':false));scene.background=sky;
 scene.fog=new T.FogExp2(['#c9e4ed','#f9c3a3','#152340'][day],night?.016:.009);
 const hemi=new T.HemisphereLight(['#fffaff','#ffdfcd','#8ba4ef'][day],'#aca6a1',night?.83:1.86);
 const sun=new T.DirectionalLight(['#fff8e9','#ffbe7d','#a2c9ff'][day],night?.52:2.34);
 sun.position.set(-22,day===1?10:30,19);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:22,bottom:-22,near:1,far:95});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;root.add(hemi,sun);
 if(night){const light=new T.PointLight('#ffdfab',55,21);light.position.set(0,6,d/2);root.add(light);}
 const batches=[[],[],[],[]],obj=new T.Object3D();
 function box(x,y,z,a,b,c,color,shape=0,angle=0){
   obj.position.set(x,y,z);obj.scale.set(a,b,c);obj.rotation.set(0,angle,0);obj.updateMatrix();
   batches[shape].push([obj.matrix.clone(),new T.Color(color)]);
 }
 function tree(x,z,h){
   box(x,h*.27,z,.28,h*.54,.28,0x65503d);
   box(x,h*.72,z,h*.32,h*.44,h*.32,place===3?0x307060:0x609544,place===3?2:1);
 }
 const sea=place===2,rural=place===1;
 box(0,-.53,sea?86:0,310,.8,sea?202:310,rural?0x98b65c:0x819765);
 if(sea){
   box(0,-.54,-80,340,.38,132,0x209ec1);
   box(0,-.1,-15,280,.07,4,0xeacb8e);
   for(let i=0;i<90;i++)box(i*37%173-90,-.33,-18-i*29%58,1+i%5,.03,.15,0x99e5ee);
   for(const x of [-23,18,45]){
     box(x,.1,-45,6,1.2,2.5,0xf7f3ea);box(x,1,-45,3,.8,2,0xe67d54);box(x,2,-45,.12,3,.12,0x423c41);
   }
 }
 for(let i=-6;i<=6;i++){
   const h=(place===3?38:sea?7:13)+Math.sin(i*9)*6;
   box(i*23,-2,-(sea?103:68)-Math.cos(i*3)*10,32,h,31,i%2?0x488175:0x557d6c,2);
 }
 for(const side of [-1,1]){
   for(let i=-6;i<=6;i++){
     if(!i||sea&&side<0||side>0&&Math.abs(i)<4)continue;
     const x=i*11,z=side*(17+(i%3)*1.4);
     if(rural){
       box(x,-.08,z,10,.1,14,0xb2c650);
       for(let j=0;j<15;j++)box(x-4.7+j*.65,.08,z,.18,.28,13,0xe2cf58);
     }
     if(place===3||rural||sea){
       for(let j=0;j<6;j++)tree(x+Math.sin(j*5)*5,z+side*(rural?11+j:j*2),3+(i*j+30)%6);
       if(place!==1||i%3)continue;
     }
     const h=place===0?10+(i*i*13)%23:5.7,zh=rural?z+side*20:z;
     box(x,h/2,zh,8.5,h,8,[0xf0e3ce,0xd6d4ca,0xe1bda5,0xc3cbd2][Math.abs(i)%4]);
     box(x,h+.1,zh,9,.35,8.5,0x45566a);
     if(place!==0)box(x,h+.28,zh,6.3,1.9,6.3,0x845145,2,Math.PI/4);
     for(let j=1.7;j<h;j+=3.1){
       for(let a=-3;a<=3;a+=2){
         const lit=day&&(a+j+i)%3>0;
         box(x+a,j,zh-side*4.02,1.38,1.34,.09,lit?0xffda8c:0x405567,lit?3:0);
       }
       box(x,j-1,zh-side*4.2,8.7,.17,.6,0xf6eddf);
     }
     tree(x+4.7,zh-side*4.8,4.1);
   }
 }
 // Station canopy and platform set back from the near gate.
 if(place===0){
   box(-24,.55,-d/2-2,30,1.15,4,0x989592);box(-24,1.15,-d/2-.5,30,.05,.32,0xf4bf40);
   box(-24,5,-d/2-2,31,.3,5,0x345964);
   for(let x=-38;x< -8;x+=5){box(x,3,-d/2-2,.23,4,.23,0xe7e0cb);box(x,4.8,-d/2-1,3,.1,.18,0xfff9cc,3);}
 }
 const asphalt=0x52585f;
 box(0,-.045,0,w,.09,180,asphalt);
 if(sea){
   box(0,-.3,-54,w+4,.45,78,0x929da5);
   for(const s of [-1,1])box(s*(w/2+1.8),.55,-54,.2,.96,78,0xd9dfd8);
 }
 // Painted edge, kerb, bollards and planting near the viewer.
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
     const x=s*(w/2+1.7),z=d/2+1.8+j*1.85;
     box(x,.42,z,.11,.78,.11,0xe6e3d0);box(x,.7,z,.125,.095,.125,0xf29135);
   }
   for(let i=0;i<21;i++){
     const x=s*(w/2+2.5+i*.65),z=d/2+1.35+Math.sin(i*2)*.38;
     box(x,.15,z,.62,.42+.07*Math.cos(i),.63,i%2?0x559444:0x71ad52,1);
     for(let j=0;j<3;j++)box(x+.21*j-.19,.5+.04*j,z+.14,.108,.099,.11,i%3?0xffbb51:0xffece4,1);
   }
 }

 for(const s of [-1,1]){
   const z=s*(d/2+1.4);
   box(s*w*.23,.025,z,w*.44,.034,.38,0xfff6df);
   box(s*(w/2-.2),.014,s*42,w<4?.085:.15,.02,82-d,0xfdf8e4);
   box(s*(w/2+1),.03,s*(40+d/2),1.9,.18,80,0xb2ac9e);
   if(!walk)for(let i=0;i<10;i++)box(0,.01,s*(d/2+4+i*6),.13,.02,3.5,0xffd372);
   for(let i=0;i<20;i++){
     const x=s*(w/2+1+i*3);
     for(const a of [-1,1]){
       box(x,.61,a*d/2,.11,1.4,.12,0x74868b);
       if(i%2===0&&(a<0||i>7))tree(x, a*(d/2+3),2+i%3);
     }
   }
   for(const y of [.45,1])for(const a of [-1,1])box(s*(w/2+31),y,a*d/2,60,.09,.09,0xd3d7d4);
 }
 for(const z of single?[0]:[-2,2]){
   box(0,-.104,z,260,.13,3.5,kind===7?asphalt:0x756e67);
   for(let i=-110;i<=110;i++)if(Math.abs(i*.82)>w/2&&kind!==7)box(i*.82,-.02,z,.27,.075,2.55,0x594c44);
   box(0,.015,z,w,.11,3.4,0x6e7173);
   for(const s of [-1,1]){
     box(0,.043,z+s*.72,250,.106,.115,0xced0c9);
     box(0,.063,z+s*.59,w,.04,.13,0x25262a);
   }
   box(0,6.25,z,260,.035,.035,0x353d46);
 }
 for(let x=-93;x<=95;x+=21){
   for(const s of [-1,1])box(x,3.78,s*(d/2-.35),.17,7.65,.17,0x626b6c);
   box(x,7.2,0,.18,.2,d,0x576366);
   for(const z of single?[0]:[-2,2])box(x,6.7,z,.08,.95,.08,0x242e3c);
 }
 batches.forEach((rows,i)=>{
   const geometry=i===1?new T.IcosahedronGeometry(1,1):i===2?new T.ConeGeometry(1,2,8):new T.BoxGeometry();
   const mesh=new T.InstancedMesh(geometry,i===3?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),rows.length);
   rows.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,c);});
   mesh.receiveShadow=true;mesh.castShadow=true;root.add(mesh);
 });
 return ()=>{sky.dispose();sun.shadow.dispose();release(root);};
}
export function traffic(scene,stock){
 const lanes=[1,-1].map((side,i)=>Array.from({length:6},(_,j)=>{
   const {group,length}=stock[(i+j)%3],model=group.clone();
   model.rotation.y=side>0?Math.PI:0;scene.add(model);
   return {side,length,model,d:14+j*22+i*8,v:11};
 }));
 return (dt,alarm,{depth,width,walk},inside)=>{
   for(const lane of lanes){
     roadStep(lane,dt,alarm,depth);
     for(const c of lane){
       c.model.visible=!walk&&Math.abs(c.d)<67&&!(inside&&c.side===1&&c.d>0);
       c.model.position.set(-c.side*width*.22,0,c.side*c.d);
     }
   }
 };
}
export {setTrainWindowLights};
