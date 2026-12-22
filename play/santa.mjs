import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';

// クリスマスの空を横切る、サンタクロースとソリと9頭のトナカイ。
// 模型の前は +X、上は +Y。1単位＝1m で組み、遠くからでも形が分かるよう拡大して飛ばす。
const {PI,sin,cos,max,min,hypot,atan2,asin}=Math,RAD=PI/180;
const FIRST=9,PAUSE=50,AGAIN=4,SECONDS=17,SCALE=1.45,MIDDLE=8.6;
const red='#c8202c',deep='#8f1420',white='#fbf7ef',gold='#e8b23c',fur='#876a50',dark='#4b3a2c',cream='#d9c7ab',horn='#d9bb87',skin='#f0c19c',black='#25201f',green='#2c7d49';

// ───── 飛び方（画面を作らずに検査できる計算） ─────
// 飛び始めの視線から道すじを決める。水平に近い視点では空、見下ろす視点では街の上を通す。
export function planFlight({position,direction,up=[0,1,0],fov=48,aspect=1.6,side=1}){
 const half=fov*RAD/2,wide=Math.atan(Math.tan(half)*aspect),pitch=asin(max(-1,min(1,direction[1])));
 let fx=direction[0],fz=direction[2];
 if(hypot(fx,fz)<.05){fx=up[0];fz=up[2];}
 const n=hypot(fx,fz)||1;fx/=n;fz/=n;
 const sky=4*RAD;
 let rise=pitch+half*.6;
 if(rise<sky&&sky-pitch<half*.75)rise=sky;
 rise=min(rise,55*RAD);
 let near=aspect<1?88:62;
 // 見下ろすときは地面まで届かない距離にとどめる。
 if(rise<0)near=max(9,min(near,.55*max(position[1],1)/sin(-rise)));
 const swing=min(80*RAD,(wide+atan2(MIDDLE*SCALE*1.35,near))/max(.35,cos(rise))+6*RAD);
 return {fx,fz,rise,near,swing,side,scale:SCALE*min(1,near/55)};
}
// u＝0〜1。カメラ（または飛び始めの場所）から見た位置。遠くから近づき、また遠ざかる。
export function flightPoint(plan,u){
 const v=2*u-1,a=plan.swing*v*plan.side,r=plan.near*(1+.75*v*v),e=plan.rise+(.035*sin(u*PI*3)+.03*v)*(plan.rise<0?.5:1);
 const c=r*cos(e),f=c*cos(a),s=c*sin(a);
 return [plan.fx*f-plan.fz*s,r*sin(e),plan.fz*f+plan.fx*s];
}

