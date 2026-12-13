import * as T from 'three';

// Only these small batches live between the two towns. One draw call per shape.
export function scenery(root){
 const batches=new Map(),resources=[],dummy=new T.Object3D();
 const shapes={box:()=>new T.BoxGeometry(),rock:()=>new T.DodecahedronGeometry(.5),pine:()=>new T.ConeGeometry(.5,1,7),round:()=>new T.CylinderGeometry(.5,.5,1,12)};
 function add(kind,x,y,z,w,h,d,color,roll=0,yaw=0){
  if(!batches.has(kind))batches.set(kind,[]);
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,roll);dummy.updateMatrix();
  batches.get(kind).push([dummy.matrix.clone(),new T.Color(color)]);
 }
 function finish(){
  const material=new T.MeshStandardMaterial({flatShading:true,roughness:.95});resources.push(material);
  for(const [kind,parts] of batches){
   const geometry=shapes[kind](),mesh=new T.InstancedMesh(geometry,material,parts.length);
   parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
   root.add(mesh);resources.push(mesh,geometry);
  }
  batches.clear();
  return ()=>{for(const r of resources)r.dispose();};
 }
 return {add,finish};
}
export function beacon(add,x,y,z){
 const white='#fffae9',red='#dc4233';
 add('round',x,y+.7,z,10,1.4,10,'#939292');
 for(let i=0;i<5;i++)add('round',x,y+3+i*3.2,z,6.6-i*.45,3.23,6.6-i*.45,i%2?red:white);
 add('round',x,y+17.6,z,6.4,.55,6.4,'#324859');
 add('round',x,y+19.3,z,3.3,3,3.3,'#ffe197');
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4;
  add('box',x+1.75*Math.cos(a),y+19.3,z+1.75*Math.sin(a),.2,3,.2,'#233e4a');
 }
 add('pine',x,y+21.8,z,5.8,2.4,5.8,red);
 add('round',x,y+23,z,.2,3,.2,'#354252');
}
export function chase(view,x,y,z,heading,side,along,height,aim){
 const sn=Math.sin(heading),cs=Math.cos(heading);
 view.position.set(x+sn*along+cs*side,y+height,z+cs*along-sn*side);
 view.lookAt(x,y+aim,z);
}
