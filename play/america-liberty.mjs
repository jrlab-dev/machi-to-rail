import * as T from './vendor/three.module.js';
import {kit,board} from './america-detail.mjs';
const {PI,sin,cos,abs,max,sqrt}=Math, green='#61b49e',shade='#337d73',edge='#86ccb0',deep='#255e58',skin='#7abda4',hair='#519f8b';
const V=(...a)=>new T.Vector3(...a);
const clamp=t=>max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const bump=(x,at,w)=>Math.exp(-(((x-at)/w)**2));
// Smooth interpolation through rows of [position, value, value...].
function curve(keys,y){
 let i=0;while(i<keys.length-2&&y>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],p=keys[i-1]||a,n=keys[i+2]||b,h=b[0]-a[0],t=clamp((y-a[0])/h);
 return a.slice(1).map((v,j)=>{
  const k=j+1,m=(b[k]-p[k])/(b[0]-p[0])*h,q=(n[k]-a[k])/(n[0]-a[0])*h;
  return v+t*(m+t*(3*(b[k]-v)-2*m-q+t*(2*(v-b[k])+m+q)));
 });
}
// Section tables: height, half width, half depth, then centre offsets.
const SKULL=[[51.78,.02,.02,1.2],[51.86,.34,.3,1.2],[52.05,.66,.55,1.06],[52.4,1,.94,.78],[52.9,1.33,1.32,.48],[53.5,1.57,1.62,.26],[54.2,1.71,1.84,.1],[55,1.76,1.96,0],[55.8,1.76,2,-.02],[56.6,1.71,1.96,-.06],[57.4,1.55,1.8,-.1]];
const NOSE=[[53.42,0,.2],[53.54,.2,.22],[53.68,.6,.24],[53.84,.66,.22],[54.3,.47,.18],[54.8,.27,.16],[55.1,.13,.2],[55.4,0,.3]];
const SCALP=[[51.8,1.15,1.25,-.35],[52.6,1.5,1.5,-.2],[53.5,1.7,1.75,0],[54.2,1.74,1.85,.05],[55,1.77,1.96,0],[55.8,1.77,2,-.02],[56.6,1.71,1.96,-.06],[57.4,1.55,1.8,-.1],[58.1,1.15,1.35,-.1],[58.6,.03,.03,-.1]];
const HAIRLINE=[[0,56.15],[.5,56],[.9,55.5],[1.2,54.5],[1.5,53.2],[1.9,52.3],[PI,51.9]];
const DIADEM=[[0,.14],[.12,.14],[.2,0],[.78,.08],[.86,.28],[1,.28]];
const BODY=[[24.3,5.3,4.1,0,0],[27,5.1,4,0,0],[31,4.75,3.8,.1,0],[35,4.4,3.6,.2,0],[38.5,4.25,3.4,.25,0],[41,3.85,3,.15,0],[43,3.6,2.8,.05,0],[45.5,3.85,2.95,0,0],[47.5,4.1,2.9,0,0],[49,4.15,2.5,0,0],[50,3.6,2.05,0,0],[50.7,2.5,1.65,0,-.05],[51.3,1.5,1.35,0,-.1]];
const PLEATS=[[24.4,.85],[33,.65],[40,.4],[43,.22],[47,.26],[50,.16],[51,.08]];
const ROLL=[[0,-.4],[.12,.1],[.35,.24],[.6,.22],[.82,.05],[1,-.85]];
export function liberty(root){
 const {put,box:b,cyl:c,oval:o,finish}=kit();
 // Elliptical cross sections. Vary the radius of the cloth around each ring.
 function loft(rings,color,fold=0,count=32,lit=false){
  const pos=[],indices=[];
  rings.forEach(([y,w,d,x=0,z=0,strength=1],i)=>{
   for(let j=0;j<count;j++){
    const a=j*2*PI/count,t=a+.023*y,r=1+fold*strength*(.54*sin(13*t)+.32*cos(19*t+.6)+.18*cos(7*a-y*.28));
    pos.push(x+sin(a)*w*r,y,z+cos(a)*d*r);
    if(i){const k=(i-1)*count+j,l=(i-1)*count+(j+1)%count;indices.push(k,l,k+count,l,l+count,k+count)}
   }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
  put(g,0,0,0,color,0,0,0,lit);
 }
 // Free-form skin. at(u,v) gives x,y,z and a patina tone: below 0 is a recess, above 0 a worn ridge.
 // flip(u) turns the triangle diagonals so that they run along slanting folds.
 function sculpt(cols,rows,at,color,wrap=true,flip=()=>false){
  const pos=[],tones=[],indices=[],n=wrap?cols:cols+1;
  for(let row=0;row<=rows;row++)for(let col=0;col<n;col++){
   const [x,y,z,tone=0]=at(col/cols,row/rows);
   pos.push(x,y,z);tones.push(tone);
   if(row&&col<cols){const k=(row-1)*n+col,l=(row-1)*n+(col+1)%n;indices.push(...flip(col/cols)?[k,l,l+n,k,l+n,k+n]:[k,l,k+n,l,l+n,k+n])}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
  put(g,0,0,0,color);
  const rgb=g.attributes.color.array,base=new T.Color(color),low=new T.Color(deep),high=new T.Color(edge),hue=new T.Color();
  tones.forEach((t,i)=>hue.copy(base).lerp(t<0?low:high,clamp(abs(t))).toArray(rgb,i*3));
 }
 // Tapering limb with a rounded tip.
 function limb(points,radii,color,cols=12,rows=points.length*4){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p))),{normals,binormals}=path.computeFrenetFrames(rows,false);
  const keys=radii.map((r,i)=>[i/(radii.length-1),r]),cap=radii[radii.length-1]/path.getLength();
  sculpt(cols,rows,(u,v)=>{
   const a=u*2*PI,i=Math.round(v*rows),r=curve(keys,v)[0]*sqrt(clamp((1-v)/cap));
   return path.getPointAt(v).addScaledVector(normals[i],r*cos(a)).addScaledVector(binormals[i],r*sin(a)).toArray();
  },color);
 }
 // Cloth hanging around an arm: rounded ridges, sharp valleys running lengthwise.
 function drape(keys,color,ribs,depth,lean,flow){
  const low=keys[0][0],high=keys[keys.length-1][0];
  sculpt(48,23,(u,v)=>{
   const a=(u-.5)*2*PI,y=mix(low,high,v),[w,d,x,z,k]=curve(keys,y);
   const ridge=abs(sin(ribs*a+lean*y+.5*sin(2*a+.3*y))),out=depth*k*(ridge-.5);
   return [x+sin(a)*(w+out),y+flow(a,v),z+cos(a)*(d+out),(ridge-.6)*k];
  },color);
 }
 function taper(a,z,r0,r1,color,n=12){
  const start=V(...a),dir=V(...z).sub(start),p=start.addScaledVector(dir,.5);
  const g=new T.CylinderGeometry(r1,r0,dir.length(),n);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  put(g,...p.toArray(),color);
 }
 // Neck and face. Rows crowd around the eyes and mouth, columns around the nose.
 loft([[48,2.3,1.6],[49.4,2.1,1.55],[50.3,1.8,1.45,0,-.05],[51,1.35,1.28,0,-.1],[51.6,1.19,1.2,0,-.1],[52.2,1.2,1.24,0,-.1],[52.9,1.3,1.3,0,-.1],[53.3,1.3,1.3,0,-.1]],skin);
 const levels=[];
 for(const [from,to,n] of [[51.78,52.6,9],[52.6,53.75,23],[53.75,54.3,7],[54.3,55.25,20],[55.25,57.2,10]])for(let i=0;i<n;i++)levels.push(mix(from,to,i/n));
 levels.push(57.2);
 const lidAt=s=>max(0,1-((s-.82)/.5)**2),upperAt=s=>54.66+.23*lidAt(s);
 function face(a,y){
  const [w,d,z]=curve(SKULL,y),x=w*sin(a),s=abs(x),brow=55+.24*s-.14*s*s;
  // Orbit, eyeball, then an opening framed by two lids.
  const socket=ease(brow+.1,brow-.2,y)*ease(54.02,54.5,y)*ease(.14,.44,s)*ease(1.6,1.15,s);
  const q=(s-.82)/.5,lid=lidAt(s),upper=upperAt(s),lower=54.66-.14*lid;
  const ball=max(0,1-q*q-((y-54.67)/.36)**2)**.75;
  const open=ease(0,.2,lid)*ease(-.02,.05,Math.min(upper-y,y-lower));
  const lids=sqrt(lid)*(.09*bump(y,upper+.06,.065)+.055*bump(y,lower-.06,.06)-.05*bump(y,upper+.2,.06));
  const [rise,half]=curve(NOSE,y),nose=rise/(1+(s/half)**4),wing=bump(s,.3,.12)*bump(y,53.7,.13);
  const line=53.02-.03*bump(s,0,.14),crease=bump(y,line,.045)*ease(.68,.5,s);
  const lips=.12*max(0,1-(s/.6)**2)*bump(y,line+.1,.08)+.14*max(0,1-(s/.5)**2)*bump(y,line-.13,.1);
  // Muzzle, chin, groove below the lip, philtrum, cheekbone, cheek hollow and brow ridge.
  const bone=.15*bump(s,0,.6)*bump(y,53.05,.45)+.17*bump(s,0,.42)*bump(y,52.28,.26)-.08*bump(s,0,.45)*bump(y,52.68,.1)
   -.04*bump(s,0,.07)*bump(y,53.32,.14)+.09*bump(s,1.12,.38)*bump(y,53.98,.42)-.05*bump(s,1.1,.3)*bump(y,53.1,.4)
   +.09*ease(1.65,1.2,s)*bump(y,brow+.1,.14);
  const relief=bone+nose+.28*wing+lips-.1*crease-.32*socket+.2*ball+lids-.07*open;
  const tone=.35*nose+.15*bump(y,brow+.1,.12)*ease(1.65,1.2,s)-.42*socket*(1-ball)-.65*sqrt(lid)*bump(y,upper-.01,.045)
   -.1*open-.65*crease-.6*bump(s,.15,.08)*bump(y,53.5,.06)
   -.25*bump(s,.46,.07)*bump(y,53.72,.14)-.2*bump(s,0,.35)*bump(y,52.72,.08);
  return [x,y,z+d*cos(a)+ease(0,.45,cos(a))*relief,tone];
 }
 sculpt(80,levels.length-1,(u,v)=>{const t=2*u-1;return face(.95*(t+t**3),levels[Math.round(v*(levels.length-1))])},skin,false);
 // Iris and pupil lie on the eyeball, their tops tucked under the upper lid.
 for(const side of [-1,1])sculpt(16,5,(u,v)=>{
  const x=side*.8+.19*v*cos(2*PI*u),y=Math.min(54.72-.19*v*sin(2*PI*u),upperAt(abs(x))-.02);
  const [px,py,pz]=face(Math.asin(x/curve(SKULL,y)[0]),y);
  return [px,py,pz+.022,v<.5?-1:v>.9?-.55:0];
 },'#438577');
 // Hair parted at the centre, sweeping over the temples to a knot and loose locks.
 sculpt(60,36,(u,v)=>{
  const a=(u-.5)*2*PI,low=curve(HAIRLINE,abs(a))[0],y=mix(low,58.6,v**1.25),e=y-low,[w,d,z]=curve(SCALP,y);
  const strand=abs(sin(5.2*e+.6*sin(9*abs(a))));
  const out=(-.22+.6*sqrt(clamp(e/.4))+.17*(strand-.5)*ease(0,.3,e)-.12*bump(a,0,.1))*ease(58.6,58.1,y);
  return [sin(a)*(w+out),y,z+cos(a)*(d+out),(strand-.6)*.9-.3*bump(e,0,.15)];
 },hair);
 o(0,53.2,-2.05,2.3,2.1,1.5,hair);
 for(const s of [-1,1])for(let n=0;n<2;n++)
  limb([[s*(1.35-n*.4),53,-1.25-n*.3],[s*(1.75-n*.5),51.9,-1.15-n*.35],[s*(1.5-n*.3),50.9,-1.2-n*.2],[s*(1.95-n*.5),49.9,-1.1-n*.2]],[.42,.38,.32,.16],hair,9);
 // Diadem, raised at the front, with windows and seven rays.
 sculpt(36,10,(u,v)=>{
  const a=(u-.5)*2*PI,r=curve(DIADEM,v)[0];
  return [(2.2+r)*sin(a),mix(56.9+.12*cos(a),58.05+.45*cos(a),v),(2.42+r)*cos(a)-.04,v<.15||v>.82?.6:-.1];
 },green);
 for(let j=-12;j<=12;j++){
  const a=j*.158;
  b(2.25*sin(a),57.46+.285*cos(a),2.47*cos(a)-.04,.23,.58,.12,deep,0,a);
 }
 for(let j=-3;j<=3;j++){
  const a=j*.447;
  taper([2.3*sin(a),58.2,1.3*cos(a)],[7.11*sin(a),58.35+5.58*cos(a),1.2*cos(a)],.43,.018,edge,7);
 }
 o(0,58,-.04,4.75,.75,5.1,green,-.18);
 // Body under the cloth: bust, bent right knee and the standing left leg.
 function body(a,y,out){
  const [w,d,x,z]=curve(BODY,y),across=w*sin(a);
  const push=.5*bump(y,47,1.5)*(bump(across,-1.6,1.1)+bump(across,1.6,1.1))
   +1.05*bump(across,-2,1.4)*ease(40.5,34,y)*ease(25.5,33,y)+.3*bump(across,2,1.4)*ease(41,37,y)*ease(25,30,y);
  return [x+sin(a)*(w+out),y,z+cos(a)*(d+out)+max(0,cos(a))*push];
 }
 // The mantle hangs from the left shoulder; its upper edge and folds share the same sagging lines.
 const span=a=>8*abs(sin((1.25-a)/2)),sag=d=>.09*d*(8-d);
 const collar=a=>50.6-.97*span(a)-sag(span(a)),hem=a=>33-2.8*sin(a+.3);
 // Long tunic: uneven vertical pleats, pulled smooth over the knee and shadowed below the mantle.
 sculpt(104,23,(u,v)=>{
  const a=(u-.5)*2*PI,y=mix(24.4,50.9-.85*max(0,cos(a))**2,v);
  const ridge=abs(sin(9*a+.55*sin(2*a+.6)+.4*sin(5*a+2)+.02*(y-24)*sin(3*a)));
  const taut=1-.7*bump(a,-.45,.3)*bump(y,33,4.5),depth=curve(PLEATS,y)[0]*(.72+.28*sin(4*a+1))*taut;
  const shadow=y<hem(a)?.6*ease(hem(a)-2.4,hem(a),y):.45*bump(y,collar(a),.6);
  return [...body(a,y,v===1?-.42:depth*(ridge-.6)),(ridge-.62)*.95*taut-shadow];
 },green);
 // Rolled neckline: rises from the tunic, turns over and closes against the neck.
 sculpt(64,12,(u,v)=>{
  const a=(u-.5)*2*PI,y=51.05-.65*max(0,cos(a))**2-.7*(1-v),groove=bump(v,.67,.07);
  const out=curve(ROLL,v)[0]-.1*groove+.04*sin(11*a)*sin(PI*v);
  return [...body(a,y,out),.4*bump(v,.42,.2)-.4*groove-.5*bump(v,0,.12)-.45*bump(v,1,.12)];
 },green);
 // Mantle: deep folds fan out from the shoulder, swing across the front and turn downward.
 sculpt(120,38,(u,v)=>{
  const a=(u-.5)*2*PI,y=mix(hem(a),collar(a),v),d=span(a),fall=50.6-y-sag(d);
  const turn=Math.atan2(d,fall),p=25*turn+.5*sin(7*turn+1)+.25*sin(3*a);
  // Rounded valleys, fading out where the folds converge on the shoulder.
  const ridge=sqrt(sin(p)**2+.12),rolled=bump(v,.965,.03),fade=ease(4,10,Math.hypot(d,fall));
  const depth=.95*fade*(1-.6*bump(a,-.45,.3)*bump(y,35,3));
  const out=v===0||v===1?.08:.55+depth*(ridge-.3)+.3*rolled+.12*bump(v,.03,.025);
  return [...body(a,y,out),1.1*(ridge-.75)*fade+.3*rolled];
 },'#6bb9a2',true,u=>u>.2&&u<.7);
 for(const s of [-1,1]){
  const z=s<0?3.7:3.3;
  o(s*2.25,24.75,z,2,1.2,3.4,skin);o(s*2.25,24.45,z,2.2,.5,3.6,shade);
 }
 // Raised right arm in a loose sleeve that has slipped toward the shoulder.
 drape([[41,.05,.05,-3.3,0,0],[43,1.3,1.6,-3.6,0,.5],[46,2,2.3,-4,0,.9],[48.5,2.35,2.45,-4.45,0,1],[51,2.3,2.25,-5.05,-.05,1],[53.5,2.1,2.05,-5.7,-.1,1],[55.9,2.1,2,-6.25,-.1,1],[56.2,1.2,1.2,-6.35,-.1,0]],green,4,.55,-.22,(a,v)=>.9*v**6*sin(a));
 limb([[-3.9,49.2,-.1],[-5.6,53.4,-.2],[-6.7,57.3,-.15],[-7.35,61.2,.05],[-7.8,64.5,.1],[-7.87,65.8,.15],[-7.95,67.2,.1]],[1.75,1.52,1.25,1.23,1.07,.86,.8],skin,18);
 // The wrist runs into the palm; its heel covers the foot of the handle.
 limb([[-7.75,64.2,.2],[-7.6,65.3,.45],[-7.55,66.4,.35]],[.6,.72,.62],skin);
 // Palm behind the handle, fingers curling round from the outside, thumb from the inside.
 taper([-7.8,65.5,.77],[-7.8,66.4,.65],.42,.62,shade);
 o(-7.95,66.4,0,1.75,2.5,1.35,skin);
 const grip=(turn,y,r)=>[-7.8+r*sin(turn),y,.61+r*cos(turn)];
 for(let n=0;n<4;n++)limb([-2.3,-1.4,-.5,.4,1].map(t=>grip(t,65.75+n*.52,.9)),[.29,.3,.27,.22],skin,9,14);
 limb([grip(2.4,66.3,1),grip(1.6,66.9,1),grip(.8,67.5,.95),grip(.2,67.8,.9)],[.38,.33,.29,.22],skin,9,12);
 // Left arm wrapped in the mantle, a long fall of cloth below the elbow, and the tablet.
 drape([[31.2,.05,.05,5.3,.3,0],[31.3,1.55,2.1,5.3,.3,1],[34,1.5,2.05,5.2,.4,1],[37,1.6,2.35,5.2,.6,.9],[39.5,1.95,2.85,5.3,.85,.6],[41.3,2.1,3.05,5.4,.9,.4],[43.5,2,2.6,5.1,.45,.4],[46,1.9,2.15,4.65,.1,.5],[48.5,1.8,1.85,3.95,0,.5],[50,1.3,1.4,3.1,0,.3],[50.7,.05,.05,2.5,0,0]],'#6bb9a2',5,.7,.08,(a,v)=>1.1*(1-v)**5*sin(2*a));
 limb([[5.9,41.3,.6],[6.3,41,2.4],[6.65,40.9,4.1]],[1.1,1,.72],skin,14);
 o(6.65,40.95,4.15,1.5,1.9,1.3,skin);
 b(5.28,44.74,3.4,4.58,7.25,1.11,deep,-.21,-.25,-.33);
 b(5.19,44.78,3.98,4.16,6.79,.127,green,-.21,-.25,-.33);
 for(let n=0;n<4;n++)limb([[6+n*.32,40.75+n*.42,4.45],[5.65+n*.36,41.5+n*.42,5],[5.25+n*.38,42.35+n*.4,4.7]],[.3,.28,.21],skin,9);
 // Torch, observation gallery and flame.
 c(-7.8,68.35,.61,1.24,4.25,1.24,shade);
 taper([-7.8,68.52,.61],[-7.8,70.31,.61],.86,2.04,green);
 for(const [y,w,h,col] of [[68.62,2,.31,edge],[70.32,4.74,.38,shade],[71.49,4.61,.17,edge],[71,2.78,1.44,'#b98735']])c(-7.8,y,.61,w,h,w,col);
 for(let i=0;i<16;i++)c(-7.8+2.18*sin(i*PI/8),70.93,.61+2.18*cos(i*PI/8),.123,1.16,.123,edge);
 for(let i of [-1,0,1]){
  const x=-7.8+i*.69,h=i===0?5.36:3.59;
  loft([[71.64,.62,.75,x,.61],[72.82,.93,1.02,x+.31,.61],[71.64+h*.7,.55,.6,x-.51,.61],[71.64+h,.012,.012,x+i*.62-.1,.61]],i?'#ffac24':'#fff283',.2,18,true);
 }
 // Fort, granite pedestal, recessed windows and railings.
 const stone='#c3a584',limestone='#ecd1a3',brick='#997a61';
 c(0,2,0,34,6,34,brick);
 for(let i=0;i<11;i++){
  const a=i*PI*2/11;
  b(14.25*sin(a),2.55,14.25*cos(a),7.27,5.5,7.27,stone,0,a+PI/4);
  b(14.25*sin(a),5.34,14.25*cos(a),7.55,.38,7.55,limestone,0,a+PI/4);
 }
 c(0,5.58,0,32,.72,32,'#788467');
 for(const [y,w,h,col] of [[6.6,20,1.5,brick],[7.72,18,.83,limestone],[9,16.61,2,stone],[10.15,17,.42,limestone],[15,14.63,9.74,stone],[18.91,15.6,.63,brick],[19.58,16.54,.83,limestone],[20.73,14.49,1.58,brick],[22.31,13.42,2,stone],[23.54,14.25,.65,limestone],[24.1,14.83,.52,shade]])b(0,y,0,w,h,w,col);
 for(let side=0;side<4;side++){
  const a=side*PI/2;
  function wall(x,y,z,w,h,d,col,on=false){b(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a),w,h,d,col,0,a,0,on)}
  for(let row=0;row<7;row++)wall(0,10.74+row*1.11,7.326,14.51,.048,.055,brick);
  for(let x=-6;x<=6;x+=2){
   wall(x,15.07,7.38,1.24,4.47,.18,brick);
   wall(x,15.36,7.51,.81,3.4,.14,'#50493f');
   wall(x,14.52,7.6,.53,1.41,.11,'#ffcf79',true);
   wall(x,17.44,7.59,1.38,.31,.39,limestone);
   wall(x,12.72,7.61,1.48,.31,.45,limestone);
   wall(x,20.5,8.01,.105,1.28,.12,shade);
  }
  for(let h of [20.42,21.08])wall(0,h,8.03,16.15,.095,.12,shade);
  for(let x=-6;x<=6;x+=3)wall(x,22.51,6.75,.63,.94,.11,brick);
  wall(0,8.93,8.39,2,2,.23,'#59473b');
 }
 const group=finish();group.name='自由の女神';group.position.set(1490,0,686);
 root.add(group);
 const statue=group.children[0];statue.material=statue.material.clone();
 statue.material.roughness=.77;statue.material.metalness=.09;
 const plaque=new T.Group();plaque.position.set(5.19,44.78,3.98);plaque.rotation.set(-.21,-.25,-.33,'YXZ');group.add(plaque);
 for(const [i,t] of ['JULY  IV','MDCCLXXVI'].entries())board(plaque,t,0,1.63-i*.88,.091,3.54,.68,0,green,deep);
 const sprite=new T.Sprite(new T.SpriteMaterial({color:0xffba41,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 if(typeof document!=='undefined'){
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'white');g.addColorStop(.33,'#ffffff64');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);sprite.material.map=new T.CanvasTexture(cv);
  sprite.position.set(-7.8,74,1);group.add(sprite);
 }
 const flood={value:0};
 statue.material.onBeforeCompile=shader=>{
  shader.uniforms.harborNight=flood;
  shader.fragmentShader='uniform float harborNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec3 key=normalize(mat3(viewMatrix)*vec3(-.48,-.32,1.));
   float wash=.14+.97*max(dot(normal,key),0.);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.06,1.0,.81)*wash*harborNight;
  `);
 };
 statue.material.side=T.DoubleSide;
 return (time,camera,phase)=>{
  const close=!camera||camera.position.distanceToSquared(group.position)<540**2;
  plaque.visible=sprite.visible=close;
  flood.value=phase===2?.88:phase===1?.21:.035;
  sprite.material.opacity=phase===2?.92:.28;
  sprite.scale.setScalar(11+.5*sin(3*time)+.27*sin(7*time));
 };
}
