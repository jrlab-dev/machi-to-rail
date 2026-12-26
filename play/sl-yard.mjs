import * as T from 'three';
import {createExpress,dimensions} from './night-steam.mjs?v=coal1';
import {prepareSteamMotion,animateSteamMotion} from './steam-motion.mjs';
import {angles,pose,times,doorLift,nextStage} from './sl-route.mjs?v=depot2';
const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.2,400);
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
scene.background=new T.Color(0xb7def3);scene.fog=new T.Fog(0xd5e4df,84,211);
const sun=new T.DirectionalLight(0xfff5e4,2.65);sun.position.set(-42,59,29);
scene.add(sun,new T.HemisphereLight(0xfff9ef,0x99a2b0,1.7));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-48,right:48,top:45,bottom:-45,near:1,far:155});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.045;sun.shadow.bias=-.00032;
const {PI,sin,cos}=Math;
function group(parent,angle=0){const g=new T.Group();parent.add(g);g.rotation.y=angle;return g}
const bridge=group(scene),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,80),pine=new T.ConeGeometry(1,1,8);
const iron=0x304147,rail=0xa1a8a8,wood=0x594a42,cream=0xffe4b5,red=0xa54830,roof=0x475357,gold=0xd4ab56;
const batches=new Map();
function part(g,color,x,y,z,w,h,d,geo=cube,tilt=0){
 // 固定された各線の部品をワールド座標でまとめ、可動部だけ個別に描く。
 if(g!==bridge&&g!==scene&&!g.userData.moving)g.updateWorldMatrix(true,false);
 const parent=g===bridge||g.userData.moving?g:scene;
 const key=[parent.id,geo.id,color].join('/');
 if(!batches.has(key))batches.set(key,{g:parent,geo,color,list:[]});
 const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.x=tilt;o.updateMatrix();if(parent!==g)o.matrix.premultiply(g.matrixWorld);batches.get(key).list.push(o.matrix);
}
function disk(g,c,x,y,z,r,h){part(g,c,x,y,z,r,h,r,round)}
function track(g,from,to){
 const l=to-from,x=(from+to)/2;
 if(g!==bridge)part(g,0x686361,x,-.31,0,l,.2,2.73);
 for(let j=from+.3;j<to;j+=.72)part(g,wood,j,-.18,0,.26,.13,2.64);
 for(const z of [-.76,.76]){
  part(g,0x684a39,x,-.085,z,l,.09,.14);
  part(g,rail,x,-.018,z,l,.036,.083);
  if(g!==bridge)part(g,0x50483f,x,-.203,z,l,.02,.49)
 }
 if(g!==bridge)for(let j=from+.3;j<to;j+=.72)for(const z of [-.76,.76])part(g,iron,j,-.112,z,.19,.04,.36);
}
// 同じ粒模様を繰り返し、通信なしで敷地の砕石を描く。
let noiseSeed=91;
function noise(){noiseSeed=noiseSeed*16807%2147483647;return noiseSeed/2147483647}
const stone=document.createElement('canvas');stone.width=stone.height=256;
const ctx=stone.getContext('2d');ctx.fillStyle='#cfc3ac';ctx.fillRect(0,0,256,256);
for(let i=0;i<22000;i++){
 const l=100+noise()*150;ctx.fillStyle='rgba('+l+','+l+','+l+',.48)';
 ctx.fillRect(noise()*256,noise()*256,1+noise()*4,1+noise()*3)
}
for(let i=0;i<750;i++){
 const r=noise()*8+1,x=noise()*256,y=noise()*256;
 const spot=ctx.createRadialGradient(x,y,0,x,y,r);
 spot.addColorStop(0,'rgba(44,37,34,.24)');spot.addColorStop(1,'rgba(44,37,34,0)');
 ctx.fillStyle=spot;ctx.fillRect(x-r,y-r,2*r,2*r)
}
const grit=new T.CanvasTexture(stone);grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.repeat.set(13,13);grit.colorSpace=T.SRGBColorSpace;grit.anisotropy=4;
function ring(inner,outer,y,color,map=null){
 const m=new T.Mesh(new T.RingGeometry(inner,outer,128),new T.MeshStandardMaterial({color,map}));
 m.rotation.x=-PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m)
}
ring(48,195,-.5,0x849264);ring(13.35,48.05,-.45,0xafaeb0,grit);
ring(12.54,13.4,-.32,0x9a968d);
const wall=new T.Mesh(new T.CylinderGeometry(12.55,12.55,2,128,1,true),new T.MeshStandardMaterial({side:T.BackSide,color:0x9c8d7b}));
wall.position.y=-1.32;wall.receiveShadow=true;scene.add(wall);
disk(scene,0x534d46,0,-2.15,0,12.59,.2);
// 外周の走行レールと放射状の受け木、中央の軸受と排水溝
ring(.1,12.54,-2.04,0x797674,grit);
ring(1.7,2.12,-2.01,iron);ring(2.15,2.26,-2.01,0x938778);
ring(10.73,11.72,-2.015,0x453f3a);
ring(11.14,11.33,-1.91,iron);ring(11.18,11.29,-1.86,rail);
for(let i=0;i<112;i++){
 const rib=group(scene,i*PI/56);
 part(rib,wood,11.23,-1.98,0,1.17,.11,.26);
 part(rib,iron,12.47,-1.21,0,.09,1.68,.069);
 if(i%4===0)part(rib,iron,6.38,-2.025,0,8.45,.021,.05);
 if(i%2===0)part(rib,iron,12.92,-.31,0,.84,.03,.036)
}
const axle=new T.CylinderGeometry(1,1,1,24).rotateX(PI/2);
for(const s of [-1,1]){
 for(const side of [-1,1]){
  const x=s*11.19,z=side*1.06;
  part(bridge,iron,x,-1.53,z,.34,.34,.26,axle);
  part(bridge,rail,x,-1.53,z+side*.14,.18,.18,.04,axle);
  part(bridge,iron,x,-1.12,z,1.52,.38,.43)
 }
 for(let k=0;k<48;k++)part(bridge,iron,-11.75+.5*k,-.19,2.22*s,.062,.07,.062);
 for(let k=0;k<21;k++)part(bridge,0x667575,-10+k,-.81,s*2.21,.08,1.29,.08,cube,0)
}
disk(scene,iron,0,-1.45,0,1.7,1.25);
for(const s of [-1,1]){
 part(bridge,iron,0,-.8,s*2,24.55,1.13,.18);
 part(bridge,0x6a3931,0,-1.36,s*2,24.55,.16,.33);
 for(let x=-12;x<=12;x++){
  part(bridge,0x773c30,x,-.8,s*2.13,.12,1.12,.13);
  for(const y of [-.42,-1.17])part(bridge,cream,x,y,s*2.22,.08,.08,.05);
 }

 for(let x=-12;x<=12;x+=.33)part(bridge,wood,x,.018,s*1.77,.3,.045,.8)
}
// 橋と一緒に動く操作室。車体との間隔は45cm以上。
part(bridge,iron,-7,-.23,-2.86,3,.36,2.3);
part(bridge,0x668b80,-7,.55,-2.92,2.54,1.24,1.65);
part(bridge,0x486576,-7,1.83,-2.92,2.46,1.36,1.6);
for(const x of [-8.2,-7,-5.8])for(const z of [-3.72,-2.13])part(bridge,cream,x,1.82,z,.12,1.45,.12);
part(bridge,cream,-7,1.12,-2.92,2.75,.14,1.84);
part(bridge,roof,-7,2.58,-2.92,3,.22,2.14);
disk(bridge,gold,-7,2.88,-2.92,.15,.36);
for(const z of [-3.75,-2.09]){
 for(let x=-8.2;x<-5.76;x+=.59)part(bridge,cream,x,1.83,z,.052,1.33,.049);
 for(const y of [1.47,2.19,2.44])part(bridge,cream,-7,y,z,2.5,.05,.05);
 for(let i=0;i<8;i++)part(bridge,0x537268,-7,.05+i*.135,z,2.53,.022,.04)
}
track(scene,-63,-12.5);
part(bridge,iron,0,-.23,0,24.46,.21,4.6);track(bridge,-12.48,12.48);
for(const s of [-1,1]){
 part(bridge,0x957450,0,-.08,s*1.82,24.5,.17,.84);
 for(let i=-12;i<=12;i+=2)if(s>0||i<-8||i>-6)part(bridge,gold,i,.52,s*2.18,.075,1.04,.075);
 for(const y of [.5,1]){
  if(s>0)part(bridge,gold,0,y,s*2.18,24,.08,.08);
  else for(const [x,w] of [[-10.125,3.75],[3.125,17.75]])part(bridge,gold,x,y,s*2.18,w,.08,.08)
 }
}
const labels=[],doors=[];
const fill=new T.PointLight(0xffe5ad,0,18);scene.add(fill);
const glow=document.createElement('canvas');glow.width=glow.height=128;
const brush=glow.getContext('2d'),fade=brush.createRadialGradient(64,64,0,64,64,64);
fade.addColorStop(0,'#ffffffff');fade.addColorStop(.36,'#ffffff9d');fade.addColorStop(1,'#ffffff00');brush.fillStyle=fade;brush.fillRect(0,0,128,128);
const halo=new T.CanvasTexture(glow);
function sprite(color,opacity=1){
 const m=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity,depthWrite:false}));scene.add(m);return m
}
const lamp=sprite(0xffe282);lamp.scale.setScalar(1.55);lamp.material.blending=T.AdditiveBlending;

