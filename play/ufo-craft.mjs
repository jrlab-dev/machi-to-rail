// UFOの模型。宇宙で横切る時と、街で乗る時の両方で使う。直径は約7m、前は -Z。
// 金属の筋・ゆがみ・汚れはその場で計算する。画像は読み込まない。
import * as T from 'three';

const TAU=Math.PI*2,{sin,cos,min,max,exp,hypot,floor}=Math;
const mix=(a,b,t)=>a+(b-a)*t,step=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const random=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
const N=1024;
// 外板の割りつけ：下端, 上端, 90度あたりの枚数, ずらし。0〜.5が裏、.5〜1が表。
const rows=[[0,.1,8,0],[.1,.27,4,.5],[.27,.42,6,0],[.42,.5,12,0],[.5,.6,12,0],[.6,.73,6,.5],[.73,.9,4,0],[.9,1,8,.5]];
let skin=null,work=null;
// 途中で何度も区切り、少しずつ進められるようにする。
function* drawing(){
 const layer=(base,paint)=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=base;g.fillRect(0,0,N,N);paint(g);return g.getImageData(0,0,N,N).data;};
 const list=[],r=random(11);
 rows.forEach(([a,b,n,off],k)=>{for(let i=-1;i<=n;i++){
  const m=((i%n)+n)%n,q=random(97+k*131+m*17);q();q();
  list.push({x:(i+off)*N/n,y:a*N,w:N/n,h:(b-a)*N,tx:(q()-.5)*.022,ty:(q()-.5)*.03,bulge:.012+.016*q(),tone:(q()-.5)*.07,rough:(q()-.5)*.1,hatch:q()<.34&&n<9,slot:q()<.3&&n===6});
 }});
 const height=layer('#808080',g=>{
  g.lineWidth=2.2;g.strokeStyle='#1c1c1c';
  for(const p of list){
   g.strokeRect(p.x,p.y,p.w,p.h);
   g.fillStyle='#606060';
   const count=max(3,Math.round(p.w/24));
   for(let i=0;i<count;i++)for(const y of [p.y+9,p.y+p.h-9]){g.beginPath();g.arc(p.x+(i+.5)*p.w/count,y,2.1,0,TAU);g.fill();}
   if(p.hatch){g.fillStyle='#8a8a8a';g.beginPath();g.roundRect(p.x+p.w*.2,p.y+p.h*.26,p.w*.6,p.h*.48,12);g.fill();g.stroke();}
   if(p.slot){g.fillStyle='#262626';for(let i=0;i<7;i++)g.fillRect(p.x+p.w*(.24+i*.08),p.y+p.h*.3,p.w*.04,p.h*.4);}
  }
 });
 yield;
 // 継ぎ目に残る汚れと、外へ流れた筋。
 const grime=layer('#000',g=>{
  // ぼかしの代わりに、太さを変えて薄く重ねる。
  g.strokeStyle='rgba(160,160,160,.2)';for(const w of [20,15,10,6,3]){g.lineWidth=w;for(const p of list)g.strokeRect(p.x,p.y,p.w,p.h);}
  for(let i=0;i<150;i++){const x=r()*N,p=rows[floor(r()*rows.length)],top=p[0]>=.5,l=18+r()*90,y=(top?p[1]:p[0])*N;
   const a=g.createLinearGradient(0,y,0,top?y-l:y+l);a.addColorStop(0,`rgba(190,190,190,${.16+r()*.36})`);a.addColorStop(1,'rgba(190,190,190,0)');g.fillStyle=a;g.fillRect(x,top?y-l:y,1.5+r()*5,l);}
 });
 yield;
 const size=N*N,lift=new Float32Array(size),colour=new Uint8Array(size*4),normal=new Uint8Array(size*4),surface=new Uint8Array(size*4);
 const tone=new Float32Array(size),coarse=new Float32Array(size),slopeX=new Float32Array(size),slopeY=new Float32Array(size);
 for(const p of list){yield;for(let y=max(0,floor(p.y));y<min(N,p.y+p.h);y++)for(let x=max(0,floor(p.x));x<min(N,p.x+p.w);x++){
  const i=y*N+x,u=(x-p.x)/p.w*2-1,v=(y-p.y)/p.h*2-1;
  slopeX[i]=p.tx+p.bulge*u*u*u;slopeY[i]=p.ty+p.bulge*v*v*v;tone[i]=p.tone;coarse[i]=p.rough;
 }}
 // ろくろ目：まわる向きに長い細かな筋。
 const lineNoise=Float32Array.from({length:N},()=>r()-.5),wide=Float32Array.from({length:N},(_,y)=>sin(y*.19)+sin(y*.071+2)+sin(y*.37+1));
 for(let i=0;i<size;i++)lift[i]=height[i*4]/255;
 const waves=[2,3,5].map(k=>Float32Array.from({length:N*2},(_,i)=>i<N?sin(i*TAU*k/N):cos((i-N)*TAU*k/N))),at=(w,x,s,c)=>w[x]*c+w[x+N]*s;
 for(let y=0;y<N;y++){if(y%8===0)yield;const q=[y,y*.013,1-y*.021,y*.047+3].map(a=>[sin(a),cos(a)]);for(let x=0;x<N;x++){
  const i=y*N+x,l=lift[y*N+(x+N-1)%N],e=lift[y*N+(x+1)%N],d=lift[max(0,y-1)*N+x],t=lift[min(N-1,y+1)*N+x];
  const fine=lineNoise[y]*(.7+.3*at(waves[1],x,q[0][0],q[0][1])),blotch=at(waves[0],x,q[1][0],q[1][1])+at(waves[2],x,q[2][0],q[2][1])+at(waves[1],x,q[3][0],q[3][1]);
  const nx=(l-e)*.85+slopeX[i],ny=(d-t)*.85+slopeY[i]+fine*.035,k=i*4,len=1/hypot(nx,ny,1);
  normal[k]=(nx*len*.5+.5)*255;normal[k+1]=(ny*len*.5+.5)*255;normal[k+2]=(len*.5+.5)*255;normal[k+3]=255;
  const dirt=grime[k]/255,seam=step(.42,.15,lift[i]),c=(.79+tone[i]+fine*.05+blotch*.008)*(1-dirt*.42)*(1-seam*.8);
  colour[k]=255*min(1,c*(1+dirt*.05));colour[k+1]=255*min(1,c*.992);colour[k+2]=255*min(1,c*(1-dirt*.1));colour[k+3]=255;
  surface[k]=255*(1-seam*.75-dirt*.2);surface[k+1]=255*min(1,max(.12,.27+coarse[i]+fine*.13+wide[y]*.012+blotch*.018+dirt*.42+seam*.4));surface[k+2]=255*(1-dirt*.28-seam*.5);surface[k+3]=255;
 }}
 const texture=(data,srgb)=>{const t=new T.DataTexture(data,N,N,T.RGBAFormat);t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;};
 return skin={map:texture(colour,true),normalMap:texture(normal),surface:texture(surface)};
}
// 出番の前に少しずつ外板を計算する。終わったら true。
export function prepareUfo(budget=1e9){
 if(skin||typeof document==='undefined')return true;
 work||=drawing();
 for(const until=performance.now()+budget;!work.next().done;)if(performance.now()>=until)return false;
 work=null;return true;
}
const plates=()=>{prepareUfo();return skin;};
// 肌：大小のまだらと、細かなしわ。
function hide(){
 const n=256,data=new Uint8Array(n*n*4),r=random(29),grid=Float32Array.from({length:n*n},()=>r());
 const smooth=(x,y,s)=>{const u=x/s,v=y/s,i=floor(u),j=floor(v),m=n/s,a=u-i,b=v-j,c=a*a*(3-2*a),d=b*b*(3-2*b),q=(p,o)=>grid[((o%m+m)%m)*n+(p%m+m)%m];return mix(mix(q(i,j),q(i+1,j),c),mix(q(i,j+1),q(i+1,j+1),c),d);};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const big=smooth(x,y,32),mid=smooth(x,y,8),pore=smooth(x,y,2),k=(y*n+x)*4,c=.66+.2*big+.12*mid+.05*pore;data[k]=255*min(1,c*(1.02-.08*mid));data[k+1]=255*min(1,c);data[k+2]=255*min(1,c*(.92+.1*big));data[k+3]=255;}
 const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.repeat.set(2,2);t.needsUpdate=true;return t;
}
// 周りを撮るまでの映り込み。太陽は白とびするほど明るくする。
function surroundings(space){
 const w=512,h=256,data=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const v=(y+.5)/h*Math.PI-Math.PI/2,a=(x+.5)/w*TAU,up=sin(v),c=cos(v),k=(y*w+x)*4;
  const sun=max(0,c*cos(a)*-.44+up*.72+c*sin(a)*.53),glow=40*step(.9965,.9985,sun)+1.3*sun**60;
  let q;
  if(space){const edge=exp(-((up+.12)**2)*420);const cloud=.5+.5*sin(a*9+up*31)*sin(a*17-up*23);q=up>-.12?[.06,.068,.09]:[.05+.34*cloud,.13+.34*cloud,.3+.3*cloud];q=[q[0]+edge*.18,q[1]+edge*.5,q[2]+edge*1.1];}
  else q=up>0?(()=>{const b=up**.5,puff=step(.15,1.1,sin(a*3+up*5)+.6*sin(a*7-up*11)+.35*sin(a*13+up*17))*(1-b*.5);return [mix(mix(.78,.24,b),.95,puff*.7),mix(mix(.86,.37,b),.96,puff*.7),mix(mix(.93,.58,b),.98,puff*.7)];})():[mix(.3,.12,min(1,-up*3)),mix(.33,.13,min(1,-up*3)),mix(.27,.09,min(1,-up*3))];
  for(let i=0;i<3;i++)data[k+i]=half(q[i]+glow*(i===2?.86:1));data[k+3]=half(1);
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}

