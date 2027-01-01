import {effects} from './impact.mjs?v=rush1'
import {cue} from './vacuum-audio.mjs?v=binvoice1'
import {T,scene} from './room.mjs'
import {buildSuit,pose} from './hero-models.mjs?v=fast1'
const pi=Math.PI
// Build the final display from the very same geometry as the playable cleaner.
function appliance(id,rig,pal){
 const root=new T.Group(),pivot=new T.Group()
 root.add(pivot)
 const copy=source=>{
  const m=source.clone()
  m.visible=true;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1)
  pivot.add(m);return m
 }
 const head=copy(id===5?pal.root:rig.head)
 const cart=rig?.cart?copy(rig.cart):null
 const height=[.26,.30,.41,.55,.13,.25][id]
 const scale=[2.57,2.48,2.22,2.77,4.8,5.9][id]
 let hose
 if(cart){
  const path=new T.CatmullRomCurve3([
   new T.Vector3(.26,.235,-.35),new T.Vector3(.1,.39,-.46),
   new T.Vector3(-.44,.56,-.33),new T.Vector3(-.54,.44,.09),
   new T.Vector3(-.39,.135,.32)])
  hose=new T.Mesh(new T.TubeGeometry(path,28,.044,9,false),new T.MeshStandardMaterial({color:0x26334d,roughness:.32}))
  pivot.add(hose)
 }
 if(id===5)head.children[1].rotation.z=0
 // Keep the landing points independent of the growing outer shells.
 pivot.position.y=-height
 root.scale.setScalar(scale)
 root.position.y=1.85
 root.rotation.set([.39,.39,.26,.12,.72,.25][id],[-.41,-.41,-.52,1.02,-.34,-.32][id],0)
 if(cart){
  cart.position.set(.26,0,-.04);cart.rotation.y=.3
  head.position.set(-.39,0,.32);head.rotation.y=-.11
 }else if(id===3){
  head.position.z=-.26;head.children[0].rotation.x=.46
 }else if(id===5)head.children[1].position.y=.335
 root.updateMatrixWorld(true)
 const point=(part,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(part.matrixWorld)
 const chassis=cart||head,base=point(chassis,0,[.26,.33,.4,.65,.13,.14][id],0)
 if(id===3)base.copy(point(head.children[0],0,.88,0))
 const target=point(head,0,.09,0),landing=chassis.getWorldQuaternion(new T.Quaternion())
 const aim=head.getWorldQuaternion(new T.Quaternion())
 const axis=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
 const roll=aim.clone().multiply(axis(pi/2,0,0))
 const sockets=[-1,1].map(a=>point(chassis,a*(id===2?.337:.235),.18,id===2?.149:0))
 const wand=point(head,0,.09,0)
 const mask=point(head,0,.335,0)
 const tube=hose?.geometry.attributes.position
 const rest=tube?.array.slice()
 const delta=new T.Vector3()
 const worldToPivot=pivot.matrixWorld.clone().invert()
 const inverse=new T.Matrix4(),destination=new T.Matrix4(),size=new T.Vector3()
 const rotation=new T.Quaternion(),offset=new T.Vector3(),stretch=new T.Vector3()
 function dock(actor,f){
  root.visible=f>0
  if(!root.visible)return
  function phase(a,b){
   const n=Math.min(1,Math.max(0,(f-a)/(b-a)))
   return n*n*(3-2*n)
  }
  const shell=phase(id===2?.07:id===3?.09:.22,.86),brush=phase(id<2?.66:.32,.98)
  // Expand about the middle of each component, keeping the wheels on axis.
  function grow(mesh,s,y){
   mesh.scale.setScalar(Math.max(.001,s))
   mesh.position.y=y*(1-s)
  }
  grow(chassis,shell,[.26,.33,.4,.09,.13,.18][id])
  if(id===5){
   head.children[1].scale.setScalar(phase(.60,.81))
   head.children[1].visible=f>.60
  }
  if(cart){
   grow(head,brush,.09)
   if(id===2)hose.geometry.setDrawRange(0,54*Math.round(28*phase(.16,.66)))
   else{
    hose.visible=f>.15
    if(f===1){tube.array.set(rest);tube.needsUpdate=true}
   }
  }
  if(f===1)return
  actor.root.updateMatrixWorld(true)
  // Move a joint to a socket measured on the actual in-game appliance.
  function fold(part,to,q,u,k,arc=0){
   const g=part.g
   inverse.copy(g.parent.matrixWorld).invert()
   destination.compose(to,q,size.setScalar(k)).premultiply(inverse)
   destination.decompose(offset,rotation,stretch)
   g.position.lerp(offset,u);g.position.y+=arc*Math.sin(pi*u)
   g.quaternion.slerp(rotation,u);g.scale.lerp(stretch,u)
  }
  const sink=phase(.73,1)
  if(actor.nozzle){
   // The nozzle is a child of the elbow. Pin it in world space as the arm retracts.
   const nozzle=actor.nozzle.g
   nozzle.matrixWorld.decompose(offset,rotation,stretch)
   const u=phase(0,.83)
   offset.lerp(target,u);offset.x-=.38*Math.sin(pi*u)
   if(hose.visible){
    // Bend the end of the hose with the nozzle. The opposite cuff stays on the tank.
    delta.copy(offset).sub(target).transformDirection(worldToPivot).multiplyScalar(offset.distanceTo(target)/scale)
    const open=phase(.15,.33)
    for(let i=0;i<tube.count;i++){
     const a=Math.floor(i/10)/28
     const w=a*a*(3-2*a)
     for(let j=0;j<3;j++){
      const k=3*i+j
      const c=rest[j]+(rest[k]+delta.getComponent(j)*w-rest[j])*open
      tube.array[k]=c
     }
    }
    tube.needsUpdate=true
   }
   rotation.slerp(roll,u)
   stretch.lerp(size.setScalar(id?1.16:.95),u).multiplyScalar(1-.97*phase(.76,.98))
   destination.compose(offset,rotation,stretch)
  }
  for(const {shoulder,elbow} of actor.arms){
   const u=phase(.07,.69)
   elbow.g.rotation.z+=u*(shoulder.at.x<0?1:-1)*1.37
   shoulder.g.rotation.x+=u*1.9
   shoulder.g.position.lerp(actor.chest.at,u)
   shoulder.g.scale.setScalar(1-.94*u)
  }
  if(actor.nozzle){
   const g=actor.nozzle.g
   g.parent.updateWorldMatrix(true,false)
   destination.premultiply(inverse.copy(g.parent.matrixWorld).invert()).decompose(g.position,g.quaternion,g.scale)
  }
  for(const leg of actor.legs)fold(leg,base,landing.clone().multiply(axis(-1.55,0,0)),phase(.02,.68),.03,-.12)
  fold(actor.head,id===5?mask:base,landing.clone().multiply(axis(id===5?0:-1.36,0,0)),id===5?phase(.1,.59):phase(.05,.63),id===5?1-.98*phase(.55,.76):.025,.1)
  fold(actor.pipe,base,landing,phase(.23,.58),.03)
  fold(actor.belt,base,landing,phase(.18,.83),.1)
  const bodyAngle=id===2?0:id===3?.46:-pi/2
  fold(actor.chest,base,landing.clone().multiply(axis(bodyAngle,0,0)),phase(.13,id===3?.62:.75),.97-.93*phase(.57,.88),.1)
  for(const {part,r,a} of actor.wheels){
   const q=landing.clone().multiply(axis(0,a*.644,0))
   fold(part,cart?sockets[a<0?0:1]:base,q,phase(.09,.74),cart?scale*.168/r*(1-.94*sink):.04,-.055)
  }
  if(actor.pole){
   const tilt=aim.clone().multiply(axis(.46,0,.09))
   const k=1-.98*phase(.55,.75)
   const foot=new T.Vector3(.1,.29,0).multiplyScalar(k).applyQuaternion(tilt).add(wand)
   fold(actor.pole,foot,tilt,phase(.04,.53),k)
  }
 }
 return {root,dock}
}
export function transformation(renderer,flash,rigs,pal){
 const machines=[],fx=effects(flash)
 const center=new T.Vector3(),focus=new T.Vector3(0,1.86,0)
 let previous=0

 const panel=flash.querySelector('canvas'),ctx=panel.getContext('2d'),figures=[]
 const space=new T.Scene(),camera=new T.OrthographicCamera(-2.23,2.23,2.23,-2.23,.1,20)
 space.environment=scene.environment;space.environmentIntensity=.52
 camera.position.set(0,2.53,8);camera.lookAt(0,1.86,0)
 const key=new T.DirectionalLight(0xfff1de,2.12),edge=new T.DirectionalLight(0xc9eeff,3.2)
 key.position.set(3,5,4);edge.position.set(-2,3,-3)
 space.add(key,edge,new T.HemisphereLight(0xfffaff,0xe1b29a,1.37))
 let actor,unit,sequence,reduced=false,start=0
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 function stop(){
  flash.getAnimations({subtree:true}).forEach(a=>a.cancel())
  if(actor)space.remove(actor.root,unit.root)
  actor=sequence=null
 }
 // Retain partially built figures if a tap or a new lesson interrupts the queue.
 const jobs=[],ready=new Set(),samples=[],seen=new Set()
 let queue=[]
 function build(id){
  if(figures[id])return true
  const step=(jobs[id]??=buildSuit(id)).next()
  if(!step.done)return false
  figures[id]=step.value
  machines[id]=appliance(id,rigs[id],pal)
  jobs[id]=null
  return true
 }
 function prepare(ids){
  queue=[...new Set(ids)].filter(i=>!ready.has(i))
 }
 function warm(){
  if(!queue.length||sequence||document.hidden)return
  const id=queue[0]
  if(ready.has(id)){queue.shift();return}
  if(!figures[id]){
   const until=performance.now()+3
   while(!build(id)&&performance.now()<until){}
   return
  }
  // On the first figure WebKit may compile each material synchronously.
  // Draw one representative mesh at a time before uploading the complete rig.
  const a=figures[id].root,b=machines[id].root
  if(!samples.length&&!ready.size){
   for(const root of [a,b])root.traverse(m=>{
    if(!m.isMesh||seen.has(m.material))return
    seen.add(m.material)
    const sample=new T.Mesh(m.geometry,m.material)
    sample.frustumCulled=false;samples.push(sample)
   })
  }
  const sample=samples.pop()
  if(sample)space.add(sample)
  else space.add(a,b)
  renderer.setScissor(0,0,4,4);renderer.setScissorTest(true)
  renderer.setViewport(0,0,4,4)
  renderer.render(space,camera)
  renderer.setScissorTest(false)
  if(sample){space.remove(sample);return}
  space.remove(a,b)
  ready.add(id);queue.shift()
 }
 function show(id,name,pair){
  stop()
  while(!build(id)){}
  samples.length=0
  ready.add(id)
  actor=figures[id]
  unit=machines[id]
  space.add(actor.root,unit.root)
  flash.dataset.id=id
  flash.querySelector('.buddy').hidden=!pair
  previous=0
  const label=flash.querySelector('b'),sub=document.createElement('span')
  const parts=['パワー','','ブラック','スティック','',''][id]
  const second=document.createElement('strong')
  second.textContent=name.slice(parts.length)+'！'
  label.replaceChildren(parts,second)
  sub.textContent=['青い力持ち','赤い竜巻','掃除のプロフェッショナル','白いスピードスター','全自動の相棒','小さな助っ人'][id]
  label.prepend(sub)
  reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const duration=reduced?1400:1820
  fx.setup(id)
  const transform='translateX(0)'
  const cut=(offset,a,b,c,d)=>({offset,transform,clipPath:'polygon(0 '+a+'%,100% '+b+'%,100% '+c+'%,0 '+d+'%)'})
  sequence=flash.animate(reduced?[{transform},{transform}]:[
   cut(0,68,31,31,68),cut(.055,34,6,62,90),cut(.16,30,3,68,95),
   cut(.236,0,0,100,100),cut(.90,0,0,100,100),cut(.968,45,17,46,74),cut(1,66,31,31,66)
  ],{duration})
  if(!reduced&&new URLSearchParams(location.search).has('slow')){
   for(const a of flash.getAnimations({subtree:true}))a.playbackRate=.4
  }
  start=performance.now()
 }
 function render(){
  if(!sequence)return
  if(sequence.playState==='finished'||sequence.playState==='idle'){stop();return}
  const t=(sequence.currentTime??performance.now()-start)/(reduced?1400:1820)
  const {root}=actor
  const close=fx.draw(t,reduced)
  if(!reduced){
   if(previous<.206&&t>=.206&&t<.38)cue('strike',actor.id)
   if(previous<.739&&t>=.739&&t<.9)cue('land',actor.id)
  }
  previous=t
  const fold=reduced?Number(t>=.5):Math.max(0,Math.min(1,(t-.37)/.39))
  root.visible=fold<1
  if(root.visible){
   const entrance=reduced?1:smooth(t/.14)
   root.rotation.y=reduced?0:-.28*(1-entrance)+.32*(Math.min(t,.37)-.21)
   root.position.y=0
   root.scale.setScalar(1)
   pose(actor,reduced?.25:Math.min(.37,.20+t*.45),0)
  }
  unit.dock(actor,fold)
  center.copy(focus)
  if(close>0){
   actor.head.g.getWorldPosition(center)
   center.lerp(focus,1-close)
  }
  camera.position.set(center.x,center.y+.67,center.z+8)
  const zoom=[2.45,2.45,2.16,2.15,1.97,1.98][actor.id]
  camera.zoom=1+close*(zoom-1)+(reduced?0:.075*Math.max(0,1-Math.abs(t-.764)/.105))
  camera.updateProjectionMatrix()
  const source=renderer.domElement
  const size=Math.min(608,source.height,source.width)
  if(panel.width!==size)panel.width=panel.height=size
  const side=size/renderer.getPixelRatio()
  ctx.clearRect(0,0,size,size)
  if(root.visible||unit.root.visible){
   renderer.setScissor(0,0,side,side);renderer.setScissorTest(true)
   renderer.setViewport(0,0,side,side)
   renderer.render(space,camera)
   renderer.setScissorTest(false)
   ctx.drawImage(source,0,source.height-size,size,size,0,0,size,size)
  }
  if(reduced)return true
  const burst=Math.max(0,.72-Math.abs(t-.724)/.083,.26-Math.abs(t-.404)/.07)
  if(burst>0){
   ctx.save()
   ctx.translate(size/2,size/2)
   ctx.rotate(t*5)
   const light=ctx.createRadialGradient(0,0,0,0,0,size*.47)
   light.addColorStop(0,'#fff');light.addColorStop(.38,'#ffffe9');light.addColorStop(1,'#fff39900')
   ctx.globalAlpha=burst;ctx.fillStyle=light;ctx.fillRect(-size/2,-size/2,size,size)
   for(let j=0;j<14;j++){
    ctx.rotate(pi/7)
    ctx.beginPath();ctx.moveTo(-size*.06,0);ctx.lineTo(0,size*.47);ctx.lineTo(size*.06,0)
    ctx.fill()
   }
   ctx.restore()
  }
  if(t>.73&&t<.91){
   ctx.save();ctx.globalCompositeOperation='source-atop'
   const x=(t-.73)/.18*size*1.55-size*.2
   const shine=ctx.createLinearGradient(x,0,x-size*.28,size*.09)
   shine.addColorStop(0,'#fffc');shine.addColorStop(.38,'#fff0')
   ctx.fillStyle=shine;ctx.beginPath()
   ctx.moveTo(x,0);ctx.lineTo(x-size*.32,size);ctx.lineTo(-size,size);ctx.lineTo(-size,0);ctx.fill()
   ctx.restore()
  }
  // The impact background is opaque during this part of the clip.
  return t>.25&&t<.88
 }
 return {render,show,stop,prepare,warm}
}