function sign(g,n){
 const c=document.createElement('canvas');c.width=c.height=192;const p=c.getContext('2d');
 p.fillStyle='#173831';p.strokeStyle='#ffe1a0';p.lineWidth=10;p.beginPath();p.arc(96,96,87,0,PI*2);p.fill();p.stroke();
 p.fillStyle='#fff4db';p.font='bold 132px system-ui';p.textAlign='center';p.fillText(n,96,143);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const label=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true}));
 label.position.set(20,8.65,0);label.material.depthTest=false;label.renderOrder=2;label.scale.setScalar(3.45);labels[n-1]=label;g.add(label)
}

// 隣り合う線のちょうど中間を柱の中心とし、台形の屋根を継ぎ目なくつなぐ。
const express={...createExpress(T),...dimensions};
const step=angles[0]/2,spread=Math.tan(step/2);
const plaster=0xe4e3dd,trim=0xaaa99e,glass=0x34414a,soot=0x202329;
const roofTile=new T.BoxGeometry(),pos=roofTile.attributes.position;
for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)*2*(32.5+pos.getX(i)*23.8)*spread);
const barrel=new T.CylinderGeometry(1,1,1,32).rotateZ(PI/2);
function parked(g,j){
 const x=21.95+(Math.abs(j)*7%4)*.69;
 part(g,0x141619,x+9,1.04,0,19,.44,2.82);
 part(g,soot,x+13,2.16,0,8,2.14,2.91);
 part(g,iron,x+9,3.9,0,3,.15,3.25);
 for(const [dx,r,l,c] of [[4,.97,8,soot],[.12,1,.2,iron],[0,.89,.12,0x111417],[-.09,.64,.06,soot],[-.18,.13,.14,trim]])
  part(g,c,x+dx,2.49,0,l,r,r,barrel);
 for(const dx of [1,3.8,5.7])disk(g,soot,x+dx,3.52,0,dx===1?.25:.42,.91);
 part(g,iron,x-.15,3.63,0,.3,.42,.42);
 part(g,cream,x-.32,3.63,0,.05,.25,.25);
 part(g,0x852d1c,x-.17,2.93,0,.05,.21,.67);
 for(let k=-2;k<=2;k++)part(g,cream,x-.21,2.93,k*.097,.04,.11,.048);
 for(let k=0;k<16;k++){
  const t=k*PI/8;
  part(g,iron,x-.12,2.49+.79*cos(t),.79*sin(t),.08,.056,.056)
 }
 part(g,iron,x-.14,2.49,0,.075,.063,1.28);
 part(g,iron,x-.14,2.49,0,.075,1.28,.063);
 for(const k of [-1,1]){
  part(g,trim,x-.64,1.07,k*1.18,.04,.055,.38);
  part(g,red,x-.64,.87,k*1.18,.05,.14,.14);
  part(g,soot,x+.57,.41,k*.79,.41,.41,.22,axle);
  part(g,iron,x-.04,1.55,k*.96,.07,.07,.62)
 }
 part(g,iron,x-.46,.87,0,.29,.42,2.85);
 part(g,soot,x-.73,.84,0,.45,.33,.37);
 for(const s of [-1,1]){
  part(g,soot,x+.49,2.39,s*1.25,1.73,2.16,.09);
  part(g,trim,x+.49,3.46,s*1.25,1.75,.04,.1);
  part(g,soot,x+5,.46,s*.8,10,.88,.3);
  part(g,iron,x+.3,.57,s*1.07,1.27,.87,.61)
 }
}
for(let j=-6;j<=6;j++){
 const a=j*step,line=group(scene,a),i=angles.indexOf(a);
 track(line,12.55,43.7);
 part(line,0x575653,32.5,-.33,0,23,.15,4.5);
 part(line,iron,43.7,3.6,0,.44,8,9.82);
 part(line,roof,32.5,7.73,0,23.8,.24,1,roofTile);
 part(line,trim,32.5,7.49,0,23.8,.18,1,roofTile);
 for(const x of [24,34,40]){
  part(line,iron,x,8.19,0,1.64,.86,2.5);
  part(line,roof,x,8.7,0,1.98,.19,2.89);
  for(let k=-2;k<=2;k++)part(line,0x89a4aa,x-.84,8.26,k*.46,.08,.46,.38)
 }
 for(const y of [5.41,7.28])part(line,plaster,21,y,0,.8,.63,4.72);
 part(line,glass,21.12,6.36,0,.24,1.35,4.64);
 for(let k=-3;k<=3;k++)part(line,trim,20.94,6.36,k*.66,.15,1.37,.076);
 part(line,trim,20.94,6.32,0,.15,.08,4.64);
 part(line,trim,20.46,7.64,0,.56,.14,4.64);
 for(const x of [22,27,32,37,42]){
  part(line,iron,x,5.85,0,.25,.26,2*x*spread);
  part(line,0xffe8a0,x,5.65,0,.23,.1,1.35)
 }
 if(i<0){parked(line,j);continue}
 sign(line,i+1);
 const gate=group(line);gate.userData.moving=true;doors[i]=gate;
 for(let k=0;k<15;k++)part(gate,k%2?0x455858:0x4a5d5d,21.36,-.08+k*.36,0,.16,.35,4.22);
 for(const z of [-2,0,2])part(gate,iron,21.24,2.44,z,.11,5.41,.11);
 for(const z of [-1,1]){
  part(gate,trim,21.2,3.4,z,.12,1.24,1.78);
  part(gate,glass,21.1,3.4,z,.1,1.06,1.61);
  part(gate,trim,21,3.4,z,.07,1.09,.08)
 }
 part(gate,gold,21.17,.12,0,.22,.19,4.16);
 for(const s of [-1,1]){
  for(let k=0;k<13;k++)part(line,cream,14+k*2,-.187,s*1.7,1.3,.05,.09);
  part(line,iron,20.46,5.34,s*1.86,.28,.34,.32);
  part(line,0xffcf61,20.28,5.34,s*1.86,.1,.18,.18)
 }
}
for(let j=-6.5;j<=6.5;j++){
 const rib=group(scene,j*step);
 part(rib,plaster,21.14,3.54,0,.93,8.03,.51);
 part(rib,trim,21.11,.24,0,.99,1.15,.59);
 part(rib,iron,20.62,3.4,.15,.08,7,.075);
 part(rib,trim,32.75,7.88,0,23.9,.12,.095);
 for(let k=0;k<5;k++){
  const x=23.65+k*4.6;
  part(rib,iron,x+1.97,3.53,0,.29,7.91,.28);
  if(Math.abs(j)!==6.5)continue;
  part(rib,plaster,x,3.52,0,4.64,7.94,.31);
  part(rib,glass,x,3.77,0,3.57,3.48,.36);
  for(let t=-1;t<=1;t++)part(rib,trim,x+t*.89,3.77,0,.08,3.54,.42);
  part(rib,trim,x,3.77,0,3.63,.09,.41)
 }
}
// 進入線の両側には留置用の引き込み線。車止めは転車台の反対側。
for(const j of [-3,-2,-1,1,2,3]){
 const line=group(scene,PI+j*step);
 track(line,12.55,42);
 if(j===-2||j===3){
  const machine=express.root.clone();
  machine.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
  part(line,0x302e2c,30.4,-.098,0,20.5,.01,2.52);
  machine.position.x=30.4;machine.rotation.y=PI;line.add(machine)
 }
 part(line,iron,41.67,.51,0,.55,1.4,2.32);
 part(line,red,41.32,.91,0,.2,.26,2.5)
}
let seed=27;function random(){seed=48271*seed%2147483647;return seed/2147483647}
for(let j=0;j<320;j++){
 const a=random()*PI*2,r=48+random()*25,x=r*cos(a),z=r*sin(a),h=3+random()*6;
 if(Math.abs(z)<5||x<0&&Math.abs(z)<42)continue;
 part(scene,wood,x,1,z,.6,3,.6);
 for(let i=0;i<3;i++)part(scene,[0x326652,0x487e54,0x639455][i],x,h*(.42+i*.23),z,h*(.38-.06*i),h*.7,h*(.38-.06*i),pine)
}
const bush=new T.DodecahedronGeometry(1,0);
for(let i=0;i<48;i++)part(scene,i%2?0x72938a:0x527975,145*cos(i),-9,145*sin(i),37,16+random()*17,37,bush);
for(let i=0;i<190;i++){
 const x=random()*100-50,z=random()*100-50;if(Math.hypot(x,z)<15||Math.hypot(x,z)>51)continue;
 part(scene,i%2?0xaa957a:0xc1ac92,x,-.446,z,.35+random(),.015,.24)
}
const water=group(scene);water.position.set(11,0,-16);

