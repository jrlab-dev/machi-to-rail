import {hamster,titan,portrait} from './friends.mjs'
import {T,kit,scene,legs,covers,model,shadow,rnd} from './room.mjs'
const $=s=>document.querySelector(s),stage=$('#stage'),dlg=$('dialog')
const V=T.Vector3,pi=Math.PI,clamp=T.MathUtils.clamp
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const canvas=renderer.domElement
stage.appendChild(canvas)
canvas.setAttribute('aria-label','リビングの床をなぞって掃除する')
const camera=new T.OrthographicCamera(-4,4,4,-4,.1,80)
const plane=new T.Plane(new V(0,1,0),0),ray=new T.Raycaster()
const low=new T.PerspectiveCamera(38,2,.04,14)
const frameBox=document.createElement('div')
frameBox.style.cssText='position:absolute;pointer-events:none;border:3px solid #fffaeb;border-radius:8px;box-shadow:0 4px 13px #3c210927;display:none'
const caption=document.createElement('span')
caption.style.cssText='background:#16453eee;color:#fffbea;font-size:11px;border-radius:5px;padding:3px 7px;position:absolute;top:4px;left:4px'
frameBox.append(caption);stage.append(frameBox)
let inset=0,mainH=0
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight
 if(!w||!h)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,1600/Math.max(w,h)))
 renderer.setSize(w,h,false)
 const extra=h-w*1.095
 inset=extra>108?Math.round(Math.min(extra-9,w*.41)):0
 // Reserve a separate floor view when a tall phone has enough space.
 mainH=h-(inset?inset+8:0)
 const pitch=.876,viewH=Math.max(6.4*Math.sin(pitch)+2.95*Math.cos(pitch)+.4,6.54*mainH/w)
 camera.top=viewH/2;camera.bottom=-viewH/2;camera.right=viewH*w/mainH/2;camera.left=-camera.right
 camera.position.set(0,1.35+Math.sin(pitch)*16,Math.cos(pitch)*16)
 camera.lookAt(0,1.35,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.shadowMap.needsUpdate=true
}
const white='#fff4db',dark='#1b2b39',silver='#a7c2c7'
const machines=[
 {name:'紙パック',tag:'たっぷり入る',tone:'#087f80',cap:10,width:.32,speed:3.8,rest:3},
 {name:'サイクロン',tag:'吸う力が強い',tone:'#ea4b31',cap:6,width:.39,speed:3.24,rest:3.8}
]
const pos=new V(),body=new V(),route=[],keys=new Set()
let selected=0,elapsed=0,finished=false,dialogAt=0,pointId=null,sound=false,ac,advice='',until=0
const rigs=machines.map(({tone,cap,name,tag},i)=>{
 const k=kit()
 for(let side of [-1,1]){
  const x=side*.235
  k.tube(dark,.169,.169,.081,x,.18,0,0,0,pi/2,30)
  k.tube(silver,.123,.123,.089,x,.18,0,0,0,pi/2,26)
  k.tube(tone,.087,.087,.094,x,.18,0,0,0,pi/2,26)
 }
 k.box(dark,.475,.185,.659,0,.159,0,.091,0,0,0,5)
 k.box(tone,.46,.31,.625,0,.291,.004,.141,0,0,0,7)
 k.box(white,.4,.037,.098,0,.356,.239,.016,.56)
 k.tube(dark,.074,.074,.108,0,.242,-.313,pi/2)
 if(i){
  k.tube('#3f555f',.159,.159,.235,0,.412,.025)
  for(let a=0;a<10;a++){
   k.tube('#fa7041',.041,.018,.112,.123*Math.cos(a*.628),.512,.027+.123*Math.sin(a*.628))
  }
  k.tube(dark,.153,.15,.034,0,.57,.027)
  k.tube('#fbb33e',.086,.086,.017,0,.589,.027)
 }else{
  k.box(white,.363,.092,.34,0,.409,.027,.043,0,0,0,5)
  k.box(dark,.202,.037,.08,0,.455,.066,.017)
  k.box('#6eeaca',.123,.02,.027,0,.475,.068,.009)
  for(let j=0;j<3;j++)k.box(dark,.172,.016,.018,0,.45,-.056-j*.028,.007)
 }
 const cart=model(k,.26,.23);cart.castShadow=false
 const h=kit(),w=i?.61:.5
 h.box(dark,w,.082,.225,0,.059,0,.039,0,0,0,5)
 h.box(tone,w-.015,.063,.206,0,.102,0,.03,0,0,0,5)
 h.box(white,w-.053,.022,.042,0,.137,-.065,.01)
 h.box('#94fff8',w-.081,.026,.019,0,.074,-.114,.008)
 for(let j=-2;j<=2;j++)h.box(dark,.012,.006,.04,j*.025,.136,-.065,.002)
 for(let side of [-1,1]){
  h.tube(dark,.047,.047,.045,side*(w/2-.034),.049,.076,0,0,pi/2,16)
  h.tube(silver,.025,.025,.048,side*(w/2-.034),.049,.076,0,0,pi/2,16)
 }
 h.tube(silver,.071,.071,.146,0,.133,.022,0,0,pi/2)
 for(let s of [-1,1])h.box(dark,.051,.046,.096,s*(w/2-.044),.119,.042,.016)
 const head=model(h,.22,.31);head.castShadow=false
 const button=document.createElement('button')
 button.innerHTML='<svg viewBox="0 0 64 58" aria-hidden="true"><path d="M34 22C36 -5 3 0 10 36" stroke="#29414a" stroke-width="5" fill="none"/><path d="M10 26v16" stroke="#98a3ab" stroke-width="5"/><rect x="0" y="41" rx="3" width="24" height="9" fill="'+tone+'"/><rect x="21" y="15" width="39" height="35" rx="14" fill="'+tone+'"/><rect x="28" y="10" rx="6" width="25" height="15" fill="'+(i?'#40545d':'#fff')+'" stroke="'+tone+'" stroke-width="3"/><circle cx="47" cy="42" r="12" fill="#203443"/><circle cx="47" cy="42" r="7" fill="#bdc7c7"/><circle cx="47" cy="42" r="4" fill="'+tone+'"/></svg><b>'+name+'<small>'+tag+'</small><meter min="0" max="'+cap+'" value="0"></meter></b>'
 button.onclick=()=>choose(i);$('#tools').append(button)
 return {button,cart,head,load:0,ready:0}
})
const pal=hamster(),boss=titan()
let unlocked=false,palEnd=0,callReady=0,stuck=-10,reply=-1
const echoes=[],palPos=new V(),toy=$('#toy'),bossKey=document.createElement('button')
const smallPic=portrait(renderer,pal.root,.256,.268,.06)
const bossPic=portrait(renderer,boss.cart,.436,.61,-.46)
toy.querySelector('img').src=smallPic
$('#secret').src=bossPic
bossKey.hidden=true;bossKey.id='black'
bossKey.innerHTML='<img alt=""><b>クロガネ<small></small><meter min="0" max="16" value="0"></meter></b>'
bossKey.querySelector('img').src=bossPic
bossKey.onclick=()=>choose(2)
$('#tools').append(bossKey)
machines.push({name:'クロガネ',tag:'業務用',cap:16,width:.63,speed:2.54,rest:4})
rigs.push({...boss,button:bossKey,load:0,ready:0})
function rumble(){
 if(!sound||!ac)return
 const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter()
 o.type='sawtooth';o.frequency.setValueAtTime(119,t);o.frequency.exponentialRampToValueAtTime(42,t+.77)
 f.type='lowpass';f.frequency.setValueAtTime(680,t);f.frequency.exponentialRampToValueAtTime(118,t+.8)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.115,t+.075);g.gain.exponentialRampToValueAtTime(.0001,t+.88)
 o.connect(f);f.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.9)
}
toy.onclick=()=>{
 if(finished||elapsed<callReady)return
 const origin=under(covers[0],pos.x,pos.z,.09)?body:pos
 palPos.copy(origin)
 for(const dx of [-.74,.74,-.59,.59]){
  if(free(origin.x+dx,origin.z)&&!under(covers[0],origin.x+dx,origin.z,.09)&&Math.hypot(origin.x+dx-body.x,origin.z-body.z)>.48){
   palPos.x+=dx;break
  }
 }
 palEnd=elapsed+8;callReady=elapsed+14
 advice=selected===2?'ポコを すいこまないで！':'ポコが 音をまねするよ！'
 until=elapsed+2;beep(635)
}
function follow(dt){
 if(elapsed>=palEnd||finished)return
 const distance=pos.distanceTo(palPos)
 if(selected===2&&distance<.51&&rigs[2].ready<=elapsed){
  stuck=elapsed;rigs[2].ready=elapsed+5;palEnd=elapsed;callReady=elapsed+6
  route.length=echoes.length=0;rumble();return
 }
 if(distance>.81){
  const f=Math.min(dt*3.5,distance-.81)/distance
  const x=palPos.x+(pos.x-palPos.x)*f,z=palPos.z+(pos.z-palPos.z)*f
  if(free(x,palPos.z)&&!under(covers[0],x,palPos.z,.09))palPos.x=x
  if(free(palPos.x,z)&&!under(covers[0],palPos.x,z,.09))palPos.z=z
 }
}
function animatePal(){
 const dt=elapsed-stuck,active=elapsed<palEnd,spit=dt<1.1
 pal.root.visible=pal.shade.visible=!finished&&(active||spit)
 if(echoes.length&&echoes[0].time<=elapsed){
  const e=echoes.shift()
  if(active&&!finished){reply=elapsed;if(e.play)beep(Math.min(1510,e.hz*1.85),true)}
 }
 toy.disabled=finished||elapsed<callReady
 const label=active?Math.ceil(palEnd-elapsed)+'秒':toy.disabled&&!finished?'あと'+Math.ceil(callReady-elapsed):'ポコ'
 if(toy.lastChild.textContent!==label)toy.lastChild.textContent=label
 if(!pal.root.visible)return
 const echo=elapsed-reply<.33
 const t=spit?Math.sin(dt/1.1*pi):0
 pal.root.position.copy(palPos).lerp(pos,t)
 pal.shade.position.copy(pal.root.position);pal.shade.position.y=.009
 pal.root.position.y=spit?.26*Math.sin(t*pi):echo?.067*Math.abs(Math.sin((elapsed-reply)*20)):0
 pal.root.scale.setScalar(.79*(1-.93*t))
 pal.root.rotation.y=.27*Math.sin(elapsed*4)
 pal.head.rotation.z=(echo?.26:.07)*Math.sin(elapsed*(echo?28:6))
}
const cartShadow=shadow(0,0,1.02,1.17,.56),headShadow=shadow(0,0,.81,.48,.62)
const lamp=new T.PointLight(0xfff4d4,.22,1.03,1.4)
scene.add(lamp)
const curve=new T.CatmullRomCurve3(Array.from({length:5},()=>new V()))
const hose=new T.Mesh(new T.TubeGeometry(new T.LineCurve3(new V(),new V(0,0,1)),22,.043,8,false),new T.MeshStandardMaterial({color:dark,roughness:.45}))
scene.add(hose)
function tube(){
 const p=curve.points
 p[0].copy(pos);p[0].y=.134
 p[4].copy(body);p[4].y=.26
 const dx=body.x-pos.x,dz=body.z-pos.z,len=Math.max(.01,Math.hypot(dx,dz))
 p[1].lerpVectors(p[0],p[4],.25);p[1].y=.144
 p[2].lerpVectors(p[0],p[4],.57);p[2].y=.125
 p[3].lerpVectors(p[0],p[4],.78);p[3].y=.155
 for(let j=1;j<=3;j++){
  p[j].x-=dz/len*[0,.026,.12,.127][j];p[j].z+=dx/len*[0,.026,.12,.127][j]
 }
 const g=hose.geometry,pts=curve.getPoints(22),v=new V(),cross=new V(),up=new V(),normal=new V()
 const a=g.attributes.position,b=g.attributes.normal
 for(let j=0;j<=22;j++){
  v.subVectors(pts[Math.min(j+1,22)],pts[Math.max(0,j-1)]).normalize()
  cross.set(v.z,0,-v.x).normalize();up.crossVectors(v,cross)
  for(let h=0;h<9;h++){
   const t=h*pi/4,k=j*9+h
   normal.copy(cross).multiplyScalar(Math.cos(t)).addScaledVector(up,Math.sin(t))
   b.setXYZ(k,normal.x,normal.y,normal.z)
   normal.multiplyScalar(j<8?.038:.048).add(pts[j]);a.setXYZ(k,normal.x,normal.y,normal.z)
  }
 }
 a.needsUpdate=b.needsUpdate=true;hose.frustumCulled=false
}
const piles=[]
function add(x,z,kind,area){
 const k=kit()
 if(kind===0){
  for(let i=0;i<9;i++){
   let a=rnd()*6.28,d=.145*rnd(),r=.027+rnd()*.031
   k.box(i%2?'#aa4b0d':'#e69428',r*1.7,r,r*1.3,Math.cos(a)*d,r*.53,Math.sin(a)*d,r*.28,.15,a,.2)
  }
 }else if(kind===1){
  for(let i=0;i<10;i++){
   const a=rnd()*6.28,d=.109*rnd()
   k.ball(['#968989','#716e70','#b1a8a2'][i%3],Math.sin(a)*d,.047+(.11-d)*.46,Math.cos(a)*d,.075,.06,.067)
  }
 }else{
  for(let i=0;i<4;i++)k.ball(i%2?'#879f32':'#628231',rnd()*.22-.11,.027,rnd()*.18-.09,.044,.021,.115,.07,i*1.2)
 }
 const m=model(k);m.castShadow=false;m.position.set(x,.01,z)
 piles.push({m,x,z,kind,area,shadow:shadow(x,z,.48,.38,.47)})
}
;[[-2.28,2.38,1],[-1.58,1.79,0],[-.79,2.24,0],[1.42,2.32,0],[2.25,1.5,2],[-2.36,.72,2],[-1.71,-.17,0],[1.95,.08,0],[2.34,-1.4,1],[1.46,-1.03,2],[-1.1,-.99,0],[-.23,1.16,0]].forEach(a=>add(...a,'floor'))
;[[-1.37,-1.92,1],[-.64,-2.23,0],[.1,-1.96,1]].forEach(a=>add(...a,'sofa'))
;[[-.29,.14,0],[.25,-.12,1],[.61,.29,0]].forEach(a=>add(...a,'table'))

