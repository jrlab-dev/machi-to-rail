import {coach,specials} from './america-detail.mjs';
import * as T from './vendor/three.module.js';
import {createAirlinerFactory} from './island-airliner.mjs';
import {createHelicopter} from './island-helicopter.mjs';
import {createExpress} from './night-steam.mjs';
import {routes} from './america-data.mjs';
const resources=[],jet=createAirlinerFactory(resources);
// Keep the island asset untouched. The port side needs its own upright title
// above the windows, mirrored horizontally in the unwrapped fuselage map.
const paintwork=resources.find(v=>v.isCanvasTexture&&v.image.width===1536);
if(paintwork){
 const ctx=paintwork.image.getContext('2d');
 ctx.save();ctx.setTransform(.75,0,0,.75,0,0);
 for(const [x,w,word] of [[1460,259,'COAST AIR'],[690,110,'CA 01']]){
  ctx.fillStyle='#fffdf3';ctx.fillRect(x-w/2,223,w,63);
  ctx.save();ctx.translate(x,263);ctx.scale(-1,-1);
  ctx.fillStyle='#15515e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 29px sans-serif';
  ctx.fillText(word,0,0,w-4);ctx.restore();
  ctx.fillStyle='#fffdf3';ctx.fillRect(x-w/2,482,w,39);ctx.fillStyle='#15515e';
  ctx.textAlign='center';ctx.font='bold 29px sans-serif';ctx.fillText(word,x,514,w-4);
 }
 ctx.restore();paintwork.needsUpdate=true;
}
export function airplane(isHeli){
 const g=new T.Group();
 const body=isHeli?createHelicopter(new T.Group(),()=>{},()=>{},resources).aircraft[0]:jet();
 body.rotation.set(0,Math.PI/2,0);
 body.position.set(0,isHeli?-3.45:-2.6,0);
 if(isHeli)body.scale.setScalar(1.17);
 g.add(body);
 g.userData.run=(t,h)=>isHeli?body.animateRotor(t):body.userData.animate(t,Math.max(0,h-11));
 return g;
}
const layouts=[
 ['express-retro-cab','express-retro-middle'],['original','original-middle'],
 ['original','original-middle'],['freight-cab','steam-middle'],['freight-cab','freight-middle'],
 [],[],['steam','steam-middle'],['original','original-middle'],
 ['original','original-middle'],['express-retro-cab','express-retro-middle']
];
const paint=['#d74119','#0579ae','#228359','#7c368e','#d68921','#9a2d1c','#ffb427','#ac3721','#03638b','#bea72a','#149d96'];
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.21,side:T.DoubleSide});
async function unpack(text){
 let bytes;
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(text);
 else{
  const binary=atob(text);
  bytes=new Uint8Array(binary.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
 }
 const b=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const [n,m]=new Uint32Array(b,0,2);
 if(8+n*13+m*4!==b.byteLength)throw Error('車両データの不一致');
 const u=new Uint8Array(b,8),points=new Float32Array(3*n),normals=new Int8Array(3*n),colors=new Uint8Array(4*n);
 for(let k=0;k<3;k++){
  let value=0;
  for(let i=0;i<n;i++){
   const p=k*n+i;
   value=(value+u[p]+(u[3*n+p]<<8))<<16>>16;
   points[3*i+k]=value/1500;normals[3*i+k]=u[6*n+p];
  }
 }
 for(let k=0;k<4;k++)for(let i=0;i<n;i++)colors[i*4+k]=u[n*(9+k)+i];
 const indices=n<65536?new Uint16Array(m):new Uint32Array(m);
 for(let i=0,value=0;i<m;i++){
  const j=13*n+i;
  value+=u[j]|(u[j+m]<<8)|(u[j+2*m]<<16)|(u[j+3*m]<<24);
  if(value<0||value>=n)throw Error('車両の面データが範囲外です');
  indices[i]=value;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(points,3));g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
 g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingBox();
 return {g,colors};
}
export async function trains(){
 const {default:data}=await import('./america-models.mjs');
 const raw={},cache=new Map();
 await Promise.all(Object.entries(data).map(async ([id,bytes])=>{raw[id]=await unpack(bytes)}));
 function geometry(id,line){
  const key=id+line;if(cache.has(key))return cache.get(key);
  const {g,colors}=raw[id],model=new T.BufferGeometry(),stripe=new T.Color(paint[line]);
  model.setIndex(g.index);model.setAttribute('position',g.attributes.position);model.setAttribute('normal',g.attributes.normal);
  const c=new Uint8Array(g.attributes.position.count*3);
  for(let j=0;j<c.length/3;j++)for(let k=0;k<3;k++)c[j*3+k]=colors[j*4+3]?255*[stripe.r,stripe.g,stripe.b][k]:Math.round(colors[j*4+k]**2/255);
  model.setAttribute('color',new T.BufferAttribute(c,3,true));cache.set(key,model);return model;
 }
 function train(i,n,total){
  const end=n>0&&n===total-1&&![3,4,7].includes(i),pair=layouts[i];
  const id=(n===0||end||i===4&&n===1)?pair[0]:pair[1]||pair[0];
  let detail;
  const custom=specials[routes[i].id];
  if(custom){
   const key='body-'+i+'-'+(!n?'first':end?'last':'middle');
   if(!cache.has(key))cache.set(key,coach(routes[i].id,n===0||end,end));
   detail=cache.get(key).clone();
  }else if(id==='steam'){
   const steam=createExpress(T);detail=steam.root;detail.scale.set(.436,.83,.83);detail.userData.wheels=steam.move;
  }else{
   detail=new T.Mesh(geometry(id,i),mat);
   const size=raw[id].g.boundingBox.getSize(new T.Vector3());
   detail.scale.set(9.38/size.x,.83,.87);
  }
  if(!custom&&id==='original-middle')detail.position.y=-.107;
  detail.rotation.y=custom?(end?Math.PI:0):end?-Math.PI/2:Math.PI/2;
  const car=new T.Group(),far=new T.Group();
  car.add(detail,far);
  function trim(x,y,z,w,h,d,color,lit=false){
   const m=new T.Mesh(block,finish(color,lit));m.position.set(x,y,z);m.scale.set(w,h,d);return m;
  }
  far.add(trim(0,1.88,0,2.63,2.88,9.3,i===4?['#cc5329','#d9ad3a','#225779'][n%3]:i===7?'#552f25':'#ebede6'),
   trim(0,2.24,0,2.7,.91,9.32,'#243f4e'),trim(0,1.43,0,2.75,.58,9.35,paint[i]));
  if(!n&&!custom)for(let k of [-1,1])(i===0||i===7?far:car).add(trim(k*.84,1.48,-4.72,.23,.18,.08,'#fff1ad',true));
  if(i===10)far.add(trim(0,.44,0,2.72,1,9.1,'#188a88'));
  car.userData.detail=(camera,distance)=>{
   const close=camera.position.distanceToSquared(car.position)<(i===4?87:225)**2;
   detail.visible=close;far.visible=!close;
   if(close&&detail.userData.wheels)detail.userData.wheels(distance/.436);
  };
  return car;
 }
 train.vehicle=(i)=>{
  const mesh=new T.Mesh(geometry(['family-wagon','sports-car','city-bus'][i],i),mat);
  mesh.scale.setScalar(.72);
  for(let x of [-.68,.68]){
   const bulb=new T.Mesh(block,finish('#fff8ba',true));
   bulb.scale.set(.34,.2,.12);bulb.position.set(x,.69,i===2?4:2.27);mesh.add(bulb);
  }
  return mesh;
 };
 return train;
}
const block=new T.BoxGeometry(),materials=new Map();
function finish(c,lit){
 if(!materials.has(c))materials.set(c,lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));
 return materials.get(c);
}
