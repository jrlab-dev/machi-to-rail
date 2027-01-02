// 街にときどき現れるUFO。来ている間だけボタンが出て、乗ると自由に飛べる。
// 宇宙で見かけた人だけが読む。街の保存データには触れない。
import * as T from 'three';
import {buildUfo,prepareUfo} from './ufo-craft.mjs?v=ufo-4';

const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,S=T.MathUtils.smoothstep;
export const warpTimes={out:.17,move:.42,in:.24};
const low=-6,hover=2.6;
// 現れるまでの秒数（最初・次から）と、とどまる秒数。未来島とアメリカは多め。
export const visits={often:{first:[12,22],again:[45,80]},rare:{first:[45,90],again:[180,300]}},stay=17;
export function nextVisit(rate,first,random=Math.random){const [a,b]=visits[rate][first?'first':'again'];return a+(b-a)*random();}
const arriveKey='rail-ufo-arrive';
export function expectUfo(){try{sessionStorage.setItem(arriveKey,'1');}catch{}}

// 街の部品を囲む範囲。端の景色の裏へ回りこまない広さにする。
export function flightArea(town){
 const points=[...(town.rails||[]),...(town.props||[])].map(o=>o.pose);
 if(!points.length)return {x:0,z:0,hx:150,hz:150};
 const span=a=>a.reduce(([lo,hi],v)=>[Math.min(lo,v),Math.max(hi,v)],[Infinity,-Infinity]);
 const [x0,x1]=span(points.map(p=>p[0])),[z0,z1]=span(points.map(p=>-p[1]));
 const half=clamp(Math.max(x1-x0,z1-z0)/2+50,130,520);
 return {x:(x0+x1)/2,z:(z0+z1)/2,hx:half,hz:half};
}
// one(x,z)＝その場所の高さ。表からでも、計算からでも作れる。
export function fieldFrom(one,area,cell,high=160){
 const inside=(x,z,margin=0)=>Math.abs(x-area.x)<=area.hx-margin&&Math.abs(z-area.z)<=area.hz-margin;
 return {inside,one,
  at(x,z,reach=0){
   const n=Math.ceil(reach/cell);let top=-Infinity;
   for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++)top=Math.max(top,one(x+a*cell,z+b*cell));
   return top;
  },
  // 視線が最初にぶつかる場所。空を指した時は null。
  hit(origin,way){
   for(let d=2;d<2600;d+=cell*.5){
    const x=origin.x+way.x*d,y=origin.y+way.y*d,z=origin.z+way.z*d;
    if(y>high&&way.y>=0)return null;
    if(inside(x,z)&&y<=one(x,z))return {x,y,z};
   }
   return null;
  }};
}
// 真上から見た高さの表。data は z の小さい方から並ぶ。
export function heightField(data,nx,nz,area,high){
 const cx=2*area.hx/nx,cz=2*area.hz/nz;
 return fieldFrom((x,z)=>{
  const i=Math.floor((x-area.x+area.hx)/cx),j=Math.floor((z-area.z+area.hz)/cz);
  return i<0||j<0||i>=nx||j>=nz?0:data[j*nx+i];
 },area,Math.max(cx,cz),high);
}
function scan(renderer,scene,area,hidden,high){
 const nx=clamp(Math.ceil(area.hx/.85),64,1024),nz=clamp(Math.ceil(area.hz/.85),64,1024);
 const camera=new T.OrthographicCamera(-area.hx,area.hx,area.hz,-area.hz,0,high-low);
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
 const target=new T.WebGLRenderTarget(nx,nz),off=[];
 scene.traverse(o=>{
  const skip=hidden.includes(o)||o.isSprite||o.isPoints||o.isLine||
   o.isMesh&&[o.material].flat().every(m=>!m||m.visible===false||m.opacity<.15);
  if(skip&&o.visible){o.visible=false;off.push(o);}
 });
 const old={target:renderer.getRenderTarget(),background:scene.background,fog:scene.fog,shadow:renderer.shadowMap.autoUpdate,
  color:renderer.getClearColor(new T.Color()),alpha:renderer.getClearAlpha(),override:scene.overrideMaterial};
 const raw=new Uint8Array(nx*nz*4);
 try{
  scene.background=null;scene.fog=null;scene.overrideMaterial=material;renderer.shadowMap.autoUpdate=false;
  renderer.setClearColor(0,1);renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
  renderer.readRenderTargetPixels(target,0,0,nx,nz,raw);
 }finally{
  scene.background=old.background;scene.fog=old.fog;scene.overrideMaterial=old.override;renderer.shadowMap.autoUpdate=old.shadow;
  renderer.setRenderTarget(old.target);renderer.setClearColor(old.color,old.alpha);
  off.forEach(o=>o.visible=true);target.dispose();material.dispose();
 }
 const data=new Float32Array(nx*nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const k=((nz-1-j)*nx+i)*4;
  data[j*nx+i]=Math.max(0,low+(raw[k]+raw[k+1]/255)/255*(high-low));
 }
 return {data,nx,nz};
}

