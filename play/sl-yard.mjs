import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {prepareSteamMotion,animateSteamMotion} from './steam-motion.mjs';
import {angles,pose,times} from './sl-route.mjs';
const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.2,400);
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
scene.background=new T.Color(0xcce9ed);scene.fog=new T.FogExp2(0xd6e6df,.004);
const sun=new T.DirectionalLight(0xffefd3,2.15);sun.position.set(-40,80,38);
scene.add(sun,new T.HemisphereLight(0xfff8e9,0xc1b3a4,2.15));
const {PI,sin,cos}=Math;
function group(parent,angle=0){const g=new T.Group();parent.add(g);g.rotation.y=angle;return g}
const bridge=group(scene),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,80),pine=new T.ConeGeometry(1,1,8);
const iron=0x304147,rail=0xa1a8a8,wood=0x695143,cream=0xffe4b5,red=0xb55136,roof=0x346166,gold=0xf9af31;
const batches=new Map();
function part(g,color,x,y,z,w,h,d,geo=cube,tilt=0){
 const key=[g.id,geo.id,color].join('/');
 if(!batches.has(key))batches.set(key,{g,geo,color,list:[]});
 const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.x=tilt;o.updateMatrix();batches.get(key).list.push(o.matrix);
}
function disk(g,c,x,y,z,r,h){part(g,c,x,y,z,r,h,r,round)}
function track(g,from,to){
 const l=to-from,x=(from+to)/2;
 if(g!==bridge)part(g,0x887f71,x,-.31,0,l,.2,3.7);
 for(let j=from+.3;j<to;j+=.72)part(g,wood,j,-.18,0,.26,.13,2.8);
 for(const z of [-.76,.76])part(g,rail,x,-.06,z,l,.12,.13);
}
part(scene,0x91ae70,0,-1,0,330,1,330);
disk(scene,0xc5ac87,0,-.49,0,53,.08);
disk(scene,0xaaa28d,0,-.4,0,13.5,.12);
disk(scene,0x464950,0,-.33,0,12.53,.05);
disk(scene,rail,0,-.28,0,11.6,.06);disk(scene,0x696660,0,-.24,0,11.42,.05);
for(let i=0;i<80;i++){
 const a=i*PI/40;part(scene,i%2?iron:gold,12.93*cos(a),-.29,12.93*sin(a),.42,.06,.42)
}
track(scene,-63,-12.5);
part(bridge,iron,0,-.23,0,24.9,.21,4.6);track(bridge,-12.48,12.48);
for(const s of [-1,1]){
 part(bridge,0x957450,0,-.08,s*1.82,24.5,.17,.84);
 for(let i=-12;i<=12;i+=2)part(bridge,gold,i,.52,s*2.18,.075,1.04,.075);
 for(const y of [.5,1])part(bridge,gold,0,y,s*2.18,24,.08,.08);
}
function sign(g,n){
 const c=document.createElement('canvas');c.width=c.height=128;const p=c.getContext('2d');
 p.fillStyle='#ffdb84';p.fillRect(0,0,128,128);p.fillStyle='#173b35';p.font='bold 112px sans-serif';p.textAlign='center';p.fillText(n,64,105);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const label=new T.Sprite(new T.SpriteMaterial({map:tex}));label.renderOrder=3;label.material.depthTest=false;label.position.set(19.6,10.1,0);label.scale.set(3.5,3.5,1);g.add(label)
}
const buildings=[];
for(const z of [-17,17]){
 for(let i=-7;i<=7;i++){
  const x=-25+i*2;
  part(scene,wood,x,.35,z,.22,1.7,.22);
  if(i<7)for(const y of [.2,.95])part(scene,wood,x+1,y,z,2,.16,.14)
 }
 for(let j=0;j<9;j++){
  const x=-40+j*3;
  part(scene,wood,x,1,z*1.25,.45,3,.45);
  part(scene,0x568050,x,3,z*1.25,2,5,2,pine)
 }
}
for(const x of [-25,-22,-19]){
 part(scene,wood,x,.39,8,2.8,1.7,4);
 for(const z of [6.1,9.9])for(const dx of [-1,0,1])part(scene,iron,x+dx,.4,z,.14,1.78,.18)
 part(scene,iron,x,1.35,8,1.4,1,1.9,pine)
}

