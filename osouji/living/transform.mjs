import {T,kit,scene} from './room.mjs'
const shades=['#1855ed','#f31630','#222435','#fffdf5','#ffbb09','#ff7316']
const steel='#bacde3',ink='#191829',light='#fff8ec',pi=Math.PI
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.37})
const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.76})
const glow=new T.MeshBasicMaterial({vertexColors:true})
function piece(parent,k,material=enamel){
 const o=new T.Mesh(k.finish(),material)
 parent.add(o);return o
}
function head(root,i){
 const k=kit(),c=shades[i],child=i===1||i===0,ham=i===5,boss=i===2
 const skin=child?'#ffbe8b':ham?'#ffab45':c
 const hair=i===1?'#471f22':'#1d1a2c'
 k.ball(skin,0,0,0,.558,.518,.51,0,0,0,32)
 if(child){
  k.ball(hair,0,.174,-.099,.594,.478,.512,0,0,0,26)
  for(let n=-4;n<=4;n++){
   const x=n*.12
   k.ball(hair,x,.334-.55*x*x,.35-.84*x*x,.119,.171+.044*Math.cos(n*3),.11,0,0,i===1?-.47:.43)
  }
  for(const a of [-1,1]){
   k.ball(skin,a*.535,-.04,0,.089,.127,.09)
   k.ball('#ed8464',a*.548,-.04,.068,.046,.075,.03)
   k.ball(hair,a*.483,.138,.139,.077,.199,.144)
   k.ball(hair,a*.204,.126,.476,.083,.015,.017,0,0,-a*.12)
  }
  k.ball(skin,0,-.112,.507,.044,.038,.031)
  if(i===0)for(const a of [-1,1]){
   k.ball(hair,a*.66,-.024,-.248,.239,.406,.21,0,0,a*.29)
   k.ball('#ffb615',a*.539,.217,-.115,.113,.105,.145)
   k.ball('#ffd35a',a*.531,.254,.015,.071,.068,.045)
   k.ball('#ffcf34',a*.405,.238,.296,.105,.032,.039,0,a*.54,a*.42)
   k.ball(ink,a*.239,.044,.468,.045,.016,.018,0,0,a*.54)
  }
  if(i===1)for(let n=0;n<4;n++)k.ball(hair,-.26+n*.13,.54,0,.108,.191,.154,0,0,-.64)
 }
 if(ham){
  for(const a of [-1,1]){
   k.ball(c,.391*a,.388,0,.19,.207,.134)
   k.ball('#ffafa1',.391*a,.39,.088,.135,.143,.068)
   k.ball(light,.203*a,-.192,.324,.29,.242,.198)
  }
  k.ball(light,0,.112,.462,.079,.225,.058)
  k.ball('#9e423e',0,-.09,.544,.062,.043,.03)
 }
 if(boss){
  k.box(ink,.92,.29,.24,0,0,.381,.11)
  for(const a of [-1,1]){
   k.box('#ff3524',.302,.06,.05,a*.192,.01,.51,.021,0,0,a*.28)
   k.box(c,.216,.506,.29,a*.448,-.082,.196,.07,0,a*.22,a*.1)
  }
  for(let n=-2;n<=2;n++)k.box(steel,.034,.138,.04,n*.064,-.262,.424,.012)
 }else{
  for(const a of [-1,1]){
   const x=a*(ham?.247:.194)
   k.ball('#211524',x,0,.46,.06,.082,.048)
   k.ball('#ffffff',x-.014,.027,.504,.018)
   if(i!==4)k.ball('#ff9185',a*.319,-.125,ham?.498:.404,.074,.039,.02,0,a*.44)
  }
  const z=ham?.526:.479
  if(child)k.ring(ink,.117,.024,0,-.121,.498,0,0,pi,pi)
  else if(i===3)k.ring(ink,.085,.017,0,-.103,z,0,0,pi,pi)
  else{
   const w=ham?.092:i===4?.207:.127
   k.ball('#54152c',0,-.219,z,w,w*.78,.039)
   k.ball('#ff6969',0,-.25,z+.032,w*.63,w*.32,.012)
   if(ham)k.box(light,ham?.074:.173,.047,.018,0,-.162,z+.037,.007)
  }
 }
 const face=piece(root,k,boss||i===4?enamel:matte)
 face.position.y=2.92
 return face
}
function suit(i){
 const root=new T.Group(),c=shades[i],trim=i===2?'#ff3322':i===4?'#fff384':'#73fcff'
 const face=head(root,i),pieces=[],arms=[]
 function add(parent,k,start,x,y,z,material){
  const m=piece(parent,k,material)
  pieces.push({m,start,x,y,z})
 }
 const body=kit(),chest=kit(),led=kit(),belt=kit()
 body.ball(i===3?steel:c,0,1.955,0,.47,.611,.322)
 body.box(ink,.73,.445,.55,0,1.435,0,.19)
 body.tube(ink,.233,.254,.242,0,2.443,0)
 chest.box(c,1.076,1.09,.84,0,1.943,0,.328,0,0,0,7)
 chest.tube(steel,.342,.42,.121,0,2.432,0)
 chest.box(ink,.622,.626,.171,0,1.847,.382,.1)
 if(i===4||i===2){
  chest.tube(ink,.381,.381,.137,0,1.91,.458,pi/2,0,0,36)
  for(let j=0;j<12;j++){
   const a=j*pi/6
   chest.ball(i===4?c:'#bc1128',.215*Math.sin(a),1.91+.215*Math.cos(a),.54,.049,.122,.021,0,0,-a+.33)
  }
  chest.ring(steel,.364,.025,0,1.91,.544)
  chest.tube(c,.124,.124,.08,0,1.91,.55,pi/2)
  led.ring(trim,.107,.017,0,1.91,.598)
 }else{
  chest.box('#46748a',.53,.517,.092,0,1.85,.455,.077)
  if(i===0){
   chest.box('#fff9e3',.436,.398,.048,0,1.855,.507,.046)
   for(let n=0;n<4;n++)chest.box('#c7cacc',.323,.022,.01,0,1.721+.083*n,.538,.005)
  }else{
   for(let n=0;n<22;n++)chest.ball(['#ffc166','#fff6c2','#c56633'][n%3],(n%6-2.5)*.074,1.657+Math.floor(n/6)*.058,.509,.04)
   chest.box('#97def5',.043,.334,.022,-.165,1.914,.528,.009,0,0,-.11)
  }
  chest.tube(ink,.127,.127,.069,0,2.269,.414,pi/2)
  led.ring(trim,.072,.014,0,2.269,.455,0,0,2.05,5.29)
  led.box(trim,.024,.088,.026,0,2.334,.459,.008)
 }
 belt.box(steel,1.02,.153,.797,0,1.46,0,.074)
 belt.box(ink,.412,.114,.068,0,1.458,.392,.033)
 for(let n=-1;n<=1;n++)led.box(trim,.07,.042,.02,.106*n,1.46,.43,.006)
 for(const a of [-1,1]){
  led.box(trim,.265,.051,.057,a*.295,2.274,.359,.022,0,a*.55,a*.55)
  const boot=kit(),wheel=kit()
  body.ball(ink,a*.357,.984,0,.171,.438,.169,0,0,a*.32)
  body.ball(ink,a*.519,.452,0,.131,.388,.137,0,0,a*.26)
  body.box(ink,.364,.187,.578,a*.58,.132,.092,.085)
  boot.ball(steel,a*.367,1.03,0,.206,.358,.207,0,0,a*.34)
  boot.ball(ink,a*.444,.755,0,.194,.201,.199)
  boot.ball(c,a*.471,.745,.13,.17,.162,.115)
  boot.ball(c,a*.523,.479,0,.218,.331,.213,0,0,a*.264)
  boot.box(ink,.509,.126,.772,a*.59,.076,.12,.062,0,-a*.18)
  boot.box(c,.493,.252,.746,a*.59,.19,.116,.12,0,-a*.18,0,5)
  boot.box(steel,.407,.078,.085,a*.532,.146,.47,.029)
  add(root,boot,.14,a*1.1,-1.1,.26)
  if(i!==3)for(const [color,r,w] of [[ink,.366,.183],[steel,.292,.197],['#344150',.239,.212],[c,.129,.233]]){
   wheel.tube(color,r,r,w,a*.546,1.774,.019,0,0,pi/2,28)
  }
  if(i===2)wheel.tube(c,.143,.156,1.07,a*.497,2.254,-.42)
  if(a===-1&&i!==4&&i!==3){
   const hose=new T.CatmullRomCurve3([
    new T.Vector3(-.42,1.79,-.18),new T.Vector3(-1,1.95,-.33),
    new T.Vector3(-1.44,2.18,-.36),new T.Vector3(-1.45,2.65,-.12),
    new T.Vector3(-1.24,2.93,.38)])
   wheel.add(new T.TubeGeometry(hose,26,.073,8,false),ink,0,0,0)
   for(let j=1;j<24;j++){
    const p=hose.getPoint(j/24)
    wheel.ball('#444658',p.x,p.y,p.z,.081)
   }
  }
  if(i!==3)add(root,wheel,.32,1.61*a,0,0)
  const shoulder=new T.Group()
  shoulder.position.set(a*.593,2.264,0);root.add(shoulder);arms.push(shoulder)
  const limb=kit(),plate=kit()
  limb.ball(ink,a*.285,0,0,.411,.133,.14)
  limb.ball(ink,a*.679,.183,.062,.125,.336,.125,0,0,-a*.32)
  limb.ball(c,a*.771,.5,.13,.169,.176,.161)
  plate.ball(c,a*.087,0,0,.274,.247,.271)
  plate.tube(steel,.164,.164,.267,a*.345,0,0,0,0,pi/2)
  plate.ball(ink,a*.575,.004,0,.163)
  plate.ball(c,a*.673,.202,.05,.192,.309,.178,0,0,-a*.414)
  plate.tube(steel,.184,.18,.091,a*.746,.391,.101,0,0,-a*.281)
  for(let n=-1;n<=1;n++)plate.ball(c,a*.796+n*.097,.574,.211,.074,.11,.091)
  plate.ball(c,a*.648,.513,.224,.09,.08,.108)
  piece(shoulder,limb,matte);add(shoulder,plate,.37,a*.93,.87,0)
  if(a===-1&&i!==4&&i!==3){
   const nozzle=kit()
   nozzle.tube(steel,.071,.077,.611,-.779,.706,.14)
   nozzle.box(ink,.855,.227,.277,-.779,1.045,.141,.066)
   nozzle.box(c,.786,.146,.125,-.779,1.073,.247,.047)
   nozzle.box(trim,.672,.043,.02,-.779,1.039,.313,.013)
   add(shoulder,nozzle,.49,-.24,1.27,.2)
  }
 }
 if(i===3){
  const stick=kit()
  stick.tube(steel,.06,.069,2.04,-1.59,1.205,.486,0,0,-.142)
  stick.tube(c,.085,.085,1.1,-1.62,.99,.486,0,0,-.142)
  stick.tube(ink,.118,.119,.44,-1.493,1.849,.486,0,0,-.142)
  stick.tube(c,.151,.122,.31,-1.418,2.282,.486,0,0,-.142)
  stick.tube('#45e0e7',.152,.154,.056,-1.408,2.345,.486,0,0,-.142)
  stick.box(ink,.836,.141,.39,-1.719,.124,.495,.062)
  stick.box(c,.808,.151,.36,-1.719,.209,.495,.068)
  stick.box(trim,.641,.043,.034,-1.719,.136,.69,.016)
  add(root,stick,.485,-1,.6,.2)
 }
 piece(root,body,matte)
 add(root,belt,.205,0,-1.4,.4)
 add(root,chest,.235,0,0,3.4)
 add(root,led,.518,0,0,.62,glow)
 return {root,face,pieces,arms,id:i}
}
// Draw the transforming figure into the room renderer before the room pass.
export function transformation(renderer,flash){
 const panel=flash.querySelector('canvas'),ctx=panel.getContext('2d'),figures=[]
 const space=new T.Scene(),camera=new T.OrthographicCamera(-2.23,2.23,2.23,-2.23,.1,20)
 space.environment=scene.environment;space.environmentIntensity=.52
 camera.position.set(0,2.53,8);camera.lookAt(0,1.86,0)
 const key=new T.DirectionalLight(0xfff1de,2.12),edge=new T.DirectionalLight(0xc9eeff,3.2)
 key.position.set(3,5,4);edge.position.set(-2,3,-3)
 space.add(key,edge,new T.HemisphereLight(0xfffaff,0xe1b29a,1.37))
 let actor,sequence,reduced=false,start=0
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 function stop(){
  flash.getAnimations({subtree:true}).forEach(a=>a.cancel())
  if(actor)space.remove(actor.root)
  actor=sequence=null
 }
 function show(id,pair){
  stop()
  actor=figures[id]??=suit(id)
  space.add(actor.root)
  flash.dataset.id=id
  flash.querySelector('.buddy').hidden=!pair
  flash.style.setProperty('--hue',['#144ece','#fc2723','#240c26','#508398','#ffa515','#ff7416'][id])
  const label=flash.querySelector('b'),sub=document.createElement('span')
  label.textContent=['パック！','サイクロン！','クロガネ！','スティック！','ロボまる！','ハムちゃん！'][id]
  sub.textContent=['青い力持ち','赤い竜巻','掃除のプロフェッショナル','白いスピードスター','全自動の相棒','小さな助っ人'][id]
  label.prepend(sub)
  reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const duration=reduced?890:1490
  const stay='translateX(0)'
  sequence=flash.animate(reduced?[{transform:stay},{transform:stay}]:
   [{transform:'translateX(-110%)'},{transform:stay,offset:.086},{transform:stay,offset:.897},{transform:'translateX(110%)'}],{duration})
  if(!reduced){
   label.animate([{opacity:0,transform:'translateX(100%)'},{opacity:0,transform:'translateX(100%)',offset:.41},{opacity:1,transform:'scale(1.14)',offset:.59},{transform:'none',offset:.68},{transform:'none'}],{duration})
   flash.querySelector('em').animate([{opacity:0},{opacity:1,offset:.11},{opacity:1,offset:.36},{opacity:0,offset:.46},{opacity:0}],{duration})
   flash.querySelector('i').animate([{transform:'scale(0)',opacity:0,offset:.43},{transform:'scale(.6)',opacity:.95,offset:.56},{transform:'scale(1.13)',opacity:0,offset:.74},{opacity:0}],{duration})
  }
  start=performance.now()
 }
 function render(){
  if(!sequence)return
  if(sequence.playState==='finished'||sequence.playState==='idle'){stop();return}
  const t=reduced?1:(sequence.currentTime??performance.now()-start)/1490
  const {root,face,pieces,arms}=actor
  const pose=smooth((t-.36)/.255)
  root.rotation.y=-.58+.9*smooth((t-.08)/.52)-.24*pose
  root.position.y=.12*Math.sin(pose*pi)
  face.rotation.z=-.08+.15*pose
  face.rotation.y=-root.rotation.y*.68
  for(const [j,arm] of arms.entries()){
   const a=j?1:-1
   arm.rotation.z=a*(-1.5+pose*(j?1.8:actor.id===3?.7:1.63))
   arm.rotation.y=-a*(.2+.24*pose)
  }
  for(const {m,start,x,y,z} of pieces){
   const f=smooth((t-start)/.137)
   m.visible=f>0;m.scale.setScalar(.42+.58*f)
   m.position.set(x*(1-f),y*(1-f),z*(1-f))
  }
  const source=renderer.domElement
  const size=Math.min(608,source.height,source.width)
  if(panel.width!==size)panel.width=panel.height=size
  const side=size/renderer.getPixelRatio()
  renderer.setViewport(0,0,side,side)
  renderer.render(space,camera)
  ctx.clearRect(0,0,size,size)
  ctx.drawImage(source,0,source.height-size,size,size,0,0,size,size)
 }
 return {render,show,stop}
}