for(const x of [-20,-16])for(const z of [-11,-7])part(water,wood,x,3,z,.45,7,.45);
disk(water,roof,-18,8,-9,3.5,4);for(const y of [6,9.85])disk(water,iron,-18,y,-9,3.63,.28);
part(water,red,-18,11,-9,4,2,4,pine);
// 水槽の帯、点検はしご、給水管
for(let i=0;i<16;i++)part(water,iron,-18,i*.57,-5.36,1.14,.08,.12);
for(const x of [-18.55,-17.45])part(water,iron,x,4.5,-5.36,.09,10,.09);
for(const y of [6.8,8,9.2])disk(water,iron,-18,y,-9,3.54,.115);
disk(water,iron,-16,2.67,-3.7,.27,6.27);part(water,iron,-16,5.67,-6.3,.55,.55,5.8);
for(let i=0;i<125;i++){
 const a=noise()*PI*2,r=47+noise()*7,x=r*cos(a),z=r*sin(a);
 if(x<0&&Math.abs(z)<40 || x>0&&Math.abs(z)<x*.52+6)continue;
 const h=1+noise()*2.6;
 for(let k=0;k<3;k++)part(scene,[0x496c36,0x729643,0x92a748][k],x+k*.58,h*.2,z,h*.62,h*(1-.15*k),h*.64,bush)
}
for(const {g,geo,color,list} of batches.values()){
 const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color}),list.length);
 m.castShadow=color!==0xffe8a0;m.receiveShadow=true;
 if(color===0x92bbca)m.material.emissive.setHex(0x466978);
 if(color===0xffe8a0||color===0xffcf61)m.material.emissive.setHex(0xffae41);
 list.forEach((matrix,i)=>m.setMatrixAt(i,matrix));g.add(m)
}
batches.clear();
const hint=$('#hint'),bar=$('progress'),nav=$('nav');
let stage=0,bay=1,elapsed=0,train,motion,near=false,yaw=-1.23,pitch=.74,drag,sound=false,last=0,frame=0;
// 減速機の低い振動を橋の回転に合わせて変える。停止時は発音を止める。
let audio,motor;
function drive(on){
 if(!on){
  if(motor){motor.stop();motor=null}
  return
 }
 if(!sound||!audio||motor)return;
 const src=audio.createOscillator(),gain=audio.createGain();
 const gravel=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
 const samples=gravel.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=(noise()*2-1)*(.46+.54*Math.pow(Math.cos(i*PI*12/audio.sampleRate),10));
 const roll=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();
 roll.buffer=gravel;roll.loop=true;filter.type='bandpass';filter.frequency.value=485;filter.Q.value=1.15;
 level.gain.value=0;roll.connect(filter).connect(level).connect(audio.destination);roll.start();
 src.type='triangle';src.frequency.value=50;gain.gain.value=0;
 src.connect(gain).connect(audio.destination);src.start();
 motor={src,gain,level,roll,stop(){
  level.gain.setTargetAtTime(0,audio.currentTime,.025);roll.stop(audio.currentTime+.16);
  gain.gain.setTargetAtTime(0,audio.currentTime,.025);src.stop(audio.currentTime+.16)
 }}
}
function lockBridge(){
 if(!sound||!audio)return;
 for(const delay of [0,.085]){
  const t=audio.currentTime+delay;
  for(const hz of [146,453,1182]){
   const node=audio.createOscillator(),gain=audio.createGain();
   node.type='triangle';node.frequency.value=hz*(delay ? .86 : 1);
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(15/hz,t+.003);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.17);
   node.connect(gain).connect(audio.destination);node.start(t);node.stop(t+.18)
  }
 }
}
const whistle=new Audio(),puff=new Audio();whistle.volume=.32;puff.volume=.28;
function play(audio){if(sound){audio.currentTime=0;audio.play().catch(()=>{})}}
$('#sound').onclick=e=>{
 sound=!sound;e.target.textContent=sound?'音 ON':'音 OFF';
 if(sound){
  try{audio??=new AudioContext();audio.resume().catch(()=>{});if(stage===3||stage===7)drive(true)}catch{}
  whistle.src='assets/audio/steam-whistle.mp3';puff.src='assets/audio/steam-puff.wav';play(whistle)}
 else{drive(false);audio?.suspend().catch(()=>{});whistle.pause();puff.pause()}
};
function refresh(){if(!frame)frame=requestAnimationFrame(update)}
$('#view').onclick=e=>{near=!near;e.target.textContent=near?'全体を見る':'近くで見る';refresh()};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.008;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.006,.12,1.48);refresh()};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{
 const tap=drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<9;drag=null;
 if(!tap||stage!==2)return;
 const r=canvas.getBoundingClientRect();
 let index=-1,best=32;
 labels.forEach((m,i)=>{
  if(!m.visible)return;
  const v=m.getWorldPosition(new T.Vector3()).project(cam);
  const d=Math.hypot((1+v.x)*r.width/2+r.left-e.clientX,(1-v.y)*r.height/2+r.top-e.clientY);
  if(d<best){index=i;best=d}
 });
 if(index!==-1)nav.children[index]?.click()
};
$('#reset').onclick=()=>{yaw=-1.23;pitch=.74;near=false;refresh()};
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();refresh()
}
new ResizeObserver(resize).observe(canvas);
function action(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;nav.append(b)}
// 繰り返し中も手動操作を優先。待ち画面を離れるたび予約を取り消す。
const loop=$('#loop');
let repeat=false,timer,autoBay=0;
function schedule(){
 clearTimeout(timer);
 if(!repeat||document.hidden||!nav.childElementCount)return;
 timer=setTimeout(()=>{
  if(stage===2){
   near=true;
   nav.children[autoBay].click();
   autoBay=(autoBay+1)%angles.length
  }
  else nav.firstElementChild.click()
 },stage===0?1200:2000)
}
loop.onclick=()=>{
 repeat=!repeat;loop.setAttribute('aria-pressed',String(repeat));
 loop.textContent=repeat?'くり返し ON':'くり返し OFF';schedule()
};
function start(k){
 clearTimeout(timer);
 if(stage===3||stage===7){drive(false);lockBridge()}
 if(k===3||k===7)drive(true);
 stage=k;elapsed=0;last=0;nav.replaceChildren();bar.hidden=!times[k];bar.value=0;
 const n=bay+1;
 hint.textContent=['まるい転車台に機関車をのせよう','転車台のまん中まで進むよ','どの車庫に入れる？',n+'番の線路に向けて回るよ',n+'番の車庫にバックで入るよ',n+'番の車庫に入ったよ！','車庫から出るよ','出口の線路に合わせるよ','出発進行！'][k];
 $('#engines').hidden=k!==0;
 if(k===0){near=true;yaw=-1.23;pitch=.74}
 if(k===0)action('転車台にのる',()=>{near=false;yaw=-1.23;pitch=.74;play(whistle);start(1)});
 if(k===2)angles.forEach((_,i)=>action(i+1+'番',()=>{bay=i;start(3)}));
 if(k===5)action('車庫から出す',()=>{play(whistle);start(6)});
 schedule();
 refresh()
}
const smoke=Array.from({length:22},()=>sprite(0xfefcf3,0));
function steam(p,moving,u){
 const a=p.bridge;
 const [lightX,lightY]=active.lamp,[chimneyX,chimneyY]=active.stack;
 lamp.position.set(p.x+lightX*cos(a),lightY,p.z-lightX*sin(a));
 lamp.scale.setScalar(active===express ? .86:1.55);
 const lift=doorLift(stage,u,bay);
 fill.position.set(19*cos(angles[bay]),4,-19*sin(angles[bay]));fill.intensity=lift*78;
 smoke.forEach((m,i)=>{
  const age=(elapsed+i*.082)%1.804;
  m.visible=moving&&age<elapsed&&u<1;
  if(!m.visible)return;
  const q=pose(stage,Math.max(0,(elapsed-age)/times[stage]),bay);
  const rise=age/1.804;
  m.position.set(q.x+chimneyX*cos(a)+age*.74,chimneyY+age*3.6,q.z-chimneyX*sin(a)+age*.37+.23*sin(i)*rise);
  m.scale.setScalar(1.12+rise*3.5);m.material.opacity=.74*(1-rise)**2*Math.min(1,(1-u)*9)
 })
}
document.addEventListener('visibilitychange',()=>{
 schedule();
 if(document.hidden){drive(false);puff.pause();whistle.pause()}
 else{last=0;if(stage===3||stage===7)drive(true);refresh()}
});
function update(now){
 frame=0;
 const dt=last?Math.min(.12,(now-last)/1000):0;last=now;
 if(!train||document.hidden)return;
 const duration=times[stage];elapsed+=dt;
 const u=duration?Math.min(1,elapsed/duration):0;
 bar.value=u;
 if(motor){
  const speed=4*u*(1-u);
  motor.src.frequency.setTargetAtTime(57+speed*57,audio.currentTime,.04);
  motor.roll.playbackRate.setTargetAtTime(.32+.65*speed,audio.currentTime,.04);
  motor.level.gain.setTargetAtTime(.24*speed,audio.currentTime,.04);
  motor.gain.gain.setTargetAtTime(.045*speed,audio.currentTime,.04)
 }
 const p=pose(stage,u,bay);
 bridge.rotation.y=train.rotation.y=p.bridge;
 doors.forEach((gate,i)=>{const lift=doorLift(stage,u,i,bay);gate.scale.y=1-lift*.97;gate.position.y=5.12*lift});
 train.position.set(p.x,0,p.z);
 const moving=[1,4,6,8].includes(stage);
 if(moving){
  const d=stage===1?p.distance:-p.distance;
  const old=previous??d;previous=d;
  if(Math.floor((d+1.5)/3)!==Math.floor((old+1.5)/3))play(puff);
  if(active===express)express.move(d);else animateSteamMotion(motion,[d,0,0])
 }else{previous=null;if(motion)motion.previous=null;if(stage===0&&active===express)express.move(p.distance)}
 steam(p,moving,u);
 // 入庫時は線路の正面へ回り込み、扉越しに機関車の顔を追う。
 const into=T.MathUtils.smoothstep(p.distance,1,21);
 const close=near?into:0;
 const portrait=Math.min(1,cam.aspect);
 const wide=T.MathUtils.smoothstep(cam.aspect,1.05,2.1);
 const focus=near?1:.57;
 const intro=near&&stage===0;
 const distance=intro?Math.max(34,31/portrait):near?Math.max(31,34/portrait):Math.max(74-15*wide,55/portrait);
 const heading=yaw+(intro ? .17-.22*(1-portrait):near ? .53 : wide*.24);
 const elev=intro?Math.max(.09,pitch-.43+.16*(1-portrait)):near?Math.max(.13,pitch-.4):pitch;
 const axis=angles[bay];
 const x=p.x*focus+(intro ? 6.3*portrait:near?0:3),z=p.z*focus;
 cam.position.set(x+distance*cos(elev)*sin(heading),2+distance*sin(elev),z+distance*cos(elev)*cos(heading));
 const side=T.MathUtils.clamp((yaw+1.23)*3,-1.35,1.35);
 const eye=p.distance-active.half-Math.max(7.9,5.9/portrait);
 cam.position.lerp(new T.Vector3(eye*cos(axis)+side*sin(axis),T.MathUtils.clamp(2.38+(pitch-.74)*4,1.1,4),-eye*sin(axis)+side*cos(axis)),close);
 cam.lookAt(x-close*8*cos(axis),2,z+close*8*sin(axis));
 labels.forEach((label,i)=>{
  label.visible=stage>=2&&stage<=6&&(!near||p.distance<5);
  label.scale.setScalar(stage===2||stage>=3&&stage<=6&&bay===i?4.35:3.45);
  label.material.opacity=stage>=3&&stage<=6&&bay!==i ? .64 : 1;
 });
 $('#reset').hidden=yaw===-1.23&&pitch===.74;
 const caption=near?'全体を見る':into>.9?'正面から見る':'近くで見る';
 if($('#view').textContent!==caption)$('#view').textContent=caption;
 renderer.render(scene,cam);
 if(duration&&!nav.childElementCount){
  if(u<1)refresh();
  else if(stage===8){action('もう一度あそぶ',()=>start(0));bar.hidden=true;hint.textContent='いってらっしゃい！';schedule()}
  else start(nextStage(stage,bay))
 }
}

