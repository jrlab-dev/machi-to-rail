import * as T from 'three';
// The same hull, cabin windows and bow rail are used offshore and on the crossing.
export function fitFerry(ferry,shapes,dummy,mat,nightLight){
  const hull=[],windows=[],foam=[];
  const plank=(x,y,z,w,h,d,c,a=0)=>hull.push([x,y,z,w,h,d,c,a]);
  plank(0,.74,0,8,1.9,29,'#184963');
  plank(0,1.75,0,8.15,.55,29,'#dc5534');
  plank(0,2.23,0,8.2,.65,29,'#f9f6ea');
  // Taper both sides of the prow and keep the deck level.
  for(const side of [-1,1]){
    plank(side*1.93,1.14,17.46,.26,2.47,7.36,'#184963',-side*.595);
    plank(side*1.93,1.75,17.46,.31,.55,7.36,'#dc5534',-side*.595);
    plank(side*1.93,2.23,17.46,.32,.65,7.36,'#f9f6ea',-side*.595);
    for(let i=0;i<5;i++)plank(side*4,2.98,3+i*2.15,.09,.94,.1,'#eee7da');
    // The embarkation gap at z=12 remains open to both piers.
    plank(side*4,3.46,6.94,.1,.13,8.36,'#eee7da');
    plank(side*1.93,3.47,17.46,.11,.12,7.36,'#b6804c',-side*.595);
    plank(side*1.93,3.02,17.46,.071,.071,7.36,'#eee7da',-side*.595);
    for(let i=0;i<5;i++)plank(side*(3.91-i*.782),2.99,14.55+i*1.164,.097,.96,.097,'#eee7da');
    for(const z of [14.3,15.1]){
      plank(side*1.92,2.81,z,.33,.63,.33,'#345061');
      plank(side*1.92,3.12,z,.47,.11,.47,'#b88e5f');
    }
    for(let i=0;i<9;i++)plank(side*4.015,1.05,-12+i*3,.065,.39,.57,'#7aabb3');
  }
  for(let i=0;i<12;i++)plank(0,2.39,14.75+i*.5,7.67-i*.66,.28,.51,'#d4b591');
  plank(0,2.99,20.37,.109,.96,.109,'#eee7da');
  plank(0,3.64,13.9,.13,2.2,.13,'#f8f7eb');
  plank(0,4.43,13.38,.1,.65,1.08,'#ec472e');
  for(let i=0;i<2;i++){
    const y=2.5+i*3,w=7-i,d=22-i*5;
    plank(0,y+1.38,0,w,2.8,d,'#f7f5e9');
    plank(0,y+1.69,0,w+.14,1.36,d+.16,'#194863');
    plank(0,y+2.9,0,w+.7,.33,d+1,'#f4eee2');
    for(const end of [-1,1]){
      for(let k=-2;k<=2;k++)plank(k*(w-.37)/5,y+1.69,end*(d/2+.093),.107,1.4,.11,'#f7f5e9');
      plank(0,y+2.16,end*(d/2+.09),w,.125,.05,'#70aab6');
      plank(0,y+.76,end*(d/2+.035),w,.127,.10,'#318893');
      plank(end*(w/2+.083),y+.76,0,.076,.127,d,'#318893');
      plank(end*(w/2+.083),y+2.2,0,.015,.128,d,'#83b7bd');
      plank(end*(w/2+.2),y+2.88,0,.35,.11,d+1.02,'#18566a');
    }
    for(let j=-4;j<=4;j++){
      plank(0,y+1.69,j*d*.11,w+.22,1.38,.23,'#fff5ea');
      if(j<4)windows.push([0,y+1.69,(j+.5)*d*.11,w+.2,1.05,d*.09,'#ffdc95']);
    }
  }
  plank(0,10,-4,3.4,3.1,3.5,'#df4d33');plank(0,11.6,-4,3.5,.72,3.6,'#233951');
  plank(0,10.16,-4,3.53,.66,3.59,'#fff4da');
  for(const z of [-5.05,-4.35,-3.65,-2.95])plank(0,11.98,z,2.71,.091,.41,'#101f2a');
  for(const x of [-2.78,2.78]){
    plank(x,9.12,0,.085,.12,16.3,'#a4713f');
    for(let j=-4;j<=4;j++)plank(x,8.825,j*2,.08,.61,.08,'#f7f5e9');
  }
  plank(0,10.4,5,.23,5,.23,'#fff');plank(0,11.6,5,4,.21,.23,'#fff');
  for(const side of [-1,1]){
    plank(side*3.74,5.87,-5,1.19,1.18,4,'#f59439');
    plank(side*3.74,6.445,-5,1.12,.18,3.83,'#ffce7f');
    for(const z of [-6.2,-3.8]){
      plank(side*3.74,6.06,z,1.25,1.19,.16,'#e6e9db');
      plank(side*3.43,6.82,z,.85,.18,.18,'#b9c6be');
      plank(side*3.23,6.20,z,.12,1.28,.17,'#b9c6be');
    }
    plank(side*2.78,8.74,7.93,.31,.42,.43,side<0?'#24bb83':'#e95031');
    for(let i=0;i<13;i++)foam.push([side*(4+i*.87),.12,-12-i*2.8,1.7-i*.09,.08,3.5,'#c4ece9',-side*.3]);
  }
  function shipParts(parts,material){
    const mesh=new T.InstancedMesh(shapes.box,material,parts.length);
    parts.forEach(([x,y,z,w,h,d,c,a=0],i)=>{
      dummy.position.set(x,y,z);dummy.rotation.set(0,a,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(c));
    });
    ferry.add(mesh);return mesh;
  }
  shipParts(hull,mat);
  const panes=shipParts(windows,nightLight);
  const wake=shipParts(foam,mat);
  return {panes,wake};
}
