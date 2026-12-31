import {T,scene,kit,model,covers} from './room.mjs'
const V=T.Vector3
export const outlets=[new V(-2.88,0,1.04),new V(2.88,0,1.04)]
const hoseLength=.85
export const lengthFor=i=>i===2?2.8:3.5
// Cable runs on the floor. Test the whole segment against each padded footprint.
function crosses(a,b,r){
 let lo=0,hi=1
 for(const axis of ['x','z']){
  const delta=b[axis]-a[axis],d=a[axis]-r[axis],half=axis==='x'?r.w:r.d
  if(Math.abs(delta)<1e-8){if(Math.abs(d)>=half)return false;continue}
  const s=(-half-d)/delta,t=(half-d)/delta
  lo=Math.max(lo,Math.min(s,t));hi=Math.min(hi,Math.max(s,t))
  if(lo>=hi)return false
 }
 return true
}
function layout(origin,pad){
 const rects=covers.map(c=>({x:c.x,z:c.z,w:c.w+pad,d:c.d+pad}))
 rects.push({x:-2.62,z:-1.73,w:.58,d:.59},{x:2.1,z:-2.8,w:.93,d:.52})
 const visible=(a,b)=>!rects.some(r=>crosses(a,b,r))
 const vertices=[origin]
 for(const r of rects)for(const i of [-1,1])for(const j of [-1,1]){
  const p=new V(r.x+i*(r.w+.005),0,r.z+j*(r.d+.005))
  if(Math.abs(p.x)<2.74&&Math.abs(p.z)<2.95&&visible(p,p))vertices.push(p)
 }
 // Shortest paths to the fixed corners only need to be built once.
 const paths=[{points:[origin],distance:0}]
 const pending=new Set(vertices.slice(1))
 while(pending.size){
  let best=Infinity,next,path
  for(const p of pending)for(const entry of paths){
   const a=entry.points.at(-1),d=entry.distance+a.distanceTo(p)
   if(d<best&&visible(a,p)){best=d;next=p;path=entry.points}
  }
  if(!next)break
  pending.delete(next);paths.push({points:[...path,next],distance:best})
 }
 return {visible,paths}
}
const plans=outlets.map(p=>[layout(p,.19),layout(p,.44)])
export function reach(p,i,side){
 const {visible,paths}=plans[side][+(i===2)]
 let best=Infinity,path
 for(const entry of paths){
  const a=entry.points.at(-1),d=entry.distance+a.distanceTo(p)
  if(d<best&&visible(a,p)){best=d;path=entry.points}
 }
 if(path&&best<=lengthFor(i)+hoseLength)return {path,distance:best}
}
const indicators=outlets.map(p=>{
 const k=kit()
 k.box('#775442',.25,.15,.54,p.x,.095,p.z,.035)
 k.box('#fff9e3',.235,.06,.51,p.x,.187,p.z,.028)
 for(const j of [-1,1])for(const a of [-1,1])k.box('#362f30',.025,.014,.075,p.x+.046*a,.22,p.z+.112*j,.008)
 model(k)
 const plug=kit()
 plug.box('#142738',.19,.13,.195,p.x,.272,p.z,.028)
 plug.box('#ffbc28',.152,.028,.135,p.x,.34,p.z,.014)
 return model(plug)
})
const jacket=new T.MeshStandardMaterial({color:0x142337})
const tube=new T.CylinderGeometry(.027,.027,1,8),up=new V(0,1,0),lines=[],dir=new V()
function wire(a,b,n){
 if(!lines[n]){lines[n]=new T.Mesh(tube,jacket);scene.add(lines[n])}
 const m=lines[n]
 m.visible=true;m.position.lerpVectors(a,b,.5)
 m.scale.y=dir.subVectors(b,a).length()
 m.quaternion.setFromUnitVectors(up,dir.normalize())
}
export function connect(p,body,i,side){
 for(const m of lines)m.visible=false
 indicators.forEach((plug,k)=>plug.visible=i<3&&side===k)
 if(i>=3)return
 const route=reach(p,i,side)
 if(!route)return
 const path=[...route.path,p]
 // Reserve the last stretch for the flexible hose, keeping the cart on the cable route.
 let tail=Math.min(hoseLength,Math.max(0,route.distance-.39))
 while(path.length>2&&tail>path.at(-1).distanceTo(path.at(-2))){
  tail-=path.at(-1).distanceTo(path.at(-2));path.pop()
 }
 const end=path.pop(),start=path.at(-1)
 body.copy(end).lerp(start,tail/Math.max(.001,end.distanceTo(start)))
 if(route.distance<.82)body.set(outlets[side].x*.85,0,p.z+(p.z>1.04?-.74:.74))
 const used=route.distance<.82?body.distanceTo(outlets[side]):Math.max(.39,route.distance-hoseLength)
 const left=Math.max(0,lengthFor(i)-used)
 jacket.color.setHex(left<.28?0xcc3614:0x142337)
 let a=path[0].clone();a.y=.29
 let b=a.clone();b.x*=.952;b.y=.04
 wire(a,b,0);a=b
 for(let j=1;j<=path.length;j++){
  b=(path[j]||body).clone();b.y=j===path.length?.1:.04
  wire(a,b,j);a=b
 }
 return left
}