function beep(hz,echo=false){
 if(!echo&&elapsed<palEnd&&echoes.length<4)echoes.push({time:elapsed+.235,hz,play:sound})
 if(!sound||!ac)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 if(echo)o.type="triangle"
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.7,t+.11)
 g.gain.setValueAtTime(.041,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14)
 o.connect(g);g.connect(ac.destination);o.start();o.stop(t+.15)
}
$('#sound').onclick=()=>{ac??=new AudioContext();ac.resume();sound=!sound;$('#sound').textContent=sound?'音 ON':'音 OFF';beep(510)}
function choose(i){
 if(rigs[i].ready>elapsed||finished||i===2&&!unlocked)return
 selected=i
 rigs.forEach(({cart,head,button},j)=>{
  head.visible=cart.visible=i===j
  button.setAttribute('aria-pressed',String(i===j))
 })
 if(i===2){rumble();advice='業務用！ ポコの近くは 気をつけて';until=elapsed+3}
 else{beep(310+i*110);until=0}
}
function restart(){
 palEnd=callReady=0;stuck=-10;reply=-1;echoes.length=0
 bossKey.hidden=!unlocked
 $('#tools').classList.toggle('trio',unlocked)
 dlg.close();elapsed=0;finished=false;until=0;route.length=0;keys.clear();pointId=null
 pos.set(0,0,1.81);body.set(.49,0,2.65)
 for(const r of rigs){r.ready=r.load=0;r.head.rotation.y=0}
 for(const d of piles){
  d.inside=false;d.left=d.kind===1?2:1;d.hit=-1
  d.m.visible=d.shadow.visible=true;d.m.position.set(d.x,.01,d.z);d.m.scale.setScalar(1)
 }
 choose(0)
 $('#score').textContent='0 / '+piles.length;$('#fill').style.width='0%'
 for(const c of covers)c.m.material.opacity=1
}
$('#reset').onclick=()=>{if(!finished)restart()}
$('#again').onclick=restart
$('#challenge').onclick=()=>{restart();choose(2)}
dlg.oncancel=e=>e.preventDefault()
const blocks=[...legs.map(b=>({...b,r:b.r+.15})),{x:-2.55,z:-1.73,r:.61}]
function free(x,z){
 return Math.abs(x)<=2.735&&z<=3.005&&z>=-2.89&&!(x>1.18&&z< -2.29)&&!blocks.some(b=>(x-b.x)**2+(z-b.z)**2<b.r*b.r)
}
function clear(a,b){
 const n=Math.ceil(a.distanceTo(b)/.055)
 for(let j=1;j<=n;j++)if(!free(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
 return true
}
// Floor grid for short paths around furniture feet. Smooth the result before moving.
const nodes=[]
for(let x=-27;x<=27;x++)for(let z=-28;z<=30;z++)if(free(x/10,z/10))nodes.push(new V(x/10,0,z/10))
const index=new Map(nodes.map((p,i)=>[Math.round(p.x*10)*100+Math.round(p.z*10),i]))
const edges=nodes.map(p=>{
 const key=Math.round(p.x*10)*100+Math.round(p.z*10)
 return [-1,1,-100,100,-99,99,101,-101].map(k=>index.get(key+k)).filter(i=>i!==undefined&&clear(p,nodes[i]))
})
function nearest(p){
 let id=0,best=Infinity
 for(let i=0;i<nodes.length;i++){
  const d=p.distanceToSquared(nodes[i])
  if(d<best){id=i;best=d}
 }
 return id
}
function aim(x,z){
 let to=new V(clamp(x,-2.71,2.71),0,clamp(z,-2.87,2.98))
 if(!free(to.x,to.z))to=nodes[nearest(to)]
 route.length=0
 if(clear(pos,to)){route.push(to);return}
 let start=nearest(pos),end=nearest(to)
 const prev=new Int32Array(nodes.length).fill(-1),queue=[start]
 prev[start]=start
 for(let i=0;i<queue.length&&prev[end]===-1;i++){
  for(const j of edges[queue[i]])if(prev[j]===-1){prev[j]=queue[i];queue.push(j)}
 }
 if(prev[end]===-1)return
 const path=[to]
 for(let i=end;i!==start;i=prev[i])path.push(nodes[i])
 path.push(nodes[start])
 let from=pos
 for(let i=path.length-1;i>=0;){
  let j=0;while(j<=i&&!clear(from,path[j]))j++
  if(j>i)return
  from=path[j];route.push(from);i=j-1
 }
}
function pointer(e){
 const r=canvas.getBoundingClientRect()
 if(e.clientY>r.top+mainH&&inset)return
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/mainH},camera)
 const v=ray.ray.intersectPlane(plane,new V());aim(v.x,v.z)
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||finished)return
 pointId=e.pointerId;canvas.setPointerCapture(pointId);pointer(e)
}
canvas.onpointermove=e=>{if(e.pointerId===pointId&&!finished)pointer(e)}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>pointId=null
window.onkeydown=e=>{
 if(finished)return
 if(e.key.startsWith('Arrow')){keys.add(e.key);route.length=0;e.preventDefault()}
 if(['1','2','3'].includes(e.key))choose(+e.key-1)
}
window.onkeyup=e=>keys.delete(e.key)
window.onblur=()=>{keys.clear();pointId=null;route.length=0}
function under(c,x,z,margin=0){
 return Math.abs(x-c.x)<c.w+margin&&Math.abs(z-c.z)<c.d+margin
}
function cartFree(x,z){
 return Math.abs(x)<2.64&&Math.abs(z)<2.81&&!covers.some(c=>under(c,x,z,.31))&&!(x>1.1&&z< -2.1)&&Math.hypot(x+2.55,z+1.73)>.62
}
// The canister cannot follow the low nozzle through the coffee table.
const corners=[]
for(const c of covers)for(const a of [-1,1])for(const b of [-1,1]){
 const x=c.x+a*(c.w+.37),z=c.z+b*(c.d+.37)
 if(cartFree(x,z))corners.push(new V(x,0,z))
}
function cartLine(a,b){
 const n=Math.ceil(a.distanceTo(b)/.055)
 for(let j=1;j<n;j++)if(!cartFree(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
 return true
}
function detour(goal){
 if(cartLine(body,goal))return goal
 let best=Infinity,first=null
 for(const p of corners){
  if(!cartLine(body,p))continue
  for(const q of corners){
   const length=body.distanceTo(p)+p.distanceTo(q)+q.distanceTo(goal)
   if(length<best&&cartLine(p,q)&&cartLine(q,goal)){first=p;best=length}
  }
 }
 return first||goal
}
const push=new V(),lastPos=new V()
function step(dt){
 follow(dt)
 const rig=rigs[selected],spec=machines[selected]
 const dx=keys.has('ArrowRight')-keys.has('ArrowLeft'),dz=keys.has('ArrowDown')-keys.has('ArrowUp')
 const stride=spec.speed*dt
 lastPos.copy(pos)
 if(!finished){
  if(dx||dz){
   const d=stride/Math.hypot(dx,dz)
   if(free(pos.x+d*dx,pos.z))pos.x+=d*dx
   if(free(pos.x,pos.z+d*dz))pos.z+=d*dz
  }else if(route.length){
   const v=route[0],gap=pos.distanceTo(v)
   if(gap<=stride){pos.copy(v);route.shift()}
   else pos.lerp(v,stride/gap)
  }
 }
 const moving=pos.distanceToSquared(lastPos)>1e-8
 const sep=body.distanceTo(pos)
 if(moving||sep>1.46||sep<.64){
  let best=Infinity
  for(let j=0;j<32;j++){
   const a=j*pi/16
   for(const r of [.84,1.17,1.55,1.92]){
    const x=pos.x+Math.sin(a)*r,z=pos.z+Math.cos(a)*r
    if(!cartFree(x,z))continue
    const cost=(x-body.x)**2+(z-body.z)**2+(r-.88)**2*2.6+(1-Math.cos(a))*.055
    if(cost<best){best=cost;push.set(x,0,z)}
   }
  }
  if(best<Infinity){
   if(sep>1.35)push.copy(detour(push))
   const f=1-Math.exp(-dt*9)
   const x=body.x+(push.x-body.x)*f,z=body.z+(push.z-body.z)*f
   if(cartFree(x,body.z))body.x=x
   if(cartFree(body.x,z))body.z=z
  }
 }
 for(const d of piles){
  if(!d.left||finished)continue
  const distance=Math.hypot(d.x-pos.x,d.z-pos.z)
  if(distance>spec.width+.13)d.inside=false
  if(d.inside||distance>spec.width||rig.ready>elapsed)continue
  d.inside=true
  d.left=Math.max(0,d.left-(selected?2:1))
  if(d.left){
   d.m.scale.setScalar(.69);advice='わたぼこりは もうひと往復！';until=elapsed+1.35;beep(235)
  }else{
   d.hit=elapsed;rig.load++;beep(485+rig.load*19)
   if(rig.load===spec.cap)rig.ready=elapsed+spec.rest
  }
 }
 if(!finished&&piles.every(d=>!d.left)){finished=true;dialogAt=elapsed+1.05;route.length=0;beep(850)}
}
const sparkle=new T.Group()
scene.add(sparkle)
const glint=new T.MeshBasicMaterial({color:0xfff8b1})
for(let i=0;i<20;i++)sparkle.add(new T.Mesh(new T.OctahedronGeometry(.045),glint))
const targetRing=new T.Mesh(new T.RingGeometry(.117,.146,40),new T.MeshBasicMaterial({color:0xffffe1,side:T.DoubleSide}))
scene.add(targetRing);targetRing.rotation.x=-pi/2
function paint(dt){
 animatePal()
 const {head,cart}=rigs[selected]
 head.position.copy(pos);cart.position.copy(body)
 headShadow.position.set(pos.x,.007,pos.z);cartShadow.position.set(body.x,.007,body.z)
 const angle=Math.atan2(body.x-pos.x,body.z-pos.z)
 head.rotation.y=angle;cart.rotation.y=angle;headShadow.rotation.z=angle
 lamp.position.set(pos.x-.224*Math.sin(angle),.124,pos.z-.224*Math.cos(angle))
 lamp.intensity=rigs[selected].ready>elapsed?0:.22
 tube()
 targetRing.visible=route.length>0
 if(route.length){targetRing.position.copy(route.at(-1));targetRing.position.y=.012}
 for(const c of covers){
  const focus=under(c,pos.x,pos.z,.31)||route.length&&under(c,route.at(-1).x,route.at(-1).z,.02)
  const amount=focus&&!finished?.16:1
  c.m.material.opacity+=(amount-c.m.material.opacity)*(1-Math.exp(-dt*13))
  c.fade=c.m.material.opacity;c.m.material.depthWrite=c.fade>.95
 }
 let count=0
 for(const d of piles)if(d.hit>=0){
  const age=elapsed-d.hit,t=Math.min(1,age/.18)
  d.m.visible=d.shadow.visible=t<1
  if(t<1){
   d.m.position.set(d.x+(pos.x-d.x)*t,.02+.105*Math.sin(t*pi),d.z+(pos.z-d.z)*t)
   d.m.scale.setScalar(1-t)
  }
  if(age<.49)for(let i=0;i<5&&count<20;i++){
   const s=sparkle.children[count++]
   s.position.set(d.x+age*Math.cos(i*2.51),.09+age*.95,d.z+age*Math.sin(i*2.51))
   s.scale.set(1,1.92,1).multiplyScalar(Math.sin(age/.49*pi))
  }
 }
 sparkle.children.forEach((s,i)=>s.visible=i<count)
 const remaining=piles.filter(d=>d.left)
 const score=(piles.length-remaining.length)+' / '+piles.length
 if($('#score').textContent!==score){$('#score').textContent=score;$('#fill').style.width=(1-remaining.length/piles.length)*100+'%'}
 rigs.forEach((r,i)=>{
  const time=Math.ceil(r.ready-elapsed)
  if(r.ready&&time<=0){r.ready=0;r.load=0}
  const tag=time>0?(i===2&&elapsed-stuck<5?'つまり ':'満杯 ')+time+'秒':machines[i].tag+'　'+r.load+'/'+machines[i].cap
  r.button.disabled=time>0
  if(r.button.querySelector('small').textContent!==tag){
   r.button.querySelector('small').textContent=tag;r.button.querySelector('meter').value=r.load
  }
 })
 let tip='床をなぞって おそうじしよう'
 if(remaining.length<piles.length)tip='ソファや テーブルの下も のぞいてみよう'
 if(remaining.length&&remaining.every(d=>d.area!=='floor'))tip=remaining.some(d=>d.area==='sofa')?'ソファの下に まだあるよ':'テーブルの下に まだあるよ'
 if(elapsed<until)tip=advice
 if(rigs[selected].ready>elapsed)tip='いっぱい！ もう一台に かえよう'
 if(selected===2&&elapsed-stuck<5)tip='ポコが つまった！ あと'+Math.ceil(5-elapsed+stuck)+'秒'
 if(finished)tip='すみずみまで ピカピカ！'
 if($('#hint').textContent!==tip)$('#hint').textContent=tip
 if(finished&&elapsed>=dialogAt&&!dlg.open){
  unlocked=true;dlg.showModal();rumble()
 }
 const w=stage.clientWidth,h=stage.clientHeight
 renderer.setViewport(0,h-mainH,w,mainH)
 renderer.render(scene,camera)
 const zone=covers.findIndex(c=>under(c,pos.x,pos.z,.22))
 if(inset||zone!==-1&&!finished){
  const iw=inset?Math.round(w*.94):Math.round(Math.min(w*.49,h*.69))
  const ih=inset||Math.round(iw*.5),left=inset?Math.round((w-iw)/2):7
  const bottom=inset?0:5
  const label=zone===0?'ソファの下':zone===1?'テーブルの下':'床の目線'
  if(caption.textContent!==label)caption.textContent=label
  if(frameBox.style.width!==iw+6+'px'||frameBox.style.bottom!==bottom-3+'px'||frameBox.style.height!==ih+6+'px'){
   Object.assign(frameBox.style,{left:left-3+'px',bottom:bottom-3+'px',width:iw+6+'px',height:ih+6+'px'})
  }
  frameBox.style.display='block'
  const x=pos.x,z=pos.z
  low.aspect=iw/ih;low.fov=zone===0?26:34;low.updateProjectionMatrix()
  const dir=x>1.67?-1:x< -1.67?1:body.x>x?-1:1
  const eyeZ=zone===0?Math.min(-.9,z+1.25):Math.min(z+1.18,3.14)
  // Pick a clear sight line past the legs, body and plant.
  let best=-Infinity
  for(const offset of [dir*.67,dir*1.15,-dir*.67,-dir*1.15,0]){
   const eyeX=x+offset
   if(Math.abs(eyeX)>2.92||Math.hypot(offset,eyeZ-z)<.74)continue
   let quality=-Math.abs(Math.abs(offset)-.67)
   for(const ob of [...blocks,body]){
    const dz=eyeZ-z
    const t=clamp(((ob.x-x)*offset+(ob.z-z)*dz)/(offset*offset+dz*dz),0,1)
   const gap=Math.hypot(ob.x-x-offset*t,ob.z-z-dz)
    quality-=Math.max(0,(ob===body?.51:ob.r+.08)-gap)*7
   }
   if(quality>best){
    best=quality;low.position.set(eyeX,zone===0?.185:zone===1?.36:.47,eyeZ)
   }
  }
  if(zone===-1&&pal.root.visible&&palPos.distanceTo(pos)<1.45){
   const mid=pos.clone().lerp(pal.root.position,.46)
   low.fov=41;low.updateProjectionMatrix()
   low.position.set(clamp(mid.x+dir*.38,-2.91,2.91),.57,Math.min(3.13,mid.z+1.36))
   if(low.position.z-mid.z<.83)low.position.x=mid.x+(mid.x>0?-1.17:1.17)
   low.lookAt(mid.x,.16,mid.z)
  }else low.lookAt(x,.096,z-.08)
  renderer.setScissor(left,bottom,iw,ih);renderer.setScissorTest(true);renderer.setViewport(left,bottom,iw,ih)
  for(const c of covers){c.m.material.opacity=1;c.m.material.depthWrite=true}
  scene.background=new T.Color('#f7eace')
  renderer.render(scene,low)
  scene.background=null
  for(const c of covers){c.m.material.opacity=c.fade;c.m.material.depthWrite=c.fade>.95}
  renderer.setScissorTest(false)
 }else frameBox.style.display='none'
}
let last=0
function frame(ms){
 const dt=Math.min(.085,(ms-last)/1000);last=ms
 if(!dlg.open){
  elapsed+=dt
  for(let n=Math.ceil(dt*85);n>0;n--)step(dt/Math.ceil(dt*85))
  paint(dt)
 }
 requestAnimationFrame(frame)
}
restart();resize();paint(.02)
$('#load').hidden=true
new ResizeObserver(resize).observe(stage)
requestAnimationFrame(frame)
