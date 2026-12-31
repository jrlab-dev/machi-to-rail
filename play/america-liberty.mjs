import * as T from './vendor/three.module.js';
import {kit,board} from './america-detail.mjs';
const {PI,sin,cos,abs,max,sqrt}=Math, green='#73bcb4',shade='#428d8c',edge='#92cfc4',deep='#205965',skin='#75b9b1',hair='#68ada8';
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
const SKULL=[[51.78,.02,.02,1.2],[51.86,.34,.3,1.2],[52.05,.85,.55,1.06],[52.4,1.21,.94,.78],[52.9,1.48,1.32,.48],[53.5,1.69,1.62,.26],[54.2,1.71,1.84,.1],[55,1.76,1.96,0],[55.8,1.76,2,-.02],[56.6,1.71,1.96,-.06],[57.4,1.55,1.8,-.1]];
const NOSE=[[53.42,0,.2],[53.54,.23,.24],[53.68,.49,.26],[53.84,.53,.24],[54.3,.38,.20],[54.8,.21,.17],[55.1,.13,.2],[55.4,0,.3]];
const SCALP=[[51.8,1.15,1.25,-.35],[52.6,1.5,1.5,-.2],[53.5,1.7,1.75,0],[54.2,1.74,1.85,.05],[55,1.77,1.96,0],[55.8,1.77,2,-.02],[56.6,1.71,1.96,-.06],[57.4,1.55,1.8,-.1],[58.1,1.15,1.35,-.1],[58.6,.03,.03,-.1]];
const HAIRLINE=[[0,56.05],[.5,55.63],[.9,55.14],[1.2,54.8],[1.5,53.2],[1.9,52.3],[PI,51.9]];
const DIADEM=[[0,.14],[.12,.14],[.2,0],[.78,.08],[.86,.28],[1,.28]];
const BODY=[[24.3,4.7,4,-.4,0],[26,4.5,3.85,-.2,0],[29,4.3,3.65,-.05,0],[33,4.25,3.5,.2,0],[36,4.15,3.4,.3,0],[39,4.15,3.3,.2,0],[42,3.95,3.05,0,0],[44,3.75,2.85,0,0],[46,3.8,2.85,0,0],[48,3.75,2.65,-.1,0],[49.2,3.4,2.25,-.1,0],[50.2,2.6,1.8,0,-.05],[50.9,1.75,1.5,0,-.1],[51.4,1.35,1.3,0,-.1]];
const PLEATS=[[24.4,1.15],[28,.95],[32,.65],[36,.3],[38,.15],[42,.4],[46,.5],[49,.4],[51,.15]];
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
  sculpt(36,21,(u,v)=>{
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
 loft([[48,2.3,1.6],[49.4,2.1,1.55],[50.3,1.8,1.45,0,-.05],[51,1.35,1.28,0,-.1],[51.6,1.19,1.2,0,-.1],[52.2,1.2,1.24,0,-.1],[52.9,1.3,1.3,0,-.1],[53.3,1.3,1.3,0,-.1]],skin,.032,44);
 const levels=[];
 for(const [from,to,n] of [[51.78,52.6,9],[52.6,53.75,23],[53.75,54.3,7],[54.3,55.25,20],[55.25,57.2,10]])for(let i=0;i<n;i++)levels.push(mix(from,to,i/n));
 levels.push(57.2);
 const lidAt=s=>max(0,1-((s-.82)/.5)**2),upperAt=s=>54.65+.17*lidAt(s)+.023*s;
 function face(a,y){
  const [w,d,z]=curve(SKULL,y),x=w*sin(a),s=abs(x),brow=55.02+.27*s-.15*s*s;
  // Orbit, eyeball, then an opening framed by two lids.
  const socket=ease(brow+.1,brow-.2,y)*ease(54.02,54.5,y)*ease(.14,.44,s)*ease(1.6,1.15,s);
  const q=(s-.82)/.5,lid=lidAt(s),upper=upperAt(s),lower=54.65-.12*lid+.023*s;
  const ball=max(0,1-q*q-((y-54.67)/.36)**2)**.75;
  const open=ease(0,.2,lid)*ease(-.02,.05,Math.min(upper-y,y-lower));
  const lids=sqrt(lid)*(.09*bump(y,upper+.06,.065)+.055*bump(y,lower-.06,.06)-.05*bump(y,upper+.2,.06));
  const [rise,half]=curve(NOSE,y),nose=rise/(1+(s/half)**4),wing=bump(s,.3,.12)*bump(y,53.7,.13);
  const line=53.02-.03*bump(s,0,.14)-.09*s,crease=bump(y,line,.045)*ease(.68,.5,s);
  const lips=.104*max(0,1-(s/.54)**2)*bump(y,line+.1,.08)+.14*max(0,1-(s/.5)**2)*bump(y,line-.13,.1);
  // Muzzle, chin, groove below the lip, philtrum, cheekbone, cheek hollow and brow ridge.
  const bone=.15*bump(s,0,.6)*bump(y,53.05,.45)+.17*bump(s,0,.42)*bump(y,52.28,.26)-.08*bump(s,0,.45)*bump(y,52.68,.1)
   -.04*bump(s,0,.07)*bump(y,53.32,.14)+.09*bump(s,1.12,.38)*bump(y,53.98,.42)-.05*bump(s,1.1,.3)*bump(y,53.1,.4)
   +.148*ease(1.65,1.2,s)*bump(y,brow+.1,.14);
  const relief=bone+nose+.24*wing+lips-.1*crease-.28*socket+.19*ball+.55*lids-.018*open;
  const tone=.35*nose+.15*bump(y,brow+.1,.12)*ease(1.65,1.2,s)-.42*socket*(1-ball)-.49*sqrt(lid)*bump(y,upper-.01,.045)
   -.11*open-.72*open*bump(s,.79,.156)-.65*crease-.6*bump(s,.15,.08)*bump(y,53.5,.06)
   -.25*bump(s,.46,.07)*bump(y,53.72,.14)-.2*bump(s,0,.35)*bump(y,52.72,.08);
  return [x,y,z+d*cos(a)+ease(0,.45,cos(a))*relief,tone];
 }
 sculpt(66,levels.length-1,(u,v)=>{const t=2*u-1;return face(.95*(t+t**3),levels[Math.round(v*(levels.length-1))])},skin,false);
 // Hair parted at the centre, sweeping over the temples to a knot and loose locks.
 sculpt(78,19,(u,v)=>{
  const a=(u-.5)*2*PI,low=curve(HAIRLINE,abs(a))[0],y=mix(low,58.6,v**1.25),e=y-low,[w,d,z]=curve(SCALP,y);
  const strand=abs(sin(18*a+sin(a*2)*e));
  const out=(-.22+.6*sqrt(clamp(e/.4))+.085*(strand-.5)*ease(0,.3,e)-.1*bump(a,0,.1))*ease(58.6,58.1,y);
  return [sin(a)*(w+out),y,z+cos(a)*(d+out),(strand-.6)*.48-.3*bump(e,0,.15)];
 },hair);
 o(0,53.55,-2.05,2.72,2.23,1.94,hair);
 // Temple curls, loose braids and the split roll above the forehead.
 for(const side of [-1,1]){
  limb([[1.6*side,55.1,.5],[2*side,54.9,.06],[1.87*side,53.2,-.62],[2.19*side,49.83,-1.02]],[.52,.54,.35,.22],hair,9,13);
  limb([[1.66*side,54.9,-.36],[1.78*side,53.1,-.6],[1.48*side,51.45,-1.13],[1.94*side,49.59,-1.61]],[.49,.58,.55,.49],shade,8,10);
  o(1.76*side,53.87,.34,.54,.88,.59,skin);
  sculpt(12,32,(u,v)=>{
   const t=2*PI*u,a=1.37*v,r=.51*(.74+.28*sin(PI*v))*(1-.047*cos(25*PI*v));
   return [side*(2+r*cos(t))*sin(a),56.41-1.18*v-.22*sin(PI*v)+r*sin(t),(.15+2.04*cos(a))+r*cos(t)*cos(a),-.18*cos(25*PI*v)];
  },hair);
 }
 // Inclined crown arcade. The outer rays extend almost horizontally.
 const band=a=>56.41+1.23*cos(a);
 sculpt(48,8,(u,v)=>{
  const a=u*2*PI,r=curve(DIADEM,v)[0];
  return [(2.18+r)*sin(a),band(a)+1.29*(v-.5),(2.28+r)*cos(a),v<.16||v>.8?.5:-.1];
 },green);
 for(let j=-12;j<=12;j++){
  const a=j*.19;
  b(2.23*sin(a),band(a),2.34*cos(a),.296,.94,.13,deep,0,a,-.4*sin(a));
 }
 for(let j=-3;j<=3;j++){
  const a=j*.519;
  taper([2.13*sin(a),56.5+1.6*cos(a),1.6*cos(a)],[5.11*sin(a),56.21+5.24*cos(a)**1.38,1.54*cos(a)],.32,.009,shade,8);
 }
 o(0,57.19,-.04,4.83,.78,5.06,green,-.34);
 // Body under the cloth: bust, bent right knee and the standing left leg.
 function body(a,y,out){
  const [w,d,x,z]=curve(BODY,y),across=w*sin(a);
  const push=.5*bump(y,47,1.5)*(bump(across,-1.6,1.1)+bump(across,1.6,1.1))
   +1.05*bump(across,-2,1.4)*ease(40.5,34,y)*ease(25.5,33,y)+.3*bump(across,2,1.4)*ease(41,37,y)*ease(25,30,y);
  return [x+sin(a)*(w+out),y,z+cos(a)*(d+out)+max(0,cos(a))*push];
 }
 // One fold per unit of p: a long rise to a crisp ridge, then a steep drop. Sizes repeat every 13 folds.
 const crease=p=>{const n=Math.floor(p),t=p-n;return (.65+.35*sin(10*PI/13*n))*(t<.66?t/.66:(1-t)/.34)**1.4};
 // Mantle edges are slanting planes: left shoulder to right waist above, left hip to right ankle below.
 const collar=a=>46.4+3.9*cos(a-1.25),hem=a=>31.1-4.9*cos(a+1.05),girth=a=>2.4-cos(a-1.25);
 // Front and rear edges of the loose end that falls from the shoulder over the left side.
 const front=y=>mix(.2,.95,ease(36,50,y))+.07*sin(1.3*y),rear=y=>mix(2.8,1.7,ease(34,50,y));
 // Tunic skirt: uneven pleats spreading over the feet, flattened and shadowed below the mantle.
 sculpt(130,12,(u,v)=>{
  const a=(u-.5)*2*PI,y=mix(24.4,37.5,v),h=hem(a);
  const ridge=crease(26*u+.9*sin(2*a+.5)+.4*sin(5*a+2)+.068*(y-24)*sin(3*a)+.26*sin(a*4+.63*y));
  const depth=curve(PLEATS,y)[0]*(.25+.75*ease(h+1.2,h-1.2,y));
  return [...body(a,y,depth*(ridge-.3)+.74*bump(y,24.4,1.1)),1.44*(ridge-.41)-.6*ease(h-2.4,h,y)];
 },green);
 // Tunic bodice: soft gathers from an open neckline, without a collar. Columns crowd to the front for the fine ones.
 sculpt(86,14,(u,v)=>{
  const q=(u-.5)*2*PI,a=q-.4*sin(q),p=a/(2*PI)+.5,y=mix(41,51.1-1.12*max(0,cos(a))**2,v);
  const ridge=crease(13*p+.45*sin(2*a+.4)+.3*sin(3*a+.35*y));
  const fine=ease(46.5,49.5,y)*ease(-.2,.4,cos(a))*(crease(26*p+.5*sin(3*a+.5*y))-.3);
  return [...body(a,y,v===1?-.3:curve(PLEATS,y)[0]*(ridge-.3)+.38*fine),.9*(ridge-.4)+.92*fine-.5*bump(y,collar(a)+.3,.6)];
 },green);
 // Mantle: broad folds sweep from the shoulder round the right side, then from the left hip to the ankle.
 // The lowest two rows share a height, which gives the hem its thickness.
 sculpt(96,40,(u,v)=>{
  const a=(u-.5)*2*PI,r=max(0,v*40-1)/39,level=mix(hem(a),collar(a),r),pull=ease(40,35,level);
  const d=8*abs(sin((1.25-a)/2)),turn=Math.atan2(d,51-level);
  const low=Math.atan2(8*abs(sin((.9-a)/2)),max(.5,41.5-level));
  const ridge=mix(crease(6.5*turn+.2*sin(9*turn)),crease(5*low+.2*sin(8*low)),pull);
  // Calm below the loose end and taut over the bent knee; one layer overlaps the next across the thighs.
  const cover=ease(front(level)-.3,front(level)+.05,a)*ease(rear(level)+.3,rear(level)-.05,a);
  const depth=ease(2,9,Math.hypot(d,51-level))*(1-.6*bump(a,-.45,.4)*bump(level,34,4))*(1-.85*cover);
  const lap=pull*(1-cover)*ease(.55,.62,low)*ease(1.05,.62,low);
  const out=v===0?.15:v===1?.1:.55+.88*depth*ridge+.43*lap;
  const tone=v===0?-.7:1.15*depth*(ridge-.38)+.25*lap-.5*pull*(1-cover)*bump(low,.54,.03)-.45*bump(level,collar(a)+.2-girth(a),.5);
  return [...body(a,level-.7*depth*ridge*(1-r)**6,out),tone];
 },'#80c8bb',true,u=>u>.2&&u<.7);
 // Gathered upper edge, slung from the shoulder and heaviest at the right waist.
 sculpt(80,12,(u,v)=>{
  const a=(u-.5)*2*PI,y=collar(a)+.35-girth(a)*(1-v),bulk=.7-.3*cos(a-1.25);
  const ridge=crease(3.2*v+.35*sin(a+.5)+.2*sin(3*a)),swell=sin(PI*v);
  return [...body(a,y,.75+1.5*bulk*curve(ROLL,v)[0]+.55*bulk*swell*ridge),1.1*swell*(ridge-.35)-.5*(1-swell)];
 },'#80c8bb',true,u=>u>.2&&u<.7);
 // Loose end of the mantle over the left side, its hem falling in steps to a front corner.
 sculpt(36,22,(u,v)=>{
  const q=clamp((u*36-1)/34),r=max(0,v*22-1)/21,level=mix(30.1+3.9*ease(0,.63,q)-1.2*ease(.62,1,q),50.5,r);
  const a=mix(front(level)-.16*ease(43,31,level),rear(level),q),ridge=crease(6*q+.3*sin(.25*level+3*q)),depth=.3+.7*ease(50,42,level);
  const edge=u===0||u===1||v===0,out=edge?.3:v===1?.2:.9+.8*depth*ridge;
  return [...body(a,level-.9*ridge*(1-r)**6,out),edge?-.7:1.1*depth*(ridge-.38)];
 },'#80c8bb',false);
 // Clasp on the left shoulder. Uneven gathers fan out from it, half sunk in the mantle and its loose end.
 limb([body(1,50.1,.5),body(1,50.2,1.45)],[.5,.46],edge,10,5);
 for(const [a,y,r] of [[.1,47,.25],[.22,48.1,.17],[1.15,47.3,.22],[1.45,47.9,.16]])
  limb([body(1,50.1,1),body((1+a)/2,(50.1+y)/2+.15,1),body(a,y,.95)],[r,.9*r,.45*r],'#80c8bb',6,6);
 // Right sleeve, slipped to the shoulder: slack rolls slung round the bare arm, low in front and open behind it.
 // Rows of position, centre x and y, half width, half depth, tilt, front sag and fold strength. The last rows line the opening.
 const sleeve=[[0,-3.2,44.3,.9,1.4,.3,.2,0],[.12,-3.4,45.9,1.6,1.9,.7,.5,.6],[.3,-3.75,47.9,2,2.2,1.1,.8,1],[.5,-4.2,50,2.1,2.35,1.4,1.1,1],[.68,-4.7,51.9,1.95,2.25,1.5,1.3,1],[.82,-5.1,53.4,1.85,2.1,1.4,1.3,.9],[.9,-5.3,54.2,1.7,1.95,1.3,1.25,.4],[.94,-5.3,54,1.5,1.7,1.3,1.25,0],[1,-5.1,52.6,1.4,1.5,1.2,1.1,0]];
 sculpt(44,43,(u,v)=>{
  const a=(u-.5)*2*PI,[x,y,w,d,tilt,sag,k]=curve(sleeve,v);
  const tension=sin(PI*v)*(.5+.5*cos(a));
  const phase=6.5*v+.43*sin(5*v+a)+.21*sin(2*a+7*v)+.15*sin(3*a-2*v);
  const grain=abs(sin(5*a+4*v+sin(2*a)));
  const ridge=.78*crease(phase)+.22*grain,depth=k*(.68-.24*sin(a));
  const out=depth*(ridge-.32)+tension*.32*(grain-.6);
  return [x+sin(a)*(w+out),y+tilt*sin(a)-sag*cos(a)-.27*depth*ridge-.52*tension,-.1+cos(a)*(d+out),v>.93?-.75:1.46*depth*(ridge-.48)];
 },green);
 limb([[-3.9,49.2,-.1],[-5.06,53.4,-.2],[-5.48,57.3,-.15],[-5.78,61.2,.05],[-6,64.5,.1],[-6.17,65.8,.15],[-6.25,67.2,.1]],[1.55,1.24,1.03,1.17,.93,.82,.79],skin,18);
 // The wrist runs into the palm; its heel covers the foot of the handle.
 limb([[-6.05,64.2,.2],[-5.9,65.3,.45],[-5.85,66.4,.35]],[.6,.72,.62],skin);
 // Palm behind the handle, fingers curling round from the outside, thumb from the inside.
 taper([-6.1,65.5,.77],[-6.1,66.4,.65],.42,.62,shade);
 o(-6.25,66.4,0,1.75,2.5,1.35,skin);
 const grip=(turn,y,r)=>[-6.1+r*sin(turn),y,.61+r*cos(turn)];
 for(let n=0;n<4;n++)limb([-2.3,-1.4,-.5,.4,.62+.18*n].map(t=>grip(t,65.75+n*.52+.21*sin(t+.64*n),.92)),[.32,.3,.255,.205],skin,9,14);
 limb([grip(2.4,66.3,1),grip(1.6,66.9,1),grip(.8,67.5,.95),grip(.2,67.8,.9)],[.38,.33,.29,.22],skin,9,12);
 // Left arm in a sleeve that sags round the elbow in slanting folds, and the tablet.
 drape([[38.6,.05,.05,5.9,.9,0],[38.8,.9,1.5,5.9,.9,.7],[40,1.4,2.2,6,1,1],[41.6,1.5,2.35,5.85,.9,1],[43.5,1.5,2,5,.4,.9],[46,1.55,1.85,4.3,.1,.8],[48,1.45,1.7,3.5,0,.6],[49.6,1.1,1.35,2.7,-.05,.35],[50.5,.05,.05,2.1,-.1,0]],'#80c8bb',2,.51,.81,(a,v)=>.8*(1-v)**4*sin(a+.6));
 limb([[5.9,41.3,.6],[7.4,41.77,2.22],[8.85,43.25,3.18]],[1.1,1,.72],skin,14);
 o(8.93,42.92,3.26,1.56,2.26,1.46,skin);
 b(7.44,43.81,2.19,4.12,6.87,1.13,shade,-.1,-.54,-.411);
 b(7.14,43.87,2.73,3.93,6.59,.127,green,-.1,-.54,-.411);
 for(let n=0;n<4;n++)limb([[8.91+n*.23,42.22+n*.41,3.35],[8.58+n*.25,42.72+n*.41,4.11],[7.95+n*.25,43.25+n*.41,3.7]],[.3,.28,.21],skin,9);
 // Fluted handle, the two lips of the gallery and a single windswept gilded flame.
 const tx=-6.1,tz=.61;
 loft([[62.72,.03],[63.02,.35],[63.88,.35],[64.1,.46],[64.25,.63],[64.46,.66],[64.57,.48],[68.6,.7],[68.8,.93],[69,1.06],[69.62,1.78],[69.84,1.91],[70.16,1.91],[70.29,1.16],[71.47,.99],[71.6,.71]].map(([y,r])=>[y,r,r,tx,tz+1.15*ease(66,64,y)]),green,.064,24);
 for(const [y,w,h,col] of [[64.3,1.37,.19,edge],[68.71,1.94,.22,edge],[69.86,3.97,.19,shade],[70.21,3.85,.14,edge],[71.27,3.58,.15,edge],[71.59,1.65,.22,shade]])c(tx,y,tz+1.15*ease(66,64,y),w,h,w,col);
 for(let i=0;i<18;i++){
  const a=PI*i/9;
  b(tx+1.72*sin(a),70.72,tz+1.72*cos(a),.12,1.16,.11,shade,0,a);
  taper([tx+.87*sin(a),68.92,tz+.87*cos(a)],[tx+1.8*sin(a),69.8,tz+1.8*cos(a)],.064,.13,shade,5);
 }
 const gold=[[71.53,.58,0],[72.03,.81,0],[72.9,1,.11],[73.84,.91,.25],[74.67,.68,.47],[75.7,.43,.7],[76.99,.006,.94]];
 sculpt(24,15,(u,v)=>{
  const a=2*PI*u,y=71.53+5.46*v,[r,x]=curve(gold,y),f=sin(5*a-6*v),w=r*(1+.12*f);
  return [tx+x+w*sin(a),y+.72*f*sin(PI*v),tz+w*cos(a),f*.36];
 },'#ffce4a');
 // Bright slender folds follow the twist of the gold leaf.
 for(let i=0;i<5;i++){
  const rings=[];
  for(let j=0;j<=9;j++){
   const t=j/9,a=i*1.257+t,y=71.64+t*(4.36+.94*cos(i*5)),[r,x]=curve(gold,y);
   const w=.02+.18*sin(t*PI);
   rings.push([y,w,w,tx+x+.86*r*sin(a),tz+.86*r*cos(a)]);
  }
  loft(rings,i%2?'#ffb12e':'#ffe38c',0,8,true);
 }
 // Fort, granite pedestal, recessed windows and railings.
 const stone='#bdab9c',limestone='#dfcdb6',brick='#967f71';
 c(0,2,0,34,6,34,brick);
 for(let i=0;i<11;i++){
  const a=i*PI*2/11;
  b(14.25*sin(a),2.55,14.25*cos(a),7.27,5.5,7.27,stone,0,a+PI/4);
  b(14.25*sin(a),5.34,14.25*cos(a),7.55,.38,7.55,limestone,0,a+PI/4);
 }
 c(0,5.58,0,32,.72,32,'#788467');
 for(const [y,w,h,col] of [[6.6,20,1.5,brick],[7.72,18,.83,limestone],[9,16.61,2,stone],[10.15,17,.42,limestone],[15,14.63,9.74,stone],[18.91,15.6,.63,brick],[19.58,16.54,.83,limestone],[20.73,14.49,1.58,brick],[22,13.42,1.5,stone],[22.99,14.65,.45,limestone],[23.77,14.18,1.19,green]])b(0,y,0,w,h,w,col);
 for(let side=0;side<4;side++){
  const a=side*PI/2;
  function wall(x,y,z,w,h,d,col,on=false){b(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a),w,h,d,col,0,a,0,on)}
  for(let x=-7;x<=7;x+=2){
   wall(x,20.2,8.02,1.36,.68,.74,stone);
   wall(x,20.59,8.02,1.44,.128,.82,limestone);
  }
  // Recessed loggia with four square pilasters.
  wall(0,15.05,7.39,10.8,6.18,.17,'#6b584d');
  for(const x of [-3,0,3]){
   wall(x,14.22,7.51,1.1,2.76,.13,'#373838');
   wall(x,14.21,7.59,.66,2.24,.05,'#efbc77',true);
  }
  for(const x of [-4.5,-1.5,1.5,4.5]){
   wall(x,15.04,7.79,1.22,5.9,.96,stone);
   for(const y of [12.24,17.85])wall(x,y,7.86,1.64,.43,1.1,limestone);
  }
  for(const x of [-6.42,6.42])for(let k=0;k<8;k++)
   wall(x,12.26+.79*k,7.68,2.37,.77,1.03,k%2?stone:'#baa28b');
  for(const y of [11.77,18.32])wall(0,y,7.87,16.3,.46,1.24,limestone);
  for(let x=-6;x<=6;x+=2)wall(x,20.5,7.88,.085,1.28,.09,shade);
  for(let h of [20.42,21.08])wall(0,h,8.03,16.15,.059,.085,shade);
  for(let x=-6;x<=6;x+=3)wall(x,22.05,6.75,.63,.94,.11,brick);
  wall(0,8.93,8.39,2,2,.23,'#59473b');
 }
 // Fit the shoulder, eyes, hand and gallery to the measured frontal silhouette.
 const riseAt=y=>y<=24.4?y:y<51?y+(y-24.4)*.196:y<55?y+5.2136:y<71.6?60.2136+(y-55)*.865:74.5726+(y-71.6)*.45;
 const group=finish();
 for(const mesh of group.children){
  const g=mesh.geometry,p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),x=p.getX(i);
   const chin=.45*bump(y,52.1,2.8)*ease(3,1.7,abs(x));
   p.setY(i,riseAt(y)+chin);
  }
  g.computeVertexNormals();
 }
 group.name='自由の女神';group.position.set(1490,0,686);
 root.add(group);
 const statue=group.children[0];statue.material=statue.material.clone();
 statue.material.roughness=.77;statue.material.metalness=.09;
 const plaque=new T.Group();plaque.position.set(7.14,riseAt(43.87),2.73);plaque.rotation.set(-.1,-.54,-.411,'YXZ');plaque.updateMatrix();
 plaque.matrix.premultiply(new T.Matrix4().makeScale(1,1.196,1)).setPosition(plaque.position);
 plaque.matrixAutoUpdate=false;group.add(plaque);
 for(const [i,t] of ['JULY  IV','MDCCLXXVI'].entries())board(plaque,t,0,1.4-i*.88,.074,3.22,.62,0,'transparent',deep);
 for(const inscription of plaque.children){
  inscription.material.transparent=true;
  inscription.material.depthWrite=false;
 }
 const sprite=new T.Sprite(new T.SpriteMaterial({color:0xffba41,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 if(typeof document!=='undefined'){
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'white');g.addColorStop(.33,'#ffffff64');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);sprite.material.map=new T.CanvasTexture(cv);
  sprite.position.set(-5.8,75.6,1);group.add(sprite);
 }
 const flood={value:0};
 statue.material.onBeforeCompile=shader=>{
  shader.uniforms.harborNight=flood;
  shader.vertexShader='varying vec3 copperPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncopperPos=position;');
  shader.fragmentShader=`
   varying vec3 copperPos;
   uniform float harborNight;
   float patina(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    vec4 cells=dot(i,vec3(1.,37.,137.))+vec4(0.,1.,37.,38.);
    vec4 vals=mix(fract(sin(cells)*4375.54),fract(sin(cells+137.)*4375.54),f.z);
    return mix(mix(vals.x,vals.y,f.x),mix(vals.z,vals.w,f.x),f.y);
   }
  `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   // Copper panels, runoff and small variations in the patina in object space.
   vec3 p=copperPos;
   if (p.y>24.4 && p.y<74.6){
    float drift=patina(p*vec3(2.4,.6,2.4))+patina(p*1.08)-1.;
    float stain=patina(p*7.+drift)+patina(p*vec3(23.,7.,23.))-.96;
    vec2 sheets=vec2((p.x+p.z*.76)/2.9,p.y/1.89);
    sheets.x+=.43*floor(sheets.y);
    vec2 border=abs(fract(sheets+.5)-.5);
    vec2 aa=clamp(fwidth(p.xy)*.33,vec2(.004),vec2(.1));
    vec2 seam=1.-smoothstep(vec2(0.),aa+.004,border);
    float oxide=.26*drift+.15*stain;
    if(p.y<55.) oxide-=.14*max(seam.x,seam.y)*min(1.,.015/aa.y);
    diffuseColor.rgb*=vec3(.96,1.09,1.16)+oxide*vec3(1.3,1.,.78);
   }
   if(p.y<23.14){
    float across=abs(p.x)>abs(p.z)?p.z:p.x;
    vec2 joints=vec2(across/2.08,p.y/.78);
    joints.x+=floor(joints.y)*.5;
    vec2 dist=abs(fract(joints)-.5);
    float grain=patina(6.5*p)-.5;
    float block=patina(vec3(floor(joints),0.))-.5;
    float mortar=smoothstep(.46,.5,max(dist.x,dist.y));
    float smoothWall=step(11.75,p.y)*step(p.y,18.34)*step(abs(across),5.17);
    diffuseColor.rgb*=1.+.16*grain+(.28*block-.34*mortar)*(1.-smoothWall);
   }
   vec3 key=normalize(mat3(viewMatrix)*vec3(-.48,-.32,1.));
   float wash=.14+.97*max(dot(normal,key),0.);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.06,1.0,.81)*wash*harborNight;
  `);
 };
 statue.material.side=T.DoubleSide;
 return (time,camera,phase)=>{
  const close=!camera||camera.position.distanceToSquared(group.position)<540**2;
  plaque.visible=sprite.visible=close;
  flood.value=phase===2?.88:phase===1?.28:.09;
  sprite.material.opacity=phase===2?.78:.1;
  sprite.scale.setScalar(3.8+.22*sin(3*time)+.27*sin(7*time));
 };
}
