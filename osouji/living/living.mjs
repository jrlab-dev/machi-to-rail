import {lessons,pattern,nearbyHill} from './lessons.mjs?v=join1'
import {helperPath} from './ham-route.mjs?v=ham3'
import {room,rooms,number,simple,tatami,carpet,shoes} from './rooms.mjs?v=balance1'
import {reach,connect,outlets} from './power.mjs?v=plug1'
import {transformation} from './transform.mjs?v=binvoice1'
import * as fx from './vacuum-audio.mjs?v=binvoice1'
import {scatter} from './dust.mjs?v=join1'
import {cordless,robot} from './duo.mjs?v=suit3'
import {hamster,titan,portrait} from './friends.mjs?v=poco1'
import {T,kit,scene,legs,covers,model,shadow} from './room.mjs'
const $=s=>document.querySelector(s),stage=$('#stage'),dlg=$('dialog')
const menu=$('#choices'),selector=$('#selectRoom')
document.title='おそうじヒーロー ｜ '+number+'　'+room.name
selector.textContent=number+' '+room.name+' ▾'
const requested=Number(new URL(location.href).searchParams.get('lesson'))
let lesson=simple&&Number.isInteger(requested)&&lessons[requested-1]?requested:0
function address(r,step=0){
 const url=new URL(location.href)
 if(step)url.searchParams.set('lesson',step)
 else url.searchParams.delete('lesson')
 url.searchParams.set('v','binvoice1');url.searchParams.set('stage',r.id)
 if(fx.muted())url.searchParams.set('sound','0')
 else url.searchParams.delete('sound')
 return url.href
}
for(const [i,[name]] of lessons.entries()){
 const a=document.createElement('a')
 a.textContent=i+1;a.setAttribute('aria-label',(i+1)+'面 '+name)
 a.href=address(rooms[0],i+1)
 a.onclick=()=>{a.href=address(rooms[0],i+1)}
 $('#steps').append(a)
}
for(const [index,r] of rooms.entries()){
 const link=document.createElement('a')
 link.href=address(r)
 link.onclick=()=>{link.href=address(r)}
 link.innerHTML='<i class="'+r.id+'"></i><b>'+ (index+1)+'　'+r.name+'</b><span>'+r.detail+'</span>'
 if(!lesson&&r===room)link.setAttribute('aria-current','page')
 menu.querySelector('nav').append(link)
}
selector.onclick=()=>{
 if(finished)return
 changeSuit.stop();fx.stop();keys.clear();pointId=null
 menu.showModal()
}
$('#cancel').onclick=()=>menu.close()
menu.onclose=()=>{last=0}
$('#practice').hidden=!simple
$('#sand').hidden=!room.sand
$('#low').hidden=simple
if(shoes)$('#sand').firstChild.nodeValue='足あと '
const next=lesson?rooms[0]:rooms[number]||rooms[0]
$('#next').textContent='次へ　'+next.name+' ▶'
$('#next').onclick=()=>location.assign(address(next))
const V=T.Vector3,pi=Math.PI,clamp=T.MathUtils.clamp
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const canvas=renderer.domElement
stage.appendChild(canvas)
canvas.setAttribute('aria-label',room.name+'の床をなぞって掃除する')
const camera=new T.OrthographicCamera(-4,4,4,-4,.1,80)
const plane=new T.Plane(new V(0,1,0),0),ray=new T.Raycaster()
const low=new T.PerspectiveCamera(38,2,.04,14)
const frameBox=document.createElement('div')
frameBox.style.cssText='position:absolute;pointer-events:none;border:3px solid #fffaeb;border-radius:8px;box-shadow:0 4px 13px #3c210927;display:none'
const caption=document.createElement('span')
caption.style.cssText='background:#16453eee;color:#fffbea;font-size:11px;border-radius:5px;padding:3px 7px;position:absolute;top:4px;left:4px'
frameBox.append(caption);stage.append(frameBox)
let wide=false,pitch=1.13
$('#view').onclick=()=>{
 wide=!wide;$('#view').textContent=wide?'拡大':'全体';resize()
}
function track(){
 const rangeX=Math.max(0,3.04-camera.right)
 const rangeZ=Math.max(0,3.23-camera.top/Math.sin(pitch))
 const x=wide||lesson?0:clamp(pos.x*.72,-rangeX,rangeX)
 const z=wide?0:lesson?.55:clamp(pos.z*.81,-rangeZ,rangeZ),y=wide?.65:0
 camera.position.set(x,y+Math.sin(pitch)*16,z+Math.cos(pitch)*16)
 camera.lookAt(x,y,z);camera.updateMatrixWorld()
}
let inset=0,mainH=0
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight
 if(!w||!h)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,1600/Math.max(w,h)))
 renderer.setSize(w,h,false)
 const extra=h-w*1.095
 inset=wide&&extra>108?Math.round(Math.min(extra-9,w*.41)):0
 // Reserve a separate floor view when a tall phone has enough space.
 mainH=h-(inset?inset+8:0)
 pitch=wide?.99:1.14
 const viewH=wide?Math.max(6.62,6.46*mainH/w):lesson?Math.max(3.88,(lesson===7?4.92:3.86)*mainH/w):Math.min(5.82,Math.max(3.8,4.02*mainH/w))
 camera.top=viewH/2;camera.bottom=-viewH/2;camera.right=viewH*w/mainH/2;camera.left=-camera.right
 camera.updateProjectionMatrix();track()
 renderer.shadowMap.needsUpdate=true
}
const white='#fff4db',dark='#1b2b39',silver='#a7c2c7'
const machines=[
 {name:'パワーフィルター',tag:'床を一気に',tone:'#1559ed',power:100,cap:1800,width:.48,speed:4.6,rest:3},
 {name:'サイクロン',tag:'砂に強い',tone:'#ea4b31',power:85,cap:950,width:.4,speed:3.8,rest:3.8}
]
const pos=new V(),body=new V(),route=[],keys=new Set()
let selected=0,elapsed=0,finished=false,dialogAt=0,pointId=null,advice='',until=0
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
 button.innerHTML='<img alt=""><b><span class="machine">'+name.replace(/^(パワー|ブラック|スティック)/,'$1<br>')+'</span><small>'+tag+'</small><meter min="0" max="'+cap+'" value="0"></meter></b>'
 button.firstChild.src=portrait(renderer,cart,.27,.406,-.71)
 button.onclick=()=>choose(i);$('#tools').append(button)
 return {button,cart,head,load:0,ready:0}
})
const pal=hamster(),boss=titan()
let palEnd=0,callReady=0,stuck=-10,reply=-1
const echoes=[],palPos=new V(),toy=$('#toy'),bossKey=document.createElement('button')
const smallPic='./poco.svg',intake=new V()
let collected=0,nextChirp=0
const bossPic=portrait(renderer,boss.cart,.436,.61,-.46)
toy.querySelector('img').src=smallPic
$('#secret').src=bossPic
machines.push(
 {name:'ブラックホール',tag:'床＋砂',power:100,cap:1100,width:.64,speed:2.5,rest:6},
 {name:'スティックコードレス',tag:'家具下・速',runtime:12,chargeTime:8,power:58,cap:720,width:.35,speed:5.6,rest:3},
 {name:'オートロボ',tag:'家具下・自動',runtime:22,chargeTime:12,power:72,cap:750,width:.34,speed:1.8,rest:3})
