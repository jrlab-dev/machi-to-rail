// UFOの模型。宇宙で横切る時と、街で乗る時の両方で使う。直径は約7m、前は -Z。
// 外板の模様と映り込みはその場で描く。画像は読み込まない。
import * as T from 'three';

const TAU=Math.PI*2,{sin,cos,min,max}=Math;
const canvas=(w,h,paint)=>{
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return new T.CanvasTexture(c);
};
// 上半分が表、下半分が裏。明るさがそのまま凹凸にもなる。
function plates(g,w,h){
 let seed=7;const random=()=>(seed=seed*16807%2147483647)/2147483647;
 g.fillStyle='#dfe3e6';g.fillRect(0,0,w,h);
 const line=(x,y,a,b)=>{g.fillStyle='#59646d';g.fillRect(x,y,a,b);g.fillStyle='#f8fbfc';g.fillRect(x+(a<b?a:0),y+(a<b?0:b),a<b?1:a,a<b?b:1);};
 for(const [y,rows] of [[0,[[0,.2,24],[.2,.56,12],[.56,1,24]]],[h/2,[[0,.3,12],[.3,.66,24],[.66,1,16]]]])for(const [a,b,n] of rows){
  const y0=y+a*h/2,high=(b-a)*h/2;
  for(let i=0;i<n;i++){
   const x=i*w/n,tone=212+Math.round(random()*26);
   g.fillStyle=`rgb(${tone-3},${tone},${tone+3})`;g.fillRect(x,y0,w/n,high);
   if(n===12&&i%3===1){g.fillStyle='#b9c3ca';g.fillRect(x+w/n*.24,y0+high*.28,w/n*.52,high*.44);g.strokeStyle='#66727b';g.lineWidth=2;g.strokeRect(x+w/n*.24,y0+high*.28,w/n*.52,high*.44);}
   g.fillStyle='#7d8890';
   for(let k=1;k<7;k++)for(const e of [5,high-7])g.fillRect(x+k*w/n/7-1,y0+e,2,2);
  }
  for(let i=0;i<n;i++)line(i*w/n,y0,2,high);
  line(0,y0,w,2);
 }
 // だいだい色の帯。遠くからでもこの機体と分かる目印。
 g.fillStyle='#f0742a';g.fillRect(0,h*.43,w,h*.035);g.fillStyle='#fff6e8';g.fillRect(0,h*.468,w,h*.006);
}
// 金属に映る空と地面。
function sky(g,w,h){
 const a=g.createLinearGradient(0,0,0,h);
 for(const [p,c] of [[0,'#3f86c4'],[.3,'#9fd0ee'],[.47,'#fbfeff'],[.5,'#dfe7dc'],[.53,'#7b8a70'],[.75,'#4a5748'],[1,'#39443e']])a.addColorStop(p,c);
 g.fillStyle=a;g.fillRect(0,0,w,h);
 for(const [x,y,r,k] of [[.2,.24,.11,1],[.62,.33,.07,.8],[.86,.2,.06,.7],[.42,.4,.05,.6]]){
  const b=g.createRadialGradient(x*w,y*h,0,x*w,y*h,r*w);b.addColorStop(0,`rgba(255,255,255,${k})`);b.addColorStop(.45,`rgba(255,255,255,${k*.55})`);b.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=b;g.fillRect(0,0,w,h);
 }
}