const css=`
#ufo-call{position:absolute;left:50%;top:22px;transform:translateX(-50%);z-index:5;min-height:48px;padding:0 22px!important;border:2px solid #fff!important;border-radius:999px!important;background:#0d7f79!important;color:#fff!important;font-size:16px!important;font-weight:700;white-space:nowrap;box-shadow:0 4px 16px #0005;cursor:pointer}#ufo-call[hidden]{display:none}
@media(max-width:620px){#ufo-call{top:auto;bottom:112px}}
body>#ufo-call{top:74px;bottom:auto}@media(max-width:620px){body>#ufo-call{top:112px}}
#ufo-veil{position:fixed;inset:0;z-index:2000;display:grid;place-content:center;text-align:center;background:radial-gradient(circle,#1b8f92,#0b3350 70%);color:#fff;font-size:20px;font-weight:700;opacity:0;transition:opacity .45s;pointer-events:none}#ufo-veil.on{opacity:1;pointer-events:auto}
#ufo-pad{position:absolute;inset:0;z-index:4;pointer-events:none;user-select:none;-webkit-user-select:none}#ufo-pad[hidden]{display:none}
#ufo-pad button{pointer-events:auto;touch-action:none;-webkit-touch-callout:none;padding:0;border:2px solid #ffffffd9;background:#12384dcc;color:#fff;font-weight:700;box-shadow:0 3px 12px #0003}
#ufo-stick{position:absolute;left:max(18px,env(safe-area-inset-left));bottom:18px;width:112px;height:112px;border-radius:50%!important}
#ufo-stick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#9dfcec;transform:translate(var(--x,0),var(--y,0))}
#ufo-rise,#ufo-sink{position:absolute;right:max(18px,env(safe-area-inset-right));width:58px;height:54px;border-radius:16px!important;font-size:20px}
#ufo-rise{bottom:78px}#ufo-sink{bottom:18px}#ufo-pad button.held{background:#0d7f79}
#ufo-leave{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);min-height:44px;padding:0 16px!important;border-radius:999px!important;background:#c4513b!important;font-size:14px;white-space:nowrap}
body.ufo-riding #toast{bottom:126px;top:auto;max-width:calc(100% - 170px)}body.ufo-riding :is(#zoom-in,#zoom-out,#reset-view,#fit,#view-tools,#flight-controls,#flight-controls *,#ferry-open){visibility:hidden}
@media(max-width:620px){body.ufo-riding #toast{bottom:144px!important;left:50%!important;right:auto;transform:translateX(-50%);max-width:88%!important;width:max-content}}
#ufo-worlds{position:absolute;left:50%;bottom:72px;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:stretch}#ufo-pad #ufo-worlds button{min-height:42px;padding:0 14px;border-radius:999px;font-size:14px;white-space:nowrap}@media(max-width:620px){#ufo-worlds{left:53%}#ufo-pad #ufo-worlds button{padding:0 11px}}#ufo-pad #ufo-worlds [data-world]{background:#0d7f79}#ufo-worlds [hidden]{display:none}
@media(min-width:621px){#ufo-worlds{flex-direction:row}}
body.ufo-riding>footer{top:calc(68px + env(safe-area-inset-top));bottom:auto;left:10px;right:auto}body.ufo-riding>#hint{bottom:132px}body.ufo-riding>#hint span:empty{display:none}@media(max-width:620px){body.ufo-riding>#hint{bottom:150px}}
@media(max-height:450px){body.ufo-riding>#hint{bottom:96px}#ufo-worlds{bottom:52px}#ufo-stick{width:92px;height:92px;bottom:8px}#ufo-rise{bottom:58px;height:44px}#ufo-sink{bottom:8px;height:44px}#ufo-leave{bottom:8px;min-height:38px}}`;