// ───── 模型 ─────
const at=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
function builder(){
 const list=[],color=new T.Color();
 function add(geo,paint,matrix){
  const g=geo.index?geo.toNonIndexed():geo.clone();
  if(matrix)g.applyMatrix4(matrix);
  g.deleteAttribute('uv');
  const count=g.attributes.position.count,data=new Float32Array(count*3);color.set(paint);
  for(let i=0;i<count;i++)color.toArray(data,i*3);
  g.setAttribute('color',new T.BufferAttribute(data,3));list.push(g);geo.dispose();
 }
 return {
  ball:(x,y,z,sx,sy,sz,c,rz=0)=>add(new T.SphereGeometry(1,16,11),c,at(x,y,z,0,0,rz,sx,sy,sz)),
  box:(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>add(new T.BoxGeometry(w,h,d),c,at(x,y,z,rx,ry,rz)),
  ring:(x,y,z,r,t,c,rx=0,ry=0,rz=0,sy=1)=>add(new T.TorusGeometry(r,t,7,20),c,at(x,y,z,rx,ry,rz,1,sy,1)),
  // a から b へ向かう、太さの変わる棒
  limb(a,b,r1,r2,c){
   const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r2,r1,d.length(),9);
   add(g,c,new T.Matrix4().compose(p.clone().lerp(q,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)));
  },
  tube:(points,r,c,n=24)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n,r,7),c),
  add,
  finish(){const g=mergeGeometries(list,false);for(const o of list)o.dispose();return g;}
 };
}
function deerBody(){
 const b=builder();
 b.ball(0,1.32,0,.82,.4,.33,fur);b.ball(.5,1.38,0,.42,.44,.33,fur);b.ball(-.55,1.36,0,.42,.41,.34,fur);
 b.ball(-.02,1.12,0,.62,.25,.25,cream);
 b.limb([.66,1.45,0],[1.12,2.06,0],.27,.17,fur);b.ball(.86,1.55,0,.27,.4,.23,cream,-.62);
 b.ball(1.22,2.16,0,.27,.2,.18,fur,-.25);b.limb([1.3,2.13,0],[1.62,1.98,0],.15,.105,fur);b.ball(1.62,1.98,0,.13,.115,.115,cream);
 b.ball(-.97,1.56,0,.15,.1,.09,white,.7);
 for(const s of [-1,1]){
  b.ball(1.3,2.22,s*.155,.04,.05,.035,black);
  b.ball(1.06,2.26,s*.27,.07,.055,.17,fur);
  // 角：後ろへ反った幹に、前向きの枝
  b.tube([[1.13,2.3,s*.09],[.98,2.62,s*.3],[.92,2.95,s*.42],[1.08,3.28,s*.4]],.036,horn,14);
  b.limb([1.03,2.5,s*.23],[1.36,2.72,s*.3],.03,.014,horn);
  b.limb([.95,2.8,s*.37],[1.26,3.02,s*.47],.028,.013,horn);
  b.limb([.93,2.95,s*.42],[.7,3.2,s*.5],.026,.012,horn);
 }
 // 赤い引き具と金の鈴
 b.ring(.5,1.38,0,.45,.045,red,0,PI/2,0,1.02);b.ring(-.12,1.32,0,.4,.04,red,0,PI/2,0,1.03);
 b.ring(.98,1.86,0,.225,.045,red,0,PI/2,.75);
 b.ball(.5,1.86,0,.075,.075,.075,gold);b.ball(1.17,1.68,0,.08,.08,.08,gold);
 for(const s of [-1,1]){b.ball(.5,1.4,s*.38,.06,.06,.06,gold);b.limb([.5,1.42,s*.42],[-.95,1.3,s*.36],.022,.022,deep);}
 return b.finish();
}
// 足は付け根が原点。上と下に分けて曲げる。
function upperLeg(){const b=builder();b.limb([0,.06,0],[0,-.56,0],.135,.075,fur);return b.finish();}
function lowerLeg(){const b=builder();b.limb([0,.03,0],[0,-.5,0],.07,.05,dark);b.ball(0,-.02,0,.075,.075,.075,fur);b.limb([0,-.48,0],[.03,-.6,0],.062,.085,black);return b.finish();}
function sleigh(){
 const b=builder(),shape=new T.Shape();
 shape.moveTo(-1.75,.62);shape.lineTo(1.15,.62);
 shape.bezierCurveTo(1.7,.66,2.0,1.05,1.92,1.62);shape.bezierCurveTo(1.88,1.9,1.55,1.92,1.52,1.68);
 shape.bezierCurveTo(1.48,1.3,1.1,1.22,.6,1.24);shape.bezierCurveTo(0,1.27,-.5,1.36,-.95,1.72);
 shape.bezierCurveTo(-1.3,2.05,-1.75,2.3,-2.2,2.2);shape.bezierCurveTo(-1.95,1.75,-2.1,1.1,-1.75,.62);
 for(const s of [-1,1]){
  const side=new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:14});
  b.add(side,red,at(0,0,s*.78-.05));
  b.tube([[-2.2,2.23,s*.79],[-1.62,2.1,s*.79],[-.95,1.74,s*.79],[-.2,1.35,s*.79],[.6,1.26,s*.79],[1.2,1.32,s*.79],[1.53,1.68,s*.79],[1.72,1.88,s*.79],[1.93,1.64,s*.79]],.055,gold,46);
  b.tube([[-1.5,.8,s*.88],[-.6,.92,s*.88],[.3,.8,s*.88],[1.25,.9,s*.88]],.03,gold,24);
  // そり板：前で大きく巻き上がる
  b.tube([[-2.35,.2,s*.72],[-1.5,.12,s*.72],[1.3,.12,s*.72],[2.15,.3,s*.72],[2.6,.85,s*.72],[2.42,1.35,s*.72],[2.08,1.22,s*.72]],.062,gold,52);
  for(const x of [-1.25,-.1,1.05])b.limb([x,.13,s*.72],[x,.68,s*.72],.045,.045,gold);
 }
 b.box(-.3,.66,0,2.9,.1,1.5,deep);b.box(1.52,1.12,0,.12,1.1,1.5,red,0,0,-.38);b.box(-1.83,1.42,0,.12,1.65,1.5,red,0,0,.16);
 b.box(-.12,1.02,0,.72,.62,1.46,deep);b.box(-.12,1.37,0,.78,.12,1.46,cream);b.box(-.52,1.72,0,.14,.75,1.46,deep,0,0,.12);
 // 大きな袋と、はみ出したプレゼント
 b.ball(-1.22,1.72,0,.68,.86,.68,'#a9783f');b.ball(-1.18,2.42,.05,.42,.32,.42,'#b98a4e');b.ring(-1.18,2.5,.05,.33,.05,gold,PI/2);
 const gift=(x,y,z,w,c,r,rz)=>{b.box(x,y,z,w,w,w,c,0,rz,.12);b.box(x,y,z,w*1.03,w*1.03,w*.2,r,0,rz,.12);b.box(x,y,z,w*.2,w*1.03,w*1.03,r,0,rz,.12);};
 gift(-1.34,2.7,.16,.42,green,gold,.3);gift(-1.02,2.66,-.2,.34,'#3a78b8',white,.7);gift(-1.5,2.56,-.35,.36,'#f0d25c',red,1.1);
 gift(-1.35,1.02,.45,.4,'#3a78b8',gold,.2);
 // サンタクロース（座った姿）
 b.ball(-.02,1.98,0,.47,.56,.5,red);b.ring(-.02,1.86,0,.485,.07,black,PI/2);b.box(.46,1.86,0,.07,.18,.22,gold);
 b.box(.4,2.12,0,.1,.5,.13,white,0,0,.25);b.ring(.02,2.42,0,.24,.09,white,PI/2);
 for(const s of [-1,1]){b.limb([.05,1.55,s*.24],[.68,1.5,s*.26],.2,.17,red);b.limb([.68,1.5,s*.26],[.8,1,s*.26],.16,.15,black);b.ball(.9,.92,s*.26,.22,.12,.14,black);}
 b.ball(.04,2.72,0,.27,.29,.27,skin);b.ball(.31,2.72,0,.065,.06,.065,'#e59a7e');
 b.ball(.16,2.52,0,.27,.3,.27,white);b.ball(.24,2.36,0,.18,.26,.19,white);
 for(const s of [-1,1]){b.ball(.29,2.64,s*.1,.07,.05,.12,white);b.ball(.27,2.79,s*.1,.03,.038,.03,black);b.ball(.26,2.87,s*.1,.04,.024,.07,white);}
 b.ring(.02,2.91,0,.235,.085,white,PI/2);
 b.limb([.02,2.92,0],[-.13,3.24,0],.24,.13,red);b.limb([-.13,3.23,0],[-.42,3.34,.04],.13,.05,red);b.ball(-.48,3.32,.05,.1,.1,.1,white);
 // 手綱を持つ左手
 b.limb([.02,2.22,-.42],[.4,1.98,-.5],.15,.13,red);b.limb([.4,1.98,-.5],[.74,2.1,-.3],.13,.11,red);b.ring(.72,2.09,-.31,.1,.05,white,0,PI/2);b.ball(.83,2.13,-.26,.11,.11,.11,black);
 return b.finish();
}
// 手をふる右うで。肩が原点。
function wavingArm(){const b=builder();b.limb([0,0,0],[.16,.42,.14],.15,.13,red);b.limb([.16,.42,.14],[.2,.82,.12],.13,.11,red);b.ring(.2,.82,.12,.1,.05,white,PI/2);b.ball(.2,.97,.12,.12,.14,.1,black);return b.finish();}