let previous,active,green;
function install(engine){
 if(train)scene.remove(train);
 active=engine;train=engine.root;
 if(!engine.ready){
  train.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  partShadow(train);engine.ready=true
 }
 motion=engine.motion;scene.add(train);
 $('#black').setAttribute('aria-pressed',String(active===express));
 $('#green').setAttribute('aria-pressed',String(active===green));
 start(0)
}
$('#black').onclick=()=>install(express);
$('#green').onclick=async()=>{
 if(green)return install(green);
 $('#black').disabled=$('#green').disabled=true;
 clearTimeout(timer);nav.replaceChildren();hint.textContent='森の蒸気号をよんでいるよ…';
 try{
  const {GLTFLoader}=await import('./vendor/loaders/GLTFLoader.js');
  const {scene:root}=await new GLTFLoader().loadAsync('assets/steam-cab.glb');
  green={root,half:10,stack:[7.65,3.86],lamp:[8.84,3.49],motion:prepareSteamMotion(root)};
  install(green)
 }catch{install(express);hint.textContent='読み込めませんでした。もう一度選んでね'}
 finally{$('#black').disabled=$('#green').disabled=false}
};
install(express);
function partShadow(root){
 const mesh=new T.Mesh(new T.PlaneGeometry(active.half*2-.6,3.3),new T.MeshBasicMaterial({color:0x281c14,transparent:true,opacity:.38,depthWrite:false}));
 mesh.rotation.x=-PI/2;mesh.position.y=.016;root.add(mesh)
}
