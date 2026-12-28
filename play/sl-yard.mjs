import {speakerOutput,routeMedia} from './speaker-output.mjs';
import {yardShot} from './sl-cinema.mjs?v=cinema1';
import * as T from 'three';
import {createExpress,dimensions} from './night-steam.mjs?v=coal1';
import {prepareSteamMotion,animateSteamMotion} from './steam-motion.mjs';
import {angles,pose,times,doorLift,nextStage,rotating,ALIGN} from './sl-route.mjs?v=align3';
const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.2,400);
const renderer=new T.WebGLRenderer({canvas,antialias:true});

scene.background=new T.Color(0xecf3fa);scene.fog=new T.Fog(0xe3e7ee,57,179);
const sun=new T.DirectionalLight(0xfff5e9,1.57);sun.position.set(-42,59,29);
scene.add(sun,new T.HemisphereLight(0xeef3ff,0x938885,.76));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
sun.castShadow=true;sun.shadow.radius=3.3;
Object.assign(sun.shadow.camera,{left:-48,right:48,top:45,bottom:-45,near:1,far:155});
sun.shadow.camera.updateProjectionMatrix();
const resolution=innerWidth<700?1024:2048;
sun.shadow.mapSize.set(resolution,resolution);sun.shadow.normalBias=.045;sun.shadow.bias=-.00032;
// 撮影素材は Poly Haven (CC0) の Overcast Industrial Courtyard、Gravel Floor 02、Dirty Concrete。
// 小さな環境画像はHTMLで先読み。失敗しても既存の空と照明で運転できる。
const loader=new T.ImageLoader();
function loadSurface(name,apply){
 loader.load('assets/sl-yard/'+name+'-1.webp',image=>{apply(image);refresh()},undefined,()=>{})
}
loadSurface('light',image=>{
 const sky=new T.Texture(image);
 sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace;
 sky.needsUpdate=true;
 scene.environment=sky;scene.environmentIntensity=.82;
 scene.environmentRotation.y=1.48
});
const trainPose=new T.Vector4(-29,0,1,0);
// ワールド座標で扇形庫の奥行きと橋下の陰を計算。機関車直下の接地影は移動・回転に追従。
function finish(mat,type){
 if(!mat.isMeshStandardMaterial||mat.userData.yard)return;
 mat.userData.yard=true;
 mat.customProgramCacheKey=()=> 'yard-'+type;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.yardPose={value:trainPose};
  shader.uniforms.weather={value:stains};
  shader.vertexShader='varying vec3 yardPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 yp=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    yp=instanceMatrix*yp;
   #endif
   yardPoint=(modelMatrix*yp).xyz;
   #include <project_vertex>`);
  shader.fragmentShader='varying vec3 yardPoint; uniform vec4 yardPose; uniform sampler2D weather;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p=yardPoint;
   float r=length(p.xz);
   float shed=smoothstep(20.55,24.2,r)*(1.-smoothstep(42.,45.,r))*smoothstep(.127,.158,p.x/max(.01,r))*(1.-smoothstep(5.2,7.55,p.y));
   float light=1.-.92*shed;
   ${type==='engine'?`
    // 曇天が缶胴に映る帯と、台枠の下にたまる陰。
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    float highlight=smoothstep(.17,.96,wn.y);
    vec3 localPoint=vec3(dot(p.xz-yardPose.xy,yardPose.zw),p.y,dot(p.xz-yardPose.xy,vec2(-yardPose.w,yardPose.z)));
    if(abs(localPoint.z)>2.1||abs(localPoint.x)>11.)localPoint=p;
    float soot=texture2D(weather,localPoint.xy*.19+localPoint.z*vec2(.06,.17)).g;
    highlight*=.64+1.19*soot;
    light*=.79+soot*.63;
    float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
    outgoingLight=outgoingLight*vec3(.82,.79,.76)+vec3(.074,.086,.114)*highlight*highlight+vec3(.055)*edge;
    light*=.31+.69*smoothstep(.04,1.49,p.y);
   `:`
    vec2 surface=p.xz+vec2(.47,1.)*p.y;
    float wear=texture2D(weather,surface*.106).g;
    if(p.y>.1&&r>19.)wear=mix(wear,texture2D(weather,vec2((p.x+p.z)*.47,p.y*.12)).g,.46);
    float grime=texture2D(weather,surface*.36).g;
    light*=clamp(.67+wear*1.28,.68,1.36);
    vec2 shop=max(abs(p.xz-vec2(-9.,-35.))-vec2(12.,13.),vec2(0.));
    light*=1.-.79*(1.-smoothstep(0.,3.8,length(shop)))*(1.-smoothstep(-.24,1.8,p.y));
    light*=1.-.66*(1.-smoothstep(0.,.63,abs(p.z+21.86)))*(1.-smoothstep(.0,.67,abs(p.y-5.71)));
    light*=1.-.46*(1.-smoothstep(0.,1.8,abs(r-21.1)))*(1.-smoothstep(-.17,1.76,p.y))*step(.14,p.x/max(.1,r));
    light*=mix(.5,1.,smoothstep(-1.84,.05,p.y));
    if(p.y<.08){
     vec2 off=p.xz-yardPose.xy;
     vec2 d=abs(vec2(dot(off,yardPose.zw),dot(off,vec2(-yardPose.w,yardPose.z))));
     light*=1.-.9*(1.-smoothstep(9.,11.4,d.x))*(1.-smoothstep(.46,2.23,d.y));
     // 各線の中心からの距離。非線路部分には道床の汚れを付けない。
     float a=atan(p.z,abs(p.x)+.01);
     float track=floor(a/.22+.5);
     float side=abs(sin(a-track*.22))*r;
     float along=r*cos(a-track*.22);
     if(r>12.54 && abs(track)<(p.x>0.?6.5:3.5) && along<43.){
      float soot=1.-smoothstep(.95,1.97,side+grime*.52-wear*.46);
      if(p.y<-.17){
       light*=mix(1.,clamp(.18+wear*.84+grime*.39,.17,.89),soot);
       light*=clamp(.15+grime*2.4,.3,1.53);
       outgoingLight*=mix(vec3(1.),vec3(.98,.89,.86),soot);
       float oil=(1.-smoothstep(.04,.31,abs(side-.36)+grime*.13))*smoothstep(.12,.31,wear+grime*.24);
       outgoingLight+=vec3(.52,.425,.301)*oil;
      }
      if(p.x<0.&&track==3.)light*=1.-.96*(1.-smoothstep(.72,2.37,side))*(1.-smoothstep(9.2,11.5,abs(along-30.4)));
     }
     light*=1.-.36*(1.-smoothstep(.0,1.3,abs(r-20.9)))*step(.14,p.x/max(.01,r));
    }
   `}
   outgoingLight*=light;
   #include <opaque_fragment>`);
 }
}

