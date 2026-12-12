import * as T from 'three';

// Car-local lens centres [forward, height, lateral, outward yaw, upward pitch].
// Long noses need a shallow inset housing that follows the slope.
const mounts={
 'express-short':[[13.22,1.54,.64,.46,.65],[10.46,2.52,.64,.28,1]],
 'express-long':[[13.12,1.21,.59,.63,.38],[11.7,1.79,.51,.35,1.06]],
 'express-retro':[[12.64,1.88,1.09,.43,0],[11.97,2.67,.71,.48,.88]],
 maglev:[[9.36,1.26,.61,.26,1.16],[5.47,2.10,.61,.31,1.06]],
 tram:[[6.33,1.38,.7],[6.29,3.03,.57]],
 steam:[[8.60,2.42,.48],[8.73,3.49,0]],
 freight:[[9.76,2.22,.91],[9.21,3.51,.67]],
 'limited-classic':[[10.10,2.07,.8,0,.3],[9.49,3.31,.58,0,.58]],
 'limited-stream':[[10.16,1.54,.68,0,.28],[9.84,1.84,.58,0,.85]],
 'limited-panorama':[[10.17,1.5,.68],[7.24,3.36,.53,0,.29]],
 monorail:[[7.70,1.75,.69],[6.95,3.13,.57,0,.71]]
};
export function prepareCustomLights({train,cars}){
 const pair=mounts[train];
 if(!pair)return null;
 let current='standard',cleanups=[];
 function clear(){for(const fn of cleanups)fn();cleanups=[];current='standard';}
 function apply(d){
  const style=d?.shape?.lights||'standard';
  if(current===style)return;
  clear();
  if(style==='standard')return;
  current=style;
  const [x,y,z,yaw=0,pitch=0]=pair[Number(style==='upper')];
  const slit=style==='slit',w=slit?.53:style==='upper'?.36:.34,h=slit?.115:style==='upper'?.21:.34;
  function lens(width,height,depth){
   const a=width/2,b=height/2,r=Math.min(a,b)*.999,s=new T.Shape();
   s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,0,r,-Math.PI/2,Math.PI/2);
   s.lineTo(-a+r,b);s.absarc(-a+r,0,r,Math.PI/2,Math.PI*1.5);
   const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:10});
   cleanups.push(()=>g.dispose());return g;
  }
  const frame=lens(w+.085,h+.085,.29),glass=lens(w,h,.026);
  const rim=new T.MeshStandardMaterial({color:0x263443,metalness:.48,roughness:.32});
  cleanups.push(()=>rim.dispose());
  cars.forEach(({parts},i)=>{
   if(i&& (i!==cars.length-1||train==='steam'||train==='freight'))return;
   const body=parts.body;
   body.traverse(o=>{
    if(!o.isMesh||!(/^(Headlight|Headlamp|LampRing)(\.\d+)?$/.test(o.material.name)||o.material.userData.stockLamp))return;
    const visible=o.visible;o.visible=false;cleanups.push(()=>o.visible=visible);
   });
   for(const end of train==='tram'||train==='freight'?[1,-1]:[1]){
    const tail=i>0||end<0;
    const light=new T.MeshBasicMaterial({color:tail?0xff3830:0xfff6cb});
    cleanups.push(()=>light.dispose());
    for(const side of z?[-1,1]:[0]){
     const pod=new T.Group();pod.name=tail?'shape-tail':'shape-lamp';
     pod.position.set(x*end,y,z*side);pod.rotation.order='YXZ';
     pod.rotation.set(-pitch,end*(Math.PI/2-yaw*side),0);
     const housing=new T.Mesh(frame,rim);housing.position.z=-.29;
     pod.add(housing,new T.Mesh(glass,light));body.add(pod);
     cleanups.push(()=>pod.removeFromParent());
    }
   }
  });
 }
 return {apply,dispose:clear};
}