// 機体に映す景色。今いる場所から周りを1コマ1面ずつ撮り、6面そろったら映りを替える。
function createMirror(renderer,scene){
 // 8ビットで撮る。計算できない点が1つでも混ざると、ぼかした時に機体全体が黒くなるため。
 const film=new T.WebGLCubeRenderTarget(128,{type:T.UnsignedByteType}),rig=new T.CubeCamera(.6,2600,film),maker=new T.PMREMGenerator(renderer);
 // 画面と同じ色の設定で撮る。違う設定だと街じゅうの描画の準備をやり直し、1秒以上止まる端末がある。
 const asScreen=on=>{film.isXRRenderTarget=on;film.texture.colorSpace=on?renderer.outputColorSpace:T.NoColorSpace;};
 renderer.initRenderTarget(film);
 rig.coordinateSystem=renderer.coordinateSystem;rig.updateCoordinateSystem();
 let face=-1,ready=null,crowd=null,turn=0;const last=new T.Vector3(1e9,0,0);
 return {last,
  get busy(){return face>=0;},
  // まだ画面に出ていない物を、数個ずつ先に描いておく。終わったら true。
  warm(p){
   if(!crowd){crowd=[];scene.traverseVisible(o=>{if(o.isMesh||o.isPoints||o.isLine)crowd.push(o);});turn=0;rig.position.copy(p);rig.updateMatrixWorld(true);}
   const some=crowd.slice(turn*24,turn*24+24),rest=crowd.filter(o=>!some.includes(o)&&o.layers.mask);
   if(!some.length){crowd=null;return true;}
   const masks=rest.map(o=>o.layers.mask),target=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate;turn++;
   rest.forEach(o=>o.layers.mask=0);
   try{asScreen(true);renderer.shadowMap.autoUpdate=false;for(let i=0;i<6;i++){renderer.setRenderTarget(film,i);renderer.render(scene,rig.children[i]);}}
   finally{asScreen(false);renderer.setRenderTarget(target);renderer.shadowMap.autoUpdate=shadow;rest.forEach((o,i)=>o.layers.mask=masks[i]);}
   return false;
  },
  begin(p){rig.position.copy(p);rig.updateMatrixWorld(true);last.copy(p);face=0;},
  // hidden：自分の機体や光は写さない。
  step(hidden,done){
   if(face<0)return;
   const off=hidden.filter(o=>o.visible),target=renderer.getRenderTarget(),side=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel(),shadow=renderer.shadowMap.autoUpdate;
   off.forEach(o=>o.visible=false);
   try{asScreen(true);renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(film,face);renderer.clear();renderer.render(scene,rig.children[face]);}
   finally{asScreen(false);renderer.setRenderTarget(target,side,level);renderer.shadowMap.autoUpdate=shadow;off.forEach(o=>o.visible=true);}
   if(++face<6)return;
   face=-1;const old=ready;ready=maker.fromCubemap(film.texture);done(ready.texture);old?.dispose();
  },
  dispose(){ready?.dispose();film.dispose();maker.dispose();}};
}
// 影・光の柱・残像・火花。乗っている間だけ作る。
function createEffects(scene){
 const all=[],add=(geometry,uniforms,fragment,blend,o={})=>{
  const m=new T.Mesh(geometry,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:blend,uniforms,fragmentShader:fragment,
   vertexShader:'varying vec2 q;varying vec3 n,v;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',...o}));
  m.frustumCulled=false;m.visible=false;scene.add(m);all.push(m);return m;
 };
 // 真下の影と、推進器の照り返し。高さが目で分かる。
 const spot=add(new T.PlaneGeometry(1,1),{a:{value:0},night:{value:0}},`uniform float a,night;varying vec2 q;
  void main(){float r=length(q-.5)*2.,shade=smoothstep(1.,.45,r)*.42*(1.-night*.6),lit=pow(max(0.,1.-r*1.25),1.7)*mix(.5,.95,night);
   float k=max(shade,lit);gl_FragColor=vec4(mix(vec3(.02,.05,.07),vec3(.42,1.,.9),lit/max(k,.001)),k*a);}`,T.NormalBlending,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 spot.rotation.x=-Math.PI/2;
 const pillars=[0,1].map(()=>{const m=add(new T.CylinderGeometry(1,1,1,32,1,true),{a:{value:0}},`uniform float a;varying vec2 q;varying vec3 n,v;
  void main(){float s=pow(abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(mix(vec3(.2,.8,.76),vec3(.55,1.,.93),s),s*a*pow(1.-q.y,2.2)*smoothstep(0.,.04,q.y));}`,T.AdditiveBlending);m.age=9;return m;});
 const streak=add(new T.CylinderGeometry(1,1,1,12,1,true),{a:{value:0}},`uniform float a;varying vec2 q;varying vec3 n,v;
  void main(){float s=pow(abs(dot(normalize(n),normalize(v))),1.5);gl_FragColor=vec4(mix(vec3(.3,.95,.88),vec3(1.),s),s*a*(.25+.75*q.y));}`,T.AdditiveBlending);streak.age=9;
 const n=42,data=new Float32Array(n*3),geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(data,3));
 const sparks=new T.Points(geometry,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{a:{value:0}},
  vertexShader:'varying float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);k=fract(position.x*7.3+position.z*3.1);gl_Position=projectionMatrix*p;gl_PointSize=clamp(420./max(1.,-p.z),2.,26.);}',
  fragmentShader:'uniform float a;varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(.45,1.,.9),vec3(1.,.85,.45),step(.6,k)),pow(max(0.,1.-d),2.)*a);}'}));
 sparks.age=9;sparks.frustumCulled=false;sparks.visible=false;scene.add(sparks);all.push(sparks);
 const fly=Array.from({length:n},(_,i)=>{const a=i*2.39996,y=(i%7)/7;return [Math.cos(a)*(6+i%5*2.2),2+y*7,Math.sin(a)*(6+i%5*2.2)];});
 const way=new T.Vector3(),up=new T.Vector3(0,1,0);
 return {all,
  shadow(x,y,z,height,size,night){
   const a=clamp(1-height/70,0,1);spot.visible=a>.02;if(!spot.visible)return;
   spot.position.set(x,y+.18,z);spot.scale.setScalar(size*(8.4+height*.07));spot.material.uniforms.a.value=a*a;spot.material.uniforms.night.value=night;
  },
  pillar(i,p){const m=pillars[i];m.age=0;m.position.set(p.x,p.y+19,p.z);m.visible=true;},
  streak(a,b){const l=way.subVectors(b,a).length();if(l<4)return;streak.age=0;streak.visible=true;streak.position.addVectors(a,b).multiplyScalar(.5);streak.quaternion.setFromUnitVectors(up,way.normalize());streak.scale.set(.5,l,.5);},
  burst(p){sparks.age=0;sparks.visible=true;sparks.position.copy(p);},
  tick(dt){
   for(const m of pillars)if(m.visible){m.age+=dt;const q=m.age/.62;m.visible=q<1;m.scale.set(2.6*(1-q)+.1,40,2.6*(1-q)+.1);m.material.uniforms.a.value=(1-q)*.42;}
   if(streak.visible){streak.age+=dt;const q=(streak.age-.12)/.6;streak.visible=q<1;streak.material.uniforms.a.value=q<0?0:(1-q)**2*.8;streak.scale.x=streak.scale.z=.55*(1-Math.max(0,q))+.03;}
   if(sparks.visible){sparks.age+=dt;const t=sparks.age,q=t/.95;sparks.visible=q<1;fly.forEach((v,i)=>{const k=(1-Math.exp(-t*3.2))/3.2;data[i*3]=v[0]*k;data[i*3+1]=v[1]*k-3.2*t*t;data[i*3+2]=v[2]*k;});geometry.attributes.position.needsUpdate=true;sparks.material.uniforms.a.value=(1-q)*.95;}
  },
  dispose(){for(const m of all){m.removeFromParent();m.geometry.dispose();m.material.dispose();}}};
}

