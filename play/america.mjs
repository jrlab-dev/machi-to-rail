import {bindAmericaView,labelSlot,cabinFrame} from './america-controls.mjs';
import {landmarks} from './america-places.mjs';
import {createWheelRide} from './wheel-ride.mjs';
import * as T from './vendor/three.module.js';
import {routes,stations,coast,heights,clamp,itinerary,landing} from './america-data.mjs';
import {airplane as aircraft,trains} from './america-stock.mjs';
import {atmosphere} from './america-environment.mjs';
import {world,ground,obstruction} from './america-world.mjs';
const $=q=>document.querySelector(q),canvas=$('#sky'),dialog=$('dialog'),choices=$('#choices'),title=$('#title'),bar=$('footer'),hint=$('#hint span'),tags=$('#tags'),radar=$('#radar');
const {PI,sin,cos,hypot,min,max,abs}=Math;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.45,18000);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
function resize(){
 renderer.setPixelRatio(min(devicePixelRatio,1.6,Math.sqrt(2600000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
}
resize();addEventListener('resize',resize);
scene.background=new T.Color('#b9e7fa');scene.fog=new T.Fog('#c4e6ec',2600,9500);
const sun=new T.DirectionalLight(0xfff2d8,2.05);sun.position.set(-500,850,460);
sun.target.position.set(800,0,700);sun.position.add(sun.target.position);
scene.add(sun.target);
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
renderer.shadowMap.type=T.PCFShadowMap;sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<650?1536:3072);
Object.assign(sun.shadow.camera,{left:-1060,right:1060,bottom:-1000,top:1000,near:1,far:2400});sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.00035;sun.shadow.normalBias=.5;
scene.add(sun,new T.HemisphereLight(0xf1faff,0xb5aa9b,1.52));
const light=atmosphere(scene,sun,renderer);
let phase=0;
light.change(phase);
$('#phase').onclick=()=>setPhase((phase+1)%3);
function setPhase(next){phase=next;light.change(phase);$('#phase').textContent=['昼','夕方','夜'][phase]};
const models=trains();
const rollingStock=await models;
const tick=world(scene,aircraft,rollingStock.vehicle);
const plume=document.createElement('canvas');plume.width=plume.height=96;
const brush=plume.getContext('2d'),grad=brush.createRadialGradient(48,48,1,48,48,48);
grad.addColorStop(0,'#fff');grad.addColorStop(.48,'#ffffffe0');grad.addColorStop(1,'#ffffff00');
brush.fillStyle=grad;brush.fillRect(0,0,96,96);
const mist=new T.CanvasTexture(plume);
const vapor=Array.from({length:24},(_,i)=>{
 const smoke=new T.Sprite(new T.SpriteMaterial({map:mist,color:'#fcf9ef',transparent:true,depthWrite:false}));
 scene.add(smoke);return smoke;
});
const fleet=routes.map((r,i)=>{
 const cars=Array.from({length:[8,5,3,5,34,1,2,4,4,4,3][i]},(_,n)=>rollingStock(i,n,[8,5,3,5,34,1,2,4,4,4,3][i]));
 scene.add(...cars);
 return {r,cars,idx:0,sign:1,s:r.len*(.19+i*.047),wait:0,v:0};
});
for(let f of fleet)f.idx=f.r.marks.findLastIndex(d=>d<=f.s);
const plane=aircraft(false),heli=aircraft(true);scene.add(plane,heli);
let mode='map',station=0,focus=null,view=0,time=0,speed=1,pause=false,labels=true;
let orbit=0,pitch=.95,zoom=1,center=new T.Vector3(800,0,715),air=null,target=-1;
const sounds=['rail-impact.wav','engine-diesel.wav','airliner-loop.wav','helicopter-loop.wav','steam-puff.wav'];
let audible=false,lastMode='',pulse=0;
const loops=sounds.map(file=>{let a=new Audio();a.preload='none';a.src='./assets/audio/'+file;return a});
function stopSounds(){for(const a of loops)a.pause();lastMode='';pulse=0}
function sound(dt){
 if(!audible||document.hidden||dialog.open||pause){if(lastMode)stopSounds();return}
 let current=mode==='air'?(air.isHeli?'heli':'plane'):mode==='train'&&focus.wait<=0?(focus.r.id==='H'?'steam':'rail'):'';
 if(current!==lastMode){
  stopSounds();lastMode=current;
  if(current){
   const a=loops[current==='heli'?3:current==='plane'?2:1];a.loop=true;a.volume=current==='rail'?.18:.25;a.play().catch(()=>{});
  }
 }
 if(current==='steam'||current==='rail'){
  pulse-=dt;
  if(pulse<=0){let a=loops[current==='steam'?4:0];a.volume=.36;a.currentTime=0;a.play().catch(()=>{});pulse=clamp(5/max(focus.v,1),.26,.9)}
 }
}
$('#sound').onclick=()=>{
 audible=!audible;$('#sound').textContent=audible?'音あり':'音なし';
 if(!audible)stopSounds();else sound(0);
};
document.addEventListener('visibilitychange',stopSounds);window.addEventListener('pagehide',stopSounds);
function photo(){
 renderer.render(scene,cam);
 canvas.toBlob(blob=>{
  if(!blob){say('撮影できませんでした');return}
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.download='america-rail-'+Date.now()+(blob.type==='image/webp'?'.webp':'.png');
  a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 },'image/webp',.94);
}
const keys=new Set();
function button(text,fn,parent=bar,cls=''){
 let b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=fn;parent.append(b);return b;
}
function say(s){if(hint.textContent!==s)hint.textContent=s}
const name=s=>stations[s][0];
let gondola=null,shot=null;
function base(next){
 controls.reset();
 clearPad();
 if(gondola){gondola.dispose();gondola=null}
 shot=null;cam.fov=43;cam.updateProjectionMatrix();
 dialog.close();mode=next;bar.replaceChildren();pause=false;speed=1;view=0;orbit=0;zoom=1;pitch=.95;target=-1;
 plane.visible=heli.visible=false;$('#pad').hidden=next!=='air';radar.hidden=!['train','air','ufo'].includes(next);
 $('#trips').hidden=next!=='map';labels=next==='map';tags.hidden=!labels;
}
function overview(){
 base('map');title.textContent='アメリカ大陸の旅';center.set(800,0,809);pitch=.90;
 say('街の名前を押して出発　・　ドラッグで回転');
 button('列車に乗る',()=>menu(0),bar,'gold');button('飛行機',()=>fly(false,0));button('ヘリ',()=>fly(true,9));
 button('写真',photo);
 const b=button('地名を隠す',()=>{labels=!labels;tags.hidden=!labels;$('#trips').hidden=!labels;b.textContent=labels?'地名を隠す':'地名を出す'});
}
const orbitMode=()=>mode==='map'||mode==='town';
const riding=()=>mode==='train'||mode==='air';
function insideVehicle(){
 return view===2||mode==='train'&&view!==5&&(view>=3||focus.r.id==='K'&&focus.cars[0].position.y<7);
}
function currentSeat(){
 return riding()&&insideVehicle()?cabinFrame(mode==='train'?'train':air.isHeli?'heli':'plane',cam.aspect):null;
}
function zoomBy(f){
 if(riding())controls.zoomBy(f,currentSeat());
 else zoom=clamp(zoom*f,.14,1.65);
}
function resetView(){
 controls.reset();zoom=1;orbit=0;pitch=mode==='map'?.90:0;
 if(mode==='town')townAngles(station);
}
const zoomIn=$('#zoom-in'),zoomOut=$('#zoom-out');
zoomIn.onclick=()=>zoomBy(1/1.25);
zoomOut.onclick=()=>zoomBy(1.25);
$('#reset-view').onclick=resetView;

const cityScenes={
 5:['摩天楼','manhattan',
  ['マンハッタンの摩天楼',[1450,117,874],[1332,87,656],44],
  ['エンパイア・ステート',[1346,150,768],[1307,130,695],51],
  ['クライスラーの尖塔',[1422,137,675],[1375,117,610],47]],
 7:['ハリウッド','hollywood',
  ['ハリウッドの丘',[219,27,786],[241,32,701],36],
  ['丘の展望台',[284,39,762],[248,34,701],46]],
 8:['ラスベガス夜景','las-vegas',
  ['ラスベガス・ストリップ',[420,101,854],[499,40,727],48],
  ['光の球体',[441,47,700],[518,32,670],48],
  ['観覧車からの夜景',[537,85,716],[467,22,742],56]]
};
function cityScene(s,index=2){
 const views=cityScenes[s];
 if(s===8&&index!==3)setPhase(2);
 sceneView(s,...views[index]);
 shot.city=s;
 shot.panorama=index===2;
 for(let i=2;i<views.length;i++)if(i!==index)button(i===2?'パノラマ':views[i][0],()=>cityScene(s,i),bar,'gold');
 if(s===8)button('観覧車に乗る',wheelRide);
}
function townAngles(s){
 if(s===17){pitch=.71;orbit=-.82;return}
 pitch=[.48,.49,.44,.41,.42,.37,.48,.43,.37,.69,.45,.46][s]||.58;
 orbit=[-.32,-.75,.28,.25,-.7,.71,.44,.36,-.62,-.79,.32,.11][s]??.38;
}
function visit(s){
 base('town');station=s;const [,x,z]=stations[s];const focal=[[260,13,601],[213,20,421],[550,62,390],[815,16,555],[1112,36,475],[1407,35,675],[1242,13,804],[320,19,917],[517,29,738],[720,48,875],[1022,18,959],[1226,18,1100]];
 center.set(...(focal[s]||[x,heights[s]+6,z]));townAngles(s);
 title.textContent=name(s);say('ドラッグで見回す　・　駅から乗り換え');
 if(s===0||s===6)button('搭乗ロビー',()=>lounge(s),bar,'gold');
 if(landmarks[s])button(landmarks[s][3],()=>tour(s),bar,'gold');
 if(cityScenes[s])button(cityScenes[s][0],()=>cityScene(s),bar,'gold');
 if(s===1)button('金門橋',()=>scenery(1),bar,'gold');
 if(s===10)button('川下り',()=>tour(s),bar,'gold');
 if(s===8)button('観覧車に乗る',wheelRide,bar,'gold');
 button('ホーム',()=>platform(s));button('乗り換え',()=>menu(s),bar,'gold');button('ヘリ',()=>fly(true,s));if(s===0||s===6)button('飛行機',()=>fly(false,s));
 button('写真',photo);button('全景',overview);
}
function sceneView(s,label,eye,aim,fov=61){
 base('spot');station=s;title.textContent=label;
 shot=[new T.Vector3(...eye),new T.Vector3(...aim),fov];pitch=0;
 say('ドラッグで見回す');
 button('街に戻る',()=>visit(s));button('写真',photo);button('全景',overview);
}
function scenery(s){
 const bridge=s===1;
 const views=bridge?[
  [[45,27,493],[136,20,396],49,'橋の上へ'],
  [[131.36,15.98,463],[132.2,22,370],68,'上空から'],
  [[26,108,440],[136,12,380],65,'湾から見る']
 ]:[
  [[581,163,1084],[709,27,900],54,'川を見下ろす'],
  [[657,85,1012],[649,17,939],62,'展望デッキへ']
 ];
 let index=0;
 sceneView(s,bridge?'ゴールデンゲートブリッジ':'グランドキャニオン',...views[0].slice(0,3));
 if(!bridge)button('ボートを追う',()=>{
  sceneView(9,'コロラド川のラフティング',[0,0,0],[0,0,1],65);
  shot.raft=true;
  button('峡谷の上空へ',()=>scenery(9),bar,'gold');
 });
 shot.gate=bridge;
 const next=button(views[0][3],()=>{
  if(++index===views.length){
   if(!bridge)return tour(9);
   index=0;
  }
  const [eye,aim,fov,label]=views[index];
  shot=[new T.Vector3(...eye),new T.Vector3(...aim),fov];
  shot.gate=bridge&&index!==1;controls.reset();orbit=pitch=0;zoom=1;next.textContent=label;
 },bar,'gold');
}
function tour(s){
 if(s===10){
  sceneView(s,'ミシシッピ川の外輪船',[0,0,0],[0,0,1],72);
  shot.ship=true;button('反対を見る',()=>controls.reverse());return;
 }
 const [x,y,z,label,,eye,aim]=landmarks[s];
 const absolute=([a,b,c])=>[x+a,y+b,z+c];
 sceneView(s,label,absolute(eye),absolute(aim),s===5?65:74);
 if(s===1)button('金門橋へ',()=>scenery(1),bar,'gold');
 if(s===9)button('峡谷の上空へ',()=>scenery(9),bar,'gold');
 if(s===5){
  const initial=shot;
  const viewButton=button('女神に近づく',()=>{
   const full=shot===initial;
   shot=full?[new T.Vector3(1494,58,715),new T.Vector3(1489,59,686),44]:initial;
   controls.reset();orbit=pitch=0;zoom=1;viewButton.textContent=full?'全身を見る':'女神に近づく';
  },bar,'gold');
 }
 button('ホーム',()=>platform(s));
}
function platform(s){
 sceneView(s,name(s)+'駅',...tick.visits.get(s),66);
 button('列車に乗る',()=>menu(s),bar,'gold');
}
function lounge(s){
 const x=s===0?261:1234,z=s===0?601:802;
 sceneView(s,name(s)+'・搭乗ロビー',[x+4,16.06,z-32.3],[x+.6,15.27,z-26],74);
 button('搭乗口',()=>{sceneView(s,name(s)+'・搭乗口',[x+1.2,15.75,z-30],[x+8,15.93,z-38],68);
  button('窓ぎわ',()=>lounge(s));button('搭乗する',()=>fly(false,s,true),bar,'gold')});
 button('搭乗する',()=>fly(false,s,true),bar,'gold');
}
function wheelRide(){
 base('wheel');station=8;pitch=0;title.textContent='ラスベガスの観覧車';
 gondola=createWheelRide(tick.wheel);
 button('降りる',()=>visit(8),bar,'gold');button('反対を見る',()=>controls.reverse());button('写真',photo);button('全景',overview);
}
function menu(s){
 releaseInput();
 choices.replaceChildren();$('h2').textContent=name(s);
 const text=t=>{let p=document.createElement('p');p.textContent=t;choices.append(p)};
 button('街を見る',()=>visit(s),choices,'gold');button('ホームを見る',()=>platform(s),choices);button('ヘリで飛ぶ',()=>fly(true,s),choices);
 if(s===0||s===6)button('飛行機で飛ぶ',()=>fly(false,s),choices);
 if(mode==='train'&&target>=0&&s===station&&focus.wait>0){
  const [id,,to]=itinerary(s,target)[0],i=routes.findIndex(r=>r.id===id),seq=routes[i].stops;
  if(id!==focus.r.id||Math.sign(seq.indexOf(to)-seq.indexOf(s))!==focus.sign){
   const card=document.createElement('div');card.className='connection';choices.prepend(card);
   const note=document.createElement('p');note.textContent=to===target?name(to)+'へ乗り換え':name(target)+'へ　次の乗り換えは'+name(to);card.append(note);
   button(id+'　'+routes[i].name+'に乗る',()=>ride(i,s,Math.sign(seq.indexOf(to)-seq.indexOf(s)),target),card,'gold');
  }
 }
 text('この駅から出発');
 for(const [i,r] of routes.entries()){
  const j=r.stops.indexOf(s);if(j<0)continue;
  for(let sign of [-1,1])if(r.stops[j+sign]!=null){
   const dest=sign===1?r.stops.at(-1):r.stops[0];
   const b=button(r.id+'　'+r.name+'　'+name(dest)+'行き'+(i===4?'（追跡）':''),()=>ride(i,s,sign),choices,'route');b.style.background=r.color;
  }
 }
 text('目的地までの乗り換え');
 const select=document.createElement('select');select.setAttribute('aria-label','行き先');
 for(let i=0;i<stations.length;i++)if(i!==s)select.add(new Option(name(i),i));
 choices.append(select);const plan=document.createElement('div');choices.append(plan);
 function guide(){
  const card=choices.querySelector('.connection');if(card)card.hidden=+select.value!==target;
  plan.replaceChildren();let legs=itinerary(s,+select.value);
  for(let [id,a,b] of legs){const r=routes.find(r=>r.id===id),p=document.createElement('p');p.textContent=id+' '+r.name+'　'+name(a)+' → '+name(b);plan.append(p)}
  const [id,a,b]=legs[0],i=routes.findIndex(r=>r.id===id),seq=routes[i].stops;
  button(legs.length>1?'最初の列車に乗る':'この列車に乗る',()=>ride(i,a,Math.sign(seq.indexOf(b)-seq.indexOf(a)),+select.value),plan,'gold');
 }
 select.value=mode==='train'&&target>=0&&s!==target?String(target):s===0?'17':'0';select.onchange=guide;guide();text('ほかの駅へ移動');
 stations.forEach(([t],i)=>{if(i!==s)button(t,()=>menu(i),choices)});
 button('全景へ',overview,choices,'gold');
 dialog.showModal();dialog.scrollTop=0;
}
$('#map').onclick=()=>menu(station);$('.close').onclick=()=>dialog.close();
function ride(i,s,sign,goal=-1){
 base('train');focus=fleet[i];station=s;target=goal;
 const f=focus,j=f.r.stops.indexOf(s);
 Object.assign(f,{idx:j,s:f.r.marks[j],sign,wait:1.8,v:0});
 title.textContent=f.r.id+'　'+f.r.name;
 const stop=button('一時停止',()=>{pause=!pause;stop.textContent=pause?'発車':'一時停止'},bar,'gold');
 const change=button('視点：追跡',()=>{view=(view+1)%(i===4?2:6);change.textContent='視点：'+['追跡','上空','運転席','左の窓','右の窓','先頭車'][view];orbit=0;controls.reset()});
 if(i!==4)button('先頭車',()=>{orbit=view===5&&orbit===0?(focus.r.id==='G'?1.44:-1.44):0;view=5;controls.reset();change.textContent='視点：先頭車'});
 const rate=button('1倍',()=>{speed=speed===1?2:speed===2?4:1;rate.textContent=speed+'倍'});
 button('次の駅へ',()=>{focus.wait=0;const held=pause;pause=false;focus.s=focus.r.marks[focus.idx+focus.sign];advance(focus,0);if(mode==='train')pause=held});
 button('乗換',()=>menu(f.r.stops[f.idx]));button('写真',photo);button('全景',overview);
}
function advance(f,dt){
 const active=mode==='train'&&focus===f;
 if(active&&pause)return;
 if(f.wait>0){f.wait-=dt;return}
 const r=f.r,j=f.idx+f.sign,dist=abs(r.marks[j]-f.s);
 f.v=min(f.v+dt*7, r.id==='E'?10:r.id<'E'?19:11,Math.sqrt(dist*15));
 if(dist<.04||dist<=dt*f.v){
  f.idx=j;f.s=r.marks[j];f.wait=active?5:2.8;f.v=0;
  if(j===0||j===r.marks.length-1)f.sign*=-1;
  if(active){
   station=r.stops[j];
   if(target>=0){
    if(station===target){let goal=target;visit(goal);say('到着！ '+name(goal));return}
    const [id,,to]=itinerary(station,target)[0];
    if(id!==r.id||Math.sign(r.stops.indexOf(to)-j)!==f.sign){
     menu(station);
    }
   }
  }
 }else f.s+=f.sign*f.v*dt;
}
function poseTrain(f){
 const span=(f.cars.length-1)*9.6;
 const marks=f.r.marks,k=f.s<=marks[1]?0:f.s>=marks.at(-2)?marks.length-2:-1;
 let mid=f.s;
 if(k>=0){
  const gap=f.r.id==='K'?14:0; // 地下鉄は突き当たりの壁から離して止める
  const lo=k===0?span/2+gap:marks[k],hi=k===marks.length-2?f.r.len-span/2-gap:marks[k+1];
  mid=lo+(hi-lo)*(f.s-marks[k])/(marks[k+1]-marks[k]);
 }
 const head=mid+f.sign*span/2;
 for(const [j,car] of f.cars.entries()){
  const d=head-j*f.sign*9.6,p=f.r.at(d),a=f.r.at(d-f.sign*3),b=f.r.at(d+f.sign*3);
  car.position.set((a.x+b.x)*.5,(a.y+b.y)*.5+.15,(a.z+b.z)*.5);
  if(d<3||d>f.r.len-3)car.position.set(p.x,p.y+.15,p.z);
  car.rotation.set(Math.atan2(b.y-a.y,hypot(a.x-b.x,a.z-b.z)),Math.atan2(a.x-b.x,a.z-b.z),0,'YXZ');
 }
}
function fly(isHeli,s,takeoff=false){
 base('air');station=s;
 const obj=isHeli?heli:plane;obj.visible=true;
 const [,x,z]=stations[s];
 air={obj,isHeli,x,z,y:max(145,heights[s]+103),yaw:s===6?1.85:s===0?-1.38:0,auto:-1,moving:!isHeli,bank:0};
 if(takeoff){
  const [a,h,b]=landing(s);
  Object.assign(air,{x:a,y:h,z:b,yaw:s===0?-PI/2:PI/2,runway:0});
 }
 title.textContent=isHeli?'ヘリコプター':'飛行機';
 const toggle=button(air.moving?'停止':'前進',()=>{
  air.auto=-1;air.approach=false;air.moving=!air.moving;
  toggle.textContent=air.moving?'停止':'前進';
 },bar,'gold');
 button('行き先',()=>{
  releaseInput();choices.replaceChildren();$('h2').textContent='自動で飛んで着陸';
  stations.forEach(([t],j)=>{if(isHeli||j===0||j===6)button(t,()=>{air.approach=false;air.landed=0;air.auto=j;air.moving=true;toggle.textContent='停止';dialog.close()},choices)});
  dialog.showModal();
 });
 const change=button('視点：追跡',()=>{
  view=(view+1)%3;controls.reset();
  change.textContent='視点：'+['追跡','上空','操縦席'][view];
 });button('写真',photo);button('全景',overview);
}
function flight(dt){
 const p=air;
 let turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),lift=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'));
 if(p.runway!=null){
  if(p.moving)p.runway+=dt;
  const t=p.runway,ds=min(55,t*15)*dt;
  if(p.moving)p.x-=sin(p.yaw)*ds;
  const climb=clamp((t-1.9)/3.1,0,1);
  p.y=11+140*climb*climb*(3-2*climb);
  p.obj.position.set(p.x,p.y,p.z);p.obj.rotation.set(.23*sin(climb*PI),p.yaw,0,'YXZ');
  say(!p.moving?'一時停止　前進で再開':t<2.4?'離陸滑走中':'上昇中');
  if(climb===1)p.runway=null;
  return;
 }
 if(turn||lift){p.auto=-1;p.approach=false}
 let v=p.moving?(p.isHeli?32:64):0;
 if(p.auto>=0){
  let [x,baseY,z]=landing(p.auto);
  if(!p.isHeli){
   const dir=p.auto===0?1:-1,entry=x-dir*195;
   if(!p.approach&&hypot(p.x-entry,p.z-z)<9){
    p.approach=true;p.startY=p.y;p.startZ=p.z;p.startX=p.x;p.roll=0;
   }
   if(p.approach){
    const gap=-dir*PI/2-p.yaw,angle=Math.atan2(sin(gap),cos(gap));
    p.yaw+=clamp(angle,-dt*1.45,dt*1.45);
    if(abs(angle)<.04)p.roll+=dt*max(6,55*min(1,(282-p.roll)/81));
    const u=min(1,p.roll/222);
    p.x=p.startX+dir*min(282,p.roll);p.z=p.startZ+(z-p.startZ)*u;
    p.y=baseY+(p.startY-baseY)*(1-u);
    p.obj.position.set(p.x,p.y,p.z);p.obj.rotation.set(.085*sin(u*PI),p.yaw,0,'YXZ');
    say(name(p.auto)+(u<1?' に着陸中':' 滑走中'));
    if(p.roll>=282){visit(p.auto);say('着陸！　'+name(station)+'から乗り換えよう')}
    return;
   }
   x=entry;baseY=97;
  }
  const d=hypot(x-p.x,z-p.z),a=Math.atan2(p.x-x,p.z-z)-p.yaw;
  const angle=Math.atan2(sin(a),cos(a));
  turn=-clamp(angle*2,-1,1);
  v*=max(0,cos(angle))*clamp(d/65,.1,1);
  const h=baseY+min(173,d*1.5);
  lift=clamp((h-p.y)*.1,-1,1);
  if(d<6){
   const [x,y,z]=landing(p.auto);
   p.x+=(x-p.x)*min(1,dt*3);p.z+=(z-p.z)*min(1,dt*3);p.y=max(y,p.y-48*dt);
   p.obj.position.set(p.x,p.y,p.z);p.obj.rotation.set(0,p.yaw,0);
   say(name(p.auto)+' に着陸中');
   if(p.y===y){p.landed=(p.landed||0)+dt;if(p.landed>.85){visit(p.auto);say('着陸！　'+name(station)+'から乗り換えよう')}}
   return;
  }
 }
 p.yaw-=turn*dt*1.35;p.bank+=(turn*.32-p.bank)*min(1,4*dt);
 p.x=clamp(p.x-sin(p.yaw)*v*dt,-40,1640);p.z=clamp(p.z-cos(p.yaw)*v*dt,12,1400);
 let best=Infinity;
 stations.forEach(([,x,z],j)=>{let d=hypot(x-p.x,z-p.z);if(d<best){best=d;station=j}});
 const floor=max(obstruction(p.x,p.z),obstruction(p.x-sin(p.yaw)*10,p.z-cos(p.yaw)*10))+24;
 const safe=best<153&&[1,4,5,7,8].includes(station)?132:floor;
 p.y=clamp(p.y+lift*dt*59,max(safe,floor),540);
 p.obj.position.set(p.x,p.y,p.z);p.obj.rotation.set(lift*.12,p.yaw,-p.bank,'YXZ');
 say(p.auto>=0?'自動飛行 → '+name(p.auto)+'　矢印で手動に戻る':!p.moving?name(station)+' 付近　前進で飛ぶ ・ 左右で旋回':(p.x<=-40||p.x>=1640||p.z<=12||p.z>=1400?'海域の端です。旋回しよう':name(station)+' 付近　｜　左右で旋回・上下で高度'));
}
const cab=$('#cab'),windowFrame=$('#pane'),meters=$('#meter');
function camera(){
 cab.hidden=!(mode==='train'&&view===2);
 windowFrame.hidden=!(mode==='train'&&view>2&&view<5);
 if(!cab.hidden)meters.textContent=(pause?0:Math.round(focus.v*6.4))+' km/h　 → '+name(focus.r.stops[focus.idx+focus.sign]);
 const near=mode==='map'?Math.max(1,zoom*30):.45;
 if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}
 const seat=currentSeat();
 if(riding()){
  const metro=mode==='train'&&focus.r.id==='K';
  const fov=seat?clamp(seat.fov*controls.zoom,seat.low,seat.high):metro&&view===5?(cam.aspect<.9?89:61):43;
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 }
 const aspect=cam.aspect;
 cam.setViewOffset(innerWidth,innerHeight,0,mode==='map'&&aspect<=.6&&innerHeight>=680?innerHeight*.075:0,innerWidth,innerHeight);
 scene.fog.near=mode==='map'?8000:650;scene.fog.far=mode==='map'?16000:2350;
 if(mode==='spot'||mode==='wheel'){
  let eye,aim,fov;
  if(gondola){
   const framing=gondola.shot(aspect);
   eye=tick.wheel.localToWorld(new T.Vector3(...framing.position));
   aim=tick.wheel.localToWorld(new T.Vector3(...framing.target));
   fov=framing.fov;say(framing.label.split('・')[0]+'　ドラッグで見回す');
   if(gondola.done){visit(8);return camera()}
  }else if(shot.raft){
   eye=tick.raft.localToWorld(new T.Vector3(1.3,3.15,-8.35));
   aim=tick.raft.position.clone();aim.y+=1.91;fov=67;
  }else if(shot.ship){
   eye=tick.boat.localToWorld(new T.Vector3(4.12,7.02,6.88));
   aim=tick.boat.localToWorld(new T.Vector3(8.9,5.66,18));fov=76;
  }else [eye,aim,fov]=shot;
  // Back away on narrow screens so both bridge towers fit within the frame.
  if(shot?.city&&aspect<1){
   if(shot.city===7){
    eye=new T.Vector3(...(shot.panorama?[221,62,831]:[307,57,807]));
    fov=74;
   }else if(shot.city===8&&shot.panorama){
    eye=new T.Vector3(452,119,878);fov=62;
   }else fov=60;
  }
  if(shot?.gate&&aspect<1){
   const pull=min(2.3,1/aspect);
   eye=eye.clone().sub(aim).multiplyScalar(pull).add(aim);
  }
  const baseFov=fov+(aspect<1?9:0);
  zoom=min(zoom,95/baseFov);cam.fov=baseFov*zoom;cam.near=.065;cam.updateProjectionMatrix();
  cam.position.copy(eye);cam.lookAt(controls.sight(eye,aim));
 }else if(mode==='map'||mode==='town'){
  const d=(mode==='map'?max(1560,2120/aspect):max(station===0||station===6?175:station===5?354:station===8?288:249,148/aspect))*zoom;
  cam.position.copy(center).add(new T.Vector3(d*cos(pitch)*sin(orbit),d*sin(pitch),d*cos(pitch)*cos(orbit)));
  cam.position.y=max(cam.position.y,obstruction(cam.position.x,cam.position.z)+14);
  if(mode==='town'&&(station===9||station===17)){
   // Avoid looking through the canyon rim after rotating or zooming.
   for(let i=1;i<=32;i++){
    const t=i/32;
    const y=ground(center.x+(cam.position.x-center.x)*t,center.z+(cam.position.z-center.z)*t);
    cam.position.y=max(cam.position.y,center.y+(y+3-center.y)/t);
   }
  }
  cam.lookAt(center);
 }else{
  const train=mode==='train',obj=train?focus.cars[view===2||view===5||focus.r.id==='K'?0:Math.floor(focus.cars.length/2)]:air.obj,p=obj.position,yaw=obj.rotation.y,look=p.clone();
  const inside=!!seat;
  if(train&&view===5){
   const metro=focus.r.id==='K',d=metro?10.9:15.4*max(1,.68/aspect);
   const a=yaw+(metro?clamp(orbit+.55,-.62,.62):orbit+(focus.r.id==='G'?-.72:.72));
   if(aspect<.9){
    const lead=metro?2.63:1.1;
    look.x-=sin(yaw)*lead;look.z-=cos(yaw)*lead;
   }
   const end=focus.sign>0?focus.r.len-focus.s:focus.s;
   const l=metro?min(d,end+13):d;
   cam.position.copy(p).add(new T.Vector3(-sin(a)*l,3.45,-cos(a)*l));
   look.y+=1.78;
   controls.adjust(cam.position,look,false);
   if(!metro)cam.position.y=max(cam.position.y,ground(cam.position.x,cam.position.z)+1.5);
  }else if(train&&view>=3){
   const sign=view===3?-1:1;
   cam.position.copy(p).add(new T.Vector3(cos(yaw)*1.6*sign,2.18,-sin(yaw)*1.6*sign));
   look.add(new T.Vector3(cos(yaw)*20*sign-sin(yaw)*4,1.15,-sin(yaw)*20*sign-cos(yaw)*4));
  }else if(inside){
   cam.position.copy(p).add(new T.Vector3(-sin(yaw)*(train?5.1:17),train?2.64:3,-cos(yaw)*(train?5.1:17)));
   look.add(new T.Vector3(-sin(yaw)*32,train?2.55+sin(obj.rotation.x)*30:3+15*seat.slope,-cos(yaw)*32));
  }else{
   const d=(train?(view?107:26):(view?208:56))*max(1,.78/aspect);
   let a=yaw+(train?.74:0);
   let rise=d*(view?1.1:train?.45:.39);
   // Adjust the desired shot before applying the local building and terrain limits.
   look.y+=train?2:0;
   cam.position.copy(p).add(new T.Vector3(sin(a)*d,rise,cos(a)*d));
   controls.adjust(cam.position,look,false);
   a=Math.atan2(cam.position.x-p.x,cam.position.z-p.z);
   const desired=hypot(cam.position.x-p.x,cam.position.z-p.z);
   rise=cam.position.y-p.y;
   let length=desired;
   // Keep the viewing ray out of nearby buildings. Close in before lifting the camera.
   for(let step=1;step<=24;step++){
    let l=desired*step/24,x=p.x+sin(a)*l,z=p.z+cos(a)*l;
    const block=obstruction(x,z);
    if(block>ground(x,z)&&block>p.y+rise*l/desired-1){
     length=max(5,l-3.5);break;
    }
   }
   rise*=Math.sqrt(length/desired);
   cam.position.copy(p).add(new T.Vector3(sin(a)*length,rise,cos(a)*length));
   for(let i=1;i<=12;i++){
    const t=i/12;
    cam.position.y=max(cam.position.y,p.y+(ground(p.x+(cam.position.x-p.x)*t,p.z+(cam.position.z-p.z)*t)+3-p.y)/t);
   }
  }
  if(inside)controls.adjust(cam.position,look,true);
  cam.lookAt(look);cam.rotateZ(train?0:-air.bank*.25);
  drawRadar(p,yaw);
 }
 cam.updateMatrixWorld();
}
function drawRadar(p,yaw){
 const c=radar.getContext('2d');c.clearRect(0,0,320,280);c.beginPath();
 for(const [x,z] of coast)c.lineTo(x/5,z/5);c.fillStyle='#bfd48b';c.fill();
 for(let r of routes){c.strokeStyle=r.color;c.lineWidth=2.5;c.beginPath();for(let s=0;s<r.len;s+=8){let a=r.at(s);c.lineTo(a.x/5,a.z/5)}c.stroke()}
 c.save();c.translate(p.x/5,p.z/5);c.rotate(-yaw);c.beginPath();c.moveTo(0,-19);c.lineTo(12,12);c.lineTo(-12,12);c.closePath();c.fillStyle='#ef4122';c.fill();c.strokeStyle='white';c.lineWidth=4;c.stroke();c.restore();
}
const [steamTrip,nightTrip,portTrip]=$('#trips').children;
steamTrip.onclick=()=>ride(7,9,1);
function scenicVisit(s,t){
 const phase=$('#phase');
 for(let j=0;j<3&&phase.textContent!==t;j++)phase.click();
 visit(s);
}
nightTrip.onclick=()=>scenicVisit(8,'夜');
portTrip.onclick=()=>scenicVisit(5,'夕方');
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
svg.setAttribute('aria-hidden','true');tags.append(svg);
const links=stations.slice(0,12).map(()=>{
 const line=document.createElementNS(svg.namespaceURI,'line'),dot=document.createElementNS(svg.namespaceURI,'circle');
 dot.setAttribute('r',3.4);svg.append(line,dot);return [line,dot];
});
const anchors=[[.11,0],[.18,-2],[.39,-1],[.5,0],[.69,-1],[.845,-2],[.89,0],[.15,2],[.3,1],[.47,2],[.65,1],[.835,2]];
const pins=stations.slice(0,12).map(([n],i)=>button(n,()=>visit(i),tags));
let pinLayout;
function place(){
 const key=[innerWidth,innerHeight,zoom,orbit,pitch].join(',');
 if(key===pinLayout)return;
 pinLayout=key;
 const boxes=[];
 const spread=cam.aspect<=.6&&innerHeight>=680&&zoom===1&&orbit===0&&pitch===.90;
 tags.classList.toggle('spread',spread);svg.style.display='block';
 pins.forEach((b,i)=>{
  const [,x,z]=stations[i],p=new T.Vector3(x,heights[i]+12,z).project(cam);
  const u=(p.x+1)*innerWidth/2,v=(1-p.y)*innerHeight/2,w=name(i).length*(innerWidth<=640||innerHeight<=500?11:13)+21;
  if(spread){
   const [ratio,row]=anchors[i],left=innerWidth*ratio,top=row===0?v-30:innerHeight*.425+Math.sign(row)*(innerWidth*.313+(abs(row)-1)*36);
   b.hidden=false;b.style.left=left+'px';b.style.top=top+'px';
   const [line,dot]=links[i];line.style.display=dot.style.display='';
   for(const [key,value] of Object.entries({x1:left,y1:top,x2:u,y2:v}))line.setAttribute(key,value);
   dot.setAttribute('cx',u);dot.setAttribute('cy',v);return;
  }
  const short=innerHeight<=500;
  const slot=p.z<0||p.z>1?null:labelSlot(u,v,w,innerWidth,innerHeight,boxes);
  b.hidden=!slot;
  const [line,dot]=links[i];
  const leader=slot&&(abs(slot.top-v)>1||abs(slot.left-u)>8);
  line.style.display=dot.style.display=leader?'':'none';
  if(slot){
   const {left,top}=slot;
   b.style.left=left+'px';b.style.top=top+'px';boxes.push([left,top,w]);
   if(leader){
    for(const [key,value] of Object.entries({x1:left,y1:top-(short?13:15),x2:u,y2:v}))line.setAttribute(key,value);
    dot.setAttribute('cx',u);dot.setAttribute('cy',v);
   }
  }
 });
}
const controls=bindAmericaView(canvas,{
 isOrbit:orbitMode,
 rotate(dx,dy){orbit+=dx;pitch=clamp(pitch+dy,.13,1.49)},
 zoom:zoomBy
});
const padButtons=[...document.querySelectorAll('[data-key]')];
function releaseInput(){clearPad();controls.resetInput()}
function clearPad(){
 keys.clear();
 for(const b of padButtons)b.classList.remove('pressed');
}
for(const b of padButtons){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('pressed')};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys.delete(b.dataset.key);b.classList.remove('pressed')};
 b.oncontextmenu=e=>e.preventDefault();
}
onkeydown=e=>{
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;
 const steps={ArrowLeft:[14,0],ArrowRight:[-14,0],ArrowUp:[0,14],ArrowDown:[0,-14]};
 if(Object.hasOwn(steps,e.key)){
  if(mode==='air')keys.add(e.key);
  else if(orbitMode()){
   const [x,y]=steps[e.key];orbit-=x*.0022;pitch=clamp(pitch+y*.0018,.13,1.49);
  }else controls.nudge(...steps[e.key]);
 }else if(e.key==='Home')resetView();
 else if(['+','=','-'].includes(e.key))zoomBy(e.key==='-'?1.1:1/1.1);
 else return;
 e.preventDefault();
};
onkeyup=e=>keys.delete(e.key);onblur=releaseInput;
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseInput()});
// 宇宙で見かけた人の旅には、UFOがときどき来る。
let ufo=null,ufoAsked=false,ufoSound=null;
function ufoTick(dt){
 if(ufo){
  ufo.frame(dt);
  const s=mode==='ufo'&&ufo.state;if(s)drawRadar({x:s.at[0],z:s.at[2]},-s.yaw);
  return;
 }
 if(ufoAsked)return;
 ufoAsked=true;
 let seen=false;
 for(const store of ['localStorage','sessionStorage'])try{seen||=window[store].getItem('rail-discovered-v1:ufo')==='1'}catch{}
 if(!seen)return;
 import('./ufo.mjs?v=ufo-4').then(api=>{
  const america={id:'america',rate:'often',area:{x:800,z:706,hx:840,hz:694},high:560,ceiling:420,cruise:62,size:.85};
  const body=car=>[car.position.x,-car.position.z,car.rotation.y+PI/2,car.position.y];
  const go=(id,title)=>({id,title,go(){
   const url=new URL('game.html',location.href),now=new URLSearchParams(location.search);
   for(const k of ['collection','nocount'])if(now.has(k))url.searchParams.set(k,now.get(k));
   url.searchParams.set('town',id);api.expectUfo();location.href=url.href;return 'leaving';
  }});
  const worlds=[go('district','駅のある街'),go('island','未来島')];
  ufo=api.installUfo({scene,camera:cam,canvas,renderer,stage:document.body,
   say(text){say(text);setTimeout(()=>{if(mode==='ufo'&&hint.textContent===text)say('')},6500)},
   label(text){if(title.textContent!==text)title.textContent=text},
   town:()=>null,hide:()=>[],height:obstruction,dark:()=>[0,.35,1][phase],
   // 地下鉄は地上から並べないので外す。
   trains(){const [first,...rest]=fleet.filter(f=>f.r.id!=='K').map(f=>{const cars=f.cars.map(c=>({body:body(c)}));return {body:cars[cars.length>>1].body,cars,speed:f.v}});return {...first,returnTrains:rest}},
   ride(){base('ufo');cam.clearViewOffset();scene.fog.near=650;scene.fog.far=2350;button('写真',photo)},
   rest:overview,place:()=>america,worlds:()=>worlds,
   blocked:()=>dialog.open||!$('#loading').hidden,watching:()=>mode==='ufo',
   sight:()=>mode!=='wheel'&&!(mode==='train'&&focus.r.id==='K'),
   audio(){
    if(!audible)return null;
    if(!ufoSound)try{const context=new (window.AudioContext||window.webkitAudioContext)(),output=context.createGain();output.gain.value=.22;output.connect(context.destination);ufoSound={context,output}}catch{return null}
    if(ufoSound.context.state==='suspended')ufoSound.context.resume().catch(()=>{});
    return ufoSound.context.state==='running'?ufoSound:null;
   }});
 }).catch(()=>{});
}
let last=0;
function frame(now){
 const dt=min(.08,(now-last)/1000);last=now;
 sound(dt);
 if(!dialog.open){
  time+=dt;tick(time,cam,mode==='air'?air:null,phase);if(mode==='air')air.obj.userData.run(time,air.y);
  for(let f of fleet){advance(f,dt*speed);poseTrain(f)}
  const loco=fleet[7].cars[0];
  vapor.forEach((m,j)=>{
   const t=(j/3+time*4)%8,yaw=loco.rotation.y;
   m.position.copy(loco.position).add(new T.Vector3(-sin(yaw)*(3-t*1.7),3.05+t*1.32,-cos(yaw)*(3-t*1.7)));
   m.position.x+=sin(j*7)*t*.17;m.position.z+=cos(j*4)*t*.21;
   m.scale.setScalar(1.6+t*.97);m.material.opacity=.68*(1-t/8);
  });
  if(mode==='air')flight(dt);
  if(mode==='train'){
   const f=focus,stop=name(f.r.stops[f.idx]),next=name(f.r.stops[f.idx+f.sign]);
   say((pause?'一時停止　':f.wait>0?stop+' 停車中　':'')+'次は '+next+(target>=0?'　目的地 '+name(target):''));
  }
  if(mode!=='ufo')camera();
  ufoTick(dt);
  const z=riding()?controls.zoom:zoom;
  const seat=currentSeat();
  const blockedIn=riding()?z<=(seat?max(.65,seat.low/seat.fov):.65):z<=.14;
  const blockedOut=riding()?z>=(seat?min(1.5,seat.high/seat.fov):1.5):z>=1.65||(!orbitMode()&&cam.fov>=94.999);
  if(zoomIn.disabled!==blockedIn)zoomIn.disabled=blockedIn;
  if(zoomOut.disabled!==blockedOut)zoomOut.disabled=blockedOut;
  light.update(cam,time);
  for(const f of fleet)for(let car of f.cars)car.userData.detail(cam,f.sign*f.s);
  if(labels){place();$('#trips').hidden=abs(zoom-1)>.001||orbit!==0||pitch!==.90;}renderer.render(scene,cam);
  $('#loading').hidden=true;
 }
 requestAnimationFrame(frame);
}
const cityId=Number(Object.keys(cityScenes).find(id=>location.hash==='#'+cityScenes[id][1]));
if(cityId)cityScene(cityId);
else if(location.hash==='#liberty')tour(5);
else if(location.hash==='#golden-gate')scenery(1);
else if(location.hash==='#grand-canyon')scenery(9);
else overview();
requestAnimationFrame(frame);
