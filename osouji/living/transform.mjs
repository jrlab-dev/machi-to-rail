import {T,scene} from './room.mjs'
import {suit,pose} from './hero-models.mjs?v=hero3d1'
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
 function move(u){
  root.visible=u>0
  if(!root.visible)return
  const gap=1-u
  pivot.position.y=-height
  root.scale.setScalar(scale*(.26+.74*u+.078*Math.sin(u*pi)))
  root.position.y=1.85+gap*.22
  root.rotation.set([.39,.39,.26,.12,.72,.25][id],[-.41,-.41,-.52,1.02,-.34,-.32][id]+gap*1.65,0)
  if(cart){
   cart.position.set(.26+gap*.37,gap*.39,-.04)
   cart.rotation.y=.3+gap*pi
   head.position.set(-.39-gap*.38,-gap*.36,.32)
   head.rotation.y=-.11-gap*.86
   hose.scale.setScalar(u)
  }else if(id===3){
   head.position.set(0,0,-.26)
   head.children[0].rotation.x=.46+gap*1.07
  }else if(id===5){
   head.children[1].position.y=.335+gap*.25
  }else head.rotation.y=gap*2*pi
 }
 return {root,move}
}
export function transformation(renderer,flash,rigs,pal){
 const machines=[]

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
 function show(id,name,pair){
  stop()
  actor=figures[id]??=suit(id)
  unit=machines[id]??=appliance(id,rigs[id],pal)
  space.add(actor.root,unit.root)
  flash.dataset.id=id
  flash.querySelector('.buddy').hidden=!pair
  flash.style.setProperty('--hue',['#144ece','#fc2723','#240c26','#508398','#ffa515','#ff7416'][id])
  const label=flash.querySelector('b'),sub=document.createElement('span')
  label.innerHTML=name.replace(/^(パワー|ブラック|スティック)/,'$1<br>')+'！'
  sub.textContent=['青い力持ち','赤い竜巻','掃除のプロフェッショナル','白いスピードスター','全自動の相棒','小さな助っ人'][id]
  label.prepend(sub)
  reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const duration=reduced?1400:1820
  const stay='translateX(0)'
  sequence=flash.animate(reduced?[{transform:stay},{transform:stay}]:
   [{transform:'translateX(-110%)'},{transform:stay,offset:.086},{transform:stay,offset:.92},{transform:'translateX(110%)'}],{duration})
  if(!reduced){
   label.animate([{opacity:0,transform:'translateX(100%)'},{opacity:0,transform:'translateX(100%)',offset:.22},{opacity:1,transform:'scale(1.14)',offset:.37},{transform:'none',offset:.47},{transform:'none'}],{duration})
   flash.querySelector('em').animate([{opacity:0},{opacity:1,offset:.11},{opacity:1,offset:.2},{opacity:0,offset:.28},{opacity:0}],{duration})
   flash.querySelector('i').animate([{transform:'scale(0)',opacity:0,offset:.44},{transform:'scale(.6)',opacity:.95,offset:.575},{transform:'scale(1.13)',opacity:0,offset:.73},{opacity:0}],{duration})
  }
  start=performance.now()
 }
 function render(){
  if(!sequence)return
  if(sequence.playState==='finished'||sequence.playState==='idle'){stop();return}
  const t=(sequence.currentTime??performance.now()-start)/(reduced?1400:1820)
  const {root}=actor
  const collapse=reduced?Number(t>=.5):smooth((t-.4)/.2)
  const lock=reduced?collapse:smooth((t-.534)/.201)
  root.visible=lock<.66
  if(root.visible){
   const entrance=reduced?1:smooth(t/.175)
   const scale=(.78+.22*entrance)*(1-collapse*.91)
   root.rotation.y=reduced?0:-.78*(1-entrance)+.32*(t-.21)+collapse*2.52
   root.position.y=1.86*(1-scale)
   root.scale.setScalar(scale)
   pose(actor,reduced?.25:t,collapse)
  }
  unit.move(lock)
  const source=renderer.domElement
  const size=Math.min(608,source.height,source.width)
  if(panel.width!==size)panel.width=panel.height=size
  const side=size/renderer.getPixelRatio()
  ctx.clearRect(0,0,size,size)
  if(root.visible||unit.root.visible){
   renderer.setViewport(0,0,side,side)
   renderer.render(space,camera)
   ctx.drawImage(source,0,source.height-size,size,size,0,0,size,size)
  }
  if(reduced)return
  const burst=Math.max(0,1-Math.abs(t-.561)/.108,.79-Math.abs(t-.423)/.072)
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
  if(t>.62&&t<.86){
   ctx.save();ctx.globalCompositeOperation='source-atop'
   const x=(t-.62)/.24*size*1.55-size*.2
   const shine=ctx.createLinearGradient(x,0,x-size*.28,size*.09)
   shine.addColorStop(0,'#fffc');shine.addColorStop(.38,'#fff0')
   ctx.fillStyle=shine;ctx.beginPath()
   ctx.moveTo(x,0);ctx.lineTo(x-size*.32,size);ctx.lineTo(-size,size);ctx.lineTo(-size,0);ctx.fill()
   ctx.restore()
  }
 }
 return {render,show,stop}
}