const PAIRS=[5.1,8.05,11,13.95],team=[...PAIRS.flatMap(x=>[[x,-.72],[x,.72]]),[16.9,0]];
const HIPS=[[.52,1.18,.17,0],[.52,1.18,-.17,.5],[-.6,1.2,.18,2.7],[-.6,1.2,-.18,3.2]];
function reins(){
 const b=builder();
 for(const s of [-1,1]){
  b.tube([[.83,2.13,s<0?-.26:-.2],[2.6,1.8,s*.3],[5.1,1.92,s*.3],[8.05,1.9,s*.3],[11,1.9,s*.3],[13.95,1.9,s*.3],[16.4,1.72,s*.3],[17.4,1.5,s*.35]],.026,deep,60);
  b.limb([2.5,.68,s*.72],[4.2,1.3,s*.4],.035,.035,gold);
 }
 for(const x of PAIRS)b.limb([x-.95,1.3,-1.08],[x-.95,1.3,1.08],.035,.035,gold);
 b.limb([4.1,1.3,0],[15.95,1.3,0],.032,.032,deep);
 return b.finish();
}
function glowTexture(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.22,'rgba(255,255,255,.9)');r.addColorStop(.5,'rgba(255,255,255,.28)');r.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
export function createSleighTeam(){
 const root=new T.Group(),glow={value:.2};
 const material=new T.MeshLambertMaterial({vertexColors:true,fog:false,side:T.DoubleSide});
 // 夜でも色が沈まないよう、塗った色そのものを少し光らせる。
 material.onBeforeCompile=shader=>{shader.uniforms.ownGlow=glow;shader.fragmentShader='uniform float ownGlow;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*ownGlow;');};
 const mesh=(geo,parent=root)=>{const m=new T.Mesh(geo,material);m.frustumCulled=false;parent.add(m);return m;};
 const many=(geo,n)=>{const m=new T.InstancedMesh(geo,material,n);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);return m;};
 const sled=new T.Group();root.add(sled);mesh(sleigh(),sled);
 const arm=mesh(wavingArm(),sled);arm.position.set(0,2.22,.42);
 mesh(reins());
 const bodies=many(deerBody(),team.length),uppers=many(upperLeg(),team.length*4),lowers=many(lowerLeg(),team.length*4);
 const dot=glowTexture();
 const noseMat=new T.SpriteMaterial({map:dot,color:'#ff2a1c',transparent:true,depthWrite:false,fog:false,toneMapped:false}),nose=new T.Sprite(noseMat);root.add(nose);
 const core=new T.Mesh(new T.SphereGeometry(.15,14,10),new T.MeshBasicMaterial({color:'#ff3020',fog:false,toneMapped:false}));core.frustumCulled=false;root.add(core);
 const body=new T.Matrix4(),hip=new T.Matrix4(),knee=new T.Matrix4(),out=new T.Matrix4(),turn=new T.Matrix4(),tip=new T.Vector3();
 function pose(time,phase){
  glow.value=phase==='night'?.62:phase==='sunset'?.3:.16;
  team.forEach(([x,z],i)=>{
   const beat=time*8.4+i*.9,lift=.13*sin(beat);
   body.makeRotationZ(.07*cos(beat));body.setPosition(x,lift+.04*sin(time*1.7+i),z);bodies.setMatrixAt(i,body);
   if(i===team.length-1)tip.set(1.76,2,0).applyMatrix4(body);
   HIPS.forEach(([hx,hy,hz,offset],j)=>{
    const front=hx>0,swing=sin(beat+offset),bend=max(0,cos(beat+offset));
    hip.makeRotationZ((front?.32:-.1)+swing*.72);hip.setPosition(hx,hy,hz);hip.premultiply(body);uppers.setMatrixAt(i*4+j,hip);
    turn.makeRotationZ(front?-.25-1.25*bend:-.3-.85*bend);knee.makeTranslation(0,-.54,0).multiply(turn);
    out.multiplyMatrices(hip,knee);lowers.setMatrixAt(i*4+j,out);
   });
  });
  for(const m of [bodies,uppers,lowers])m.instanceMatrix.needsUpdate=true;
  sled.rotation.z=.035*sin(time*1.9);sled.position.y=.07*sin(time*1.9+1);
  arm.rotation.x=.42+.45*sin(time*5.2);
  core.position.copy(tip);nose.position.copy(tip);nose.scale.setScalar((phase==='day'?1.1:2.6)*(1+.12*sin(time*4)));noseMat.opacity=phase==='day'?.5:.85;
 }
 function dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();});material.dispose();core.material.dispose();noseMat.dispose();dot.dispose();}
 return {root,pose,dot,dispose};
}

