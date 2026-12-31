import * as T from './vendor/three.module.js';
function mergeGeometries(parts){
 const g=new T.BufferGeometry(),index=[];
 let offset=0;
 for(const a of parts){
  for(const n of a.index.array)index.push(n+offset);
  offset+=a.attributes.position.count;
 }
 for(const name of ['position','color','normal']){
  const values=new Float32Array(offset*3);let at=0;
  for(const a of parts){const b=a.attributes[name].array;values.set(b,at);at+=b.length}
  g.setAttribute(name,new T.BufferAttribute(values,3));
 }
 return g.setIndex(index);
}

// Batch solid and illuminated parts separately, keeping each moving joint independent.
const lit=new T.MeshBasicMaterial({vertexColors:true});
const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.17});
export function kit(){
 const parts=[[],[]];
 function put(g,x,y,z,c,rx=0,ry=0,rz=0,on=false){
  g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);
  g.deleteAttribute('uv');
  const tint=new T.Color(c),rgb=new Float32Array(g.attributes.position.count*3);
  for(let j=0;j<rgb.length;j+=3)tint.toArray(rgb,j);
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts[Number(on)].push(g);
 }
 function box(x,y,z,w,h,d,c,rx,ry,rz,on){put(new T.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz,on)}
 function cyl(x,y,z,w,h,d,c,rx,ry,rz,on){put(new T.CylinderGeometry(.5,.5,1,16).scale(w,h,d),x,y,z,c,rx,ry,rz,on)}
 function oval(x,y,z,w,h,d,c,rx,ry,rz,on){put(new T.SphereGeometry(.5,12,9).scale(w,h,d),x,y,z,c,rx,ry,rz,on)}
 function finish(){
  const group=new T.Group();
  parts.forEach((a,i)=>{
   if(!a.length)return;
   const m=new T.Mesh(mergeGeometries(a),i?lit:solid);
   group.add(m);a.forEach(g=>g.dispose());
  });
  return group;
 }
 return {box,cyl,oval,put,finish};
}
const boards=new Map();
export function board(parent,label,x,y,z,w,h,yaw=0,bg='#10314a',ink='#fff6df'){
 if(typeof document==='undefined')return;
 const key=[label,w,h,bg,ink].join('|');
 if(!boards.has(key)){
  const e=document.createElement('canvas');e.width=768;e.height=Math.max(64,Math.round(768*h/w));
  const g=e.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,e.width,e.height);
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.floor(e.height*.71)+'px sans-serif';
  g.fillText(label,384,e.height*.54,728);
  const tex=new T.CanvasTexture(e);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  boards.set(key,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex})));
 }
 const m=boards.get(key).clone();m.position.set(x,y,z);m.rotation.y=yaw;parent.add(m);
}
export const specials={
 C:['#175751','#ffe199','山岳急行'],F:['#9a3827','#ffd577','坂の上'],G:['#12616e','#fff0bc','映画村'],
 J:['#0d709c','#66e6da','湖畔公園'],K:['#433e65','#ffbd39','女神の港'],L:['#007e81','#a8ec75','湿地公園']
};
export function coach(line,cab,tail){
 const {box:b,cyl:c,oval:o,finish}=kit(),[paint,band,label]=specials[line];
 const mono=line==='L',heritage=line==='F'||line==='G',metro=line==='K',mountain=line==='C';
 const dark='#263342',rim='#98acb5',glass='#163e55',white=heritage?'#ffedbd':metro?'#c3ccd0':'#eaf2f4';
 const length=mono&&cab?7.72:9.16,front=length/2;
 b(0,.65,0,2.24,.46,8.62,dark);
 for(const j of [-1,1]){
  const z=j*2.94;
  b(0,.42,z,1.86,.43,1.83,dark);
  for(const t of [-1,1]){
   c(0,.34,z+t*.58,.68,1.52,.68,'#202734',0,0,Math.PI/2);
   for(const side of [-1,1]){
    c(side*.84,.34,z+t*.58,.45,.17,.45,rim,0,0,Math.PI/2);
    b(side*.94,.45,z+t*.58,.16,.29,.33,'#60717b');
   }
  }
  if(!cab||j>0)b(0,.83,j*4.62,.6,.26,.35,dark);
 }
 b(0,1.89,0,2.62,2.31,length,white);
 b(0,2.24,0,2.65,1.05,length+.015,heritage?'#87422a':dark);
 b(0,1.23,0,2.67,.72,length+.03,paint);
 b(0,1.55,0,2.69,.1,length+.05,band);
 b(0,3.06,0,2.48,.24,length+.08,heritage?paint:white);
 for(let s of [-1,1]){
  c(1.19*s,3,0,.31,length+.07,.35,heritage?paint:white,Math.PI/2);
  const count=heritage?11:mountain?6:8,unit=(length-.22)/count;
  for(let k=0;k<count;k++){
   const z=-front+.11+(k+.5)*unit,door=heritage?k===1||k===count-2: k===1||k===count-2||metro&&k===4;
   if(door){
    b(s*1.35,1.875,z,.05,2.14,unit*.96,heritage?paint:rim);
    for(let q of [-1,1]){
     b(s*1.387,2.23,z+q*unit*.224,.03,.83,unit*.38,glass);
     b(s*1.39,1.78,z+q*unit*.225,.034,.035,unit*.35,white);
    }
    b(s*1.387,1.88,z,.03,2.13,.035,dark);b(s*1.35,.755,z,.23,.08,unit,band);
   }else{
    b(s*1.337,2.24,z,.04,.92,unit-.1,heritage?band:rim);
    b(s*1.365,2.24,z,.025,.84,unit-.16,glass);
    b(s*1.38,2.53,z,.012,.13,unit-.17,'#366980');
    if(heritage)b(s*1.38,2.35,z,.015,.036,unit-.12,band);
   }
  }
  if(heritage){
   b(s*1.36,.685,0,.38,.13,8.96,'#81593d');
   for(let z=-4.2;z<4.21;z+=.27)b(s*1.345,1.21,z,.022,.5,.022,'#703826');
  }
  if(metro)for(let j=0;j<4;j++)b(s*1.334,1.03+j*.1,0,.017,.024,length,'#80949d');
 }
 if(heritage){
  b(0,3.34,0,1.66,.33,7.81,'#80412e');b(0,3.54,0,1.97,.14,8.26,paint);
  for(let s of [-1,1])for(let z=-3.5;z<=3.5;z+=.5)b(s*.84,3.34,z,.05,.19,.38,band);
  if(line==='G'){b(0,3.94,.2,.07,.08,3.56,dark,-.23);b(0,4.36,1.94,1.21,.09,.08,dark)}
 }else if(!mono){
  for(let z of [-2.33,2.33]){
   b(0,3.31,z,1.6,.26,1.98,rim);for(let i=-3;i<=3;i++)b(0,3.45,z+i*.21,1.18,.04,.085,dark);
  }
  if(mountain){b(0,3.35,0,1.85,.42,2.2,glass);b(0,3.61,0,1.94,.11,2.36,white)}
 }
 if(mono){
  for(let s of [-1,1])b(s*1.14,.47,0,.4,.95,8.69,paint);
  if(cab){
   o(0,1.89,-3.67,2.62,2.52,2.15,white);o(0,2.28,-3.75,2.56,1.44,2.02,glass);
   o(0,1.33,-3.86,2.45,.6,1.73,paint);
  }
 }else if(cab){
  b(0,2.22,-front-.04,2.49,1.15,.09,dark);
  for(let s of [-1,1]){
   b(s*.6,2.19,-front-.1,1.1,.77,.06,glass);
   b(s*.56,2.03,-front-.142,.035,.52,.028,rim,0,0,-.62);
   if(heritage)b(s*1.12,1.17,-front-.11,.065,.86,.06,band);
  }
  b(0,.74,-front-.04,2.29,.31,.19,dark);
  const z=-front-.159;
  if(line==='F'){
   // Brass bell, varnished frame and a full-width slatted pilot.
   for(let k=-6;k<=6;k++)b(k*.177,.59,z,.094,.48,.074,'#713521');
   for(let h of [.39,.81,1.65,2.58])b(0,h,z,2.34,.07,.065,band);
   for(let side of [-1,1])b(side*1.19,2.18,z,.11,.97,.07,paint);
   c(0,3.39,-4.17,.36,.4,.36,'#c7822e');c(0,3.235,-4.17,.55,.13,.55,band);
   c(0,1.24,z,.55,.071,.55,band,Math.PI/2);
   c(0,1.24,z-.026,.416,.041,.416,'#fff8d7',Math.PI/2,0,0,true);
  }else if(line==='G'){
   b(0,1.08,z,2.42,.26,.09,band);
   b(0,1.14,z-.033,1.16,.33,.03,paint);
   for(let side of [-1,1]){
    b(side*.92,2.18,z,.066,.87,.095,band);
    b(side*.93,.71,z,.49,.18,.1,'#80513b');
   }
  }else if(metro){
   b(0,1.64,z,.74,1.75,.058,rim);
   b(0,2.17,z-.036,.557,.75,.028,glass);
   b(0,1.21,z-.036,.57,.21,.028,paint);
   for(let side of [-1,1])b(side*.85,.89,z,.57,.071,.053,band);
  }else if(mountain){
   for(let side of [-1,1]){
    b(side*.535,1.19,z,1.21,.138,.073,band,0,0,.37*side);
    b(side*1.13,1.64,z,.1,1.94,.06,white);
   }
   for(let k=-3;k<=3;k++)b(k*.256,.51,z,.145,.33,.07,rim);
   c(0,3.34,-4.17,.48,.45,.48,dark,Math.PI/2);
   c(0,3.34,-4.405,.32,.04,.32,band,Math.PI/2,0,0,true);
  }else{
   b(0,1.38,z,2.53,.33,.071,glass);
   b(0,1.08,z,2.53,.09,.07,band);
   for(let side of [-1,1])b(side*.84,1.39,z-.047,.53,.118,.021,tail?'#ff4536':'#e5fcff',0,0,0,true);
  }
 }
 if(cab&&!['J','F'].includes(line))for(let s of [-1,1]){
  const z=mono?-4.53:-front-.096;
  c(.81*s,1.42,z,.29,.17,.29,dark,Math.PI/2);
  c(.81*s,1.42,z-.095,.21,.028,.21,tail?'#ff452d':'#ffefbd',Math.PI/2,0,0,true);
 }
 const group=finish();
 if(cab&&line==='G')board(group,'STUDIO',0,1.13,-4.795,1.04,.26,Math.PI,paint);
 if(cab)board(group,line+'  '+label,0,2.68,mono?-4.65:-front-.196,1.36,.26,Math.PI,'#101e29','#ffda75');
 for(let s of [-1,1])board(group,line+'   '+label,s*1.37,2.89,0,1.9,.245,s*Math.PI/2,paint);
 group.name=line+' '+label;
 return group;
}