angles.forEach((angle,i)=>{
 const line=group(scene,angle),g=group(line);buildings.push(g);track(line,12.5,44);
 part(line,0x797367,32,-.34,0,23,.17,8.4);
 part(line,red,43,.52,0,.5,1,3);
 for(const side of [-1,1]){
  part(line,cream,32,-.2,side*3.55,23,.12,.2);
  for(let k=0;k<12;k++)part(line,gold,21+k*2,-.15,side*3.55,1,.08,.22);
 }
 part(g,red,44,3,0,.4,6.7,8);
 for(const s of [-1,1]){
  part(g,red,32.5,3,s*3.95,23,6.65,.36);
  part(g,cream,32.5,.24,s*4.15,23,.62,.2);
  for(let j=0;j<5;j++){
   const x=23.4+j*4.5;
   part(g,cream,x,3.5,s*4.15,3.3,3,.15);
   part(g,0x345566,x,3.5,s*4.24,2.96,2.64,.08);
   part(g,cream,x,3.5,s*4.3,.13,2.68,.08);part(g,cream,x,3.5,s*4.3,3,.12,.08)
  }
  part(g,red,21,3,s*3.38,.85,6.8,1.55);
  part(g,cream,20.52,3,s*2.65,.14,6.6,.23);
  part(g,roof,32.4,7.05,s*2.26,24.8,.31,4.86,cube,s*.36);
  for(let j=0;j<13;j++)part(g,0x53807b,20.4+j*2,7.24,s*2.26,.1,.09,4.86,cube,s*.36);
 }
 part(g,red,21,6.03,0,1,1.73,8);part(g,cream,20.4,5.2,0,.22,.32,8.4);
 part(g,roof,32,7.98,0,25,.24,.45);
 for(let j=0;j<8;j++)part(g,red,21,6.9+j*.13,0,.9,.14,6.4-j*.8);
 for(const z of [-3.35,3.35])part(g,0xffcf61,20.35,4.45,z,.48,.7,.42);
 sign(g,i+1);
});
let seed=27;function random(){seed=48271*seed%2147483647;return seed/2147483647}
for(let j=0;j<230;j++){
 const a=random()*PI*2,r=52+random()*26,x=r*cos(a),z=r*sin(a),h=3+random()*6;
 if(Math.abs(z)<5)continue;
 part(scene,wood,x,1,z,.6,3,.6);
 for(let i=0;i<3;i++)part(scene,[0x326652,0x487e54,0x639455][i],x,h*(.42+i*.23),z,h*(.38-.06*i),h*.7,h*(.38-.06*i),pine)
}
for(let i=0;i<36;i++)part(scene,0x799d89,110*cos(i),3,110*sin(i),32,30+random()*48,32,pine);
for(let i=0;i<550;i++){
 const x=random()*100-50,z=random()*100-50;if(Math.hypot(x,z)<15||Math.hypot(x,z)>51)continue;
 part(scene,i%2?0xb8a17f:0xd1b996,x,-.446,z,.35+random(),.015,.24)
}
// 給水塔
for(const x of [-20,-16])for(const z of [-11,-7])part(scene,wood,x,3,z,.45,7,.45);
disk(scene,roof,-18,8,-9,3.5,4);for(const y of [6,9.85])disk(scene,iron,-18,y,-9,3.63,.28);
part(scene,red,-18,11,-9,4,2,4,pine);
for(const {g,geo,color,list} of batches.values()){
 const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color}),list.length);
 list.forEach((matrix,i)=>m.setMatrixAt(i,matrix));g.add(m)
}
batches.clear();
const hint=$('#hint'),bar=$('progress'),nav=$('nav');
let stage=0,bay=1,elapsed=0,train,motion,near=false,yaw=-1.23,pitch=.74,drag,sound=false,last=0,frame=0;
const whistle=new Audio(),puff=new Audio();whistle.volume=.32;puff.volume=.28;
function play(audio){if(sound){audio.currentTime=0;audio.play().catch(()=>{})}}
$('#sound').onclick=e=>{
 sound=!sound;e.target.textContent=sound?'音 ON':'音 OFF';
 if(sound){whistle.src='assets/audio/steam-whistle.mp3';puff.src='assets/audio/steam-puff.wav';play(whistle)}
 else{whistle.pause();puff.pause()}
};
function refresh(){if(!frame)frame=requestAnimationFrame(update)}
$('#view').onclick=e=>{near=!near;e.target.textContent=near?'全体を見る':'近くで見る';refresh()};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.008;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.006,.12,1.48);refresh()};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();refresh()
}
new ResizeObserver(resize).observe(canvas);
function action(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;nav.append(b)}
function start(k){
 stage=k;elapsed=0;last=0;nav.replaceChildren();bar.hidden=!times[k];bar.value=0;
 const n=bay+1;
 hint.textContent=['まるい転車台に機関車をのせよう','転車台のまん中まで進むよ','どの車庫に入れる？',n+'番の線路に向けて回るよ',n+'番の車庫にバックで入るよ',n+'番の車庫に入ったよ！','車庫から出るよ','出口の線路に合わせるよ','出発進行！'][k];
 if(k===0)action('転車台にのる',()=>{play(whistle);start(1)});
 if(k===2)angles.forEach((_,i)=>action(i+1+'番',()=>{bay=i;start(3)}));
 if(k===5)action('車庫から出す',()=>{play(whistle);start(6)});
 refresh()
}
const smoke=[];
for(let i=0;i<9;i++){
 const m=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xfff9eb,transparent:true,depthWrite:false}));
 scene.add(m);smoke.push(m)
}
function update(now){
 frame=0;
 const dt=last?Math.min(.12,(now-last)/1000):0;last=now;
 if(!train)return;
 const duration=times[stage];elapsed+=dt;
 const u=duration?Math.min(1,elapsed/duration):0;
 bar.value=u;
 const p=pose(stage,u,bay);
 bridge.rotation.y=train.rotation.y=p.bridge;
 train.position.set(p.x,0,p.z);
 const moving=[1,4,6,8].includes(stage);
 if(moving){
  const d=stage===1?p.distance:-p.distance;
  const old=motion?.previous?.[0]??d;
  if(Math.floor(d/3)!==Math.floor(old/3))play(puff);
  animateSteamMotion(motion,[d,0,0])
 }else if(motion)motion.previous=null;
 smoke.forEach((m,i)=>{
  m.visible=moving&&u<.99;if(!m.visible)return;
  const t=(elapsed*.72+i/smoke.length)%1;
  m.position.set(p.x+7.65*cos(p.bridge)-t*1.4,3.9+t*4,p.z-7.65*sin(p.bridge)+t*.4);
  m.scale.setScalar(.32+t*1.25);m.material.opacity=(1-t)*.52*Math.min(1,elapsed*2,(1-u)*9)
 });
 const focus=near?1:.57,dist=near?Math.max(30,32/cam.aspect):Math.max(76,54/cam.aspect);
 const x=p.x*focus+(near?0:3),z=p.z*focus;
 const heading=yaw+(near ? .82 : 0),elev=near?Math.max(.13,pitch-.4):pitch;
 cam.position.set(x+dist*cos(elev)*sin(heading),2+dist*sin(elev),z+dist*cos(elev)*cos(heading));
 cam.lookAt(x,2,z);
 // 近くでは屋根と壁を外し、隣の車庫に隠れず車輪まで見えるようにする。
 const inside=near&&p.distance>10;
 buildings.forEach(b=>{b.visible=!inside});
 const caption=inside?'車庫を外から見る':near?'全体を見る':'近くで見る';
 if($('#view').textContent!==caption)$('#view').textContent=caption;
 renderer.render(scene,cam);
 if(duration&&!nav.childElementCount){
  if(u<1)refresh();
  else if(stage===8){action('もう一度あそぶ',()=>start(0));bar.hidden=true;hint.textContent='いってらっしゃい！'}
  else start(stage+1)
 }
}
new GLTFLoader().load('assets/steam-cab.glb',g=>{
 train=g.scene;motion=prepareSteamMotion(train);scene.add(train);
 partShadow(train);start(0)
},undefined,()=>{bar.hidden=true;hint.textContent='機関車を読み込めませんでした';action('もう一度',()=>location.reload())});
function partShadow(root){
 const mesh=new T.Mesh(new T.PlaneGeometry(20,3.3),new T.MeshBasicMaterial({color:0x281c14,transparent:true,opacity:.38,depthWrite:false}));
 mesh.rotation.x=-PI/2;mesh.position.y=.016;root.add(mesh)
}
