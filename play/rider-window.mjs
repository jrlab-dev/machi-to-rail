import * as T from 'three';

// Cut only the fixed side wall in front of an occupied seat. Keep the source
// vertices and material groups so paint, UVs and night lighting still apply.
function cutWindow(geometry, localToCar, opening){
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  if(!geometry.boundingBox.clone().applyMatrix4(localToCar).intersectsBox(opening))return null;
  const pos=geometry.attributes.position,carPoints=[],extra=[],indices=[],groups=[];
  const point=i=>carPoints[i]??=(new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(localToCar));
  const planes=[['x',opening.min.x,1],['x',opening.max.x,-1],['y',opening.min.y,1],
    ['y',opening.max.y,-1],['z',opening.min.z,1],['z',opening.max.z,-1]];
  function intersect(a,b,t){
    const i=pos.count+extra.length;
    extra.push([a,b,t]);carPoints[i]=carPoints[a].clone().lerp(carPoints[b],t);return i;
  }
  const source=geometry.index?.array,count=source?.length??pos.count;
  let changed=false;
  for(const group of geometry.groups.length?geometry.groups:[{start:0,count,materialIndex:0}]){
    const start=indices.length;
    for(let i=group.start;i<group.start+group.count;i+=3){
      const tri=source?[source[i],source[i+1],source[i+2]]:[i,i+1,i+2];
      if(planes.some(([k,v,s])=>tri.every(j=>(point(j)[k]-v)*s<=0))){indices.push(...tri);continue;}
      let inside=tri;
      const outside=[];
      for(const [k,v,s] of planes){
        const next=[],rest=[];
        for(let n=0;n<inside.length;n++){
          const a=inside[n],b=inside[(n+1)%inside.length],da=(point(a)[k]-v)*s,db=(point(b)[k]-v)*s;
          (da>=0?next:rest).push(a);
          if(da*db<0){const j=intersect(a,b,da/(da-db));next.push(j);rest.push(j);}
          else if(da===0)rest.push(a);
        }
        for(let n=1;n+1<rest.length;n++)outside.push(rest[0],rest[n],rest[n+1]);
        inside=next;if(!inside.length)break;
      }
      if(inside.length>=3){changed=true;for(const j of outside)indices.push(j);}else indices.push(...tri);
    }
    groups.push([start,indices.length-start,group.materialIndex]);
  }
  if(!changed)return null;
  const result=new T.BufferGeometry();
  for(const [name,a] of Object.entries(geometry.attributes)){
    const data=new Float32Array((a.count+extra.length)*a.itemSize);
    for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)data[i*a.itemSize+k]=a.getComponent(i,k);
    extra.forEach(([l,r,t],i)=>{
      for(let k=0;k<a.itemSize;k++){
        const v=data[l*a.itemSize+k];data[(a.count+i)*a.itemSize+k]=v+(data[r*a.itemSize+k]-v)*t;
      }
    });
    result.setAttribute(name,new T.BufferAttribute(data,a.itemSize));
  }
  result.setIndex(indices);if(geometry.groups.length)for(const g of groups)result.addGroup(...g);
  result.computeBoundingSphere();return result;
}

export function openSeatWindow(meshes,bodyInverse,opening,owned){
  for(const mesh of meshes){
    const transform=new T.Matrix4().multiplyMatrices(bodyInverse,mesh.matrixWorld);
    const geometry=cutWindow(mesh.geometry,transform,opening);
    if(geometry){mesh.geometry=geometry;owned.push(geometry);}
  }
}

// Read the glass bounds in car coordinates. Fixed panes in the three procedural
// liveries are painted into the side skin and have no separate glass mesh.
export function seatPanes(train,meshes,inverse,side){
  function painted(xs,bottom,top){
    return xs.map(([x,w])=>({left:x-w/2,right:x+w/2,bottom,top}));
  }
  // そらまゆの屋根は2.84mから。乗客用の開口が可変屋根に触れないよう側窓の内側だけを抜く。
  if(train==='limited-aero')return painted([[-5.99,1.30],[-4.28,1.60],[-2.48,1.60],[-.68,1.60],[1.12,1.60],[2.82,1.35]],1.83,2.64);
  if(train.startsWith('limited-'))return painted([[-5.99,1.30],[-4.28,1.60],[-2.48,1.60],[-.68,1.60],[1.12,1.60],[2.82,1.35]],1.98,2.98);
  if(train==='monorail')return painted([-6.35,-2.7,-1.32,.05,1.42,2.79,6.04].map(x=>[x,1.19]),2.11,3.05);
  if(train==='suspended-monorail')return painted([[-6.05,1.64],[-2.46,1.56],[-.80,1.53],[.86,1.55],[2.49,1.53]],2.18,3.18);
  const pieces=[],v=new T.Vector3();
  for(const mesh of meshes){
    const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    const glass=materials.map(m=>/^(TintGlass|GlassLook)(\.\d+)?$/.test(m.name));
    if(!glass.includes(true))continue;
    const g=mesh.geometry,pos=g.attributes.position,index=g.index?.array;
    const transform=new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld);
    const groups=Array.isArray(mesh.material)?g.groups:[{start:0,count:index?.length??pos.count,materialIndex:0}];
    for(const group of groups){
      if(!glass[group.materialIndex])continue;
      for(let j=group.start;j<group.start+group.count;j+=3){
        let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity,near=true;
        for(let k=0;k<3;k++){
          v.fromBufferAttribute(pos,index?index[j+k]:j+k).applyMatrix4(transform);
          if(v.z*side<.85)near=false;
          left=Math.min(left,v.x);right=Math.max(right,v.x);bottom=Math.min(bottom,v.y);top=Math.max(top,v.y);
        }
        if(near)pieces.push({left,right,bottom,top});
      }
    }
  }
  const panes=[];
  for(const p of pieces.sort((a,b)=>a.left-b.left)){
    const last=panes.at(-1);
    if(!last||p.left>last.right+.012){panes.push(p);continue;}
    last.right=Math.max(last.right,p.right);last.top=Math.max(last.top,p.top);last.bottom=Math.min(last.bottom,p.bottom);
  }
  return panes.filter(p=>p.right-p.left>.22&&p.top-p.bottom>.34);
}