export function installUfo(ctx){
 const {scene,camera,canvas,renderer,stage}=ctx;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const call=document.createElement('button');
 call.id='ufo-call';call.type='button';call.hidden=true;call.textContent='UFOに乗る';stage.append(call);
 const pad=document.createElement('div');pad.id='ufo-pad';pad.hidden=true;
 pad.innerHTML='<button type="button" id="ufo-stick" aria-label="UFOを動かす"><i></i></button><div id="ufo-worlds"><button type="button" id="ufo-far" aria-expanded="false">べつのマップへ</button></div><button type="button" id="ufo-leave">UFOからおりる</button><button type="button" id="ufo-rise" aria-label="上がる">▲</button><button type="button" id="ufo-sink" aria-label="下がる">▼</button>';
 stage.append(pad);
 const $=id=>pad.querySelector(id),stick=$('#ufo-stick');

 let craft=null,fx=null,mirror=null,shutter=0,rings=[],field=null,area=null,clock=0,warp=null,beside=null,sound=null;
 let guest=null,wait=0,here=null,sample=null,settle=[],intro=null,leaping=false,landing=false;
 try{landing=sessionStorage.getItem(arriveKey)==='1';sessionStorage.removeItem(arriveKey);}catch{}
 let high=160,ceiling=130,cruise=36,climb=20,size=1;
 const at=new T.Vector3(),speed=new T.Vector3(),eye=new T.Vector3(),focus=new T.Vector3(),way=new T.Vector3(),tmp=new T.Vector3();
 const look={yaw:0,pitch:.3,far:21},push={x:0,z:0},keys=new Set(),held={up:false,down:false},fingers=new Map();
 let stickId=null,tap=null,pinch=0;

 // 機体は1つを使い回す。来る前に少しずつ作り、描画の準備が終わるまで姿を見せない。
 let spare=null,prep=0,warmed=false;
 function ready(){
  if(prep===0){if(prepareUfo(6))prep=1;}
  else if(prep===1){spare=buildUfo();prep=2;const go=()=>{if(prep===2)prep=3;};(renderer.compileAsync?renderer.compileAsync(spare.root,camera,scene):Promise.resolve()).then(go,go);}
  else if(prep>=3&&prep<3+spare.textures.length){renderer.initTexture(spare.textures[prep-3]);prep++;}
  else if(!warmed){mirror||=createMirror(renderer,scene);warmed=mirror.warm(camera.position);}
  else return true;
  return false;
 }
 const night=()=>ctx.dark?.()||0;
 // 遠くまで動いた時、ワープした時、ときどき撮り直す。
 const unseen=()=>[...(craft?[craft.root]:[]),...(guest?[guest.craft.root]:[]),...rings.map(r=>r.mesh),...(fx?.all||[])];
 function film(body,where,far,pace){
  mirror||=createMirror(renderer,scene);
  if(!mirror.busy){if((mirror.last.distanceTo(where)>far||mirror.dark!==night())&&!warp){mirror.dark=night();mirror.begin(where);}return;}
  if(++shutter%pace===0)mirror.step(unseen(),texture=>body.reflect(texture));
 }
 const allowed=()=>!!ctx.place()&&!ctx.blocked();
 const trains=()=>{const v=ctx.trains();return v?[v,v.opposite,...(v.returnTrains||[])].filter(t=>t?.body):[];};
 const bodyOf=t=>t.body;
 function heading(out=way){return out.set(Math.sin(look.yaw),0,-Math.cos(look.yaw));}
 function clearInput(){
  push.x=push.z=0;keys.clear();held.up=held.down=false;stickId=null;fingers.clear();tap=null;pinch=0;
  stick.style.setProperty('--x','0px');stick.style.setProperty('--y','0px');
  for(const b of pad.querySelectorAll('.held'))b.classList.remove('held');
 }
 // 一度目の結果はすぐ使う。二度目と低い方を合わせ、通りすがりの飛行機を建物と間違えない。
 function measure(fresh){
  if(ctx.height){field=fieldFrom(ctx.height,area,3,high);return;}
  const now=scan(renderer,scene,area,[...ctx.hide(),...(craft?[craft.root]:[]),...(guest?[guest.craft.root]:[]),...rings.map(r=>r.mesh),...(fx?.all||[])],high);
  if(sample&&!fresh)for(let i=0;i<now.data.length;i++)now.data[i]=Math.min(now.data[i],sample.data[i]);
  sample=now;field=heightField(now.data,now.nx,now.nz,area,high);
 }
 function survey(){
  const o=ctx.place();
  area=o.area||flightArea(ctx.town());high=o.high||160;ceiling=o.ceiling||130;cruise=o.cruise||36;climb=cruise*.55;size=o.size||1;
  sample=null;measure(true);
 }
 // ほかのマップの用意は、行き先を開いた時に始める。
 const far=$('#ufo-far');
 function unfold(open){
  far.setAttribute('aria-expanded',String(open));
  for(const b of pad.querySelectorAll('[data-world]'))b.remove();
  if(!open||!craft)return;
  for(const w of ctx.worlds()){
   w.prepare?.();
   const b=document.createElement('button');b.type='button';b.dataset.world=w.id;b.textContent=w.title+'へワープ';
   b.onclick=()=>leap(w);far.before(b);
  }
 }
 far.onclick=()=>unfold(far.getAttribute('aria-expanded')!=='true');
 async function leap(world){
  if(leaping||!craft||warp)return;
  leaping=true;unfold(false);ring(0,at);fx.pillar(0,at);sound?.warp();
  const veil=document.createElement('div');veil.id='ufo-veil';veil.setAttribute('role','status');veil.textContent=world.title+'へ ワープ中';
  document.body.append(veil);requestAnimationFrame(()=>veil.classList.add('on'));
  await new Promise(done=>setTimeout(done,620));
  stop(false);
  let ok=false;
  try{ok=await world.go();}catch{}
  // 別のページへ移る時は、移るまで幕を下ろしたままにする。
  if(ok==='leaving'){setTimeout(()=>{veil.remove();leaping=false;},15000);return;}
  if(ok)landing=true;else{ctx.rest();ctx.say('いまはワープできませんでした。もう一度ためしてね。');}
  await new Promise(done=>setTimeout(done,500));
  veil.classList.remove('on');setTimeout(()=>veil.remove(),500);leaping=false;
 }
 // ときどき来るUFO。カメラの前に浮かび、何度か位置を変えて帰る。
 function leaveGuest(){guest?.craft.root.removeFromParent();guest=null;if(!craft){mirror?.dispose();mirror=null;spare?.reflect(null);}call.hidden=true;wait=nextVisit(here?.rate||'rare',false);}
 const guestAt=new T.Vector3(),tip=new T.Quaternion(),lean=new T.Euler();
 function watchSky(dt){
  const place=ctx.place();
  if(place?.id!==here?.id){if(guest)leaveGuest();here=place;warmed=false;wait=place?nextVisit(place.rate,true):0;}
  if(!place||leaping)return;
  const open=ctx.sight()&&!ctx.blocked();
  if(landing){if(open){landing=false;start(true);}return;}
  if(!guest){
   if(!open||document.hidden||(wait-=dt)>0){if(open&&wait<12&&!document.hidden)ready();return;}
   if(!ready())return;
   guest={craft:spare,t:0,from:[1.5,.5],to:camera.aspect<1?[.2,.1]:[.3,.3],moved:0,read:0};scene.add(guest.craft.root);blip();
  }
  if(!open){leaveGuest();return;}
  const g=guest;g.t+=dt;
  if(g.t>=stay){leaveGuest();return;}
  if(g.t>g.moved+3.4&&g.t<stay-2){g.from=g.to;g.to=[(Math.random()-.5)*1.1,Math.random()*(camera.aspect<1?.2:.42)];g.moved=g.t;}
  if(!g.read&&g.t>1.2){g.read=1;survey();}
  const move=S(g.t-g.moved,0,g.moved?.34:.6),away=S(g.t,stay-.9,stay)**2;
  const x=mix(g.from[0],g.to[0],move),y=mix(g.from[1],g.to[1],move)+.018*Math.sin(g.t*2.2)+away*.9;
  const depth=Math.max(14,camera.near*3),half=depth*Math.tan(camera.fov*Math.PI/360),wide=half*camera.aspect;
  const body=g.craft.root;
  body.position.copy(guestAt.set(x*wide,y*half,-depth).applyQuaternion(camera.quaternion).add(camera.position));
  body.quaternion.copy(camera.quaternion).multiply(tip.setFromEuler(lean.set(.3,0,(g.from[0]-g.to[0])*.55*Math.sin(Math.PI*move))));
  body.scale.setScalar(Math.max(.001,(1-.96*away)*Math.min(half,wide*1.55)*.078));
  if(g.t>.15)film(g.craft,body.position,camera.near>5?1e7:12,1);
  g.craft.light(g.t,{greet:true,speed:Math.sin(Math.PI*move),dark:night(),dt});g.x=x;g.y=y;
  const show=g.t>.5&&g.t<stay-.9;if(call.hidden===show)call.hidden=!show;
 }
 function blip(){const a=ctx.audio();if(a)tone(a,.13);}
 function start(arrived=false){
  if(craft||!allowed())return;
  const seen=camera.position.clone(),turned=camera.quaternion.clone();
  if(!field||!guest?.read)survey();
  leaveGuest();
  ctx.ride();
  if(!spare){spare=buildUfo();prep=3;}craft=spare;scene.add(craft.root);
  for(let i=0;i<2;i++){
   const mesh=new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color:'#9dfcec',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
   mesh.rotation.x=-Math.PI/2;mesh.visible=false;scene.add(mesh);rings.push({mesh,age:9});
  }
  fx=createEffects(scene);
  settle=ctx.height?[]:[.4,3];
  // 今見ている場所の近くから飛びはじめる。遠くから見ていた時は電車のそばへ。
  const t=trains()[0],b=t&&bodyOf(t),far=!field.inside(seen.x,seen.z,20)||seen.y>ceiling;
  if(!arrived&&!far){way.set(0,0,-1).applyQuaternion(turned);at.copy(seen).addScaledVector(way.setY(0).normalize(),24);}
  else at.set(b?b[0]:area.x,0,b?-b[1]:area.z);
  if(!field.inside(at.x,at.z,20))at.set(area.x,0,area.z);
  if(!arrived&&!far){way.set(0,0,-1).applyQuaternion(turned);look.yaw=Math.atan2(way.x,-way.z);}
  else look.yaw=Math.atan2(area.x-at.x,-(area.z-at.z));
  look.pitch=.34;look.far=(camera.aspect<1?21:15.5)*(cruise>40?1.25:1);
  at.y=field.at(at.x,at.z,4)+13;speed.set(0,0,0);warp=beside=null;clock=0;clearInput();
  intro=!arrived&&seen.distanceTo(at)<400?{t:0,seen,turned}:null;
  pad.hidden=false;unfold(false);document.body.classList.add('ufo-riding');
  ring(0,at);if(arrived){fx.pillar(1,at);fx.burst(at);}audioOn();
  ctx.say('タップした場所へワープ。電車なら、となりを飛ぶよ。');
 }
 function stop(back){
  if(!craft)return;
  craft.root.removeFromParent();craft=null;mirror?.dispose();mirror=null;spare.reflect(null);fx.dispose();fx=null;rings.forEach(r=>{r.mesh.removeFromParent();r.mesh.geometry.dispose();r.mesh.material.dispose();});rings=[];
  field=null;warp=beside=intro=null;settle=[];clearInput();pad.hidden=true;wait=nextVisit(here?.rate||'rare',false);document.body.classList.remove('ufo-riding');
  sound?.stop();sound=null;
  if(back)ctx.rest();
 }
 function ring(i,p){const r=rings[i];r.age=0;r.mesh.position.copy(p);r.mesh.visible=true;}
 function jump(x,y,z,train=null){
  if(warp)return;
  const m=8;
  x=clamp(x,area.x-area.hx+m,area.x+area.hx-m);z=clamp(z,area.z-area.hz+m,area.z+area.hz-m);
  warp={t:0,from:at.clone(),to:new T.Vector3(x,y,z),train,landed:false};beside=null;speed.set(0,0,0);
  ring(0,at);fx.pillar(0,at);sound?.warp();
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
  if(hit){jump(hit.x,field.at(clamp(hit.x,area.x-area.hx,area.x+area.hx),clamp(hit.z,area.z-area.hz,area.z+area.hz),3.4)+5,hit.z);return;}
  const flat=Math.hypot(way.x,way.z)||1;
  jump(at.x+way.x/flat*90,clamp(at.y+Math.max(0,way.y)*60,hover,ceiling),at.z+way.z/flat*90);
 }
 function tone({context,output},level){
  const o=context.createOscillator(),g=context.createGain(),t=context.currentTime;
  o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(1180,t+.2);o.frequency.exponentialRampToValueAtTime(520,t+.75);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.05);g.gain.exponentialRampToValueAtTime(.0008,t+.8);
  o.connect(g);g.connect(output);o.start(t);o.stop(t+.82);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 function audioOn(){
  const a=ctx.audio();
  if(sound||!a)return;
  const {context,output}=a,gain=context.createGain(),hum=context.createOscillator(),slow=context.createOscillator(),depth=context.createGain();
  gain.gain.value=0;hum.type='sine';hum.frequency.value=174;slow.frequency.value=5;depth.gain.value=7;
  slow.connect(depth);depth.connect(hum.frequency);hum.connect(gain);gain.connect(output);hum.start();slow.start();
  sound={
   fly(v){hum.frequency.setTargetAtTime(174+v*4.2,context.currentTime,.08);gain.gain.setTargetAtTime(ctx.audio()?.06+.0016*v:0,context.currentTime,.1);},
   warp(){if(ctx.audio())tone(a,.24);},
   stop(){gain.gain.setTargetAtTime(0,context.currentTime,.05);hum.stop(context.currentTime+.3);slow.stop(context.currentTime+.3);hum.onended=()=>{gain.disconnect();depth.disconnect();};}};
 }

 call.onclick=()=>start();
 $('#ufo-leave').onclick=()=>stop(true);
 // ほかの視点を選んだら降りる。操作そのものは元のボタンに任せる。
 document.addEventListener('click',e=>{if(craft&&!leaping&&e.target.closest?.('[data-camera],#auto-camera,#fit'))stop(false);},true);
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
  // 来ているUFOそのものをタップしても乗れる。
  if(!craft&&guest&&!call.hidden&&e.target===canvas&&!e.button){
   const r=canvas.getBoundingClientRect(),x=r.left+(guest.x+1)/2*r.width,y=r.top+(1-guest.y)/2*r.height;
   if(Math.hypot(e.clientX-x,e.clientY-y)<Math.max(44,Math.min(r.width,r.height)*.1)){e.stopPropagation();e.preventDefault();start();return;}
  }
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
 const zoom=f=>{look.far=clamp(look.far*f,8,90);};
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
     else{at.x=tmp.x;at.z=tmp.z;at.y+=(tmp.y-at.y)*(1-Math.exp(-dt*(tmp.y>at.y?16:7)));at.y=Math.max(at.y,field.at(at.x,at.z)+1);return;}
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
  const {out,move,in:back}=warpTimes;let full=1,tall=1;
  eye.copy(at);
  if(warp){
   warp.t+=dt;const t=warp.t;
   if(warp.train&&trains()[warp.train.index])warp.to.copy(seatBeside(trains()[warp.train.index],warp.train.side));
   eye.lerpVectors(warp.from,warp.to,S(t,out*.6,out+move));
   if(t<out+move){full=1-S(t,0,out);tall=1+5*S(t,0,out);}
   else{
    if(!warp.landed){warp.landed=true;at.copy(warp.to);ring(1,at);fx.pillar(1,at);fx.streak(warp.from,at);fx.burst(at);}
    full=S(t,out+move,out+move+back);tall=1+5*(1-full);
   }
   if(t>=out+move+back){at.copy(warp.to);beside=warp.train;warp=null;}
  }
  for(const r of rings){
   if(!r.mesh.visible)continue;
   r.age+=dt;const q=r.age/.7;r.mesh.visible=q<1;r.mesh.scale.setScalar(2+9*S(q,0,1));r.mesh.material.opacity=.75*(1-q);
  }
  const body=craft.root,bob=.16*Math.sin(clock*1.9);
  body.position.copy(warp&&!warp.landed?warp.from:warp?warp.to:at);body.position.y+=bob;
  if(leaping){full*=.01;}
  body.visible=full>.02;body.scale.set(full*size,full*size*tall,full*size).clampScalar(.01,99);
  heading();
  const ahead=clamp((speed.x*way.x+speed.z*way.z)/cruise,-1,1),across=clamp((speed.z*way.x-speed.x*way.z)/cruise,-1,1),ease=1-Math.exp(-dt*9);
  body.rotation.order='YXZ';body.rotation.y=-look.yaw;
  body.rotation.x+=(-ahead*.3-body.rotation.x)*ease;body.rotation.z+=(-across*.34-body.rotation.z)*ease;
  if(!warp&&!leaping)film(craft,at,26,camera.aspect<1?2:1);
  craft.light(clock,{speed:speed.length()/cruise,dark:night(),dt});
  const under=field.at(body.position.x,body.position.z);
  if(body.visible)fx.shadow(body.position.x,under,body.position.z,body.position.y-under,size*full,night());else fx.shadow(0,0,0,99,1,0);
  fx.tick(dt);sound?.fly(speed.length());
  // カメラは機体の後ろ上。建物の中へは入れない。
  const c=Math.cos(look.pitch);
  focus.copy(eye);focus.y+=1.6;
  camera.position.set(eye.x-way.x*look.far*c,eye.y+1.6+look.far*Math.sin(look.pitch),eye.z-way.z*look.far*c);
  camera.position.y=Math.max(camera.position.y,field.at(camera.position.x,camera.position.z,1.4)+1.3);
  camera.fov=camera.aspect<1?66:54;camera.near=.5;camera.up.set(0,1,0);camera.lookAt(focus);
  if(intro){
   intro.t+=dt;const q=S(intro.t,0,.8);
   camera.position.lerpVectors(intro.seen,tmp.copy(camera.position),q);camera.quaternion.slerpQuaternions(intro.turned,tip.copy(camera.quaternion),q);
   if(q>=1)intro=null;
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const text=warp?'UFO　ワープ':beside?'UFO　電車とならんで':'UFO　高さ'+Math.round(Math.max(0,at.y))+'m';
  ctx.label(text);
 }
 return {
  get riding(){return !!craft;},
  get state(){return craft?{at:at.toArray(),beside:beside?.index??null,warping:!!warp,yaw:look.yaw,area:{...area},floor:field.at(at.x,at.z,3.4),under:field.at(at.x,at.z)}:null;},
  get guest(){return guest&&{t:guest.t,x:guest.x,y:guest.y};},
  // 検査用：次の登場までの秒数。
  get wait(){return wait;},set wait(v){wait=v;},
  frame(dt){
   dt=Math.min(.06,dt);
   if(!craft){watchSky(dt);return;}
   if(!leaping&&(!allowed()||!ctx.watching())){stop(false);return;}
   clock+=dt;
   if(settle.length&&clock>settle[0]&&!warp){settle.shift();measure(settle.length===1);}
   if(!sound)audioOn();
   if(!warp&&!leaping)steer(dt);
   draw(dt);
  }};
}