export function buildUfo({space=false}={}){
 const root=new T.Group(),owned=new Set();root.name='UFO';
 const keep=o=>{owned.add(o);return o;};
 const mesh=(parent,geometry,material,x=0,y=0,z=0)=>{const m=new T.Mesh(keep(geometry),keep(material));m.position.set(x,y,z);parent.add(m);return m;};
 // 面は細かく区切り、模様の縦は実際の長さに合わせる。
 const turned=(line,from=0,to=1,parts=96,turns=4)=>{
  const points=line.flatMap((p,i)=>{const q=line[i+1];if(!q)return [p];const n=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/.2);return Array.from({length:n},(_,k)=>[mix(p[0],q[0],k/n),mix(p[1],q[1],k/n)]);});
  const g=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),parts),run=[0],uv=g.attributes.uv;
  for(let i=1;i<points.length;i++)run.push(run[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*turns,mix(from,to,run[i%points.length]/run.at(-1)));
  return g;
 };
 const maps=plates(),env=keep(surroundings(space)),shiny=[];
 const time={value:0},power={value:0},night={value:0},filmed={value:0};
 // 映りの色を写真の金属に寄せ、暗い場所でも空の明るさを少し残す。pools＝灯りが外板を照らす。
 const metal=(o,Kind=T.MeshStandardMaterial,pools=false)=>{
  const m=new Kind({envMap:env,...o});shiny.push(m);
  m.customProgramCacheKey=()=>pools?'ufo-lit':'ufo';
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{ufoNight:night,ufoTime:time,ufoPower:power,ufoFilmed:filmed});
   const radiance=T.ShaderChunk.envmap_physical_pars_fragment.replace('return envMapColor.rgb * envMapIntensity;\n\t\t#else\n\t\t\treturn vec3( 0.0 );\n\t\t#endif\n\t}\n\t#ifdef USE_ANISOTROPY',
    'vec3 seen=mix(envMapColor.rgb,pow(max(envMapColor.rgb,0.),vec3(2.2))*1.25,ufoFilmed),tone=mix(vec3(dot(seen,vec3(.3,.55,.15))),seen,.42);tone+=vec3(.05,.068,.095)*ufoNight*(.25+.75*smoothstep(-.1,.8,reflectVec.y));return tone*envMapIntensity;\n\t\t#else\n\t\t\treturn vec3( 0.0 );\n\t\t#endif\n\t}\n\t#ifdef USE_ANISOTROPY');
   s.fragmentShader='uniform float ufoNight,ufoTime,ufoPower,ufoFilmed;\n'+(pools?'varying vec3 ufoAt;\n':'')+s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',radiance);
   if(!pools)return;
   s.vertexShader='varying vec3 ufoAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nufoAt=position;');
   s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {float r=length(ufoAt.xz),a=atan(ufoAt.x,ufoAt.z),n=floor(a/.5235988),b=(a/.5235988-n-.5)*.5235988*r;
     float pulse=.5+.5*sin(ufoTime*1.5-n*.5235988);pulse=.25+.75*pulse*pulse;
     float lens=exp(-((r-2.66)*(r-2.66)+b*b)*7.)*pulse,base=exp(-max(0.,r-1.9)*3.4)*.35,rim=exp(-max(0.,3.4-r)*9.)*.25,jet=exp(-max(0.,r-1.15)*2.1)*(.7+ufoPower);
     vec3 lit=ufoAt.y>0.?vec3(1.,.9,.72)*(lens*1.2+base*1.25):vec3(.45,.85,1.)*jet*.55;
     totalEmissiveRadiance+=(lit+vec3(.55,.85,1.)*rim)*diffuseColor.rgb*mix(.12,1.,ufoNight);}`);
  };
  return m;
 };
 const plate=metal({color:'#dcdfe2',metalness:1,roughness:1,anisotropy:.55,...(maps?{map:maps.map,normalMap:maps.normalMap,normalScale:new T.Vector2(1,1),roughnessMap:maps.surface,metalnessMap:maps.surface}:{roughness:.3})},T.MeshPhysicalMaterial,true);
 const trim=metal({color:'#b9bec3',metalness:1,roughness:.2}),dark=metal({color:'#15181b',metalness:.7,roughness:.46}),steel=metal({color:'#5d6267',metalness:1,roughness:.38});
 const top=mesh(root,turned([[3.34,.13],[3.2,.215],[2.9,.33],[2.5,.475],[2.12,.64],[1.9,.79]],.5,1),plate);
 mesh(root,turned([[1.16,-.83],[1.5,-.75],[2.0,-.615],[2.6,-.43],[3.1,-.255],[3.34,-.11]],0,.5),plate);
 top.castShadow=true;
 // ふち：面取りした輪と、奥まった溝の中の細い光。
 mesh(root,turned([[3.3,-.14],[3.47,-.125],[3.52,-.1],[3.535,-.06],[3.5,-.045],[3.4,-.04]],0,1,128),trim);
 mesh(root,turned([[3.4,.05],[3.5,.055],[3.535,.07],[3.52,.11],[3.47,.14],[3.3,.16]],0,1,128),trim);
 mesh(root,new T.CylinderGeometry(3.4,3.4,.1,128,1,true),dark,0,.005,0);
 // つけ根：段のついた輪。
 mesh(root,turned([[1.94,.74],[1.94,.8],[1.9,.83],[1.8,.84]],0,1,96),trim);
 mesh(root,turned([[1.8,.8],[1.78,1.0]],0,1,96),dark);
 mesh(root,turned([[1.82,.97],[1.82,1.02],[1.77,1.06],[1.62,1.075],[1.5,1.06],[1.47,.98]],0,1,96),trim);

 const at=new T.Matrix4(),paint=new T.Color(),spin=new T.Quaternion(),size=new T.Vector3(1,1,1),spot=new T.Vector3(),up=new T.Vector3(0,1,0),side=new T.Vector3(1,0,0);
 const ring=(geometry,material,count,radius,y,tilt=0,shift=0)=>{
  const m=new T.InstancedMesh(keep(geometry),keep(material),count),lean=new T.Quaternion().setFromAxisAngle(side,tilt);
  for(let i=0;i<count;i++){const a=(i+shift)/count*TAU;m.setMatrixAt(i,at.compose(spot.set(radius*sin(a),y,radius*cos(a)),spin.setFromAxisAngle(up,a).multiply(lean),size));}
  m.frustumCulled=false;root.add(m);return m;
 };
 const tail='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const shader=(uniforms,vertexShader,body,o={})=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:body,...o});
 mesh(root,new T.CylinderGeometry(3.405,3.405,.034,128,1,true),shader({time,power,night},'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  `uniform float time,power,night;varying vec2 q;void main(){float w=.5+.5*sin(q.x*6.28318*3.-time*(1.5+power*3.)),e=1.-pow(abs(q.y*2.-1.),3.);
   gl_FragColor=vec4(vec3(.62,.93,1.)*(.55+2.6*w*w*w)*e*mix(1.25,1.,night),1.);${tail}}`),0,.005,0);
 // 小窓は枠の奥で光る。
 ring(new T.BoxGeometry(.2,.1,.03),steel,24,1.795,.9);
 const warmth=new T.MeshBasicMaterial({color:new T.Color(2.1,1.45,.78)});ring(new T.BoxGeometry(.145,.05,.034),warmth,24,1.797,.9);
 // 表の標識灯：外板に埋めこんだ小さなレンズ。
 const count=12,lean=-.38;
 ring(new T.TorusGeometry(.105,.022,8,24).rotateX(Math.PI/2),steel,count,2.66,.43,-lean,.5);
 const lamps=ring(new T.SphereGeometry(.1,18,8,0,TAU,0,Math.PI/2).scale(1,.38,1),new T.MeshBasicMaterial({color:'#fff'}),count,2.66,.425,-lean,.5);
 // 裏：推進器の胴、ひれ、脚の格納ふた。
 mesh(root,turned([[.98,-.98],[1.1,-1.0],[1.18,-.97],[1.2,-.88],[1.17,-.8]],0,1,72),trim);
 mesh(root,turned([[1.0,-.98],[.94,-.86]],0,1,72),dark).material.side=T.DoubleSide;
 ring(new T.BoxGeometry(.035,.085,.42),steel,36,1.42,-.795,.25);
 for(let i=0;i<3;i++){
  const pod=new T.Group(),a=i/3*TAU+.5;pod.rotation.y=a;root.add(pod);
  const lid=mesh(pod,new T.CylinderGeometry(.3,.33,.1,36),steel,0,-.475,2.36);lid.rotation.x=-.3;
  const foot=mesh(pod,new T.SphereGeometry(.2,24,10,0,TAU,Math.PI/2,Math.PI/2),trim,0,-.51,2.37);foot.scale.y=.5;foot.rotation.x=-.3;
 }
 const engine=mesh(root,new T.CircleGeometry(.96,64),shader({time,power},'varying vec2 p;void main(){p=position.xy/.96;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  `uniform float time,power;varying vec2 p;
  float noise(vec2 q){return sin(q.x)*sin(q.y);}
  void main(){float r=length(p),a=atan(p.y,p.x),t=time*(1.6+power*3.);
   float plasma=.5+.25*noise(vec2(a*5.+t,r*9.-t*2.))+.25*noise(vec2(a*11.-t*1.7,r*17.+t));
   float vane=smoothstep(.0,.25,abs(sin(a*9.-t*.6)))*smoothstep(.3,.38,r)+1.-smoothstep(.3,.38,r);
   vec3 c=mix(vec3(.03,.22,.34),vec3(.5,.95,1.),plasma)*vane*(.25+1.9*exp(-r*r*3.2))*(1.+power*1.2);
   c+=vec3(.9,1.,1.)*2.6*exp(-r*r*22.)+vec3(.35,.85,1.)*1.4*smoothstep(.05,.0,abs(r-.88));
   gl_FragColor=vec4(c,1.);${tail}}`),0,-.9,0);
 engine.rotation.x=Math.PI/2;

 // 操縦室。
 const cabin=new T.Group();root.add(cabin);
 const cloth=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.7,...o});
 const floorPaint=cloth('#1b2126',{roughness:.82}),suit=cloth('#8b9299',{metalness:.35,roughness:.5,emissive:'#31393f',emissiveIntensity:0}),leather=cloth('#4a2f22',{roughness:.48,clearcoat:.25,clearcoatRoughness:.5});
 const pores=keep(hide()),flesh=cloth('#a3b09a',{map:pores,bumpMap:pores,bumpScale:1.6,roughness:.46,clearcoat:.35,clearcoatRoughness:.38,sheen:.6,sheenColor:new T.Color('#c0d8a8'),sheenRoughness:.5,emissiveMap:pores,emissive:'#465142',emissiveIntensity:.4}),eyeBlack=metal({color:'#030405',metalness:0,roughness:.05,clearcoat:1,clearcoatRoughness:.02},T.MeshPhysicalMaterial);
 mesh(cabin,new T.CylinderGeometry(1.5,1.5,.06,48),floorPaint,0,.9,0);
 const shell=new T.CylinderGeometry(1.36,1.42,.26,40,1,true,Math.PI-1,2);mesh(cabin,shell,floorPaint,0,1.05,.02).material.side=T.DoubleSide;
 mesh(cabin,new T.BoxGeometry(1.45,.2,.34),dark,0,1.03,-.96);
 const screen=typeof document==='undefined'?null:(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#020708';g.fillRect(0,0,512,128);g.strokeStyle='#8fe9f0';g.fillStyle='#8fe9f0';g.lineWidth=1.6;
  for(const x of [66,446]){for(const r of [18,32,46]){g.globalAlpha=r===46?1:.45;g.beginPath();g.arc(x,64,r,0,TAU);g.stroke();}g.globalAlpha=1;for(let i=0;i<36;i++){const a=i/36*TAU;g.fillRect(x+49*cos(a),64+49*sin(a),2,2);}g.beginPath();g.moveTo(x,64);g.lineTo(x+32,36);g.stroke();}
  for(let j=0;j<3;j++){g.globalAlpha=1-j*.27;g.beginPath();for(let x=136;x<376;x+=2)g.lineTo(x,48+j*9+13*sin(x*.06+j)*cos(x*.017));g.stroke();}
  g.globalAlpha=.9;for(let i=0;i<40;i++)g.fillRect(138+i*6,112-(i*37%23),3,i*37%23);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return keep(t);
 })();
 const panel=mesh(cabin,new T.PlaneGeometry(1.22,.3),new T.MeshBasicMaterial({map:screen,color:new T.Color(1.35,1.35,1.35)}),0,1.215,-.9);panel.rotation.x=-.85;

 const pilot=new T.Group();pilot.position.set(0,.93,.12);pilot.scale.setScalar(1.16);cabin.add(pilot);
 mesh(pilot,new T.CylinderGeometry(.22,.34,.12,28),dark,0,.06,.06);
 const turnedBody=(points,z=.85)=>new T.LatheGeometry(new T.SplineCurve(points.map(p=>new T.Vector2(...p))).getPoints(22),30).scale(1,1,z);
 const back=mesh(pilot,turnedBody([[.01,0],[.24,.02],[.31,.2],[.3,.5],[.22,.66],[.01,.7]],.34),leather,0,.1,.27);back.rotation.x=.12;
 mesh(pilot,turnedBody([[.01,0],[.19,.02],[.2,.14],[.215,.3],[.17,.4],[.075,.445],[.065,.47]],.78),suit,0,.12,.02);
 mesh(pilot,new T.CylinderGeometry(.052,.066,.14,18),flesh,0,.6,.015);
 mesh(pilot,new T.TorusGeometry(.083,.018,10,28).rotateX(Math.PI/2),steel,0,.555,.015);
 const head=new T.Group();head.position.set(0,.86,0);pilot.add(head);
 // 頭：額が広く、あごへ細くなる一つの形。
 const skull=new T.SphereGeometry(.3,44,34),p=skull.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const low=max(0,-y/.3),high=max(0,y/.3);
  x*=(1.06+.1*high)*(1-.47*low**1.35);z*=(1.04+.08*high)*(1-.34*low**1.5);y*=y<0?1.14:1.02;
  const socket=exp(-((Math.abs(x)-.125)**2+(y+.005)**2*.8)/.0065);if(z<0)z+=.034*socket;
  if(z<0)z-=.012*exp(-(x*x*9+(y+.125)**2)/.0025);
  p.setXYZ(i,x,y,z);
 }
 skull.computeVertexNormals();mesh(head,skull,flesh);
 for(const s of [-1,1]){
  const eye=mesh(head,new T.SphereGeometry(.1,28,20),eyeBlack,s*.123,-.004,-.243);eye.scale.set(.8,1.18,.42);eye.rotation.set(.04,s*.42,s*.42);
  const lid=mesh(head,new T.TorusGeometry(.098,.0085,8,36),flesh,s*.123,-.004,-.25);lid.scale.set(.82,1.2,1);lid.rotation.copy(eye.rotation);
  mesh(head,new T.SphereGeometry(.0075,8,6),eyeBlack,s*.018,-.145,-.245);
 }
 const smile=mesh(head,new T.TorusGeometry(.055,.0055,6,20,2.1),eyeBlack,0,-.18,-.203);smile.rotation.set(.35,0,Math.PI+.52);
 const arms=[-1,1].map(s=>{
  const arm=new T.Group();arm.position.set(s*.185,.45,.01);pilot.add(arm);
  mesh(arm,new T.SphereGeometry(.066,18,12),suit);mesh(arm,new T.CapsuleGeometry(.044,.21,5,14),suit,0,-.13,0);
  const hand=mesh(arm,new T.SphereGeometry(.045,16,12),flesh,0,-.295,0);hand.scale.set(1,1.15,.55);
  for(const f of [-1,0,1]){const finger=mesh(arm,new T.CapsuleGeometry(.0125,.075,4,8),flesh,f*.028,-.37,0);finger.rotation.z=f*.24;}
  return arm;
 });

 // 風防：うすい色ガラスの内側と、反射だけを足す外側。
 const glass=new T.SphereGeometry(1.5,64,32,0,TAU,0,Math.PI/2);
 const tint=mesh(root,glass,shader({},'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  'varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(.012,.022,.026,.13+.5*f*f*f);}',{transparent:true,depthWrite:false}),0,1.05,0);

 const pane=metal({color:'#000',metalness:0,roughness:.025,ior:1.5,transparent:true,depthWrite:false,blending:T.AdditiveBlending},T.MeshPhysicalMaterial),shine=mesh(root,glass,pane,0,1.05,0);
 tint.scale.y=shine.scale.y=.9;tint.renderOrder=3;shine.renderOrder=4;
 // 空中線。
 mesh(root,new T.CylinderGeometry(.008,.018,.42,8),steel,0,2.6,0);mesh(root,new T.CylinderGeometry(.07,.1,.05,20),trim,0,2.4,0);
 for(const [x,l] of [[.9,.36],[1.02,.24]])mesh(root,new T.CylinderGeometry(.007,.014,l,8),steel,x,1.0+l/2,1.33);

 // レンズのにじみ。
 const spots=[],hue=[];
 for(let i=0;i<count;i++){const a=(i+.5)/count*TAU;spots.push(2.67*sin(a),.47,2.67*cos(a));hue.push(1,1,1);}
 spots.push(0,-1.02,0);hue.push(.5,.9,1);
 const halo=keep(new T.BufferGeometry());halo.setAttribute('position',new T.Float32BufferAttribute(spots,3));
 const glowColor=new T.Float32BufferAttribute(hue,3);halo.setAttribute('tint',glowColor);
 halo.setAttribute('size',new T.Float32BufferAttribute([...Array(count).fill(.85),3.4],1));
 const screenHigh={value:800},view=new T.Vector4(),bloom=new T.Points(halo,keep(shader({screenHigh,night},
  `attribute float size;attribute vec3 tint;uniform float screenHigh;varying vec3 c;
  void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(256.,size*length(modelMatrix[0].xyz)*projectionMatrix[1][1]*screenHigh*.5/max(.1,-p.z));}`,
  'uniform float night;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.,a=exp(-d*d*9.)*.55+exp(-d*d*60.);a*=smoothstep(1.,.7,d);gl_FragColor=vec4(c,a*mix(.3,.9,night));}',
  {transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
 bloom.frustumCulled=false;bloom.renderOrder=5;
 bloom.onBeforeRender=r=>{screenHigh.value=r.getCurrentViewport(view).w;};
 root.add(bloom);
 const beam=mesh(root,new T.CylinderGeometry(.86,1.9,4.6,48,1,true),shader({time,power,night},
  'varying vec2 q;varying vec3 n,v;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  `uniform float time,power,night;varying vec2 q;varying vec3 n,v;
  void main(){float soft=pow(abs(dot(normalize(n),normalize(v))),2.2),dust=.86+.14*sin(q.x*37.+sin(q.y*9.+time)*2.)*sin(q.y*15.+time*1.3);
   gl_FragColor=vec4(.55,.9,1.,pow(q.y,2.6)*soft*dust*(mix(.1,.3,night)+power*.1));}`,{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),0,-3.25,0);
 beam.renderOrder=2;

 const white=new T.Color(1.5,1.42,1.25),low=new T.Color(.16,.17,.18);
 let wave=0,facing=0,dim=-1,live=false;
 const brighten=()=>{for(const m of shiny)m.envMapIntensity=(live?1.15:mix(1,.3,dim))*(m===pane?.5:1);};
 return {root,textures:maps?Object.values(maps):[],
  // 撮った周りの景色を映す。
  reflect(texture){live=!!texture;filmed.value=live?1:0;for(const m of shiny)m.envMap=texture||env;brighten();},
  // 灯りはなめらかに明るさが動くだけ。強い点滅はさせない。
  light(now,{speed=0,greet=false,dark:evening=0,dt=.016}={}){
   time.value=now;power.value=min(1,max(0,speed));night.value=evening;
   if(dim!==evening){dim=evening;brighten();flesh.emissiveIntensity=.4+.5*evening;suit.emissiveIntensity=evening;}
   for(let i=0;i<count;i++){
    const k=(.5+.5*sin(now*1.5-i/count*TAU))**2;lamps.setColorAt(i,paint.copy(low).lerp(white,.25+.75*k));glowColor.setXYZ(i,k,.95*k,.8*k);
   }
   lamps.instanceColor.needsUpdate=true;glowColor.needsUpdate=true;
   // 来ている時はこちらを向いて手をふる。飛んでいる時は前を向いて操縦する。
   const ease=1-exp(-dt*5);
   wave+=((greet?1:0)-wave)*ease;facing+=((greet?Math.PI:0)-facing)*ease;
   pilot.rotation.y=facing;
   head.rotation.set(.03*sin(now*1.1)+.02*sin(now*2.3),(1-wave)*.34*sin(now*.6)*step(-.2,.6,sin(now*.23)),.07*wave*sin(now*1.7));
   pilot.scale.y=1.16*(1+.006*sin(now*1.9));
   arms[0].rotation.set(-1.2*(1-wave)-.1,0,-.2);
   arms[1].rotation.set(-1.2*(1-wave)-.1*wave,0,.2+wave*(2.35+.3*sin(now*6.2)));
  },
  dispose(){root.removeFromParent();root.traverse(o=>o.isInstancedMesh&&o.dispose());owned.forEach(o=>o.dispose());if(skin)for(const t of Object.values(skin))t.dispose();}};
}