bossKey.id='black'
for(const unit of [boss,cordless(),robot()]){
 const i=rigs.length,button=i===2?bossKey:document.createElement('button')
 const {name,cap}=machines[i]
 button.innerHTML='<img alt=""><b><span class="machine">'+name.replace(/^(パワー|ブラック|スティック)/,'$1<br>')+'</span><small></small><meter min="0" max="'+cap+'" value="0"></meter></b>'
 button.firstChild.src=i===2?bossPic:portrait(renderer,unit.head,i===3?.56:.15,i===3?.61:.38,i===3?1.03:.2)
 button.onclick=()=>choose(i);$('#tools').append(button)
 const cell=machines[i].runtime?{level:1,empty:false}:null
 rigs.push({...unit,button,cell,load:0,ready:0})
}
// A smaller clearance than the full-sized nozzles, including the gap behind the sofa.
function palFree(x,z){
 return Math.abs(x)<2.79&&z<3.02&&z> -2.94&&!(x>1.26&&z< -2.37)&&
  !blocks.some(b=>(x-b.x)**2+(z-b.z)**2<(b.r-.11)**2)
}
let planPal,palRoute=[],nextPlan=0,palAngle=0
function seek(){
 const far=pos.distanceTo(palPos)>(lesson===4?2.86:2.12)
 const nearby=d=>(pos.x-d.x)**2+(pos.z-d.z)**2<(lesson===4?7:3.36)
 const edge=d=>d.loose||Math.abs(d.x)>2.47||Math.abs(d.z)>2.6||
  legs.some(l=>(l.x-d.x)**2+(l.z-d.z)**2<.25)
 const target=!far&&(dust.closest(palPos,false,5,2,nearby)||
  dust.closest(palPos,false,5,0,d=>nearby(d)&&edge(d))||
  dust.closest(palPos,false,5,0,nearby))
 const goal=target||pos
 palRoute=planPal(palPos,{x:goal.x,z:goal.z})
 nextPlan=elapsed+(target?.21:.1)
 return !!target
}
let hunting=false
toy.onclick=()=>{
 if(finished||preparing(5)||toy.hidden||elapsed<callReady)return
 planPal??=helperPath(palFree)
 palRoute=[];nextPlan=0;palAngle=0;hunting=false
 palPos.copy(pos)
 for(let j=0;j<12;j++){
  const x=pos.x-.78*Math.cos(j*pi/6),z=pos.z+.78*Math.sin(j*pi/6)
  if(palFree(x,z)&&Math.hypot(x-body.x,z-body.z)>.48){palPos.set(x,0,z);break}
 }
 collected=0;nextChirp=elapsed+.35
 running=true;showHero()
 palEnd=elapsed+8;callReady=elapsed+14
 advice=selected===2?'ハムちゃんを すいこまないで！':'ハムちゃんも いっしょに すうよ！'
 until=elapsed+2;fx.cue('toy');echoLater(635)
}
function follow(dt){
 if(elapsed>=palEnd||finished)return
 const distance=pos.distanceTo(palPos)
 if(selected===2&&distance<.51&&rigs[2].ready<=elapsed){
  stuck=elapsed;rigs[2].ready=elapsed+5;palEnd=elapsed;callReady=elapsed+6
  route.length=echoes.length=0;fx.cue('jam');return
 }
 if(elapsed>=nextPlan)hunting=seek()
 if(!palRoute.length||(!hunting&&distance<.76))return
 const target=palRoute[0],dx=target.x-palPos.x,dz=target.z-palPos.z
 const gap=Math.hypot(dx,dz),stride=dt*(distance>2?5.8:2.85)
 if(gap>1e-6){
  const angle=Math.atan2(dx,dz)-palAngle
  palAngle+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*22))
 }
 if(gap<=stride){palPos.set(target.x,0,target.z);palRoute.shift()}
 else{palPos.x+=dx*stride/gap;palPos.z+=dz*stride/gap}
}
function finishRoom(){
 finished=true;dialogAt=elapsed+1.05;route.length=0;fx.cue('clear')
 if(lesson&&lesson<lessons.length){
  $('#success span').textContent='つぎは '+(lesson+1)+'面　'+lessons[lesson][0]
  $('#success').hidden=false
 }
}
function assist(){
 if(elapsed>=palEnd||finished)return
 const angle=palAngle
 intake.set(palPos.x+.1*Math.sin(angle),0,palPos.z+.1*Math.cos(angle))
 const n=dust.sweep(intake,.237,100,Infinity,elapsed,5)
 if(!n)return
 collected+=n
 if(elapsed>=nextChirp){
  nextChirp=elapsed+.24;fx.cue('poco')
 }
 if(!dust.left)finishRoom()
}
const helperRing=new T.Mesh(new T.RingGeometry(.19,.22,36),new T.MeshBasicMaterial({
 color:0xffbe27,transparent:true,depthTest:false,depthWrite:false
}))
helperRing.rotation.x=-pi/2;helperRing.renderOrder=10;scene.add(helperRing)
const projected=new V()
function animatePal(){
 const dt=elapsed-stuck,active=elapsed<palEnd,spit=dt<1.1
 pal.root.visible=pal.shade.visible=!finished&&(active||spit)
 if(echoes.length&&echoes[0].time<=elapsed){
  const e=echoes.shift()
  if(active&&!finished){reply=elapsed;if(e.play)fx.cue('echo',e.hz)}
 }
 toy.disabled=finished||preparing(5)||elapsed<callReady
 const label=preparing(5)?'準備中':active?Math.ceil(palEnd-elapsed)+'秒':toy.disabled&&!finished?'あと'+Math.ceil(callReady-elapsed):'ハムちゃん'
 if(toy.lastChild.textContent!==label)toy.lastChild.textContent=label
 const tucked=active&&!finished&&covers.some(c=>under(c,palPos.x,palPos.z,.21))
 helperRing.visible=tucked
 if(tucked){
  helperRing.position.copy(palPos);helperRing.position.y=.03
  helperRing.scale.setScalar(1+.055*Math.cos(elapsed*9))
 }
 const atTop=active&&!finished&&projected.copy(palPos).project(camera).y>1-126/mainH
 panel.style.top=atTop?Math.max(0,mainH-48)+'px':''
 if(!pal.root.visible)return
 const echo=elapsed-reply<.33
 const t=spit?Math.sin(dt/1.1*pi):0
 pal.root.position.copy(palPos).lerp(pos,t)
 pal.shade.position.copy(pal.root.position);pal.shade.position.y=.009
 const lowGap=under(covers[0],palPos.x,palPos.z,.21)&&!shoes&&!tatami
 pal.root.position.y=spit?.26*Math.sin(t*pi):echo&&!lowGap?.067*Math.abs(Math.sin((elapsed-reply)*20)):0
 pal.root.scale.setScalar((lowGap?.48:.73)*(1-.93*t))
 pal.root.rotation.y=palAngle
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
let lastSound=-1,heading=0,trailAt=0
const trail=[]
function autoAim(){
 if(dust.remaining[1]===dust.left)return
 const next=dust.closest(pos,true,4)
 if(next&&Math.hypot(pos.x-next.x,pos.z-next.z)>.05)aim(next.x,next.z)
 else{
  // Leave the suction radius before returning for a second pass.
  const p=nodes.find(p=>p.distanceTo(pos)>.85&&p.distanceTo(pos)<1.1&&clear(pos,p))
  if(p)aim(p.x,p.z)
 }
}
function echoLater(hz){
 if(elapsed<palEnd&&echoes.length<4)echoes.push({time:elapsed+.235,hz,play:fx.isOn()})
}
const changeSuit=transformation(renderer,$('#flash'),rigs,pal)
function showHero(i){
 changeSuit.show(i??5,machines[i]?.name??'ハムちゃん',i!==undefined&&elapsed<palEnd)
}
// The filter loses airflow as it fills. At half capacity it matches the cyclone.
function suction(i){
 const spec=machines[i]
 if(i!==0)return spec
 const fill=rigs[0].load/spec.cap
 return {power:Math.round(spec.power-60*fill*fill),width:spec.width-fill*(.12+.08*fill)}
}
const arrival=$('#arrival')
const missions={
 5:['金色の星','ハムちゃん'],1:['重い砂','サイクロン'],3:['右の水色の粒','スティックコードレス'],
 4:['ピンクのハート','オートロボ'],2:['黒い毛玉','ブラックホール']
}
let recruit,wait=0
function preparing(i){return recruit===i&&wait>0}
function introduce(){
 for(const button of [toy,$('#sand'),...rigs.map(r=>r.button)])button.classList.remove('incoming','invite')
 recruit=carpet?2:({4:5,5:1,7:3,8:4})[lesson]
 arrival.hidden=true
 wait=recruit==null?0:2
 if(!wait)return
 const button=recruit===5?toy:rigs[recruit].button
 button.classList.add('incoming')
 arrival.querySelector('b').textContent=missions[recruit][1]
 arrival.style.setProperty('--face',recruit%3*50+'% '+(recruit>=3?100:0)+'%')
}
function welcome(dt){
 if(!wait||finished||document.hidden||$('#flash').getAnimations().length)return
 wait=Math.max(0,wait-dt)
 if(wait>1.45)return
 const button=recruit===5?toy:rigs[recruit].button
 button.classList.remove('incoming')
 arrival.hidden=!wait
 arrival.style.setProperty('--progress',1-wait/1.45)
 if(!wait)fx.cue('ready')
}
function invite(tip){
 if(recruit==null)return tip
 const ham=recruit===5,button=ham?toy:rigs[recruit].button
 const [target,name]=missions[recruit]
 const needed=recruit===1?dust.remaining[1]:dust.special
 const prompt=!finished&&!rigs[selected].cell?.empty&&needed&&!wait&&(ham?elapsed>=callReady:selected!==recruit&&available(recruit))
 button.classList.toggle('invite',!!prompt)
 if(recruit===1)$('#sand').classList.toggle('invite',!!prompt)
 if(wait)return target+'を すえるのは だれかな？'
 if(prompt)return target+'は '+name+'！ タッチ！'
 if(needed&&recruit===2&&selected===2&&!rigs[2].ready)return '左の 黒い毛玉を すいこもう！'
 if(needed&&recruit===3&&selected===3&&available(3))return '右はしの 水色の粒を なぞろう！'
 return tip
}
function available(i){
 return !preparing(i)&&!rigs[i].button.hidden&&rigs[i].ready<=elapsed&&!rigs[i].cell?.empty
}
function percent(cell){
 if(!cell.level)return 0
 return cell.level===1?100:Math.max(1,Math.floor(cell.level*100))
}
// Only motor-on time counts. The two batteries can charge independently.
function batteries(dt){
 for(let i=3;i<=4;i++){
  const {cell}=rigs[i],spec=machines[i]
  if(i===selected){
   const old=cell.level
   cell.level=Math.max(0,old-dt/spec.runtime)
   if(cell.level<1e-8){
    cell.level=0;cell.empty=true;route.length=0
    if(dust.left){fx.cue('full');fx.report('empty',i)}
   }else if(old>.2&&cell.level<=.2)fx.cue('ready')
  }else if(cell.level<1){
   if(cell.empty&&!cell.level)fx.report('charging',i)
   cell.level=Math.min(1,cell.level+dt/spec.chargeTime)
   if(cell.level>1-1e-8)cell.level=1
   if(cell.empty&&cell.level>=.25-1e-8){
    cell.level=Math.max(.25,cell.level);cell.empty=false
    if(dust.left&&available(i)){
     recovered=i;recoveredUntil=elapsed+1.3
     fx.cue('ready');fx.report('ready',i)
    }
   }
  }
 }
}
const binStatus=$('#binStatus'),binTitle=binStatus.querySelector('b'),binTime=$('#binTime span')
const worker=binStatus.querySelector('i'),instruction=binStatus.querySelector('small')
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let emptiedUntil=0,swap=-1,recovered=-1,recoveredUntil=0
function chargeSeconds(i){
 return Math.max(1,Math.ceil((.25-rigs[i].cell.level)*machines[i].chargeTime-1e-7))
}
function almostFull(i){
 const r=rigs[i],cap=machines[i].cap
 return !finished&&!r.ready&&!r.cell?.empty&&r.load>=cap*.8&&r.load+dust.left>cap
}
function binMessage(tip){
 const r=rigs[selected],spec=machines[selected],left=r.ready-elapsed
 const full=!finished&&left>0&&r.load===spec.cap
 const empty=!finished&&r.cell?.empty
 const blocked=full||empty
 const charging=finished?-1:empty?selected:rigs.findIndex(m=>m.cell?.empty)
 const back=!finished&&elapsed<recoveredUntil&&available(recovered)
 const done=!finished&&!blocked&&charging<0&&(back||elapsed<emptiedUntil)
 let next=-1
 if(blocked){
  // Recommend only a ready machine that can collect something on this board.
  const tools=dust.remaining[1]?[1,2,3,4,0]:dust.remaining[2]?[3,4,0,1,2]:[0,1,4,3,2]
  next=tools.find(i=>available(i)&&!(i===2&&elapsed<palEnd)&&(dust.remaining[0]>dust.special||dust.remaining[1]&&dust.accepts(i,1)||dust.remaining[2]&&dust.accepts(i,2)||dust.special&&recruit===i))??-1
  if(empty&&next<0)next=tools.find(available)??-1
 }
 if(next!==swap){
  rigs[swap]?.button.classList.remove('swap')
  rigs[next]?.button.classList.add('swap')
  swap=next
 }
 const battery=!full&&(charging>=0||done&&back)
 binStatus.hidden=!(full||battery||done)
 if(!binStatus.hidden){
  const id=battery?(done?recovered:charging):selected
  const name=id===3?'コードレス':'オートロボ'
  const title=done?(battery?name+' 25%で復活！':'ゴミすて完了！'):full?'ゴミがいっぱい！':empty?'電池切れ！':name+(travelled?' 充電中':' 充電待ち')
  const detail=full?'ゴミすて中　あと':empty?'交代して動かそう':travelled?'使えるまで あと':'動かすと充電！'
  binStatus.classList.toggle('done',done)
  binStatus.classList.toggle('charge',battery)
  binStatus.classList.toggle('away',battery&&!empty)
  if(binTitle.textContent!==title)binTitle.textContent=title
  if(instruction.textContent!==detail)instruction.textContent=detail
  const progress=battery?Math.min(1,rigs[id].cell.level*4):full?1-left/spec.rest:1
  const frame=reducedMotion.matches?3:battery?Math.min(7,Math.floor(progress*8)):Math.floor(progress*16)%8
  worker.style.backgroundPosition=frame*100/7+'% '+(battery?id+2:id)*100/6+'%'
  if(!done){
   const sec=(full?Math.ceil(left):chargeSeconds(id))+'秒'
   if(binTime.textContent!==sec)binTime.textContent=sec
   binStatus.style.setProperty('--left',Math.ceil(100*(1-progress))+'%')
   if(empty)return (next<0?'ほかの掃除機':machines[next].name)+'を動かすと充電！'
   if(full)return next<0?'ゴミすて中　あと'+sec:machines[next].name+'に 交代できるよ！'
  }
 }
 if(almostFull(selected)&&!pending&&!(notice&&elapsed<noticeUntil)&&elapsed>=until&&!r.button.classList.contains('invite')&&!(r.cell?.level<=.2))
  return 'もうすぐ いっぱい！　交代のじゅんび！'
 return tip
}
function choose(i,silent=false){
 if(!available(i)||finished)return
 emptiedUntil=recoveredUntil=0
 if(i!==selected)dust.release()
 if(i===4)running=true
 route.length=0;selected=i;pending=null;notice=""
 fitTool()
 rigs.forEach(({cart,head,button},j)=>{
  head.visible=i===j;if(cart)cart.visible=i===j
  button.setAttribute('aria-pressed',String(i===j))
 })
 if(!silent){
  showHero(i)
  fx.cue('switch',i);echoLater(310+i*110)}
 if(i===2){advice='業務用！ ハムちゃんの近くは 気をつけて';until=elapsed+3}
 else if(i===1){advice='サイクロンは 吸う力がずっと同じ！';until=elapsed+2.5}
 else until=0
}
function showLesson(){
 const [title]=lessons[lesson-1]
 document.body.classList.add('intro')
 document.title='おそうじヒーロー ｜ '+lesson+'面 '+title
 selector.textContent=lesson+' / 8 面 ▾'
 $('#practice').textContent=title
 $('#sand').hidden=lesson!==5&&lesson!==6
 toy.hidden=lesson<4
 for(const [i,r] of rigs.entries()){
  r.button.hidden=i===2||i===1&&lesson<5||i===3&&lesson<7||i===4&&lesson<8
 }
 for(const a of $('#steps').children){
  if(+a.textContent===lesson)a.setAttribute('aria-current','step')
  else a.removeAttribute('aria-current')
 }
 $('#success').hidden=true
 history.replaceState(null,'',address(rooms[0],lesson))
 resize()
}
function restart(){
 fx.stop()
 changeSuit.stop()
 collected=0;palEnd=callReady=0;stuck=-10;reply=-1;echoes.length=0
 lastSound=-1;heading=trailAt=0;trail.length=0
 side=0;running=lost=false;seconds=limit;last=0
 dlg.close();elapsed=0;finished=false;until=0;route.length=0;keys.clear();pointId=null
 pos.set(0,0,1.81);body.set(.49,0,2.65)
 for(const r of rigs){r.ready=r.load=0;r.head.rotation.y=0;if(r.cell){r.cell.level=1;r.cell.empty=false}}
 if(lesson)showLesson()
 else bossKey.hidden=simple||tatami
 introduce()
 const priority=recruit??(room.sand||lesson===6?1:tatami?3:0)
 changeSuit.prepare([priority,1,0,5,3,4,2].filter(i=>!(i===5?toy:rigs[i].button).hidden))
 dust.reset(lesson?pattern(lesson):null)
 choose(0,true)
 $('#score').textContent='0 / '+dust.total;$('#fill').style.width='0%'
 for(const c of covers)c.m.material.opacity=1
}
$('#reset').onclick=()=>{if(!finished)restart()}
$('#again').onclick=restart
$('#challenge').onclick=()=>{restart();choose(2)}
dlg.oncancel=e=>e.preventDefault()
const blocks=[...legs.map(b=>({...b,r:b.r+.11})),{x:-2.55,z:-1.73,r:.61}]
function free(x,z){
 return Math.abs(x)<=2.735&&z<=3.005&&z>=-2.89&&!(x>1.18&&z< -2.29)&&!blocks.some(b=>(x-b.x)**2+(z-b.z)**2<b.r*b.r)
}
const dust=scatter(free,(x,z)=>covers.some(c=>under(c,x,z,-.04)))
const limit=90,clock=$('#clock'),goals=[$('#sand'),$('#low')]
let running=false,lost=false,seconds=limit
goals.forEach((button,k)=>{
 button.onclick=()=>{
  if(finished||!dust.remaining[k+1])return
  const choices=k?[3,4]:[1,2]
  const tool=[selected,...choices].find(i=>choices.includes(i)&&available(i))
  if(tool===undefined){advice=k&&choices.some(i=>rigs[i].cell.empty)?'ほかの掃除機を動かして 充電しよう！':'どちらも満杯！ 先に床をそうじしよう';until=elapsed+2;return}
  if(tool!==selected)choose(tool)
  const d=(!k&&dust.closest(pos,false,tool,1,d=>reach(probe.set(d.pile[0],0,d.pile[1]),tool,side)))||dust.closest(pos,false,tool,k+1)
  if(d.pile)aim(...d.pile)
  else aim(d.x,d.z)
 }
})
function updateGoals(){
 const time=Math.ceil(seconds)+'秒'
 if(clock.textContent!==time)clock.textContent=time
 clock.classList.toggle('urgent',seconds<=10)
 goals.forEach((button,k)=>{
  const n=dust.remaining[k+1],label=button.querySelector('b'),value=n?String(n):'✓'
  if(label.textContent!==value)label.textContent=value
  button.disabled=!n||k===0&&preparing(1)
 })
}
function result(){
 if(lesson&&!lost&&lesson<lessons.length){
  lesson++
  restart()
  return
 }
 dlg.toggleAttribute('data-lost',lost)
 dlg.querySelector('small').textContent=(dust.total-dust.left)+' / '+dust.total
 dlg.querySelector('section b').textContent=lost?'あと '+dust.left+'粒':'残り '+Math.ceil(seconds)+'秒'
 dlg.querySelector('strong').textContent=lost?'時間切れ！':'ピカピカ！'
 $('#next').hidden=$('#secret').hidden=$('#challenge').hidden=lost
 dlg.querySelector('p').textContent=lost?(dust.remaining[1]?(shoes?'足あとを押して赤か黒で吸おう！':'重い砂を押すと赤か黒が砂へ向かうよ！'):dust.remaining[2]?'家具の下を押して、白かロボで吸おう！':room.tip):room.name+' クリア！'
 if(bossKey.hidden)$('#secret').hidden=$('#challenge').hidden=true
 if(lesson&&!lost){
  dlg.querySelector('p').textContent='8面クリア！ 本編の絨毯でブラックホール登場！'
 }
 if(lesson&&lost)dlg.querySelector('p').textContent=lessons[lesson-1][1]
 dlg.showModal()
}
function clear(a,b,test=canMove){
 const n=Math.ceil(a.distanceTo(b)/(test===free||selected>=3?.055:.022))
 for(let j=1;j<=n;j++)if(!test(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
 return true
}
// Floor grid for short paths around furniture feet. Smooth the result before moving.
const nodes=[]
for(let x=-27;x<=27;x++)for(let z=-28;z<=30;z++)if(free(x/10,z/10))nodes.push(new V(x/10,0,z/10))
const index=new Map(nodes.map((p,i)=>[Math.round(p.x*10)*100+Math.round(p.z*10),i]))
const edges=nodes.map(p=>{
 const key=Math.round(p.x*10)*100+Math.round(p.z*10)
 return [-1,1,-100,100,-99,99,101,-101].map(k=>index.get(key+k)).filter(i=>i!==undefined&&clear(p,nodes[i],free))
})
const panel=$('#power'),out=$('#lead'),switches=[...panel.querySelectorAll('button:not(#lead)')]
let side=0,pending=null,notice='',noticeUntil=0
const probe=new V()
function fits(x,z){
 return selected>=3||!covers.some(c=>under(c,x,z,selected===2?.44:.19))
}
function canMove(x,z){
 return free(x,z)&&(selected>=3||!!reach(probe.set(x,0,z),selected,side))
}
function nearest(p){
 let id=-1,best=Infinity
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i],d=p.distanceToSquared(n)
  if(d<best&&canMove(n.x,n.z)){id=i;best=d}
 }
 return id
}
function fitTool(){
 if(!canMove(pos.x,pos.z))pos.copy(nodes[nearest(pos)])
 connect(pos,body,selected,side)
}
function plug(k){
 if(finished||selected>=3||side===k)return
 const target=pending||route.at(-1)
 side=k;route.length=0;notice='';pending=null
 fitTool();fx.cue('ready')
 if(target)aim(target.x,target.z)
}
switches.forEach((button,k)=>button.onclick=()=>plug(k))
out.onclick=()=>{if(pending)plug(1-side)}
function powerDisplay(){
 const left=connect(pos,body,selected,side)
 panel.classList.toggle('mobile',selected>=3)
 const cell=rigs[selected].cell
 panel.classList.toggle('warn',cell?cell.level<=.2:left<.28||!!pending)
 const text=cell?(cell.empty?'電池 0% ・ 交代しよう':'電池 '+percent(cell)+'% ・ あと '+Math.ceil(cell.level*machines[selected].runtime)+'秒'):pending?(side?'◀ 左にさす':'右にさす ▶'):'コード あと '+left.toFixed(1)+'m'
 out.disabled=!pending
 if(out.textContent!==text)out.textContent=text
 switches.forEach((b,k)=>{
  const state=String(k===side&&selected<3)
  if(b.getAttribute('aria-pressed')!==state)b.setAttribute('aria-pressed',state)
 })
}
function blocked(target){
 noticeUntil=elapsed+2.5
 if(!fits(target.x,target.z)){
  notice=selected===2?'黒は大きいよ！ 白かロボに交代':'家具の下は 白かロボで通れるよ'
 }else if(reach(target,selected,1-side)){
  pending=target;notice='コードが届かない！ コンセントをかえよう'
 }else notice='ここはコードレスで行こう！'
}
function aim(x,z){
 const hill=lesson&&selected<2&&nearbyHill(lesson,x,z)
 if(hill)[x,z]=hill
 running=true;pending=null;notice=''
 let to=new V(clamp(x,-2.71,2.71),0,clamp(z,-2.87,2.98))
 route.length=0
 if(!canMove(to.x,to.z)){
  if(selected<3&&!reach(to,selected,side))blocked(to)
  to=nodes[nearest(to)]
 }
 if(clear(pos,to)){route.push(to);return}
 const start=nearest(pos),end=nearest(to)
 const prev=new Int32Array(nodes.length).fill(-1),queue=[start]
 prev[start]=start
 for(let i=0;i<queue.length&&prev[end]===-1;i++){
  for(const j of edges[queue[i]])if(prev[j]===-1&&canMove(nodes[j].x,nodes[j].z)&&(selected>=3||clear(nodes[queue[i]],nodes[j]))){
   prev[j]=queue[i];queue.push(j)
  }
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
 const v=ray.ray.intersectPlane(plane,new V())
 if(e.type==='pointerdown'&&selected<3){
  const socket=outlets.findIndex(p=>Math.hypot(v.x-p.x,v.z-p.z+.12)<.31)
  if(socket>=0){pointId=null;plug(socket);return}
 }
 if(!wide&&!lesson){
  if(e.clientX-r.left<r.width*.08)v.x=-2.71
  if(r.right-e.clientX<r.width*.08)v.x=2.71
  if(e.clientY-r.top<mainH*.08)v.z=-2.87
  if(r.top+mainH-e.clientY<mainH*.08)v.z=2.98
 }
 aim(v.x,v.z)
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||finished)return
 changeSuit.stop()
 pointId=e.pointerId;canvas.setPointerCapture(pointId);pointer(e)
}
canvas.onpointermove=e=>{if(e.pointerId===pointId&&!finished)pointer(e)}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>pointId=null
window.onkeydown=e=>{
 if(finished||menu.open)return
 if(e.key.startsWith('Arrow')){changeSuit.stop();running=true;keys.add(e.key);route.length=0;e.preventDefault()}
 if(!e.repeat&&['1','2','3','4','5'].includes(e.key))choose(+e.key-1)
}
window.onkeyup=e=>keys.delete(e.key)
window.onblur=()=>{keys.clear();pointId=null;route.length=0}
function under(c,x,z,margin=0){
 if(!c)return false
 return Math.abs(x-c.x)<c.w+margin&&Math.abs(z-c.z)<c.d+margin
}
const lastPos=new V()
function step(dt){
 follow(dt)
 assist()
 const rig=rigs[selected],spec=machines[selected]
 const dx=keys.has('ArrowRight')-keys.has('ArrowLeft'),dz=keys.has('ArrowDown')-keys.has('ArrowUp')
 const stride=spec.speed*dt
 lastPos.copy(pos)
 for(const r of rigs)if(r.ready&&r.ready<=elapsed){
  if(r===rig&&r.load===spec.cap)emptiedUntil=elapsed+1.15
  r.ready=r.load=0
  if(!finished)fx.cue('ready')
 }
 if(!finished&&available(selected)){
  if(selected===4&&!route.length&&!pointId&&!dx&&!dz)autoAim()
  if(dx||dz){
   const d=stride/Math.hypot(dx,dz)
   pending=null
   if(canMove(pos.x+d*dx,pos.z))pos.x+=d*dx
   if(canMove(pos.x,pos.z+d*dz))pos.z+=d*dz
   if(selected<3&&pos.equals(lastPos))blocked(new V(pos.x+d*dx,0,pos.z+d*dz))
  }else if(route.length){
   const v=route[0],gap=pos.distanceTo(v)
   if(gap<=stride){pos.copy(v);route.shift()}
   else pos.lerp(v,stride/gap)
  }
 }
 if(selected<3&&!canMove(pos.x,pos.z)){pos.copy(lastPos);route.length=0}
 const moving=pos.distanceToSquared(lastPos)>1e-8
 if(moving){travelled=true;heading=Math.atan2(lastPos.x-pos.x,lastPos.z-pos.z)}
 if(!moving||finished)return
 batteries(dt)
 let {power,width}=suction(selected)
 if(simple)power=100
 if(lesson)width+=.09
 if(tatami)power=Math.abs(pos.x-lastPos.x)>=Math.abs(pos.z-lastPos.z)?Math.min(100,power+30):Math.round(power*.48)
 if(carpet&&selected!==2)power=Math.round(power*.54)
 if(!lesson&&dust.left<=100&&selected>=3){power=100;width=Math.max(width,.55)}
 const taken=dust.sweep(pos,width,power,spec.cap-rig.load,elapsed,selected)
 if(!taken)return
 rig.load+=taken
 if(elapsed>=trailAt){
  trailAt=elapsed+.042
  trail.push({x:pos.x,z:pos.z,t:elapsed,w:width})
 }
 if(elapsed-lastSound>.18){
  lastSound=elapsed
  const sound=Math.floor(Math.random()*3)
  fx.cue(['crumb','fluff','leaf'][sound]);echoLater([530,389,640][sound])
 }
 if(selected===0&&rig.load-taken<=spec.cap/2&&rig.load>spec.cap/2){
  advice='吸う力が落ちたよ！ 赤のサイクロンに交代？'
  until=elapsed+3
 }
 if(!dust.left)finishRoom()
 else if(rig.load===spec.cap){rig.ready=elapsed+spec.rest;fx.cue('full');if(!rig.cell?.empty)fx.report('bin',selected)}
}
const sparkle=new T.Group()
scene.add(sparkle)
const glint=new T.MeshBasicMaterial({color:0xfff8b1})
const star=new T.OctahedronGeometry(.054)
for(let i=0;i<12;i++){
 const flare=new T.Group()
 for(const angle of [0,pi/2]){
  const beam=new T.Mesh(star,glint)
  beam.scale.set(.23,.22,1);beam.rotation.y=angle;flare.add(beam)
 }
 sparkle.add(flare)
}
const targetRing=new T.Mesh(new T.RingGeometry(.117,.146,40),new T.MeshBasicMaterial({color:0xffffe1,side:T.DoubleSide}))
scene.add(targetRing);targetRing.rotation.x=-pi/2
function paint(dt){
 powerDisplay();track();animatePal()
 const {head,cart}=rigs[selected]
 head.position.copy(pos);if(cart)cart.position.copy(body)
 headShadow.position.set(pos.x,.007,pos.z);cartShadow.position.set(body.x,.007,body.z)
 const angle=cart?Math.atan2(body.x-pos.x,body.z-pos.z):heading
 head.rotation.y=angle;if(cart)cart.rotation.y=angle;headShadow.rotation.z=angle
 lamp.position.set(pos.x-.224*Math.sin(angle),.124,pos.z-.224*Math.cos(angle))
 lamp.intensity=available(selected)?.22:0
 hose.visible=cartShadow.visible=!!cart
 if(cart)tube()
 if(selected===3)rigs[3].wand.rotation.x=covers.some(c=>under(c,pos.x,pos.z,.3))?1.52:.61
 updateGoals()
 const guide=!route.length&&dust.left>0&&dust.left<(lesson?24:100)?dust.closest(pos,false,selected):null
 targetRing.visible=selected!==4&&(route.length>0||!!guide)
 if(guide)targetRing.position.set(guide.x,.016,guide.z)
 if(route.length){targetRing.position.copy(route.at(-1));targetRing.position.y=.012}
 for(const c of covers){
  const focus=room.id==='tea'&&dust.remaining[2]>0||elapsed<palEnd&&under(c,palPos.x,palPos.z,.21)||under(c,pos.x,pos.z,.31)||route.length&&under(c,route.at(-1).x,route.at(-1).z,.02)
  const amount=focus&&!finished?(helperRing.visible&&under(c,palPos.x,palPos.z,.21)?.055:.16):1
  c.m.material.opacity+=(amount-c.m.material.opacity)*(1-Math.exp(-dt*13))
  c.fade=c.m.material.opacity;c.m.material.depthWrite=c.fade>.95
 }
 dust.draw(elapsed)
 while(trail.length&&elapsed-trail[0].t>.41)trail.shift()
 sparkle.children.forEach((s,i)=>{
  const a=trail[i];s.visible=!!a
  if(!a)return
  const t=(elapsed-a.t)/.41
  s.position.set(a.x+.69*a.w*Math.cos(a.t*48),.034+t*.1,a.z+.69*a.w*Math.sin(a.t*48))
  s.scale.setScalar(Math.sin(t*pi));s.rotation.y=t*.67
 })
 const score=(dust.total-dust.left)+' / '+dust.total
 if($('#score').textContent!==score){$('#score').textContent=score;$('#fill').style.width=(1-dust.left/dust.total)*100+'%'}
 rigs.forEach((r,i)=>{
  const time=Math.ceil(r.ready-elapsed)
  // Show cooldown on every tool, including those waiting off the floor.
  const cell=r.cell,charging=cell&&i!==selected&&cell.level<1&&travelled&&!finished
  const battery=cell?.empty?'復帰'+chargeSeconds(i)+'秒':cell?(charging?'⚡︎':'')+percent(cell)+'%':''
  const strength=i<2?suction(i).power:0
  const tag=preparing(i)?'準備中':time>0?(i===2&&elapsed-stuck<5?'つまり ':'満杯 ')+time+'秒':i<2?'吸引 '+strength:battery||machines[i].tag
  const meter=r.button.querySelector("meter")
  if(meter.value!==r.load)meter.value=r.load
  r.button.disabled=!available(i)
  r.button.classList.toggle('nearly',almostFull(i))
  r.button.classList.toggle('emptying',!finished&&time>0&&r.load===machines[i].cap)
  if(i<2){
   const label=r.button.querySelector('small')
   label.classList.toggle('suction',time<=0)
   label.classList.toggle('steady',i===1)
   label.classList.toggle('clogged',time<=0&&strength<machines[1].power)
  }
  if(cell){
   const label=r.button.querySelector('small')
   if(time<=0&&label.textContent!==tag)label.style.setProperty('--charge',percent(cell)+'%')
   label.classList.toggle('battery',time<=0&&!preparing(i))
   label.classList.toggle('low',cell.level<=.2)
   label.classList.toggle('charging',!!charging)
   label.classList.toggle('waiting',cell.empty)
   const message=machines[i].name+' 電池'+percent(cell)+'% '+(time>0?tag:cell.empty?'他の掃除機であと'+chargeSeconds(i)+'秒おそうじすると復帰':charging?'充電中':machines[i].tag)
   if(r.button.getAttribute('aria-label')!==message)r.button.setAttribute('aria-label',message)
  }
  const shown=almostFull(i)&&i===2?'ゴミ '+Math.floor(100*r.load/machines[i].cap)+'%':tag
  if(r.button.querySelector('small').textContent!==shown){
   r.button.querySelector('small').textContent=shown;
  }
 })
 let tip=dust.left===dust.total?'床をなぞって すいこもう！':'のこった粒は 往復でピカピカ！'
 if(selected===4)tip='オートロボが 自分でおそうじ中！'
 else if(guide){
  const dx=guide.x-pos.x,dz=guide.z-pos.z
  tip='あと '+dust.left+' 粒　'+(Math.hypot(dx,dz)<.49?'少し はなれて もう一度！':Math.abs(dx)>Math.abs(dz)?dx>0?'右へ →':'← 左へ':dz>0?'下へ ↓':'上へ ↑')
 }
 if(elapsed<until)tip=advice
 if(elapsed<palEnd&&selected!==2)tip='ハムちゃんも おそうじ中！　'+collected+'粒'
 else if(collected&&elapsed>=palEnd&&elapsed<palEnd+1.8&&elapsed-stuck>5)tip='ハムちゃんが '+collected+'粒 すったよ！'
 if(rigs[selected].ready>elapsed)tip='いっぱい！ ほかの掃除機に かえよう'
 if(selected===2&&elapsed-stuck<5)tip='ハムちゃんが つまった！ あと'+Math.ceil(5-elapsed+stuck)+'秒'
 if(!running)tip=selected===0?'青は最初が強い！ 赤は吸う力がずっと同じ':selected===1?'赤は吸う力が一定！ 重い砂も吸えるよ':selected<3?'コードが届かないときは 左右で差し替え！':'床をなぞってスタート！'
 else if(rigs[selected].ready===0&&selected===3&&dust.remaining[2])tip='水色の粒をねらって 家具の下をなぞろう！'
 else if(!rigs[selected].ready&&elapsed>=until){
  const need=dust.remaining[1]?'砂は赤か黒！「重い砂」を押そう':'家具の下は白かロボ！「家具の下」を押そう'
  if(!dust.remaining[0]&&!dust.remaining.some((n,k)=>n&&dust.accepts(selected,k)))tip=need
  else if(selected!==4&&dust.left>=100){
   const near=travelled&&dust.closest(pos)
   if(near&&!dust.accepts(selected,near.type)&&Math.hypot(near.x-pos.x,near.z-pos.z)<.5)
    tip=near.type===1?'重い砂は 赤か黒で吸おう！':'家具の下は 白かロボで吸おう！'
  }
 }
 if(room.id!=='living'&&!running)tip=room.tip
 if(lesson&&!finished&&!rigs[selected].ready&&elapsed>=palEnd&&selected!==4){
  tip=lessons[lesson-1][1]
  if(lesson===4&&elapsed<callReady)tip='星の残りも吸い取ろう！'
  if(lesson===5&&selected===1)tip='砂の山を なぞろう！'
  if(lesson===7&&selected===3)tip='白はコードなし！ 右はしまで行けるよ'
  if(dust.left<24&&guide)tip='白い輪のところを タッチ！'
 }
 if(!rigs[selected].ready&&(pending||notice&&elapsed<noticeUntil))tip=notice
 if(rigs[selected].cell?.empty)tip='別の掃除機を動かそう！ 25%で復活'
 else if(rigs[selected].cell?.level<=.2&&available(selected))tip='電池あと少し！ 交代して充電しよう'
 else if(travelled&&rigs.some((r,i)=>i!==selected&&r.cell?.empty)&&available(selected))tip='おそうじしながら充電中！ 25%で復活'
 if(shoes)tip=tip.replaceAll('重い砂','足あと')
 if(simple&&!lesson&&tip==='のこった粒は 往復でピカピカ！')tip='「全体」を押すと すみまで見えるよ'
 if(elapsed<palEnd&&selected!==2&&covers.some(c=>under(c,palPos.x,palPos.z)))
  tip='ハムちゃんが すきまそうじ中！ '+collected+'粒'
 tip=binMessage(invite(tip))
 if(finished)tip=lost?'時間切れ！':'すみずみまで ピカピカ！'
 if($('#hint').textContent!==tip)$('#hint').textContent=tip
 if(finished&&elapsed>=dialogAt&&!dlg.open){
  result()
 }
 if(changeSuit.render())return
 const w=stage.clientWidth,h=stage.clientHeight
 renderer.setViewport(0,h-mainH,w,mainH)
 renderer.render(scene,camera)
 const zone=covers.findIndex(c=>under(c,pos.x,pos.z,.22))
 if(inset||wide&&zone!==-1&&!finished){
  const iw=inset?Math.round(w*.94):Math.round(Math.min(w*.49,h*.69))
  const ih=inset||Math.round(iw*.5),left=inset?Math.round((w-iw)/2):7
  const bottom=inset?0:5
  const label=zone===0?(shoes?'ベンチの下':tatami?'座卓の下':'ソファの下'):zone===1?'テーブルの下':'床の目線'
  if(caption.textContent!==label)caption.textContent=label
  if(frameBox.style.width!==iw+6+'px'||frameBox.style.bottom!==bottom-3+'px'||frameBox.style.height!==ih+6+'px'){
   Object.assign(frameBox.style,{left:left-3+'px',bottom:bottom-3+'px',width:iw+6+'px',height:ih+6+'px'})
  }
  frameBox.style.display='block'
  const x=pos.x,z=pos.z
  low.aspect=iw/ih;low.fov=zone===0?26:34;low.updateProjectionMatrix()
  const dir=x>1.67?-1:x< -1.67?1:body.x>x?-1:1
  const eyeZ=zone===0&&!tatami?Math.min(-.9,z+1.25):Math.min(z+1.18,3.14)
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
  helperRing.visible=false
  renderer.render(scene,low)
  scene.background=null
  for(const c of covers){c.m.material.opacity=c.fade;c.m.material.depthWrite=c.fade>.95}
  renderer.setScissorTest(false)
 }else frameBox.style.display='none'
}
let last=0,travelled=false
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)fx.stop()})
function advance(delta){
 travelled=false
 welcome(delta)
 if(!running||document.hidden||$('#flash').getAnimations().length)return
 if(finished){elapsed+=delta;return}
 const before=Math.ceil(seconds),span=Math.min(seconds,delta),dt=Math.min(.085,span)
 const steps=Math.ceil(dt*85)
 for(let n=0;n<steps&&!finished;n++){
  elapsed+=dt/steps
  seconds=Math.max(0,seconds-span/steps)
  step(dt/steps)
 }
 if(!finished&&seconds<1e-7){
  seconds=0;lost=finished=true;route.length=0;dialogAt=elapsed
  fx.stop();fx.cue('full')
 }else if(!finished&&seconds<=5&&Math.ceil(seconds)<before)fx.cue('ready')
}
function frame(ms){
 const delta=last?Math.max(0,(ms-last)/1000):0,dt=Math.min(.085,delta);last=ms
 if(!dlg.open&&!menu.open){
  if(!running||finished||(!travelled&&!route.length&&!pointId))changeSuit.warm()
  advance(delta)
  const rig=rigs[selected]
  fx.drive(selected,!finished&&available(selected),covers.some(c=>under(c,pos.x,pos.z)),selected===1?0:rig.load/machines[selected].cap,travelled,!finished&&elapsed<palEnd)
  paint(dt)
 }
 requestAnimationFrame(frame)
}
restart();resize();paint(.02)
$('#load').hidden=true
new ResizeObserver(resize).observe(stage)
requestAnimationFrame(frame)
