import {surfaces,roadFlare} from './crossing-art.mjs?v=field-1';
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {readPackedModel} from './packed-model.mjs';
import {createSky} from './sky.mjs?v=rail-90';
import {preparePaint} from './train-paint.mjs?v=rail-90';
import {decoratePaint} from './train-decorated-paint.mjs?v=train-lamps-1';
import {isLimitedExpress,hasNamedParts} from './train-types.mjs?v=rail-90';
import {setTrainWindowLights} from './train-lighting.mjs?v=rail-90';
import {layout,roadStep} from './crossing-run.mjs?v=depart-1';

const redTail=new T.Color(0xff3024),headlamp=new T.Color(0xffefcd);

const loader=new GLTFLoader();
const bounds=o=>new T.Box3().setFromObject(o);
function release(root){
 const set=new Set();
 root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh){set.add(o.geometry);for(const m of [].concat(o.material)){set.add(m);if(m.map&&!m.map.userData.shared)set.add(m.map);}}});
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
 const detail=surfaces(root,day);
 const sky=createSky(night|| (day===1?'sunset':false));scene.background=sky;
 scene.fog=new T.FogExp2(['#c9e4ed','#f9c3a3','#152340'][day],night?.011:.009);
 const hemi=new T.HemisphereLight(['#fffaff','#ffdfcd','#8ba4ef'][day],'#aca6a1',night?1.03:1.78);
 const sun=new T.DirectionalLight(['#fff8e9','#ffbe7d','#a2c9ff'][day],night?.74:2.58);
 sun.position.set(-22,day===1?10:30,19);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:22,bottom:-22,near:1,far:95});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.016;sun.shadow.bias=-.00022;root.add(hemi,sun);
 if(night){const light=new T.PointLight('#ffdfab',86,23);light.position.set(0,6,d/2);root.add(light);}
 const batches=[[],[],[],[],[]],obj=new T.Object3D();
 function box(x,y,z,a,b,c,color,shape=0,angle=0){
   obj.position.set(x,y,z);obj.scale.set(a,b,c);obj.rotation.set(0,angle,0);obj.updateMatrix();
   batches[shape].push([obj.matrix.clone(),new T.Color(color)]);
 }
 function tree(x,z,h){
   const fir=place===3;
   box(x,h*.25,z,.21,h*.5,.21,0x634932);
   if(fir){
     for(let j=0;j<3;j++)box(x,h*(.36+j*.19),z,h*(.29-j*.052),h*.29,h*(.29-j*.052),[0x225d4c,0x307757,0x56935c][j],2);
   }else{
     const tint=[0x8bc875,0xb4d473,0x8ecf87,0x6ebc75][Math.floor(Math.abs(x+z))%4];
     for(let i=0;i<3;i++)detail.leaf(x,h*.69,z,h*.94,h*.98,i*1.047+x,tint);
     for(let i of [-1,1])detail.leaf(x+h*.17*i,h*(.62+.08*i),z,h*.58,h*.61,-.35,tint);
   }
 }
 const sea=place===2,rural=place===1;
 box(0,-.53,sea?86:0,310,.8,sea?202:310,rural?0x98b65c:0x819765);
 detail.road(w,walk,single?[0]:[-2,2],d,sea);
 if(sea){
   box(0,-.54,-80,340,.38,132,0x148eb2);
   box(0,-.1,-15,280,.07,4,0xeacb8e);
   for(let i=0;i<90;i++)box(i*37%173-90,-.33,-18-i*29%58,1+i%5,.03,.15,0x99e5ee);
   for(const x of [-23,18,45]){
     box(x,.1,-45,6,1.2,2.5,0xf7f3ea);box(x,1,-45,3,.8,2,0xe67d54);box(x,2,-45,.12,3,.12,0x423c41);
     detail.glow(x,3.54,-44.7,2);
     box(x,3.54,-45,.23,.23,.23,0xffc241,3);
     for(let j=0;j<4;j++)box(x-1+j*.68,1.09,-43.97,.44,.32,.08,day?0xffdf8f:0x365d70,day?3:0);
   }
   // The lighthouse sits on the breakwater. Keep the far shore visible above the train.
   box(37,-2,-57,19,3.1,13,0x495766,1);
   for(let j=0;j<6;j++)box(32,2+j*2.1,-49,2.3-j*.14,2.1,2.3-j*.14,j%2?0xfff5dd:0xb84134,4);
   detail.glow(32,15.3,-47,12);
   box(32,14,-49,2.31,.4,2.31,0x344455,4);
   box(32,15.3,-49,1.42,2.29,1.42,0xffecad,3);
   box(32,17.2,-49,2.08,.98,2.08,0xb32d2d,2);
   for(let j=0;j<47;j++){
     const x=j*4.2-96, h=2+(j*19%8);
     box(x,h/2-.2,-82,4.1,h,6,0x5c7d89);
     for(let k=0;k<3;k++)box(x-1.35+k*1.22,h-.92,-78.95,.62,.46,.17,day?0xffdb93:0xcde9eb,day?3:0);
     if(day){
       detail.glow(x,h-.98,-78.59,3.4,2.5);
       for(let k=0;k<9;k++)box(x+Math.sin(k)*.56,-.3,-73+k*1.33,1+(j+k)%4*.46,.02,.45,0xe5b46a,3);
     }
   }
 }
 for(let i=-6;i<=6;i++){
   if(place===0&&Math.abs(i)<5&&Math.abs(i)>1){
     const x=i*8.3+2,h=9+(i*17+50)%21;
     box(x,h/2,-51,7.9,h,8,i%2?0x7194ae:0x96aab5);
     for(let j=1;j<h-1;j+=2.64)for(let a=0;a<5;a++){
       const lit=day&&(a*3+j+i)%5>1;
       box(x-2.9+a*1.46,j,-46.94,1.18,1.52,.14,lit?0xffcd7f:0x394f62,lit?3:0);
     }
   }
   for(let j=0;j<2;j++){
     const h=(place===3?38:sea?9:13)+Math.sin(i*9)*4+j*8;
     box(i*23+j*10,-5,-(sea?100:72)-Math.cos(i*3)*8-31*j,29,h,23,j?0x596e92:i%2?0x32786b:0x416961,1);
   }
 }
 for(const side of [-1,1]){
   for(let i=-6;i<=6;i++){
     if(!i||sea&&side<0||side>0&&Math.abs(i)<4)continue;
     const x=i*11,z=side*(20+(i%3)*1.1);
     if(rural){
       box(x,-.08,z,10,.1,14,0xb2c650);
       for(let j=0;j<15;j++)box(x-4.7+j*.65,.08,z,.18,.28,13,0xe2cf58);
     }
     if(place===3||rural||sea){
       for(let j=0;j<6;j++)tree(x+Math.sin(j*5)*5,z+side*(rural?11+j:j*2),3+(i*j+30)%6);
       if(place!==1||i%3)continue;
     }
     const n=Math.abs(i),urban=place===0;
     const floors=urban?2+(n*n+2*n)%5:2,h=floors*3.12+.36,zh=rural?z+side*20:z;
     const front=zh-side*4;
     const awning=[0x276567,0xc05037,0x387558,0x305c76,0x483c3a][n%5];
     box(x,h/2,zh,8.5,h,8,[0xf0e3ce,0xd6d4ca,0xe1bda5,0xc3cbd2][Math.abs(i)%4]);
     box(x,h+.1,zh,9,.35,8.5,0x45566a);
     if(!urban){
       for(const s of [-1,1]){
         const slope=-Math.PI/2+s*.40;
         detail.tiles(x,h+1.13,zh+s*2.22,9.4,4.87,slope);
         box(x,h+.2,zh+s*4.43,9.45,.25,.25,0x344255);
       }
       box(x,h+2.05,zh,9.42,.29,.29,0x35445a);
       for(let k=0;k<10;k++)box(x,h+.28+k*.166,zh,8.6,.19,8.4-k*.81,0xe0cbb2);
     }else{
       box(x-1,h+.96,zh+1,3.1,1.68,4,0xadb7b6);
       for(let j=0;j<3;j++)box(x+2.7,h+.5,zh-2+j*1.32,1.4,.8,.94,0xbbc1b7);
     }
     for(let j=0;j<floors;j++){
       const y=j*3.12+1.7;
       for(let a=-3;a<=3;a+=2){
         const lit=day&&(a*3+j*7+n)%4!==0;
         const pane=lit?((a+j+n)%3?0xffe0a4:0xffb76b):j%2?0x34546c:0x41647e;
         box(x+a,y,front-side*.04,1.65,1.84,.1,0x484f56);
         box(x+a,y,front-side*.113,1.46,1.61,.066,pane,lit?3:0);
         box(x+a,y,front-side*.16,.062,1.67,.035,0xc1c5c2);
         box(x+a,y+.33,front-side*.17,1.59,.054,.045,0x829599);
         box(x+a,y-.97,front-side*.17,1.79,.13,.36,0xdad8c7);
         for(const s of [-1,1])box(x+s*4.29,y,zh+a,.14,1.45,1.35,pane,lit?3:0);
       }
       if(j>0&&(n%2===0||!urban)){
         box(x,y-1.23,front-side*.72,8.78,.2,1.64,0xdcd6c3);
         box(x,y-.76,front-side*1.46,8.72,.75,.12,0x9cacb3);
         box(x,y-.25,front-side*1.46,8.72,.07,.1,0x42515a);
         for(let a=-4;a<=4;a++)box(x+a,y-.67,front-side*1.46,.048,.84,.15,0x49555e);
       }else box(x,y-1.28,front-side*.2,8.66,.15,.64,0xf4eada);
     }
     if(urban){
       const shop=(n-1)%4+1;
       box(x,3.05,front-side*.42,8.42,1.13,.75,awning);
       detail.sign(shop,x,3.06,front-side*.82,5.4,side);
       for(let a=0;a<16;a++)box(x-3.75+a*.5,2.33,front-side*.74,.50,.27,1.47,a%2?awning:0xffedbf);
       for(let a of [-1,1])box(x+a*3.9,1.15,front-side*1.18,.22,2.28,.23,0x34404a);
       box(x,1.14,front-side*.19,1.93,2.25,.16,0x244355);
       for(let a of [-1,1])box(x+a*.43,1.17,front-side*.31,.74,1.99,.068,day?0xffdb9b:0x79a0a9,day?3:0);
       box(x,.01,front-side*1.55,10.97,.11,3.11,0xc0b8a7);
       for(let j=0;j<2;j++){
         const vx=x+2.46+j*.96;
         box(vx,.93,front-side*.94,.91,1.84,.78,j?0xf4ecda:0xb84134);
         box(vx,1.31,front-side*1.35,.8,.77,.04,0xeaf6e7,3);
         for(let a=0;a<3;a++)for(let b=0;b<4;b++)
           box(vx-.29+b*.18,1.06+a*.23,front-side*1.39,.11,.17,.035,[0x3591aa,0xf6bc50,0xd2543c][(a+b)%3]);
         box(vx,.37,front-side*1.36,.61,.21,.05,0x253a43);
       }
     }
     tree(x+4.75,front-side*2.4,4.2+Math.sin(i));
   }
 }
 // Station canopy and platform set back from the near gate.
 if(place===0){
   box(-24,.55,-d/2-2,30,1.15,4,0x989592);box(-24,1.15,-d/2-.5,30,.05,.32,0xf4bf40);
   box(-24,5,-d/2-2,31,.3,5,0x345964);
   box(-24,5,-d/2+.53,31,.16,.1,0xf5b635);
   for(const x of [-12,-23,-34]){
     box(x,4.15,-d/2-.55,3.96,.87,.18,0xded8c5);
     detail.sign(0,x,4.15,-d/2-.44,3.9,-1);
     for(let i=-1;i<=1;i++)box(x+i*.6,1.67,-d/2-2,.53,.23,.8,0xd68334);
   }
   for(let x=-38;x< -8;x+=5){box(x,3,-d/2-2,.23,4,.23,0xe7e0cb);detail.glow(x,4.71,-d/2-.71,4,1.3);box(x,4.8,-d/2-1,3,.1,.18,0xfff9cc,3);}
 }
 // The driver can see along the tracks past the first block.
 for(const s of [-1,1]){
   for(let j=0;j<12;j++){
     const x=s*(13+9*j),z=23+(j%3)*2;
     if(place===0||place===4){
       const h=(place===0?8:4.7)+Math.cos(x)*2;
       box(x,h/2,z,8.35,h,7,0xd6c6b6);
       box(x,h,z,8.6,.24,7.62,0x586a79);
       for(let y=1.4;y<h;y+=2.7)for(let k=0;k<3;k++){
         const lit=day&&k===j%3;
         box(x-4.2*s,y,z+2*k-2,.16,1.35,1.25,lit?0xffc474:0x536f83,lit?3:0);
       }
     }
     tree(x,13+j%4,3+(j%3));
   }
 }
 const asphalt=0x52585f;
 box(0,-.045,0,w,.09,180,asphalt);
 // Service cabinet, conduits and striped fencing beside the crossing.
 const cx=w/2+2.15,cz=d/2+.57;
 box(cx,.11,cz,1.56,.25,.9,0x92999a);
 box(cx,.85,cz,1.28,1.4,.71,0xa1acb3);
 box(cx,1.6,cz,1.42,.12,.82,0x697886);
 for(let s of [-1,1]){
   box(cx+s*.307,.86,cz+.368,.586,1.19,.07,0xc4c8c5);
   box(cx+s*.098,.85,cz+.437,.05,.21,.051,0x46525e);
   for(let j=0;j<5;j++)box(cx+s*.304,.39+.052*j,cz+.418,.4,.028,.03,0x78848b);
 }
 for(const side of [-1,1]){
   for(let j=0;j<9;j++)box(side*(w/2+1.5+j*.51),1.016,-d/2,.51,.12,.107,j%2?0x313b40:0xe9b32e);
   for(let i=0;i<2;i++){
     const x=side*(w/2+2.1+i*.35);
     box(x,.22,-d/2-1,.16,.59,.16,0xc6c2af);
   }
 }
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
     box(x,.1,z,.56,.32+.07*Math.cos(i),.52,i%2?0x448444:0x639b44,1);
     detail.leaf(x,.34,z+Math.sin(x)*.17,1.62,.94,Math.sin(i),i%2?0x96df68:0xcbe775);
     for(let j=0;j<3;j++)box(x+.21*j-.19,.62+.04*j,z+.14,.088,.077,.091,i%3?0xffbb51:0xffece4,1);
   }
 }

 for(const s of [-1,1]){
   const z=s*(d/2+1.4);
   // Lamps, zebra stripes, tactile paving and a grated drain at the kerb.
   if(!walk&&place===0)for(let i=0;i<9;i++)box(-w*.395+i*w*.099,.025,s*(d/2+5.7),w*.053,.028,2.34,0xf3eee0);
   for(let i=0;i<12;i++)box(-s*(w/2+.53),.135,s*(d/2+1+i*.57),.45,.032,.54,0xe5ac35);
   for(let i=0;i<12;i++)box(-s*(w/2-.14),.013,s*(d/2+2.5+i*.086),.23,.01,.049,0x252e35);
   for(let i=0;i<3;i++){
     if(s<0&&i===0)continue;
     const x=s*(w/2+1.5),lz=-s*(d/2+5+i*15);
     box(x,3.18,lz,.12,6.3,.12,0x364355);
     box(x-s*.92,6.32,lz,1.95,.11,.12,0x364355);
     box(x-s*1.92,6.28,lz,.96,.2,.53,0x465060);
     box(x-s*1.92,6.14,lz,.85,.11,.49,day?0xffefbc:0xc9d9e4,3);
     detail.glow(x-s*1.92,6.12,lz+.27,3.38,2.64);detail.light(x-s*2.81,lz,.044);
   }
   box(-s*w*.23,.025,z,w*.44,.034,.38,0xfff6df);
   box(s*(w/2-.2),.014,s*42,w<4?.085:.15,.02,82-d,0xfdf8e4);
   box(-s*(w/2+1),.03,s*(40+d/2),1.9,.18,80,0xb2ac9e);
   if(!walk)for(let i=0;i<10;i++)box(0,.01,s*(d/2+3+i*6),.13,.02,2.3,0xffd372);
   for(let i=0;i<20;i++){
     const x=s*(w/2+1+i*3);
     for(const a of [-1,1]){
       box(x,.61,a*d/2,.11,1.4,.12,0x74868b);
       if(i%2===0&&(a<0||i>7)&&!(sea&&i<6)&&!(place===0&&x<0&&a<0))tree(x, a*(d/2+3),2.4+i%3);
     }
   }
   for(const y of [.45,1])for(const a of [-1,1])box(s*(w/2+31),y,a*d/2,60,.09,.09,0xd3d7d4);
 }
 for(const z of single?[0]:[-2,2]){
   box(0,-.104,z,260,.13,3.5,(kind===7||kind===15)?asphalt:0x756e67);
   for(let i=-110;i<=110;i++)if(Math.abs(i*.82)>w/2&&kind!==7&&kind!==15)box(i*.82,-.02,z,.27,.075,2.55,0x594c44);
   for(let i=0;i<8;i++){
     box(-w/2+(i+.5)*w/8,.015,z,w/8-.018,.11,3.44,i%2?0x787d7a:0x686d6f);
     for(let side of [-1,1])box(-w/2+(i+.5)*w/8,.073,z+side*1.54,w/8-.12,.012,.074,0xeebd43);
   }
   if(kind!==7&&kind!==15)for(let j=-36;j<=36;j++){
     const x=j*.82;if(Math.abs(x)<w/2)continue;
     for(const side of [-1,1]){
       box(x,.036,z+side*.72,.19,.04,.42,0x604533);
       box(x,.065,z+side*.88,.086,.05,.065,0xa29883);
     }
   }
   for(const s of [-1,1]){
     box(0,.04,z+s*.72,250,.11,.116,0x785744);box(0,.09,z+s*.72,250,.027,.117,0xc2c8cc);
     box(0,.063,z+s*.59,w,.04,.13,0x25262a);
   }
   box(0,6.25,z,260,.028,.028,0x353d46);
   box(0,6.8,z,260,.022,.022,0x394555);
   for(let j=-12;j<12;j++)box(j*5.25,6.525,z,.024,.56,.026,0x303648);
 }
 for(let x=-93;x<=95;x+=21){
   for(const s of [-1,1])box(x,3.78,s*(d/2-.35),.17,7.65,.17,0x626b6c);
   box(x,7.2,0,.18,.2,d,0x576366);
   for(const z of single?[0]:[-2,2])box(x,6.7,z,.08,.95,.08,0x242e3c);
 }
 detail.finish();
 batches.forEach((rows,i)=>{
   if(!rows.length)return;
   const geometry=i===1?new T.IcosahedronGeometry(1,2):i===2?new T.ConeGeometry(1,2,8):i===4?new T.CylinderGeometry(1,1,1,16):new T.BoxGeometry();
   const mesh=new T.InstancedMesh(geometry,i===3?new T.MeshBasicMaterial({fog:false}):new T.MeshLambertMaterial(),rows.length);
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
 const lamps=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:roadFlare,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),24);
 lamps.setColorAt(0,headlamp); // 日中に count がゼロになる前に全灯分の色を確保
 lamps.frustumCulled=false;scene.add(lamps);
 const item=new T.Object3D();
 return (dt,alarm,{depth,width,walk},inside,day)=>{
   let index=0;
   for(const lane of lanes){
     roadStep(lane,dt,alarm,depth);
     for(const c of lane){
       c.model.visible=!walk&&Math.abs(c.d)<67&&!(inside&&c.side===1&&c.d>0);
       c.model.position.set(-c.side*width*.22,0,c.side*c.d);
       if(!day||!c.model.visible)continue;
       const rear=c.side===1;
       for(const side of [-1,1]){
         item.position.set(c.model.position.x+side*(c.length===8?.78:.61),c.length===8?.76:.59,c.model.position.z+(rear?c.length:0)+.086);
         item.scale.set(rear?.61:.94,rear?.52:.71,1);item.updateMatrix();
         lamps.setMatrixAt(index,item.matrix);
         lamps.setColorAt(index,rear?redTail:headlamp);index++;
       }
     }
   }
   lamps.count=index;
   if(index){lamps.instanceMatrix.needsUpdate=true;lamps.instanceColor.needsUpdate=true;}
 };
}
export {setTrainWindowLights};