// 深度から接地陰を求める。左右の深度差の小さい側を採用し、輪郭に沿った黒い縁を抑える。
function yardLens(){
 const size=new T.Vector2(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
 const frame=new T.WebGLRenderTarget(1,1,{depthTexture:depth,samples:Math.min(4,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace});
 const lens=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,
  uniforms:{picture:{value:frame.texture},depthMap:{value:depth},pixel:{value:new T.Vector2()},lensScale:{value:new T.Vector2()},clip:{value:new T.Vector2(cam.near,cam.far)}},
  vertexShader:`varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
  varying vec2 vUv;
  uniform sampler2D picture,depthMap;
  uniform vec2 pixel,lensScale,clip;
  float distanceAt(vec2 uv){
   float z=texture2D(depthMap,uv).r;
   return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
  }
  vec3 pointAt(vec2 uv){float z=distanceAt(uv);return vec3((uv-.5)*lensScale*z,-z);}
  vec3 tangentAt(vec3 p,vec2 delta){
   vec3 a=pointAt(vUv+delta)-p,b=p-pointAt(vUv-delta);
   return abs(a.z)<abs(b.z)?a:b;
  }
  float occlusion(vec3 p,float scale){
   vec3 dx=tangentAt(p,vec2(pixel.x,0.)),dy=tangentAt(p,vec2(0.,pixel.y));
   vec3 n=normalize(cross(dx,dy));
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   vec2 ray=vec2(cos(noise*6.28),sin(noise*6.28));
   float sum=0.;
   for(int i=0;i<12;i++){
    float u=(float(i)+.5)/12.;
    vec2 stepUV=ray*pixel*max(1.5,scale*(.025+u*u));
    vec3 diff=pointAt(vUv+stepUV)-p;
    float d=length(diff);
    sum+=max(0.,dot(n,diff)/max(.001,d)-.08)*(1.-smoothstep(.12,1.15,d));
    ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
   }
   return exp(-.285*sum);
  }
  void main(){
   vec3 p=pointAt(vUv);
   // 合焦面を機関車と転車台に置き、遠方の窓の細い縞をならす。
   float spread=.27+.7*smoothstep(48.,107.,-p.z);
   vec2 h=pixel*spread;
   vec3 rgb=texture2D(picture,vUv).rgb*.4;
   rgb+=.15*(texture2D(picture,vUv+h).rgb+texture2D(picture,vUv-h).rgb
      +texture2D(picture,vUv+vec2(h.x,-h.y)).rgb+texture2D(picture,vUv+vec2(-h.x,h.y)).rgb);
   if(p.z> -115.){
    float ao=occlusion(p,min(46.,.83/(-p.z*pixel.y*lensScale.y)));
    rgb*=mix(vec3(.18,.21,.25),vec3(1.),ao);
   }
   // 白壁を明るく保ちつつ暗い鋼板の階調を残す。
   float luma=dot(rgb,vec3(.2126,.7152,.0722));
   rgb*=mix(1.07,1.34,smoothstep(.015,.55,luma));
   rgb=rgb/(1.+.28*max(vec3(0.),rgb-.61));
   vec2 rim=vUv-.5;
   rgb*=1.-.27*dot(rim,rim);
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   gl_FragColor.rgb+=(grain-.5)*.012;
  }`
 });
 const screen=new T.Scene();screen.add(new T.Mesh(new T.PlaneGeometry(2,2),lens));
 let direct=false;
 return ()=>{
  if(direct){renderer.render(scene,cam);return}
  renderer.getDrawingBufferSize(size);
  if(!size.x||!size.y)return;
  if(size.x!==frame.width||size.y!==frame.height){
   frame.setSize(size.x,size.y);
   lens.uniforms.pixel.value.set(1/size.x,1/size.y);
   renderer.setRenderTarget(frame);
   const gl=renderer.getContext();
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
    renderer.setRenderTarget(null);direct=true;frame.dispose();renderer.render(scene,cam);return
   }
  }
  lens.uniforms.lensScale.value.set(2/cam.projectionMatrix.elements[0],2/cam.projectionMatrix.elements[5]);
  renderer.setRenderTarget(frame);renderer.render(scene,cam);
  renderer.setRenderTarget(null);renderer.render(screen,ortho)
 }
}
const photograph=yardLens();