export function buildUfo(){
 const root=new T.Group(),owned=new Set();root.name='UFO';
 const keep=o=>{owned.add(o);return o;};
 const mesh=(parent,geometry,material,x=0,y=0,z=0)=>{const m=new T.Mesh(keep(geometry),keep(material));m.position.set(x,y,z);parent.add(m);return m;};
 // 模様が伸びないよう、縦の割りつけを実際の長さに合わせる。
 const turned=(line,from,to,parts=72)=>{
  // 長い面は途中で区切る。区切らないと継ぎ目が折れて見える。
  const points=line.flatMap((p,i)=>{const q=line[i+1];if(!q)return [p];const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.16);return Array.from({length:n},(_,k)=>[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n]);});
  const g=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),parts),run=[0],uv=g.attributes.uv;
  for(let i=1;i<points.length;i++)run.push(run[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  for(let i=0;i<uv.count;i++)uv.setY(i,T.MathUtils.lerp(from,to,run[i%points.length]/run.at(-1)));
  return g;
 };
 const skin=canvas(1024,512,plates),env=canvas(256,128,sky);
 if(skin){skin.colorSpace=T.SRGBColorSpace;skin.wrapS=T.RepeatWrapping;skin.anisotropy=8;keep(skin);}
 if(env){env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;keep(env);}
 const shiny=[],metal=o=>{const m=new T.MeshStandardMaterial({envMap:env,...o});shiny.push(m);return m;};
 const plate=metal({color:'#f4f7f9',map:skin,bumpMap:skin,bumpScale:1.6,metalness:.82,roughness:.3});
 const dark=metal({color:'#2c3a46',metalness:.75,roughness:.38}),trim=metal({color:'#e9eef1',metalness:.95,roughness:.16});

 const top=mesh(root,turned([[3.36,.12],[3.3,.19],[2.95,.33],[2.5,.49],[2.1,.66],[1.84,.79]],.52,1),plate);
 mesh(root,turned([[1.0,-.86],[1.12,-.83],[1.9,-.64],[2.6,-.43],[3.3,-.17],[3.36,-.1]],0,.5),plate);
 top.castShadow=true;
 // ふち：金属の輪ではさんだ黒い溝に、灯りが流れる。
 mesh(root,turned([[3.3,-.17],[3.5,-.13],[3.52,-.085],[3.42,-.07],[3.42,.09],[3.52,.105],[3.5,.15],[3.3,.2]],0,1,96),trim);
 mesh(root,new T.CylinderGeometry(3.43,3.43,.17,96,1,true),dark,0,.01,0);
 // 風防のつけ根と、そのまわりの小窓。
 mesh(root,turned([[1.86,.76],[1.86,.82],[1.74,.86],[1.7,1.02],[1.62,1.07],[1.5,1.07],[1.46,1.0]],0,1,64),trim);
 mesh(root,new T.CylinderGeometry(1.735,1.752,.11,64,1,true),dark,0,.94,0);

 const at=new T.Matrix4(),paint=new T.Color(),spin=new T.Quaternion(),size=new T.Vector3(1,1,1),spot=new T.Vector3(),up=new T.Vector3(0,1,0);
 const ring=(geometry,material,count,radius,y,tilt=0)=>{
  const m=new T.InstancedMesh(keep(geometry),keep(material),count),lean=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),tilt);
  for(let i=0;i<count;i++){const a=i/count*TAU;m.setMatrixAt(i,at.compose(spot.set(radius*sin(a),y,radius*cos(a)),spin.setFromAxisAngle(up,a).multiply(lean),size));}
  m.frustumCulled=false;root.add(m);return m;
 };
 const lit=()=>new T.MeshBasicMaterial({color:'#fff'});
 const edge=ring(new T.BoxGeometry(.3,.085,.03),lit(),36,3.445,.01);
 ring(new T.BoxGeometry(.17,.075,.02),new T.MeshBasicMaterial({color:'#ffe2a0'}),20,1.752,.94);
 const count=12,slope=Math.atan2(2.24-3.01,.58-.35)+Math.PI/2;
 ring(new T.CylinderGeometry(.2,.24,.07,20),dark,count,2.62,.475,-slope*.52);
 const lamps=ring(new T.SphereGeometry(.15,16,8,0,TAU,0,Math.PI/2),lit(),count,2.63,.5,-slope*.52);
 // 裏：三つの脚受けと、回る推進器。
 for(let i=0;i<3;i++){const a=i/3*TAU+.5;mesh(root,new T.SphereGeometry(.36,20,10),trim,2.35*sin(a),-.5,2.35*cos(a)).scale.y=.55;}
 mesh(root,turned([[1.02,-.95],[1.12,-.95],[1.17,-.86],[1.1,-.8]],0,1,48),trim);
 const time={value:0},power={value:0},night={value:0};
 const engine=mesh(root,new T.CircleGeometry(1.04,48),new T.ShaderMaterial({uniforms:{time,power},
  vertexShader:'varying vec2 p;void main(){p=position.xy/1.04;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,power;varying vec2 p;
  void main(){float r=length(p),a=atan(p.y,p.x);
   float fan=.5+.5*sin(a*7.+r*5.-time*(3.+power*5.));
   float ring=smoothstep(.08,.0,abs(r-.78))+smoothstep(.05,.0,abs(r-.46))*.7;
   vec3 c=mix(vec3(.02,.13,.17),vec3(.16,.85,.82),fan*smoothstep(1.,.25,r)*.8);
   c+=ring*vec3(.5,1.,.92)+smoothstep(.34,.0,r)*vec3(.9,1.,.96)*(1.+power*.5);
   gl_FragColor=vec4(c,1.);}`}),0,-.9,0);
 engine.rotation.x=Math.PI/2;

 // 操縦室。床・計器台・椅子・小さな操縦士。
 const cabin=new T.Group();root.add(cabin);
 const paintwork=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.62,...o});
 const navy=paintwork('#27404f'),orange=paintwork('#f0742a',{emissive:'#8a3208',emissiveIntensity:0}),suit=paintwork('#eef4f6',{emissive:'#6f8f96',emissiveIntensity:0}),mint=paintwork('#8fe08a',{roughness:.5,emissive:'#1f5a2c',emissiveIntensity:.35}),black=metal({color:'#0c1216',metalness:.1,roughness:.08});
 mesh(cabin,new T.CylinderGeometry(1.5,1.5,.06,48),navy,0,.9,0);
 mesh(cabin,new T.CylinderGeometry(1.36,1.42,.3,32,1,true,Math.PI-.85,1.7),metal({color:'#3c5868',metalness:.5,roughness:.4,side:T.DoubleSide}),0,1.08,.02);
 mesh(cabin,new T.BoxGeometry(1.5,.24,.3),navy,0,1.04,-.98);
 const screen=canvas(256,64,(g,w,h)=>{
  g.fillStyle='#062a33';g.fillRect(0,0,w,h);g.strokeStyle='#6ff5e0';g.lineWidth=3;
  for(const x of [34,222]){g.beginPath();g.arc(x,32,20,0,TAU);g.moveTo(x,32);g.lineTo(x+14,20);g.stroke();}
  g.beginPath();for(let x=72;x<184;x+=4)g.lineTo(x,30+14*sin(x*.13)*cos(x*.041));g.stroke();
  for(let i=0;i<10;i++){g.fillStyle=i%3?'#ffd66b':'#ff7d5c';g.fillRect(74+i*11,52,7,6);}
 });
 if(screen){screen.colorSpace=T.SRGBColorSpace;keep(screen);}
 const panel=mesh(cabin,new T.PlaneGeometry(1.25,.34),new T.MeshBasicMaterial({map:screen,color:screen?'#fff':'#6ff5e0'}),0,1.24,-.9);panel.rotation.x=-.85;
 const pilot=new T.Group();pilot.position.set(0,.93,.1);pilot.scale.setScalar(1.18);cabin.add(pilot);
 mesh(pilot,new T.CylinderGeometry(.3,.38,.14,24),navy,0,.07,.06);
 const back=mesh(pilot,new T.CapsuleGeometry(.3,.26,6,18),orange,0,.42,.3);back.scale.z=.42;
 const body=mesh(pilot,new T.SphereGeometry(.25,20,14),suit,0,.34,.02);body.scale.set(1,1.15,.85);
 mesh(pilot,new T.TorusGeometry(.17,.035,8,24),orange,0,.57,.02).rotation.x=Math.PI/2;
 const head=new T.Group();head.position.set(0,.8,0);pilot.add(head);
 mesh(head,new T.SphereGeometry(.34,28,20),mint).scale.set(1.12,.94,.98);
 for(const s of [-1,1]){
  const eye=mesh(head,new T.SphereGeometry(.125,18,14),black,s*.155,.02,-.268);eye.scale.set(.86,1.18,.5);eye.rotation.z=s*.3;
  mesh(head,new T.SphereGeometry(.03,8,6),new T.MeshBasicMaterial({color:'#fff'}),s*.155+.035,.085,-.335);
  const stalk=mesh(head,new T.CylinderGeometry(.018,.024,.2,8),mint,s*.16,.38,0);stalk.rotation.z=-s*.35;
  mesh(head,new T.SphereGeometry(.055,12,8),new T.MeshBasicMaterial({color:'#ffd66b'}),s*.2,.49,0);
 }
 const smile=mesh(head,new T.TorusGeometry(.075,.014,6,14,Math.PI),black,0,-.13,-.312);smile.rotation.set(.25,0,Math.PI);
 const arms=[-1,1].map(s=>{
  const arm=new T.Group();arm.position.set(s*.22,.46,0);pilot.add(arm);
  mesh(arm,new T.CapsuleGeometry(.055,.2,4,10),suit,0,-.13,0);mesh(arm,new T.SphereGeometry(.078,12,10),mint,0,-.3,0);return arm;
 });

 // 風防：正面は澄んで、縁ほど空を映す。
 const dome=mesh(root,new T.SphereGeometry(1.5,48,24,0,TAU,0,Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{night},
  vertexShader:'varying vec3 n,v,w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);w=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform float night;varying vec3 n,v,w;
  void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.6);vec3 d=normalize(w);
   float shine=pow(max(0.,dot(d,normalize(vec3(-.5,.72,.48)))),90.)+.35*smoothstep(.03,.0,abs(d.y-.62-.12*d.x))*smoothstep(.15,.6,-d.x+d.z*.5);
   vec3 c=mix(vec3(.62,.9,.98),vec3(.93,.99,1.),f)*(1.-night*.45);
   gl_FragColor=vec4(c+shine*(1.-night*.5),clamp(.07+f*.72+shine*.85,0.,.92));}`}),0,1.05,0);
 dome.scale.y=.92;dome.renderOrder=3;
 mesh(root,new T.SphereGeometry(.07,12,8),trim,0,2.45,0);

 // 灯りのにじみ。機体の大きさに合わせて変わる。
 const spots=[],tint=[];
 for(let i=0;i<count;i++){const a=i/count*TAU;spots.push(2.66*sin(a),.56,2.66*cos(a));tint.push(1,1,1);}
 spots.push(0,-1.05,0);tint.push(.45,1,.92);
 const halo=keep(new T.BufferGeometry());halo.setAttribute('position',new T.Float32BufferAttribute(spots,3));
 const glowColor=new T.Float32BufferAttribute(tint,3);halo.setAttribute('color',glowColor);
 halo.setAttribute('size',new T.Float32BufferAttribute([...Array(count).fill(.95),3.6],1));
 const screenHigh={value:800},bloom=new T.Points(halo,keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{screenHigh,night},
  vertexShader:`attribute float size;attribute vec3 color;uniform float screenHigh;varying vec3 c;
  void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(256.,size*length(modelMatrix[0].xyz)*projectionMatrix[1][1]*screenHigh*.5/max(.1,-p.z));}`,
  fragmentShader:'uniform float night;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.4);gl_FragColor=vec4(c,a*mix(.42,.95,night));}'})));
 const buffer=new T.Vector2();bloom.frustumCulled=false;bloom.renderOrder=4;
 bloom.onBeforeRender=r=>{const v=r.getCurrentViewport?.(buffer4);screenHigh.value=v?v.w:r.getDrawingBufferSize(buffer).y;};
 root.add(bloom);
 const buffer4=new T.Vector4();
 // 推進器の下へ、うすく伸びる光。
 const beam=mesh(root,new T.CylinderGeometry(.92,1.75,4.4,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time,power,night},
  vertexShader:'varying vec2 q;varying vec3 n,v;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform float time,power,night;varying vec2 q;varying vec3 n,v;
  void main(){float soft=pow(abs(dot(normalize(n),normalize(v))),1.5),band=.8+.2*sin(q.y*26.+time*5.);
   gl_FragColor=vec4(.45,1.,.92,q.y*q.y*soft*band*(mix(.17,.34,night)+power*.14));}`}),0,-3.1,0);
 beam.renderOrder=2;

 const warm=new T.Color('#ffcf5c'),cool=new T.Color('#4ff0dc'),low=new T.Color('#0e4a50');
 let wave=0,facing=0,dim=-1;
 return {root,
  // 灯りはなめらかに流れるだけ。強い点滅はさせない。
  light(now,{speed=0,greet=false,dark:evening=0,dt=.016}={}){
   time.value=now;power.value=min(1,max(0,speed));night.value=evening;
   if(dim!==evening){dim=evening;for(const m of shiny)m.envMapIntensity=1.05-.8*evening;mint.emissiveIntensity=.3+1.1*evening;suit.emissiveIntensity=.55*evening;orange.emissiveIntensity=.5*evening;}
   for(let i=0;i<count;i++){
    paint.copy(warm).lerp(cool,.5+.5*sin(now*1.9-i/count*TAU*2));lamps.setColorAt(i,paint);glowColor.setXYZ(i,paint.r,paint.g,paint.b);
   }
   lamps.instanceColor.needsUpdate=true;glowColor.needsUpdate=true;
   for(let i=0;i<36;i++){const k=.5+.5*sin(i/36*TAU*3-now*(2.2+power.value*1.6));edge.setColorAt(i,paint.copy(low).lerp(cool,k*k));}
   edge.instanceColor.needsUpdate=true;
   // 来ている時はこちらを向いて手をふる。飛んでいる時は前を向いて操縦する。
   const ease=1-Math.exp(-dt*6);
   wave+=((greet?1:0)-wave)*ease;facing+=((greet?Math.PI:0)-facing)*ease;
   pilot.rotation.y=facing;
   head.rotation.set(.04*sin(now*1.3),(1-wave)*.3*sin(now*.7),.1*wave*sin(now*3.1));head.position.y=.8+.012*sin(now*2.6);
   arms[0].rotation.set(-1.15*(1-wave),0,-.35-.1*wave);
   arms[1].rotation.set(-1.15*(1-wave),0,.35+wave*(2.2+.42*sin(now*8)));
  },
  dispose(){root.removeFromParent();root.traverse(o=>o.isInstancedMesh&&o.dispose());owned.forEach(o=>o.dispose());}};
}
