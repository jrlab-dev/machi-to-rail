// 平地の街をUFOで飛ぶ。宇宙で見かけた人だけが読む。街の保存データには触れない。
import * as T from 'three';
import {buildUfo} from './ufo-craft.mjs?v=ufo-1';

const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,S=T.MathUtils.smoothstep;
export const warpTimes={out:.17,move:.42,in:.24};
const low=-6,high=160,hover=2.6,ceiling=130,cruise=36,climb=20;

// 街の部品を囲む範囲。端の景色の裏へ回りこまない広さにする。
export function flightArea(town){
 const points=[...(town.rails||[]),...(town.props||[])].map(o=>o.pose);
 if(!points.length)return {x:0,z:0,half:150};
 const xs=points.map(p=>p[0]),zs=points.map(p=>-p[1]);
 const span=a=>a.reduce(([lo,hi],v)=>[Math.min(lo,v),Math.max(hi,v)],[Infinity,-Infinity]);
 const [x0,x1]=span(xs),[z0,z1]=span(zs);
 return {x:(x0+x1)/2,z:(z0+z1)/2,half:clamp(Math.max(x1-x0,z1-z0)/2+50,130,520)};
}
// 真上から見た高さの表。data は z の小さい方から並ぶ。
export function heightField(data,size,area){
 const cell=2*area.half/size;
 const one=(i,j)=>i<0||j<0||i>=size||j>=size?0:data[j*size+i];
 return {
  at(x,z,reach=0){
   const i=Math.floor((x-area.x+area.half)/cell),j=Math.floor((z-area.z+area.half)/cell),n=Math.ceil(reach/cell);
   let top=-Infinity;
   for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++)top=Math.max(top,one(i+a,j+b));
   return top;
  },
  inside:(x,z,margin=0)=>Math.abs(x-area.x)<=area.half-margin&&Math.abs(z-area.z)<=area.half-margin,
  // 視線が最初にぶつかる場所。空を指した時は null。
  hit(origin,way){
   for(let d=2;d<1400;d+=cell*.5){
    const x=origin.x+way.x*d,y=origin.y+way.y*d,z=origin.z+way.z*d;
    if(y>high&&way.y>=0)return null;
    if(Math.abs(x-area.x)<area.half&&Math.abs(z-area.z)<area.half&&y<=one(Math.floor((x-area.x+area.half)/cell),Math.floor((z-area.z+area.half)/cell)))return {x,y,z};
   }
   return null;
  }};
}
function scan(renderer,scene,area,hidden){
 const size=512,camera=new T.OrthographicCamera(-area.half,area.half,area.half,-area.half,0,high-low);
 camera.position.set(area.x,high,area.z);camera.up.set(0,0,-1);camera.lookAt(area.x,low,area.z);camera.updateMatrixWorld();
 const material=new T.ShaderMaterial({side:T.DoubleSide,
  vertexShader:`varying float h;
  void main(){vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
  #endif
  p=modelMatrix*p;h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`varying float h;
  void main(){float v=clamp((h-(${low.toFixed(1)}))/${(high-low).toFixed(1)},0.,1.)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}`});
 const target=new T.WebGLRenderTarget(size,size),off=[];
 scene.traverse(o=>{
  const skip=hidden.includes(o)||o.isSprite||o.isPoints||o.isLine||
   o.isMesh&&[o.material].flat().every(m=>!m||m.visible===false||m.opacity<.15);
  if(skip&&o.visible){o.visible=false;off.push(o);}
 });
 const old={target:renderer.getRenderTarget(),background:scene.background,fog:scene.fog,shadow:renderer.shadowMap.autoUpdate,
  color:renderer.getClearColor(new T.Color()),alpha:renderer.getClearAlpha(),override:scene.overrideMaterial};
 const raw=new Uint8Array(size*size*4);
 try{
  scene.background=null;scene.fog=null;scene.overrideMaterial=material;renderer.shadowMap.autoUpdate=false;
  renderer.setClearColor(0,1);renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
  renderer.readRenderTargetPixels(target,0,0,size,size,raw);
 }finally{
  scene.background=old.background;scene.fog=old.fog;scene.overrideMaterial=old.override;renderer.shadowMap.autoUpdate=old.shadow;
  renderer.setRenderTarget(old.target);renderer.setClearColor(old.color,old.alpha);
  off.forEach(o=>o.visible=true);target.dispose();material.dispose();
 }
 const data=new Float32Array(size*size);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=((size-1-j)*size+i)*4;
  data[j*size+i]=Math.max(0,low+(raw[k]+raw[k+1]/255)/255*(high-low));
 }
 return heightField(data,size,area);
}

const css=`
#ufo-view{width:106px;min-width:106px;padding:4px!important;border-radius:10px!important;display:flex;flex-direction:column;gap:3px;align-items:center;font-size:11px!important;line-height:1.3}
#camera-scroll #ufo-view{grid-row:1/span 2;height:auto;min-height:0}#camera-scroll #ufo-view[hidden]{display:none}#ufo-view.active{background:#1b5a43;color:#fff}#ufo-view img{width:96px;height:54px;object-fit:cover;border-radius:6px;background:#8fb9c9}
@media(max-width:600px){#ufo-view{width:96px;min-width:96px}#ufo-view img{width:86px;height:49px}}
@media(max-height:450px) and (min-width:601px){#ufo-view{width:88px;min-width:88px;font-size:10px!important}#ufo-view img{width:78px;height:40px}}
#ufo-pad{position:absolute;inset:0;z-index:4;pointer-events:none;user-select:none;-webkit-user-select:none}#ufo-pad[hidden]{display:none}
#ufo-pad button{pointer-events:auto;touch-action:none;-webkit-touch-callout:none;padding:0;border:2px solid #ffffffd9;background:#12384dcc;color:#fff;font-weight:700;box-shadow:0 3px 12px #0003}
#ufo-stick{position:absolute;left:max(18px,env(safe-area-inset-left));bottom:18px;width:112px;height:112px;border-radius:50%!important}
#ufo-stick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#9dfcec;transform:translate(var(--x,0),var(--y,0))}
#ufo-rise,#ufo-sink{position:absolute;right:max(18px,env(safe-area-inset-right));width:58px;height:54px;border-radius:16px!important;font-size:20px}
#ufo-rise{bottom:78px}#ufo-sink{bottom:18px}#ufo-pad button.held{background:#0d7f79}
#ufo-leave{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);min-height:44px;padding:0 16px!important;border-radius:999px!important;background:#c4513b!important;font-size:14px;white-space:nowrap}
body.ufo-riding #toast{bottom:78px;top:auto;max-width:calc(100% - 170px)}body.ufo-riding :is(#zoom-in,#zoom-out,#reset-view,#fit){visibility:hidden}
@media(max-width:620px){body.ufo-riding #toast{bottom:144px!important;left:50%!important;right:auto;transform:translateX(-50%);max-width:88%!important;width:max-content}}
@media(max-height:450px){#ufo-stick{width:92px;height:92px;bottom:8px}#ufo-rise{bottom:58px;height:44px}#ufo-sink{bottom:8px;height:44px}#ufo-leave{bottom:8px;min-height:38px}}`;

export function installUfo(ctx){
 const {scene,camera,canvas,renderer,stage}=ctx;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const enter=document.createElement('button');
 enter.id='ufo-view';enter.type='button';enter.hidden=true;
 enter.innerHTML='<img src="assets/views/ufo.webp" width="160" height="90" alt="" decoding="async"><span>UFOに乗る</span>';
 document.querySelector('#auto-camera').after(enter);
 const pad=document.createElement('div');pad.id='ufo-pad';pad.hidden=true;
 pad.innerHTML='<button type="button" id="ufo-stick" aria-label="UFOを動かす"><i></i></button><button type="button" id="ufo-leave">UFOからおりる</button><button type="button" id="ufo-rise" aria-label="上がる">▲</button><button type="button" id="ufo-sink" aria-label="下がる">▼</button>';
 stage.append(pad);
 const $=id=>pad.querySelector(id),stick=$('#ufo-stick');

 let craft=null,rings=[],field=null,area=null,rescan=0,clock=0,warp=null,beside=null,sound=null;
 const at=new T.Vector3(),speed=new T.Vector3(),eye=new T.Vector3(),focus=new T.Vector3(),way=new T.Vector3(),tmp=new T.Vector3();
 const look={yaw:0,pitch:.3,far:21},push={x:0,z:0},keys=new Set(),held={up:false,down:false},fingers=new Map();
 let stickId=null,tap=null,pinch=0;

 const allowed=()=>ctx.flat()&&!ctx.blocked();
 const trains=()=>{const v=ctx.trains();return v?[v,v.opposite,...(v.returnTrains||[])].filter(t=>t?.body):[];};
 const bodyOf=t=>t.body;
 function heading(out=way){return out.set(Math.sin(look.yaw),0,-Math.cos(look.yaw));}
 function clearInput(){
  push.x=push.z=0;keys.clear();held.up=held.down=false;stickId=null;fingers.clear();tap=null;pinch=0;
  stick.style.setProperty('--x','0px');stick.style.setProperty('--y','0px');
  for(const b of pad.querySelectorAll('.held'))b.classList.remove('held');
 }
 function measure(){field=scan(renderer,scene,area,[...ctx.hide(),craft.root,...rings.map(r=>r.mesh)]);}
 function start(){
  if(craft||!allowed())return;
  ctx.orbit();
  craft=buildUfo();scene.add(craft.root);
  for(let i=0;i<2;i++){
   const mesh=new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color:'#9dfcec',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
   mesh.rotation.x=-Math.PI/2;mesh.visible=false;scene.add(mesh);rings.push({mesh,age:9});
  }
  area=flightArea(ctx.town());measure();rescan=2.5;
  const t=trains()[0],b=t&&bodyOf(t);
  at.set(b?b[0]:area.x,0,b?-b[1]:area.z);
  if(!field.inside(at.x,at.z,20))at.set(area.x,0,area.z);
  // 街の中心を向いて、電車の少し上から始める。
  look.yaw=Math.atan2(area.x-at.x,-(area.z-at.z));look.pitch=.34;look.far=camera.aspect<1?27:21;
  at.y=field.at(at.x,at.z,4)+13;speed.set(0,0,0);warp=beside=null;clock=0;clearInput();
  pad.hidden=false;enter.classList.add('active');document.body.classList.add('ufo-riding');
  ring(0,at);audioOn();
  ctx.say('行きたい場所をタップするとワープ。電車をタップすると、となりを飛ぶよ。');
 }
 function stop(back){
  if(!craft)return;
  craft.dispose();craft=null;rings.forEach(r=>{r.mesh.removeFromParent();r.mesh.geometry.dispose();r.mesh.material.dispose();});rings=[];
  field=null;warp=beside=null;clearInput();pad.hidden=true;enter.classList.remove('active');document.body.classList.remove('ufo-riding');
  sound?.stop();sound=null;
  if(back)ctx.orbit();
 }
 function ring(i,p){const r=rings[i];r.age=0;r.mesh.position.copy(p);r.mesh.visible=true;}
 function jump(x,y,z,train=null){
  if(warp)return;
  const m=8;
  x=clamp(x,area.x-area.half+m,area.x+area.half-m);z=clamp(z,area.z-area.half+m,area.z+area.half-m);
  warp={t:0,from:at.clone(),to:new T.Vector3(x,y,z),train,landed:false};beside=null;speed.set(0,0,0);
  ring(0,at);sound?.warp();
 }
 // 電車の進む向きの横。線路の外側へ、機体の幅だけ離れる。
 function seatBeside(train,side,out=tmp){
  const b=bodyOf(train),a=b[2]||0;
  out.set(b[0]-Math.sin(a)*side*8.5,(b[3]||0)+4.2,-(b[1]+Math.cos(a)*side*8.5));
  out.y=Math.max(out.y,field.at(out.x,out.z,2.6)+1.2);
  return out;
 }
 function pick(e){
  const r=canvas.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
  let best=null,near=Math.max(34,r.width*.045);
  trains().forEach((t,index)=>{
   for(const c of [t,...(t.cars||[])]){
    const b=c.body;if(!b)continue;
    tmp.set(b[0],(b[3]||0)+2,-b[1]).project(camera);
    if(tmp.z>1)continue;
    const d=Math.hypot((tmp.x+1)/2*r.width-px,(1-tmp.y)/2*r.height-py);
    if(d<near){near=d;best=index;}
   }
  });
  if(best!==null){
   const t=trains()[best],b=bodyOf(t),a=b[2]||0;
   const side=((at.x-b[0])*-Math.sin(a)+(-at.z-b[1])*Math.cos(a))<0?-1:1;
   const p=seatBeside(t,side);jump(p.x,p.y,p.z,{index:best,side});return;
  }
  way.set(px/r.width*2-1,1-py/r.height*2,.5).unproject(camera).sub(camera.position).normalize();
  const hit=field.hit(camera.position,way);
  if(hit){jump(hit.x,field.at(clamp(hit.x,area.x-area.half,area.x+area.half),clamp(hit.z,area.z-area.half,area.z+area.half),3.4)+5,hit.z);return;}
  const flat=Math.hypot(way.x,way.z)||1;
  jump(at.x+way.x/flat*90,clamp(at.y+Math.max(0,way.y)*60,hover,ceiling),at.z+way.z/flat*90);
 }
 function audioOn(){
  const a=ctx.audio();
  if(sound||!a)return;
  const {context,output}=a,gain=context.createGain(),hum=context.createOscillator(),slow=context.createOscillator(),depth=context.createGain();
  gain.gain.value=0;hum.type='sine';hum.frequency.value=174;slow.frequency.value=5;depth.gain.value=7;
  slow.connect(depth);depth.connect(hum.frequency);hum.connect(gain);gain.connect(output);hum.start();slow.start();
  sound={
   fly(v){hum.frequency.setTargetAtTime(174+v*4.2,context.currentTime,.08);gain.gain.setTargetAtTime(ctx.audio()?.06+.0016*v:0,context.currentTime,.1);},
   warp(){
    if(!ctx.audio())return;
    const o=context.createOscillator(),g=context.createGain(),t=context.currentTime;
    o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(1180,t+.2);o.frequency.exponentialRampToValueAtTime(520,t+.75);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.24,t+.05);g.gain.exponentialRampToValueAtTime(.0008,t+.8);
    o.connect(g);g.connect(output);o.start(t);o.stop(t+.82);o.onended=()=>{o.disconnect();g.disconnect();};
   },
   stop(){gain.gain.setTargetAtTime(0,context.currentTime,.05);hum.stop(context.currentTime+.3);slow.stop(context.currentTime+.3);hum.onended=()=>{gain.disconnect();depth.disconnect();};}};
 }

 enter.onclick=()=>craft?stop(true):start();
 $('#ufo-leave').onclick=()=>stop(true);
 // ほかの視点を選んだら降りる。操作そのものは元のボタンに任せる。
 document.addEventListener('click',e=>{if(craft&&e.target.closest?.('[data-camera],#auto-camera,#fit'))stop(false);},true);
 const moveStick=e=>{
  const r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.38),z=(e.clientY-r.top-r.height/2)/(r.height*.38),l=Math.max(1,Math.hypot(x,z));
  push.x=x/l;push.z=z/l;stick.style.setProperty('--x',push.x*30+'px');stick.style.setProperty('--y',push.z*30+'px');
 };
 const freeStick=e=>{if(e.pointerId!==stickId)return;stickId=null;push.x=push.z=0;stick.style.setProperty('--x','0px');stick.style.setProperty('--y','0px');};
 stick.addEventListener('pointerdown',e=>{if(stickId!==null)return;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e);});
 stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e);});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(k,freeStick);
 for(const [id,name] of [['#ufo-rise','up'],['#ufo-sink','down']]){
  const b=$(id),set=on=>{held[name]=on;b.classList.toggle('held',on);};
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);set(true);});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,()=>set(false));
 }
 pad.addEventListener('contextmenu',e=>e.preventDefault());
 // 乗っている間だけ、画面の操作を街の視点より先に受けとる。
 const gap=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 const mine=e=>craft&&(e.target===canvas||fingers.has(e.pointerId));
 stage.addEventListener('pointerdown',e=>{
  if(!mine(e))return;
  e.stopPropagation();canvas.focus({preventScroll:true});
  if(e.button)return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{canvas.setPointerCapture(e.pointerId);}catch{}
  tap=fingers.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()}:null;
  if(fingers.size===2)pinch=gap();
 },true);
 stage.addEventListener('pointermove',e=>{
  if(!mine(e))return;
  e.stopPropagation();
  const f=fingers.get(e.pointerId);if(!f)return;
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>9)tap=null;
  const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;
  if(fingers.size===2){const g=gap();zoom(pinch/Math.max(1,g));pinch=g;}
  else if(fingers.size===1&&!tap){look.yaw-=dx*.0052;look.pitch=clamp(look.pitch+dy*.004,-.32,1.35);}
 },true);
 for(const k of ['pointerup','pointercancel'])stage.addEventListener(k,e=>{
  if(!mine(e))return;
  e.stopPropagation();
  const t=tap;fingers.delete(e.pointerId);tap=null;
  if(k==='pointerup'&&t?.id===e.pointerId&&performance.now()-t.at<600)pick(e);
 },true);
 const zoom=f=>{look.far=clamp(look.far*f,11,90);};
 stage.addEventListener('wheel',e=>{if(!craft||e.target!==canvas)return;e.preventDefault();e.stopPropagation();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0018));},{capture:true,passive:false});
 const names={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',arrowleft:'l',d:'r',arrowright:'r',' ':'u',e:'u',q:'d',shift:'d'};
 const key=down=>e=>{
  const k=names[e.key.toLowerCase()];
  if(!craft||!k)return;
  if(!down){keys.delete(k);return;}
  if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)||document.querySelector('dialog[open]')||
   e.key===' '&&e.target?.tagName==='BUTTON')return;
  e.preventDefault();e.stopPropagation();keys.add(k);
 };
 window.addEventListener('keydown',key(true),true);window.addEventListener('keyup',key(false),true);
 window.addEventListener('blur',()=>craft&&clearInput());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&craft)clearInput();});

 function steer(dt){
  const k=(a,b)=>(keys.has(a)?1:0)-(keys.has(b)?1:0);
  let x=clamp(push.x+k('r','l'),-1,1),z=clamp(-push.z+k('f','b'),-1,1);
  const rise=clamp((held.up?1:0)-(held.down?1:0)+k('u','d'),-1,1),l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;
  if(beside){
   if(Math.abs(x)+Math.abs(z)+Math.abs(rise)>.15)beside=null;
   else{
    const t=trains()[beside.index];
    if(!t)beside=null;
    else{
     seatBeside(t,beside.side);speed.copy(tmp).sub(at).divideScalar(Math.max(dt,.001));
     // 電車が消える・折り返す時に飛びつかない。
     if(speed.length()>160){beside=null;speed.set(0,0,0);}
     else{at.x=tmp.x;at.z=tmp.z;at.y+=(tmp.y-at.y)*(1-Math.exp(-dt*7));return;}
    }
   }
  }
  heading();
  const goal=tmp.set((way.x*z-way.z*x)*cruise,rise*climb,(way.z*z+way.x*x)*cruise);
  // 速さはすぐ変わる。急停止と直角の曲がりがUFOの持ち味。
  speed.lerp(goal,1-Math.exp(-dt*13));
  at.addScaledVector(speed,dt);
  const floor=Math.max(field.at(at.x,at.z,3.4),field.at(at.x+speed.x*.22,at.z+speed.z*.22,3.4))+hover;
  if(at.y<floor)at.y+=Math.min(floor-at.y,Math.max((floor-at.y)*(1-Math.exp(-dt*11)),dt*9));
  at.y=Math.min(at.y,ceiling);
  if(!field.inside(at.x,at.z)){
   const x=mix(at.x,area.x,.45),z=mix(at.z,area.z,.45);
   jump(x,Math.max(at.y,field.at(x,z,3.4)+5),z);ctx.say('街の中へワープでもどったよ。');
  }
 }
 function draw(dt){
  const {out,move,in:back}=warpTimes;let size=1,tall=1;
  eye.copy(at);
  if(warp){
   warp.t+=dt;const t=warp.t;
   if(warp.train&&trains()[warp.train.index])warp.to.copy(seatBeside(trains()[warp.train.index],warp.train.side));
   eye.lerpVectors(warp.from,warp.to,S(t,out*.6,out+move));
   if(t<out+move){size=1-S(t,0,out);tall=1+5*S(t,0,out);}
   else{
    if(!warp.landed){warp.landed=true;at.copy(warp.to);ring(1,at);}
    size=S(t,out+move,out+move+back);tall=1+5*(1-size);
   }
   if(t>=out+move+back){at.copy(warp.to);beside=warp.train;warp=null;}
  }
  for(const r of rings){
   if(!r.mesh.visible)continue;
   r.age+=dt;const q=r.age/.7;r.mesh.visible=q<1;r.mesh.scale.setScalar(2+9*S(q,0,1));r.mesh.material.opacity=.75*(1-q);
  }
  const body=craft.root,bob=.16*Math.sin(clock*1.9);
  body.position.copy(warp&&!warp.landed?warp.from:warp?warp.to:at);body.position.y+=bob;
  body.visible=size>.01;body.scale.set(Math.max(.01,size),Math.max(.01,size*tall),Math.max(.01,size));
  heading();
  const ahead=clamp((speed.x*way.x+speed.z*way.z)/cruise,-1,1),across=clamp((speed.z*way.x-speed.x*way.z)/cruise,-1,1),ease=1-Math.exp(-dt*9);
  body.rotation.order='YXZ';body.rotation.y=-look.yaw;
  body.rotation.x+=(-ahead*.3-body.rotation.x)*ease;body.rotation.z+=(-across*.34-body.rotation.z)*ease;
  craft.light(clock);sound?.fly(speed.length());
  // カメラは機体の後ろ上。建物の中へは入れない。
  const c=Math.cos(look.pitch);
  focus.copy(eye);focus.y+=1.6;
  camera.position.set(eye.x-way.x*look.far*c,eye.y+1.6+look.far*Math.sin(look.pitch),eye.z-way.z*look.far*c);
  camera.position.y=Math.max(camera.position.y,field.at(camera.position.x,camera.position.z,1.4)+1.3);
  camera.fov=camera.aspect<1?66:54;camera.near=.5;camera.up.set(0,1,0);camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const label=document.querySelector('#view-name'),text=warp?'UFO　ワープ':beside?'UFO　電車とならんで':'UFO　高さ'+Math.round(Math.max(0,at.y))+'m';
  if(label&&label.textContent!==text)label.textContent=text;
 }
 return {
  get riding(){return !!craft;},
  get state(){return craft?{at:at.toArray(),beside:beside?.index??null,warping:!!warp,area:{...area},floor:field.at(at.x,at.z,3.4)}:null;},
  frame(dt){
   const show=ctx.flat();
   if(enter.hidden===show)enter.hidden=!show;
   enter.disabled=!craft&&ctx.blocked();
   if(!craft)return;
   if(!allowed()||!ctx.watching()){stop(false);return;}
   dt=Math.min(.06,dt);clock+=dt;
   if(rescan>0&&(rescan-=dt)<=0&&!warp)measure();
   if(!sound)audioOn();
   if(!warp)steer(dt);
   draw(dt);
  }};
}