const {PI,sin,cos}=Math;
function group(parent,angle=0){const g=new T.Group();parent.add(g);g.rotation.y=angle;return g}
const bridge=group(scene),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,80),pine=new T.ConeGeometry(1,1,8);
const iron=0x304147,rail=0xa1a8a8,wood=0x85776a,cream=0xe9e6d8,red=0xa54830,roof=0x626567,gold=0x95a59f;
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

 for(let j=from+.3;j<to;j+=.72){
  const shade=[wood,0x746b65,0x554944,0x52463f][Math.abs(Math.round(j*13))%4];
  part(g,shade,j,-.186,0,.241,.139,2.57);
 }
 for(const z of [-.76,.76]){
  part(g,0x684a39,x,-.085,z,l,.09,.14);
  part(g,rail,x,-.018,z,l,.036,.083);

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
// 砂利と汚れは手元の模様、法線は平面で開始。画像が届いた面だけを更新する。
// マテリアルとテクスチャを作り直さず、走行中のシェーダー再コンパイルを避ける。
function surface(name,initial){
 const texture=new T.Texture(initial);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.anisotropy=4;
 if(name!=='normal')texture.colorSpace=T.SRGBColorSpace;
 texture.needsUpdate=true;
 loadSurface(name,image=>{
  // 初回描画で確保した小さなGPU領域は画像の寸法変更前に解放する。
  texture.dispose();
  texture.image=image;
  texture.needsUpdate=true
 });
 return texture
}
const flat=document.createElement('canvas');
flat.width=flat.height=1;
const flatCtx=flat.getContext('2d');
flatCtx.fillStyle='#8080ff';flatCtx.fillRect(0,0,1,1);
// 詳細画像の到着で敷地の明るさが急変しないよう、地色を合わせる。
const base=document.createElement('canvas');
base.width=base.height=128;
const ground=base.getContext('2d');
ground.drawImage(stone,0,0,128,128);
ground.fillStyle='rgba(54,57,64,.27)';ground.fillRect(0,0,128,128);
const rock=surface('gravel',base),relief=surface('normal',flat);
const stains=surface('weather',base);
function ring(inner,outer,y,color,map=null){
 const m=new T.Mesh(new T.RingGeometry(inner,outer,128),new T.MeshStandardMaterial({color,map}));
 if(map===rock){m.material.normalMap=relief;m.material.normalScale.set(.75,.75)}
 m.rotation.x=-PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m)
}
for(const t of [rock,relief])t.repeat.set(8,8);
ring(48,195,-.29,0x78797b);
ring(13.35,48.05,-.196,0xbebcbf,rock);
ring(12.54,13.4,-.199,0xc0bbb0);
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
 if(i%2===0)part(rib,iron,12.92,-.196,0,.84,.03,.036)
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
// 本線の共通モデルは変更せず、転車台で見える給水口、炭庫内張り、手すり、配管を加える。
const fittings=group(express.root);fittings.userData.moving=true;
const enamel=0x15171a,lining=0x9c372a,stripe=0xb3afa5;
for(const s of [-1,1]){
 part(fittings,enamel,-5.42,3.21,s*1.308,4.54,.43,.079);
 part(fittings,lining,-5.42,3.21,s*1.26,4.47,.4,.022);
 part(fittings,stripe,-5.42,3.43,s*1.301,4.54,.029,.081);
 part(fittings,stripe,-8.85,2.92,s*1.317,2.33,.055,.05);
 part(fittings,iron,-10.183,2.034,s*1.11,.05,1.76,.05);
 part(fittings,enamel,-10.28,1.24,s*.95,.164,.197,.21);
 part(fittings,0x9e3221,-10.37,1.24,s*.95,.041,.134,.144);
 part(fittings,iron,-8.76,3.16,s*1.194,2.07,.039,.041);
 for(const x of [-9.77,-8.77,-7.77])part(fittings,iron,x,3.024,s*1.194,.041,.32,.041);
 for(let k=0;k<12;k++)part(fittings,iron,-7.53+k*.38,3.35,s*1.355,.035,.034,.025);
 for(let k=0;k<4;k++)part(fittings,iron,-9.93+k*.77,2.18,s*1.342,.04,1.37,.027);
 part(fittings,stripe,3.05,1.89,s*1.422,7.53,.036,.019);
 part(fittings,0x923828,3.07,1.405,s*1.201,5.69,.067,.078);
 for(let k=0;k<7;k++){
  part(fittings,iron,k+.23,3.03,s*.963,.057,.08,.18);
  part(fittings,iron,k+.23,2.26,s*1.086,.051,.45,.068)
 }
 part(fittings,iron,3.29,3.046,s*1.055,6.36,.047,.052);
 part(fittings,0x73482f,3.57,2.364,s*1.085,5.89,.039,.044)
}
part(fittings,lining,-7.643,3.19,0,.061,.45,2.6);
part(fittings,enamel,-7.711,3.19,0,.08,.45,2.68);
part(fittings,enamel,-10.19,1.06,0,.19,.31,2.64);
part(fittings,iron,-10.181,2.51,0,.039,.088,2.54);
disk(fittings,enamel,-9.094,3.044,0,.452,.057);
part(fittings,iron,-9.094,3.118,0,.36,.084,.07);
for(let j=0;j<24;j++)part(fittings,iron,-9.094+.439*sin(j*PI/12),3.075,.439*cos(j*PI/12),.038,.018,.04);
// 露出する炭粒、給水口のヒンジ、後部の灯具と制動ホース。
const coal=new T.IcosahedronGeometry(1,0),tubeX=new T.CylinderGeometry(1,1,1,12).rotateZ(PI/2);
for(let k=0;k<1450;k++){
 const dx=noise()*4.08-2.04,z=noise()*2.3-1.15;
 const y=3.23+.49*(1-(dx/2.11)**2)*(1-(z/1.2)**2)+noise()*.12;
 const h=.034+noise()*.062;
 part(fittings,[0x090a0c,0x131519,0x27282a][k%3],dx-5.39,y,z,h*1.3,h,h*.93,coal,noise()*PI)
}
for(const s of [-1,1]){
 part(fittings,iron,-9.28,3.101,s*.18,.42,.032,.047);
 part(fittings,iron,-10.321,1.81,s*.86,.14,.128,.128,tubeX);
 part(fittings,0x912b1e,-10.4,1.81,s*.86,.026,.091,.091,tubeX);
 part(fittings,iron,-10.31,1.67,s*.86,.21,.044,.29);
 for(let k=0;k<14;k++){
  const a=k*.205;
  part(fittings,enamel,-10.29-.06*sin(a),.69-.28*sin(a),s*(.59+.16*cos(a)),.08,.088,.085)
 }
 for(let k=0;k<9;k++){
  const x=-9.9+k*.8;
  part(fittings,iron,x,1.17,s*1.39,.085,.12,.065);
  part(fittings,iron,x,1.02,s*1.43,.146,.064,.11)
 }
 for(const x of [-2.24,-.39]){
  part(fittings,stripe,x,2.53,s*1.41,.033,1.66,.035);
  part(fittings,iron,x,3.42,s*1.416,.078,.25,.043)
 }
 part(fittings,iron,-1.32,3.74,s*1.49,2.57,.053,.062);
 part(fittings,stripe,-1.32,3.69,s*1.49,2.54,.021,.031);
 part(fittings,iron,-1.3,3.9,s*.75,1.95,.038,.05);
 part(fittings,iron,3.23,2.97,s*1.098,6.48,.038,.038,tubeX);
 part(fittings,stripe,8.23,3.524,s*1.36,2.14,.018,.017);
 for(let k=0;k<12;k++){
  const x=.55+k*.51;
  part(fittings,iron,x,1.757,s*1.29,.077,.18,.13);
  part(fittings,iron,x,1.57,s*1.282,.12,.046,.056)
 }
}
for(let k=0;k<6;k++)part(fittings,iron,-1.87+k*.226,3.99,0,.061,.036,.99);
for(const x of [3.21,4.83,6.25]){
 disk(fittings,iron,x,3.633,0,.141,.2);
 disk(fittings,enamel,x,3.74,0,.17,.044)
}
const step=angles[0]/2,spread=Math.tan(step/2);
const plaster=0xe4e3dd,trim=0xaaa99e,glass=0x34414a,soot=0x202329;
const roofTile=new T.BoxGeometry(),pos=roofTile.attributes.position;
for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)*2*(32.5+pos.getX(i)*23.8)*spread);
const barrel=new T.CylinderGeometry(1,1,1,32).rotateZ(PI/2);
function parked(g,j){
 const x=22.14+((j+6)*7%5)*.49;
 part(g,0x141619,x+9,1.04,0,19,.44,2.82);
 part(g,soot,x+13,2.16,0,8,2.14,2.91);
 part(g,iron,x+9,3.9,0,3,.15,3.25);
 for(const [dx,r,l,c] of [[4,.97,8,soot],[.12,1,.2,iron],[0,.89,.12,0x111417],[-.09,.64,.06,soot],[-.18,.13,.14,trim]])
  part(g,c,x+dx,2.49,0,l,r,r,barrel);
 for(const dx of [1,3.8,5.7])disk(g,soot,x+dx,3.52,0,dx===1?.25:.42,.91);
 part(g,iron,x-.15,3.63,0,.3,.42,.42);

 part(g,0x852d1c,x-.17,2.93,0,.05,.21,.67);

 for(let k=0;k<16;k++){
  const t=k*PI/8;
  part(g,iron,x-.12,2.49+.79*cos(t),.79*sin(t),.08,.056,.056)
 }
 // 煙室戸の止め金、ヒンジ、前梁の鋲、解放てこと前照灯。
 for(const [dx,y,r,c] of [[-.25,3.63,.216,soot],[-.337,3.63,.188,trim],[-.35,3.63,.151,0xaba993],[-.159,2.49,.653,iron],[-.18,2.49,.621,0x15171a],[-.263,2.35,.115,0x967650]]){
  part(g,c,x+dx,y,0,.049,r,r,barrel)
 }
 for(let k=0;k<12;k++){
  const a=k*PI/6;
  part(g,0x676661,x-.183,2.49+.713*sin(a),.713*cos(a),.096,.045,.045)
 }
 for(let k=0;k<6;k++)part(g,trim,x-.237,2.35,0,.032,.048,.537,cube,k*PI/6);
 for(const y of [2.17,2.73])part(g,iron,x-.226,y,.66,.08,.089,.52);
 for(const side of [-1,1]){
  part(g,iron,x-.753,1.24,side*.82,.05,.04,1.1);
  part(g,trim,x-.692,1.43,side*1.19,.044,.55,.045);
  part(g,iron,x-.702,1.16,side*.938,.085,.21,.09);
  part(g,iron,x-.673,.63,side*.64,.061,.55,.071,cube,side*.24);
  for(let k=0;k<8;k++)part(g,trim,x-.623,.982,side*(.145+k*.144),.042,.032,.032)
 }
 const id=document.createElement('canvas');id.width=256;id.height=76;
 const ink=id.getContext('2d');ink.fillStyle=j%2?'#311a15':'#15161b';ink.fillRect(0,0,256,76);
 ink.strokeStyle=ink.fillStyle='#e4c28a';ink.lineWidth=5;ink.strokeRect(3,3,250,70);
 ink.font='bold 53px serif';ink.textAlign='center';ink.fillText('山 岳  '+String(j+10).padStart(2,'0'),128,56);
 const tex=new T.CanvasTexture(id);tex.colorSpace=T.SRGBColorSpace;
 const plate=new T.Mesh(new T.PlaneGeometry(.737,.216),new T.MeshStandardMaterial({map:tex}));
 plate.rotation.y=-PI/2;plate.position.set(x-.265,2.96,0);g.add(plate);


 for(const k of [-1,1]){
  part(g,trim,x-.64,1.07,k*1.18,.04,.055,.38);
  part(g,red,x-.64,.87,k*1.18,.05,.14,.14);
  part(g,soot,x+.57,.41,k*.79,.41,.41,.22,axle);
  part(g,iron,x-.04,1.55,k*.96,.07,.07,.62)
 }
 part(g,iron,x-.46,.87,0,.29,.42,2.85);
 part(g,soot,x-.73,.84,0,.45,.33,.37);
 for(const s of [-1,1]){
  if(j%3)part(g,soot,x+.49,2.39,s*1.25,1.73,2.16,.09);
  if(j%3)part(g,trim,x+.49,3.46,s*1.25,1.75,.04,.1);
  for(let k=0;k<5;k++)part(g,soot,x+1.54+k*1.78,.796,s*.8,.79,.79,.22,axle);
  part(g,iron,x+.3,.57,s*1.07,1.27,.87,.61)
 }
}
for(let j=-6;j<=6;j++){
 const a=j*step,line=group(scene,a),i=angles.indexOf(a);
 track(line,12.55,43.7);
 part(line,0x575653,32.5,-.265,0,23,.15,4.5);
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
 for(const z of [-1.89,1.89]){
  part(line,iron,20.54,6.34,z,.14,1.4,.078);
  part(line,trim,20.24,5.41,z,.37,.07,.09)
 }
 if(j%2===0){
  disk(line,iron,26,8.72,.44,.33,2.14);
  disk(line,trim,26,9.68,.44,.46,.129);
  disk(line,roof,26,9.94,.44,.53,.105)
 }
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
let siding;
for(const j of [-3,-2,-1,1,2,3]){
 const line=group(scene,PI+j*step);
 track(line,12.55,42);
 if(j===3)siding=line;
 part(line,iron,41.67,.51,0,.55,1.4,2.32);
 part(line,red,41.32,.91,0,.2,.26,2.5)
}
let seed=27;function random(){seed=48271*seed%2147483647;return seed/2147483647}
// 低層の工場群。窓の奥行き、屋上の配管と機器、外階段の踊り場。
for(let j=0;j<44;j++){
 const block=group(scene,j*PI/22),x=69+random()*25,w=9+random()*9;
 const levels=2+Math.floor(random()*5),h=2.7*levels;
 if(j===22||j%7===3)continue;
 part(block,[0xc5c2bb,0xadafb2,0xcac7bf,0x999997][j%4],x,h/2-1,0,14,h+1,w);
 part(block,trim,x,h-.55,0,14.6,.26,w+.5);
 part(block,glass,x-7,h-.92,0,.16,.26,w);
 for(let i=0;i<levels;i++){
  const y=i*2.7+1.06;
  part(block,trim,x-7.24,y-.91,0,.58,.12,w);
  if(j%3!==1){
   part(block,trim,x-7.85,y-.93,0,1.82,.19,w);
   part(block,trim,x-8.71,y-.41,0,.11,.85,w);
   for(let t=-1;t<=1;t++)part(block,trim,x-7.82,y,t*w*.33,1.75,2.7,.12)
  }
  for(let k=1;k<w-1;k+=1.68){
   const z=k-w/2;
   part(block,[0x474c54,0x64717e,0x858d95][Math.floor(random()*3)],x-7.08,y,z,.13,1.54,1.32);
   part(block,trim,x-7.19,y,z,.1,1.55,.064)
  }
 }
 part(block,trim,x,h+.7,w*.19,5,2.56,4);
 for(let k=0;k<4;k++)part(block,plaster,x-4.1,h+.04,k*1.36,1.91,1.11,1.07);
 if(j%4===0){
  disk(block,trim,x,h+3,0,1.51,3.7);
  for(let i=-1;i<=1;i++)disk(block,iron,x,h+3+i*1.48,0,1.55,.09)
 }
}
for(let j=-6;j<=6;j++){
 const rib=group(scene,j*step);
 for(let i=-5;i<=5;i++)part(rib,trim,32.5,7.886,i*.39,23.8,.052,.048);
 for(const s of [-1,1]){
  part(rib,iron,20.47,7.12,s*2.12,.19,.075,.31);
  for(let k=0;k<4;k++)part(rib,trim,20.45,5.75+k*.36,s*2.11,.11,.12,.28)
 }
 part(rib,trim,20.35,5.86,0,.44,.075,4.54);
 part(rib,iron,20.63,5.09,0,.25,.11,4.3);
 for(let k=0;k<6;k++){
  const z=k*.73-1.84;
  part(rib,iron,20.72,8.25,z,.044,1.15,.044)
 }
 for(const y of [8.21,8.79])part(rib,iron,20.72,y,0,.048,.042,4.59)
}
// 検修工場は扇形庫脇の線路を避けて配置
for(let j=0;j<2;j++){
 const x=-3-j*12,z=-35;
 part(scene,plaster,x,5,z,11.98,10.52,26);
 part(scene,trim,x,10.3,z,12,.34,26.6);
 for(const y of [3.9,8.3])for(let k=0;k<5;k++){
  const u=x-4.93+k*2.45;
  for(let m=0;m<4;m++)for(const dy of [-.66,.66]){
   const pane=[0x212831,0x394552,0x505563,0x35383f,0x22262b][Math.floor(random()*5)];
   part(scene,pane,u+(m-1.5)*.49,y+dy,-21.89,.497,1.34,.21)
  }
  for(let m=-1;m<=1;m++)part(scene,trim,u+m*.49,y,-21.74,.057,2.69,.097);
  part(scene,trim,u,y,-21.74,2,.085,.097);
  part(scene,trim,u,y-1.38,-21.8,2.34,.13,.45)
 }
 for(const y of [5.9,10.4])part(scene,trim,x,y,-21.59,12,.22,.92);
 for(const u of [x-5.67,x+5.67])part(scene,iron,u,4.92,-21.51,.11,10.63,.11)
}
// 正面の保守通路と検修棟の屋上
for(let i=0;i<10;i++){
 const x=-20+i*2.17;
 part(scene,iron,x,10.92,-21.69,.045,1.24,.045);
 part(scene,iron,x,.28,-19.08,.065,1.03,.065);
 part(scene,cream,x,.76,-19.08,.079,.21,.079)
}
for(const y of [10.94,11.49])part(scene,iron,-10.23,y,-21.69,19.56,.042,.04);
for(let i=0;i<3;i++){
 const x=-16+i*6;
 part(scene,trim,x,11.11,-26,3.7,1.9,2.71);
 for(let k=0;k<8;k++)part(scene,iron,x,10.63+k*.157,-24.6,3.12,.082,.073);
 part(scene,trim,x,12.13,-26,3.94,.13,3.04)
}
for(let i=0;i<14;i++){
 const a=-1.43+i*.22,g=group(scene,a);
 part(g,trim,18.83,.27,0,.082,.96,.082);
 part(g,cream,18.83,.77,0,.036,.22,.46);
 part(g,iron,18.83,-.124,0,.28,.136,.28)
}
// 点検通路。線路・車両の動く範囲から外して整備員と工具箱を置く。
const oval=new T.SphereGeometry(1,12,8);
function crew(x,z,a,coat){
 const g=group(scene,a);g.position.set(x,-.2,z);
 const boots=0x1d2024,cloth=0x313746;
 for(const side of [-1,1]){
  const stride=side*(coat===0x454e61 ? .14 : .045);
  part(g,boots,stride+.051,.067,side*.111,.169,.075,.077,oval);
  part(g,cloth,stride,.274,side*.105,.084,.242,.083,oval);
  part(g,cloth,stride*.45,.688,side*.105,.099,.263,.091,oval);
  part(g,trim,stride,.237,side*.105,.086,.029,.086,oval);

  part(g,coat,0,1.18,side*.219,.075,.277,.079,oval);
  part(g,cream,.02,.92,side*.22,.063,.114,.062,oval)
 }
 part(g,coat,0,1.15,0,.161,.39,.226,oval);
 part(g,cloth,0,.974,0,.27,.073,.38);
 part(g,cream,.155,1.29,0,.018,.06,.32);
 part(g,cloth,.163,1.207,-.085,.028,.071,.084);
 part(g,cloth,0,1.49,0,.16,.13,.184);
 part(g,0xc78f67,.014,1.61,0,.113,.144,.112,oval);
 part(g,cream,0,1.708,0,.14,.118,.134,oval);
 part(g,cream,.036,1.68,0,.189,.017,.138,oval);
 part(g,boots,0,.011,0,.35,.012,.31,oval)
}
crew(-8,-19.94,-1.2,0x314463);
crew(-9.5,-20.2,-2.3,0xb4b6b0);
crew(6,-15.4,-.7,0x454e61);
crew(7.16,-15.1,2.72,0x485965);
crew(13.54,-13.11,-.28,0xa7a9a2);
for(const x of [-15,-13.7,-6]){
 part(scene,iron,x,.28,-20.8,1.14,.92,.67);
 for(let k=0;k<4;k++)part(scene,trim,x,.12+.14*k,-20.45,.69,.026,.052);
 part(scene,roof,x,.81,-20.8,1.24,.14,.79)
}
for(let k=0;k<6;k++){
 const x=-20+k*3.77;
 part(scene,trim,x,1.96,-21.73,.19,4.35,.48);
 part(scene,iron,x,5.13,-21.44,.06,1.4,.06);
 part(scene,iron,x,5.73,-21.22,.33,.11,.61)
}
for(const s of [-1,1])part(scene,plaster,-8,2.22,-21.61,1,1,1,new T.BoxGeometry(.23,6.02,.19).rotateZ(s*.81));
for(let i=0;i<16;i++){
 const x=-18.46+i*.29;
 part(scene,trim,x,.4,-21.19,.137,1.21,.1)
}
part(scene,trim,-16.26,1.04,-21.19,4.66,.062,.105);
// 検修棟の扉、雨樋、窓のひさし。
for(const x of [-18.3,-2.25]){
 part(scene,iron,x,1.17,-21.63,1.72,2.82,.23);
 for(const side of [-1,1]){
  part(scene,roof,x+side*.388,1.17,-21.49,.746,2.69,.063);
  part(scene,glass,x+side*.388,1.97,-21.44,.61,.79,.036);
  part(scene,trim,x+side*.103,1.12,-21.417,.042,.31,.047)
 }
 part(scene,trim,x,2.7,-21.34,1.97,.084,1.22);
}
for(const z of [-25,-32,-39,-46]){
 for(const y of [3.7,8.14]){
  part(scene,trim,-21.07,y,z,.23,2.95,4.27);
  part(scene,glass,-21.22,y,z,.096,2.67,3.99);
  for(let i=-2;i<=2;i++)part(scene,trim,-21.29,y,z+i*.65,.085,2.71,.069);
  part(scene,trim,-21.3,y,z,.095,.084,4.1);
  part(scene,trim,-21.35,y-1.39,z,.72,.17,4.42)
 }
}
const water=group(scene);water.position.set(-11,0,-30);

for(const x of [-20,-16])for(const z of [-11,-7])part(water,wood,x,3,z,.45,7,.45);
disk(water,roof,-18,8,-9,3.5,4);for(const y of [6,9.85])disk(water,iron,-18,y,-9,3.63,.28);
part(water,roof,-18,11,-9,4,2,4,pine);
// 水槽の帯、点検はしご、給水管
for(let i=0;i<16;i++)part(water,iron,-18,i*.57,-5.36,1.14,.08,.12);
for(const x of [-18.55,-17.45])part(water,iron,x,4.5,-5.36,.09,10,.09);
for(const y of [6.8,8,9.2])disk(water,iron,-18,y,-9,3.54,.115);
disk(water,iron,-16,2.67,-3.7,.27,6.27);part(water,iron,-16,5.67,-6.3,.55,.55,5.8);
for(const {g,geo,color,list} of batches.values()){
 const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color}),list.length);
 if(color===rail||color===stripe){m.material.metalness=.63;m.material.roughness=.26;m.material.envMapIntensity=1.45}
 if(color===glass){m.material.metalness=.44;m.material.roughness=.21}
 m.castShadow=color!==0xffe8a0;m.receiveShadow=true;
 if(color===0x92bbca)m.material.emissive.setHex(0x466978);
 if(color===0xffe8a0||color===0xffcf61)m.material.emissive.setHex(0xffae41);
 list.forEach((matrix,i)=>m.setMatrixAt(i,matrix));g.add(m)
}
batches.clear();
function metal(root){
 root.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial)return;
  const m=o.material;
  m.metalness=.72;m.roughness=.27;m.envMapIntensity=.52;
  finish(m,'engine')
 })
}
metal(express.root);
const stationary=express.root.clone();
stationary.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
stationary.position.x=30.4;stationary.rotation.y=PI;siding.add(stationary);
scene.traverse(o=>{if(o.isMesh)finish(o.material,'yard')});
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
 level.gain.value=0;roll.connect(filter).connect(level).connect(speakerOutput(audio));roll.start();
 src.type='triangle';src.frequency.value=50;gain.gain.value=0;
 src.connect(gain).connect(speakerOutput(audio));src.start();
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
   node.connect(gain).connect(speakerOutput(audio));node.start(t);node.stop(t+.18)
  }
 }
}
const whistle=new Audio(),puff=new Audio();whistle.volume=.32;puff.volume=.28;
function play(clip){
 if(!sound||!audio||!routeMedia(clip,audio))return;
 clip.muted=false;clip.currentTime=0;clip.play().catch(()=>{});
}
$('#sound').onclick=e=>{
 sound=!sound;e.currentTarget.setAttribute('aria-pressed',String(sound));
 if(sound){
  try{audio??=new AudioContext();audio.resume().catch(()=>{});if(rotating(stage))drive(true)}catch{}
  whistle.src='assets/audio/steam-whistle.mp3';puff.src='assets/audio/steam-puff.wav';play(whistle)}
 else{drive(false);audio?.suspend().catch(()=>{});whistle.pause();puff.pause()}
};
function refresh(){if(!frame)frame=requestAnimationFrame(update)}
const autoButton=$('#auto-camera');
let cinema=false;
function setCinema(on){
 cinema=on;
 autoButton.setAttribute('aria-pressed',String(on));
 autoButton.textContent='オート視点 '+(on?'ON':'OFF');
 if(on){yaw=-1.23;pitch=.74;near=stage===0||stage===ALIGN}
 refresh()
}
setCinema(!matchMedia('(prefers-reduced-motion: reduce)').matches);
autoButton.onclick=()=>setCinema(!cinema);
$('#view').onclick=e=>{setCinema(false);near=!near;e.target.textContent=near?'全体を見る':'近くで見る';refresh()};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
canvas.onpointermove=e=>{if(!drag)return;
 if(cinema){
  if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<9)return;
  setCinema(false)
 }
 yaw=drag[2]-(e.clientX-drag[0])*.008;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.006,.12,1.48);refresh()};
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
$('#reset').onclick=()=>{setCinema(false);yaw=-1.23;pitch=.74;near=false;refresh()};
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(2100000/(w*h)));
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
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
 if(rotating(stage)){drive(false);lockBridge()}
 if(rotating(k))drive(true);
 stage=k;elapsed=0;last=0;nav.replaceChildren();bar.hidden=!times[k];bar.value=0;
 const n=bay+1;
 hint.textContent=['まるい転車台に機関車をのせよう','転車台のまん中まで進むよ','どの車庫に入れる？',n+'番の線路に向けて回るよ',n+'番の車庫にバックで入るよ',n+'番の車庫に入ったよ！','車庫から出るよ','出口の線路に合わせるよ','出発進行！','転車台を手前の線路に合わせるよ'][k];
 $('#engines').hidden=k!==0;
 if(k===0){near=true;yaw=-1.23;pitch=.74}
 if(k===0)action('転車台にのる',()=>{yaw=-1.23;pitch=.74;start(ALIGN)});
 if(k===2)angles.forEach((_,i)=>action(i+1+'番',()=>{bay=i;start(3)}));
 if(k===5)action('車庫から出す',()=>{play(whistle);start(6)});
 schedule();
 refresh()
}
// 大小の粒を重ねて、排気の縁が一様な円にならないようにする。
function vapour(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d');
 for(let i=0;i<148;i++){
  const a=noise()*2*PI,d=noise()**.7*43;
  const x=64+cos(a)*d,y=64+sin(a)*d,r=(6+noise()*22)*(1-d*.009);
  const edge=g.createRadialGradient(x,y,0,x,y,r);
  edge.addColorStop(0,'rgba(255,255,255,.48)');edge.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=edge;g.fillRect(x-r,y-r,r*2,r*2)
 }
 return new T.CanvasTexture(c)
}
const steamMaps=[vapour(),vapour(),vapour()];
const smoke=Array.from({length:22},(_,i)=>{
 const m=sprite(i%3?0xe1dcd5:0xbdbaba,0);
 m.material.map=steamMaps[i%3];return m
});

