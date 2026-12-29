// Only ordinary opaque scenery. Keep the original instance order and indices
// for picking, editing and saves. Shadow casters must also cover offscreen light.
import * as T from 'three';

export function stableWindows(material){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'-windows-1';
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  for(const [chunk,map,uv] of [['map_fragment','map','vMapUv'],['emissivemap_fragment','emissiveMap','vEmissiveMapUv']]){
   const lookup='texture2D( '+map+', '+uv+' )';
   // Keep the closest mip levels intact. Both lit and unlit panes use the
   // same continuous transition, with no second sample or extra texture.
   const filtered='texture2D( '+map+', '+uv+', 0.55 * smoothstep(35.0, 145.0, vViewPosition.z) )';
   shader.fragmentShader=shader.fragmentShader.replace('#include <'+chunk+'>',T.ShaderChunk[chunk].replace(lookup,filtered));
  }
 };
 return material
}

function staticBatch(o){
 if(!o.isInstancedMesh||o.castShadow||!o.frustumCulled||o.morphTexture||o.material.transparent||
   o.instanceMatrix.usage!==T.StaticDrawUsage||o.material.isShaderMaterial||Array.isArray(o.material))return false;
 const g=o.geometry;
 if(o.count<2||o.count*(g.index?.count||g.attributes.position.count)<4500)return false;
 for(const k in g.attributes)if(g.attributes[k].isInstancedBufferAttribute||g.attributes[k].data?.isInstancedInterleavedBuffer)return false;
 return true
}

// Conservative local bounds, calculated once. Large forests are planted in
// clusters, so test runs of adjacent branches/leaves together.
function indexBatch(o){
 const g=o.geometry;
 if(!g.boundingSphere)g.computeBoundingSphere();
 if(!o.boundingSphere)o.computeBoundingSphere();
 const n=o.count,step=n>24000?32:n>6000?8:1;
 const spheres=[],m=new T.Matrix4(),s=new T.Sphere();
 for(let i=0;i<n;i+=step){
  const box=new T.Sphere();
  for(let j=i;j<Math.min(i+step,n);j++){
   o.getMatrixAt(j,m);
   s.copy(g.boundingSphere).applyMatrix4(m);
   box.union(s)
  }
  box.radius+=.1;spheres.push(box)
 }
 const attrs=[o.instanceMatrix,o.instanceColor].filter(Boolean);
 return {geometry:g,n,step,spheres,attrs,source:attrs.map(a=>a.array),buffers:attrs.map(a=>new a.array.constructor(a.array.length)),versions:attrs.map(a=>a.version),
  mask:new Uint8Array(spheres.length),partial:false,frame:0}
}

export function filterScenery(scene){
 const cache=new WeakMap(),volatile=new WeakSet(),active=[],candidates=[],pv=new T.Matrix4(),clip=new T.Matrix4(),frustum=new T.Frustum();
 let frame=0,depth=0;
 function reset(b){
  if(b.partial)for(let i=0;i<b.attrs.length;i++){
   b.attrs[i].clearUpdateRanges();b.attrs[i].needsUpdate=true;b.versions[i]=b.attrs[i].version
  }
  b.partial=false
 }
 function prepare(o,b){
  clip.multiplyMatrices(pv,o.matrixWorld);
  if(b.clip?.equals(clip)){
   if(!b.partial)return;
   for(let k=0;k<b.attrs.length;k++)b.attrs[k].array=b.buffers[k];
   o.count=b.visible;active.push(b);return
  }
  frustum.setFromProjectionMatrix(clip);
  (b.clip??=new T.Matrix4()).copy(clip);
  let changed=false,count=0;
  for(let i=0;i<b.spheres.length;i++){
   const hit=frustum.intersectsSphere(b.spheres[i])?1:0;
   if(hit)count+=Math.min(b.step,b.n-i*b.step);
   if(b.mask[i]!==hit){changed=true;b.mask[i]=hit}
  }
  if(count===b.n){reset(b);return}
  if(!b.partial||changed){
   for(let k=0;k<b.attrs.length;k++){
    const attr=b.attrs[k],src=b.source[k],dst=b.buffers[k],stride=attr.itemSize;
    let out=0;
    for(let i=0;i<b.mask.length;i++){
     if(!b.mask[i])continue;
     const start=i*b.step;
     while(i+1<b.mask.length&&b.mask[i+1])i++;
     const end=Math.min(b.n,(i+1)*b.step);
     dst.set(src.subarray(start*stride,end*stride),out);
     out+=(end-start)*stride
    }
    // Only send the visible prefix. A draw of zero instances needs no upload.
    attr.clearUpdateRanges();
    if(out){attr.addUpdateRange(0,out);attr.needsUpdate=true}
    b.versions[k]=attr.version
   }
  }
  b.partial=true;b.object=o;b.visible=count;
  for(let k=0;k<b.attrs.length;k++)b.attrs[k].array=b.buffers[k];
  o.count=count;active.push(b)
 }
 // The previous opaque list is only a candidate list. Newly visible objects
 // draw in full on their first frame. Never reuse visibility from another view.
 scene.onBeforeRender=(renderer,world,camera)=>{
  if(depth++>0)return;
  frame++;pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  for(const o of candidates){
   if(!staticBatch(o)){
    const old=cache.get(o);if(old){reset(old);cache.delete(o)}
    continue
   }
   let b=cache.get(o);
   if(b?.frame===frame)continue;
   if(b&&(o.geometry!==b.geometry||o.count!==b.n||o.instanceMatrix!==b.attrs[0]||o.instanceColor!==(b.attrs[1]||null)||
    b.attrs.some((a,i)=>a.version!==b.versions[i]||a.array!==b.source[i]))){
    if(o.instanceMatrix.version!==b.versions[0])volatile.add(o);
    reset(b);cache.delete(o);continue
   }
   if(!b){b=indexBatch(o);cache.set(o,b)}
   b.frame=frame;prepare(o,b)
  }
 };
 scene.onAfterRender=(renderer,world)=>{
  if(--depth>0)return;
  for(const b of active){
   b.object.count=b.n;
   for(let k=0;k<b.attrs.length;k++)b.attrs[k].array=b.source[k]
  }
  candidates.length=0;
  for(const {object:o} of renderer.renderLists.get(world,0).opaque){
   if(o.isInstancedMesh&&!volatile.has(o)&&staticBatch(o)){
    candidates.push(o);
    const b=cache.get(o);if(b)b.seen=frame
   }
  }
  for(const b of active)if(b.seen!==frame){reset(b);cache.delete(b.object)}
  active.length=0
 }
}