// ───── 街の空へ ─────
// 道すじは街の中に固定する。乗っている視点だけ、乗り物が進んだ分を足す。視点の切り替えや巻き戻しの飛びは足さない。
export function createCarrier(){
 let key=null,last=null;
 return (view,ride)=>{
  const changed=key!==null&&key!==view,step=[0,0,0];
  if(ride&&last&&!changed){const d=ride.map((v,i)=>v-last[i]);if(hypot(...d)<20)d.forEach((v,i)=>step[i]=v);}
  key=view;last=ride?[...ride]:null;
  return {changed,step};
 };
}
export function createSanta(scene,{calm=false}={}){
 const sleighTeam=createSleighTeam(),{root}=sleighTeam;root.visible=false;scene.add(root);
 const COUNT=calm?0:150,places=new Float32Array(COUNT*3),shades=new Float32Array(COUNT*4),seeds=Array.from({length:COUNT},(_,i)=>{const r=k=>{const v=sin((i+1)*k)*43758.5453;return v-Math.floor(v);};return [r(12.9898),r(78.233),r(37.719),r(4.1414)];});
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.BufferAttribute(places,3));dust.setAttribute('color',new T.BufferAttribute(shades,4));
 const dustMaterial=new T.PointsMaterial({map:sleighTeam.dot,size:1.9,vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false}),trail=new T.Points(dust,dustMaterial);
 trail.frustumCulled=false;trail.visible=false;scene.add(trail);
 const anchor=new T.Vector3(),look=new T.Vector3(),top=new T.Vector3(),here=new T.Vector3(),ahead=new T.Vector3(),forward=new T.Vector3(),right=new T.Vector3(),upward=new T.Vector3(),basis=new T.Matrix4();
 const carry=createCarrier();let wait=FIRST,plan=null,clock=0,side=1;
 const put=(u,v)=>v.fromArray(flightPoint(plan,u)).add(anchor);
 function hide(){root.visible=trail.visible=false;}
 function land(){plan=null;wait=PAUSE;hide();}
 function begin(camera){
  camera.updateMatrixWorld();camera.getWorldDirection(look);top.set(0,1,0).transformDirection(camera.matrixWorld);
  plan=planFlight({position:camera.position.toArray(),direction:look.toArray(),up:top.toArray(),fov:camera.fov,aspect:camera.aspect,side});
  side=-side;clock=0;anchor.copy(camera.position);
 }
 // view：視点の名前。ride：乗っている乗り物の位置（止まった視点では null）。
 function update({dt,camera,phase='day',active=true,view='',ride=null}){
  const {changed,step}=carry(view,ride);
  if(!active){hide();return;}
  if(plan){
   anchor.x+=step[0];anchor.y+=step[1];anchor.z+=step[2];
   // 切り替えた先の画面に入っていなければ、少し待ってその視点で飛び直す。
   if(changed){camera.updateMatrixWorld();put(clock/SECONDS,here);const far=here.distanceTo(camera.position)>260;here.project(camera);if(far||here.z>1||Math.abs(here.x)>1.1||Math.abs(here.y)>1.1){land();wait=AGAIN;}}
  }
  if(!plan){wait-=dt;if(wait>0)return;begin(camera);}
  clock+=dt;const u=clock/SECONDS;
  if(u>=1){land();return;}
  put(u,here);put(min(1.02,u+.012),ahead);
  forward.copy(ahead).sub(here).normalize();right.crossVectors(forward,top.set(0,1,0)).normalize();upward.crossVectors(right,forward);
  // 曲がる内側へ少し傾ける
  const bank=.16*plan.side;top.copy(upward).multiplyScalar(cos(bank)).addScaledVector(right,sin(bank));right.crossVectors(forward,top);
  basis.makeBasis(forward,top,right);root.quaternion.setFromRotationMatrix(basis);
  root.scale.setScalar(plan.scale);root.position.copy(here).addScaledVector(forward,-MIDDLE*plan.scale);
  root.visible=true;sleighTeam.pose(clock,phase);
  if(!COUNT)return;
  trail.visible=true;dustMaterial.size=(phase==='day'?2.5:2.3)*plan.scale/SCALE;
  for(let i=0;i<COUNT;i++){
   const [a,b,c,d]=seeds[i],life=(a+clock*.34)%1,past=u-life*.17;
   if(past<=0){shades[i*4+3]=0;continue;}
   put(past,here);const spread=(.5+life*3.2)*plan.scale;
   here.addScaledVector(forward,-(MIDDLE+2)*plan.scale);
   places[i*3]=here.x+(b-.5)*spread;places[i*3+1]=here.y+(c-.35)*spread-life*life*5*plan.scale;places[i*3+2]=here.z+(d-.5)*spread;
   const warm=b>.55;shades[i*4]=1;shades[i*4+1]=warm?.66:.9;shades[i*4+2]=warm?.08:.42;
   shades[i*4+3]=(1-life*life)*min(1,life*14)*(.72+.28*sin(clock*9+i*2.1));
  }
  dust.attributes.position.needsUpdate=dust.attributes.color.needsUpdate=true;
 }
 function dispose(){sleighTeam.dispose();trail.removeFromParent();dust.dispose();dustMaterial.dispose();}
 return {update,hide,dispose,call(){wait=0;},get flying(){return !!plan;},root};
}