function steam(p,moving,u){
 const a=p.heading;
 const [lightX,lightY]=active.lamp,[chimneyX,chimneyY]=active.stack;
 lamp.position.set(p.x+lightX*cos(a),lightY,p.z-lightX*sin(a));
 lamp.scale.setScalar(active===express ? .86:1.55);
 const lift=doorLift(stage,u,bay);
 fill.position.set(19*cos(angles[bay]),4,-19*sin(angles[bay]));fill.intensity=lift*128;
 smoke.forEach((m,i)=>{
  const age=(elapsed+i*.082)%1.804;
  m.visible=moving&&age<elapsed&&u<1;
  if(!m.visible)return;
  const q=pose(stage,Math.max(0,(elapsed-age)/times[stage]),bay);
  const rise=age/1.804;
  m.position.set(q.x+chimneyX*cos(a)+age*.74,chimneyY+age*3.6,q.z-chimneyX*sin(a)+age*.37+.23*sin(i)*rise);
  m.material.rotation=.78*i+rise*.66;
  m.scale.setScalar(1.1+rise*4.65);m.material.opacity=.56*(1-rise)**1.73*Math.min(1,(1-u)*9)
 })
}
document.addEventListener('visibilitychange',()=>{
 schedule();
 if(document.hidden){drive(false);puff.pause();whistle.pause()}
 else{last=0;if(rotating(stage))drive(true);refresh()}
});
function update(now){
 frame=0;
 const dt=last?Math.min(.12,(now-last)/1000):0;last=now;
 if(!train||document.hidden)return;
 // 先読みした反射マップの復号待ちなら少しだけ猶予を設け、初回の二重コンパイルを防ぐ。
 if(!scene.environment&&performance.now()<lightingDeadline){refresh();return}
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
 bridge.rotation.y=p.bridge;train.rotation.y=p.heading;
 doors.forEach((gate,i)=>{const lift=doorLift(stage,u,i,bay);gate.scale.y=1-lift*.97;gate.position.y=5.12*lift});
 train.position.set(p.x,0,p.z);trainPose.set(p.x,p.z,cos(p.heading),-sin(p.heading));
 const moving=[1,4,6,8].includes(stage);
 if(moving){
  const d=stage===1?p.distance:-p.distance;
  const old=previous??d;previous=d;
  if(Math.floor((d+1.5)/3)!==Math.floor((old+1.5)/3))play(puff);
  if(active===express)express.move(d);else animateSteamMotion(motion,[d,0,0])
 }else{previous=null;if(motion)motion.previous=null;if(stage===0&&active===express)express.move(p.distance)}
 steam(p,moving,u);
 const into=T.MathUtils.smoothstep(p.distance,1,21);
 const shot=cinema?yardShot(stage,u,bay,p,cam.aspect,active.half):null;
 if(shot){
  cam.fov=shot.fov;
  cam.updateProjectionMatrix();
  cam.position.set(...shot.eye);
  cam.lookAt(...shot.aim);
  scene.fog.near=81;scene.fog.far=195
 }else{
  // 入庫時は線路の正面へ回り込み、扉越しに機関車の顔を追う。
  const close=near?into:0;
  const portrait=Math.min(1,cam.aspect);
  const wide=T.MathUtils.smoothstep(cam.aspect,1.05,2.1);
  // 空の橋の後半でカメラを引き、発車前に全体を収める。
  const intro=near&&(stage===0||stage===ALIGN);
  const pull=intro&&stage===ALIGN?T.MathUtils.smoothstep(u,.36,1):0;
  const focus=near?1-.43*pull:.57;
  const distance=intro?Math.max(35.7,41.4/portrait-5.7):near?Math.max(31,34/portrait):Math.max(74-15*wide,55/portrait);
  // 縦画面では画角を広げて、後方の工場棟までカメラが下がらないようにする。
  const range=intro?T.MathUtils.lerp(Math.min(41,distance),Math.max(74-15*wide,55/portrait),pull):distance;
  cam.fov=intro?T.MathUtils.lerp(2*Math.atan(Math.tan(13.55*PI/180)*distance/Math.min(41,distance))*180/PI,42,pull):42;
  cam.updateProjectionMatrix();
  const haze=Math.max(0,range-50);
  scene.fog.near=81+haze;scene.fog.far=195+haze;
  const heading=yaw+(intro ? T.MathUtils.lerp(.25-.22*(1-portrait),wide*.24,pull):near ? .53 : wide*.24);
  const elev=intro?T.MathUtils.lerp(Math.max(.09,pitch-.504+.19*(1-portrait)),pitch,pull):near?Math.max(.13,pitch-.4):pitch;
  const axis=angles[bay];
  const x=p.x*focus+(intro ? T.MathUtils.lerp(3.3*portrait-2.2*(1-portrait),3,pull):near?0:3),z=p.z*focus+(intro?(1.18*portrait**3-1.24*(1-portrait))*(1-pull):0);
  cam.position.set(x+range*cos(elev)*sin(heading),2+range*sin(elev),z+range*cos(elev)*cos(heading));
  const side=T.MathUtils.clamp((yaw+1.23)*3,-1.35,1.35);
  const eye=p.distance-active.half-Math.max(7.9,5.9/portrait);
  cam.position.lerp(new T.Vector3(eye*cos(axis)+side*sin(axis),T.MathUtils.clamp(2.38+(pitch-.74)*4,1.1,4),-eye*sin(axis)+side*cos(axis)),close);
  cam.lookAt(x-close*8*cos(axis),intro?2.63-.63*pull:2,z+close*8*sin(axis));
 }
 // 光源を背面から見た場合、煙室の向こうには光芒が出ない。
 const towards=(cam.position.x-p.x)*cos(p.heading)-(cam.position.z-p.z)*sin(p.heading);
 lamp.material.opacity=T.MathUtils.smoothstep(towards,active.half-1,active.half+5);
 labels.forEach((label,i)=>{
  label.visible=cinema?stage===2:stage>=2&&stage<=6&&(!near||p.distance<5);
  label.scale.setScalar(stage===2||stage>=3&&stage<=6&&bay===i?4.35:3.45);
  label.material.opacity=stage>=3&&stage<=6&&bay!==i ? .64 : 1;
 });
 $('#reset').hidden=yaw===-1.23&&pitch===.74;
 const caption=near?'全体を見る':into>.9?'正面から見る':'近くで見る';
 if($('#view').textContent!==caption)$('#view').textContent=caption;
 photograph();
 if(duration&&!nav.childElementCount){
  if(u<1)refresh();
  else if(stage===ALIGN){near=false;play(whistle);start(1)}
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
  if(engine!==express)metal(train);engine.ready=true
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
const lightingDeadline=performance.now()+64;
install(express);