// Travellers share meshes. A visible walker has independently swinging limbs.
function traveller(id){
 const {box:b,cyl:c,oval:o,finish}=kit();
 const skin=['#f1b389','#b97047','#edbd93','#874c34'][id%4],hair=['#422b29','#342627','#b56735','#242535','#c89353'][id%5];
 const coat=['#e3a03c','#217c82','#c64c42','#3a5681','#efeadb','#883d64','#619752'][id%7],pants=id%2?'#334569':'#5c443a';
 o(0,1.04,0,.54,.69,.36,coat);
 c(0,.88,0,.47,.25,.32,coat);
 c(0,1.365,0,.18,.14,.17,skin);
 o(0,1.59,.02,.47,.52,.441,skin);
 o(0,1.735,-.027,.51,.32,.48,hair);
 o(0,1.58,-.108,.483,.47,.29,hair);
 for(const s of [-1,1]){
  o(.085*s,1.59,.228,.038,.056,.026,'#231d24');
  o(.225*s,1.55,.019,.084,.118,.078,skin);
  o(.126*s,1.53,.2,.058,.026,.023,'#d78268');
  b(s*.14,1.15,.146,.043,.33,.038,'#58382e');
 }
 o(0,1.48,.218,.071,.021,.018,'#8e4331');
 if(id%3===0){
  c(0,1.81,0,.53,.147,.51,coat);o(0,1.764,.18,.54,.046,.42,coat);
 }else if(id%3===1)o(0,1.47,-.22,.29,.45,.25,hair);
 b(0,1.088,-.21,.38,.46,.21,id%2?'#d68534':'#245067');b(0,1.04,-.325,.32,.12,.04,'#edc476');
 if(id%4===2){
  for(let x of [.364,.47])c(x,.55,.02,.022,.47,.022,'#49535d');
  b(.417,.78,.02,.146,.028,.036,hair);
  b(.417,.29,.02,.245,.46,.36,'#f4ac46');
  for(let z of [-.1,0,.1])b(.54,.29,z,.022,.39,.025,'#c37d29');
  for(let z of [-.1,.1])c(.42,.055,z,.11,.17,.11,hair,0,0,Math.PI/2);
 }
 const body=finish(),arm=kit(),leg=kit();
 arm.oval(0,-.14,0,.17,.437,.18,coat);arm.cyl(0,-.362,0,.118,.21,.12,skin);arm.oval(0,-.486,0,.144,.163,.14,skin);
 leg.cyl(0,-.34,0,.17,.7,.211,pants);leg.oval(0,-.706,.048,.187,.167,.325,'#302932');leg.box(0,-.768,.041,.175,.044,.27,'#efdfcb');
 return [body,arm.finish(),leg.finish()].map(g=>g.children[0]);
}
export function travellers(root){
 const all=[],types=new Map(),obj=new T.Object3D(),mat=new T.Matrix4();
 function add(x,y,z,yaw,id=all.length,walk=0,scale=1){
  all.push({x,y,z,yaw,id:id%12,walk,scale,offset:all.length*1.57});
 }
 function update(time,camera){
  for(const batch of types.values())for(const mesh of batch)mesh.count=0;
  for(const {x,y,z,yaw,id,walk,scale,offset} of all){
   if(camera&&(camera.position.x-x)**2+(camera.position.z-z)**2+(camera.position.y-y)**2>164**2)continue;
   if(!types.has(id)){
    const batch=traveller(id).map((m,k)=>{
     const capacity=all.filter(t=>t.id===id).length*(k?2:1);
     const mesh=new T.InstancedMesh(m.geometry,m.material,capacity);mesh.count=0;mesh.frustumCulled=false;
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);return mesh;
    });types.set(id,batch);
   }
   const [body,arm,leg]=types.get(id);
   const a=time*1.23/(walk||1)+offset,d=walk*Math.sin(a),stride=walk?.53*Math.sin(d*7.6)*Math.cos(a):0;
   obj.position.set(x+d*Math.sin(yaw),y+Math.abs(stride)*.066,z+d*Math.cos(yaw));
   obj.rotation.set(0,yaw+(walk?Math.PI*(.5-.5*Math.tanh(9*Math.cos(a))):.13*Math.sin(time+offset)),0);
   obj.scale.setScalar(scale);obj.updateMatrix();mat.copy(obj.matrix);
   body.setMatrixAt(body.count++,mat);
   for(const s of [-1,1]){
    obj.scale.setScalar(1);obj.rotation.set(s*stride,0,0);obj.position.set(.108*s,.79,0);obj.updateMatrix();
    leg.setMatrixAt(leg.count++,obj.matrix.premultiply(mat));
    obj.position.set(.271*s,1.249,0);obj.rotation.set(id%4===2&&s===1?0:-s*stride,0,s*.138);obj.updateMatrix();
    arm.setMatrixAt(arm.count++,obj.matrix.premultiply(mat));
   }
  }
  for(const batch of types.values())for(const mesh of batch){mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true}
 }
 return {add,update,all};
}
