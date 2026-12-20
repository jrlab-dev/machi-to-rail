import * as T from 'three';
import {createLightKit,setGlassGlow,LAMP_WARM,LAMP_RED} from './cableway-lights.mjs?v=cableway-1';
import {mountainSurfaceHeight} from './mountain-data.mjs?v=drive-view-1';
import {CABLE_UPPER,CABLE_DIRECTION} from './cable-car-data.mjs?v=cable-1';
import {ROPEWAY_LOWER,ROPEWAY_UPPER,ROPEWAY_SPAN,ROPEWAY_YAW,ROPEWAY_GAUGE,ROPEWAY_HANG,ROPEWAY_STATION,ROPEWAY_FLOOR,ROPEWAY_TOWERS,ROPEWAY_SADDLE,ROPEWAY_CABINS,ropewayRopeHeight,ropewayPoint,ropewayCoordinates,ropewayFrame} from './ropeway-data.mjs?v=lakeway-1';
// Aerial ropeway: sagging ropes, two lattice towers, both stations and the two cabins.
// Everything static is one vertex-coloured mesh; each cabin is four meshes (carriage, body, glass, doors).
const lin=hex=>new T.Color(hex).toArray();
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
// Collects triangles with a colour per corner. `out` tells each face which way is outside.
export function mesher(size=3){
 const P=[],N=[],C=[],m={xf:null};
 const put=(p,n,c)=>{if(m.xf){p=m.xf.p(p);n=m.xf.n(n);}P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);for(let i=0;i<size;i++)C.push(c[i]??1);};
 const tri=(a,b,c,col,out,norms)=>{let n=cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]);const l=Math.hypot(n[0],n[1],n[2]);if(l<1e-10)return;n=[n[0]/l,n[1]/l,n[2]/l];
  const flip=!!out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0,each=Array.isArray(col[0]),pts=[a,b,c];if(flip)n=[-n[0],-n[1],-n[2]];for(const i of flip?[0,2,1]:[0,1,2])put(pts[i],norms?norms[i]:n,each?col[i]:col);};
 const quad=(p,col,out,norms)=>{const c=Array.isArray(col[0])?col:[col,col,col,col];tri(p[0],p[1],p[2],[c[0],c[1],c[2]],out,norms&&[norms[0],norms[1],norms[2]]);tri(p[0],p[2],p[3],[c[0],c[2],c[3]],out,norms&&[norms[0],norms[2],norms[3]]);};
 // A box; with k its floor and roof lean (y += k*x).
 const box=(x0,x1,y0,y1,z0,z1,col,k=0)=>{const v=(x,y,z)=>[x,y+k*x,z],c=[v(x0,y0,z0),v(x1,y0,z0),v(x1,y1,z0),v(x0,y1,z0),v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)];
  quad([c[0],c[1],c[2],c[3]],col,[0,0,z0-z1]);quad([c[4],c[5],c[6],c[7]],col,[0,0,z1-z0]);quad([c[0],c[3],c[7],c[4]],col,[x0-x1,0,0]);quad([c[1],c[2],c[6],c[5]],col,[x1-x0,0,0]);quad([c[3],c[2],c[6],c[7]],col,[-k,1,0]);quad([c[0],c[1],c[5],c[4]],col,[k,-1,0]);};
 // A square bar from a to b: w wide (level), h deep.
 const beam=(a,b,w,col,h=w)=>{const t=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);if(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])<1e-6)return;const s=unit(cross(t,Math.abs(t[1])>.95?[1,0,0]:[0,1,0])),u=cross(s,t);
  const at=(p,i,j)=>[p[0]+s[0]*i*w/2+u[0]*j*h/2,p[1]+s[1]*i*w/2+u[1]*j*h/2,p[2]+s[2]*i*w/2+u[2]*j*h/2];
  for(const i of[-1,1]){quad([at(a,i,-1),at(a,i,1),at(b,i,1),at(b,i,-1)],col,[s[0]*i,s[1]*i,s[2]*i]);quad([at(a,-1,i),at(a,1,i),at(b,1,i),at(b,-1,i)],col,[u[0]*i,u[1]*i,u[2]*i]);}};
 const ring=(c,axis,ang,r,o)=>{const p=[0,0,0];p[axis]=c[axis]+o;p[(axis+1)%3]=c[(axis+1)%3]+Math.cos(ang)*r;p[(axis+2)%3]=c[(axis+2)%3]+Math.sin(ang)*r;return p;};
 const cyl=(c,axis,r,half,n,col,caps=true)=>{const nor=ang=>{const p=[0,0,0];p[(axis+1)%3]=Math.cos(ang);p[(axis+2)%3]=Math.sin(ang);return p;};
  for(let k=0;k<n;k++){const a=k/n*2*Math.PI,b=(k+1)/n*2*Math.PI;quad([ring(c,axis,a,r,-half),ring(c,axis,b,r,-half),ring(c,axis,b,r,half),ring(c,axis,a,r,half)],col,nor((a+b)/2),[nor(a),nor(b),nor(b),nor(a)]);
   if(caps)for(const side of[-1,1]){const mid=[...c],o=[0,0,0];mid[axis]+=side*half;o[axis]=side;tri(mid,ring(c,axis,a,r,side*half),ring(c,axis,b,r,side*half),col,o);}}};
 const torus=(c,axis,R,r,nR,nr,col)=>{const at=(A,B)=>ring(c,axis,A,R+Math.cos(B)*r,Math.sin(B)*r),nor=(A,B)=>{const p=[0,0,0];p[axis]=Math.sin(B);p[(axis+1)%3]=Math.cos(A)*Math.cos(B);p[(axis+2)%3]=Math.sin(A)*Math.cos(B);return p;};
  for(let a=0;a<nR;a++)for(let b=0;b<nr;b++){const A0=a/nR*2*Math.PI,A1=(a+1)/nR*2*Math.PI,B0=b/nr*2*Math.PI,B1=(b+1)/nr*2*Math.PI;quad([at(A0,B0),at(A1,B0),at(A1,B1),at(A0,B1)],col,nor((A0+A1)/2,(B0+B1)/2),[nor(A0,B0),nor(A1,B0),nor(A1,B1),nor(A0,B1)]);}};
 // A round rope along a list of points.
 const tube=(pts,r,sides,col)=>{const rings=pts.map((p,k)=>{const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)],t=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),s=unit(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),u=cross(s,t);
   return Array.from({length:sides},(_,i)=>{const A=(i+.5)/sides*2*Math.PI,n=[s[0]*Math.cos(A)+u[0]*Math.sin(A),s[1]*Math.cos(A)+u[1]*Math.sin(A),s[2]*Math.cos(A)+u[2]*Math.sin(A)];return {p:[p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r],n};});});
  for(let k=1;k<rings.length;k++)for(let i=0;i<sides;i++){const j=(i+1)%sides,a=rings[k-1],b=rings[k];quad([a[i].p,a[j].p,b[j].p,b[i].p],col,[a[i].n[0]+a[j].n[0],a[i].n[1]+a[j].n[1],a[i].n[2]+a[j].n[2]],[a[i].n,a[j].n,b[j].n,b[i].n]);}};
 const geometry=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,size));return g;};
 return Object.assign(m,{P,tri,quad,box,beam,cyl,torus,tube,geometry,count:()=>P.length/9});
}

// ---- The cabin ---------------------------------------------------------------------------------------------
// Built around the pivot where the hanger meets the carriage: x = up the line, y = up, z = right.
// The carriage follows the ropes; the hanger and the cabin below it hang plumb, so the floor stays level.
const CAB_A=2.5,CAB_B=1.3,CAB_R=.38,DOOR_HALF=.66,DOOR_SLIDE=.64;
export const ROPEWAY_CABIN_SIZE={length:CAB_A*2,width:CAB_B*2,height:2.7};
const CABIN_PAINT={'ropeway-1':'#c1121c','ropeway-2':'#1e7550','lake-blue':'#1f63a8','lake-yellow':'#e0a21b','lake-orange':'#d8582b'};
// Height above the floor, how far the skin steps in there, and how far the surface tips up (degrees).
const CAB_ROWS=[[-.25,.34,-70],[-.2,.2,-45],[-.08,.07,-20],[.1,0,0],[.7,0,0],[.78,0,0],[.85,0,0],[2.05,.07,3],[2.2,.08,3],[2.31,.11,30],[2.4,.2,60],[2.45,.36,85]];
const glassAt=o=>{const t=Math.max(0,Math.min(1,(o-.85)/1.2));return [.02+.07*t,.035+.1*t,.05+.13*t,.62-.14*t];};
export function ropewayCabinMaterials(){return {
 paint:new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.1}),
 glass:new T.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.06,metalness:.35,depthWrite:false})};}
export function buildRopewayCabin(id,materials=ropewayCabinMaterials(),showBase=false){
 const body=lin(CABIN_PAINT[id]),white=lin('#eef0ee'),roofCol=lin('#dfe3e1'),dark=lin('#1a1d20'),under=lin('#2a2e31'),lining=lin('#c8ccc8'),floorCol=lin('#906947'),rail=lin('#d9dee0'),steel=lin('#e3e6e4'),frame=lin('#3b4247'),wheelCol=lin('#17191b'),hub=lin('#e2bd3f'),desk=lin('#314554'),seat=lin('#367781');
 const op=mesher(),gl=mesher(4),top=mesher(),F=-ROPEWAY_HANG;
 // Plan outline: a rectangle with round corners. Each point also says what the strip after it is.
 const half=[];
 for(const [x,tag]of[[-(CAB_A-CAB_R),'win'],[-1.47,'mull'],[-1.41,'win'],[-.72,'post'],[-DOOR_HALF,'door'],[DOOR_HALF,'post'],[.72,'win'],[1.41,'mull'],[1.47,'win']])half.push({x,z:CAB_B,nx:0,nz:1,tag});
 for(const [deg,tag]of[[90,'win'],[67.5,'pillar'],[45,'pillar'],[22.5,'win'],[0,'end'],[360,'win'],[337.5,'pillar'],[315,'pillar'],[292.5,'win']]){const a=deg*Math.PI/180,low=deg>180;half.push({x:CAB_A-CAB_R+CAB_R*Math.cos(a),z:(low?-1:1)*(CAB_B-CAB_R)+CAB_R*Math.sin(a),nx:Math.cos(a),nz:Math.sin(a),tag});}
 const cols=[...half,...half.map(c=>({x:-c.x,z:-c.z,nx:-c.nx,nz:-c.nz,tag:c.tag}))];
 const at=(c,row,extra=0)=>[c.x-c.nx*(row[1]+extra),F+row[0],c.z-c.nz*(row[1]+extra)];
 const normal=(c,row)=>{const e=row[2]*Math.PI/180;return [c.nx*Math.cos(e),Math.sin(e),c.nz*Math.cos(e)];};
 const paint=(tag,o)=>{if(o<-.08)return under;if(tag==='door'&&o>=.1&&o<2.05)return null;if(o<.7)return tag==='end'&&o>=.1?'glass':body;if(o<.78)return white;if(o<.85)return body;if(o<2.05)return tag==='win'||tag==='end'?'glass':tag==='mull'?dark:body;return o<2.2?body:roofCol;};
 cols.forEach((c,i)=>{const d=cols[(i+1)%cols.length];for(let r=0;r<CAB_ROWS.length-1;r++){const lo=CAB_ROWS[r],hi=CAB_ROWS[r+1],kind=paint(c.tag,lo[0]);if(!kind)continue;
  const pts=[at(c,lo),at(d,lo),at(d,hi),at(c,hi)],ns=[normal(c,lo),normal(d,lo),normal(d,hi),normal(c,hi)],out=[ns[0][0]+ns[2][0],ns[0][1]+ns[2][1],ns[0][2]+ns[2][2]];
  if(kind==='glass'){gl.quad(pts,[glassAt(lo[0]),glassAt(lo[0]),glassAt(hi[0]),glassAt(hi[0])],out,ns);continue;}
  op.quad(pts,kind,out,ns);
  if(lo[0]>=.1)op.quad([at(c,lo,.05),at(d,lo,.05),at(d,hi,.05),at(c,hi,.05)],kind===dark?dark:lining,out.map(v=>-v),ns.map(n=>n.map(v=>-v)));}});
 // Roof panel, ceiling, belly and floor.
 const fan=(row,extra,y,col,up)=>{const pts=cols.map(c=>{const p=at(c,row,extra);return [p[0],y,p[2]];});for(let i=0;i<pts.length;i++)op.tri([0,y,0],pts[i],pts[(i+1)%pts.length],col,[0,up,0]);};
 fan(CAB_ROWS.at(-1),0,F+2.45,roofCol,1);fan(CAB_ROWS[8],.05,F+2.2,lin('#eceae0'),-1);fan(CAB_ROWS[0],0,F-.25,under,-1);
 fan(CAB_ROWS[3],.049,F,floorCol,1);
 // Shallow service panels and braces inside the existing 30 cm floor clearance.
 if(showBase){
  for(const z of [-.79,.79])op.box(-2.04,2.04,F-.29,F-.246,z-.066,z+.066,steel);
  for(const x of [-1.5,-.5,.5,1.5])op.box(x-.456,x+.456,F-.265,F-.246,-.67,.67,lin('#91a3ab'));
  for(const x of [-1.97,0,1.97])op.box(x-.06,x+.06,F-.298,F-.27,-.86,.86,white);
 }
 // Timber floor joints, brass edge to the entrance and corner seats with separate back cushions.
 for(let j=-5;j<=5;j++){const z=j*.208;op.quad([[-2.36,F+.003,z],[2.36,F+.003,z],[2.36,F+.003,z+.008],[-2.36,F+.003,z+.008]],lin('#6a492e'),[0,1,0]);}
 for(const s of [-1,1]){
  const z=s*1.18,x=s*2.33;
  op.box(-.66,.66,F,F+.011,z-.055,z+.055,hub);
  for(const sd of [-1,1])op.box(x-.016,x+.016,F+.73,F+1.03,sd*.86-.016,sd*.86+.016,frame);
  op.box(x-.037,x+.037,F+.79,F+.86,-.91,.91,lin('#ad7044'));
  op.box(x-.026,x+.026,F+.955,F+.996,-.88,.88,lin('#a76a3b'));
  const end=(a,b)=>[a*s,b*s].sort((a,b)=>a-b);
  op.box(...end(1.82,2.215),F+.5,F+.81,-z-.008,-z+.083,seat);
  op.box(...end(1.82,2.215),F+.78,F+.82,-z-.01,-z+.093,hub);
  for(const t of [-1,1]){
   const x=t*1.46;
   op.box(x-.07,x+.07,F+1.77,F+1.92,s*.5-.012,s*.5+.012,lin('#5d5047'));
   op.torus([x,F+1.728,s*.5],2,.065,.013,10,4,hub);
   // A mountain and its snowcap on the lower quarter panel.
   const z=s*(CAB_B+.005),peak=(w,y,c,d)=>op.tri([x-w,F+y,z+s*d],[x,F+.574,z+s*d],[x+w,F+y,z+s*d],c,[0,0,s]);
   peak(.35,.233,white,0);peak(.24,.233,body,.003);
  }
 }
 // Inside: hand rails along the windows, four poles, overhead rails, the attendant's desk and a small bench at each end.
 for(const s of[-1,1]){for(const e of[-1,1]){const x0=Math.min(e*.85,e*2.12),x1=Math.max(e*.85,e*2.12),z=s*(CAB_B-.17);op.box(x0,x1,F+1,F+1.04,z-.02,z+.02,rail);for(const x of[x0+.05,x1-.05])op.box(x-.02,x+.02,F+1,F+1.04,Math.min(z,s*(CAB_B-.04)),Math.max(z,s*(CAB_B-.04)),rail);}
  op.box(s*(CAB_A-.17)-.02,s*(CAB_A-.17)+.02,F+1,F+1.04,-.9,.9,rail);
  for(const x of[-.8,.8])op.box(x-.022,x+.022,F,F+2.2,s*.5-.022,s*.5+.022,rail);op.box(-2.05,2.05,F+1.9,F+1.93,s*.5-.016,s*.5+.016,rail);
  const d0=Math.min(s*1.72,s*2.3),d1=Math.max(s*1.72,s*2.3),z0=Math.min(s*.76,s*1.12),z1=Math.max(s*.76,s*1.12);
  op.box(d0,d1,F,F+.95,z0,z1,desk);op.box(d0+.03,d1-.03,F+.95,F+1,z0+.03,z1-.03,dark);
  for(let j=0;j<3;j++)op.cyl([s*(1.81+.065*j),F+1.02,s*.92],1,.025,.02,8,j===1?hub:lin('#6acac4'));
  op.box(s*2.02-.03,s*2.02+.03,F+1,F+1.16,s*.94-.03,s*.94+.03,hub);
  op.box(d0+.1,d1,F+.42,F+.5,-z1,-z0,seat);op.box(d0+.1,d1,F,F+.42,Math.min(-s*1.02,-s*1.12),Math.max(-s*1.02,-s*1.12),under);
  op.box(-1.6,1.6,F+2.17,F+2.2,s*.25-.07,s*.25+.07,lin('#fff6dc'));}
 // On the roof: the frame the hanger bolts to, a vent and a lamp.
 const roof=F+2.45;op.box(-1.15,1.15,roof-.02,roof+.12,-.45,.45,frame);op.box(1.45,2,roof-.02,roof+.13,-.5,.5,roofCol.map(v=>v*.82));op.box(-1.95,-1.6,roof-.02,roof+.1,-.3,.3,roofCol.map(v=>v*.82));
 for(let i=0;i<6;i++)op.box(1.48+i*.086,1.52+i*.086,roof+.13,roof+.144,-.415,.415,frame);
 // Hanger: an A-frame from the pivot down to the roof, with a tie and a damper.
 op.box(-.28,.28,-.5,.1,-.15,.15,frame);
 for(const e of[-1,1]){op.beam([e*.14,-.42,0],[e*.95,roof+.1,0],.2,steel,.24);op.beam([e*.14,-.42,0],[e*.95,roof+.1,0],.06,frame,.3);}
 op.beam([-.6,-1.9,0],[.6,-1.9,0],.14,steel,.16);op.beam([-.25,-.55,.18],[.7,-2.4,.18],.07,frame);op.cyl([0,0,0],2,.13,.2,10,hub);
 // Carriage: sixteen wheels in two rows, one row on each track rope.
 for(const s of[-1,1]){const z=s*.45;top.box(-1.75,1.75,.3,.5,z-.07,z+.07,frame);top.box(-1.95,-1.75,.24,.42,z-.1,z+.1,frame);top.box(1.75,1.95,.24,.42,z-.1,z+.1,frame);
  for(const x of[-1.5,-1.1,-.7,-.3,.3,.7,1.1,1.5]){top.cyl([x,.215,z],2,.16,.05,10,wheelCol);top.cyl([x,.215,z],2,.055,.075,6,hub);}
  for(const x of[-1.3,-.5,.5,1.3])top.box(x-.16,x+.16,.2,.34,z+s*.07,z+s*.11,frame);}
 for(const x of[-1.2,1.2])top.box(x-.1,x+.1,.34,.48,-.45,.45,frame);top.box(-.42,.42,-.06,.52,-.3,.3,lin('#4d565c'));
 for(const e of[-1,1])top.beam([e*.4,-.2,0],[e*1.9,-.3,0],.09,frame);
 // Door leaves: two on each side, sliding apart along the outside of the body. Kept as records so setDoors can move them.
 const leaves=[],leafCols=[];
 const leafQuad=(zs,dir,x0,x1,o0,o1,cols,inner=false,lift=0)=>{const v=[[x0,o0],[x1,o0],[x1,o1],[x0,o1]],order=(zs>0)!==inner?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const i of order){leaves.push({zs,dir,x:v[i][0],o:v[i][1],inner,lift});leafCols.push(...(Array.isArray(cols[0])?cols[i]:cols));}};
 const solid=c=>[c[0],c[1],c[2],1];
 for(const zs of[-1,1])for(const dir of[-1,1]){const x0=dir<0?-DOOR_HALF:0,x1=dir<0?0:DOOR_HALF,a=glassAt(.85),b=glassAt(2);
  leafQuad(zs,dir,x0,x1,.85,2,[a,a,b,b]);
  for(const inner of[false,true]){for(const [o0,o1,c]of[[.08,.7,body],[.7,.78,white],[.78,.85,body],[2,2.06,body]])leafQuad(zs,dir,x0,x1,o0,o1,solid(inner&&c===body?lining:c),inner);
   for(const [u0,u1]of[[x0,x0+.045],[x1-.045,x1]])leafQuad(zs,dir,u0,u1,.85,2,solid(inner?lining:body),inner,.003);}
  leafQuad(zs,dir,dir<0?x1-.1:x0+.06,dir<0?x1-.06:x0+.1,1,1.35,solid(steel),false,.02);}
 const doorGeo=new T.BufferGeometry(),doorPos=new Float32Array(leaves.length*3),doorNormal=new Float32Array(leaves.length*3);leaves.forEach((v,i)=>doorNormal[i*3+2]=v.inner?-v.zs:v.zs);
 doorGeo.setAttribute('position',new T.BufferAttribute(doorPos,3));doorGeo.setAttribute('normal',new T.BufferAttribute(doorNormal,3));doorGeo.setAttribute('color',new T.Float32BufferAttribute(leafCols,4));
 let shown=-1;
 const setDoors=open=>{if(open===shown)return;shown=open;const out=.02+.05*Math.min(1,open*5);leaves.forEach((v,i)=>{doorPos[i*3]=v.x+v.dir*DOOR_SLIDE*open;doorPos[i*3+1]=F+v.o;doorPos[i*3+2]=v.zs*(CAB_B+out+v.lift-(v.inner?.04:0));});doorGeo.attributes.position.needsUpdate=true;};
 setDoors(0);
 const g=new T.Group(),hang=new T.Group(),carriage=new T.Mesh(top.geometry(),materials.paint),shell=new T.Mesh(op.geometry(),materials.paint),glass=new T.Mesh(gl.geometry(),materials.glass),doors=new T.Mesh(doorGeo,materials.glass);
 g.add(carriage,hang);hang.add(shell,glass,doors);for(const o of[carriage,shell,glass,doors])o.frustumCulled=false;
 shell.castShadow=true;shell.receiveShadow=true;glass.renderOrder=2;doors.renderOrder=3;
 const geometries=[carriage.geometry,shell.geometry,glass.geometry,doorGeo];
 return {g,hang,carriage,setDoors,geometries,triangles:top.count()+op.count()+gl.count()+leaves.length/3};
}

// ---- Line, towers, stations -------------------------------------------------------------------------------
const WHEEL_BACK=3.6,WHEEL_DROP=.3,ROPE_SIDE=.45,SHOE=.52;
const SIGN_TEXT=['ロープウェイ のりば','山頂','森の美術館前','ロープをまわす 大きなくるま','おもりで ロープを ぴんとはる','ロープウェイ'];
export function createRopewayRenderer(){
 const root=new T.Group();root.name='ropeway';const geos=[],mats=[],textures=[];
 const line=new T.Group();line.position.set(ROPEWAY_LOWER[0],0,-ROPEWAY_LOWER[1]);line.rotation.y=ROPEWAY_YAW;root.add(line);
 const G=ROPEWAY_GAUGE,H=ROPEWAY_HANG,SPAN=ROPEWAY_SPAN,zL=ROPEWAY_LOWER[2],zU=ROPEWAY_UPPER[2];
 const steel=lin('#c3ccca'),steelDark=lin('#56626a'),concrete=lin('#a9a89c'),concreteDark=lin('#8b8a80'),paving=lin('#c4c1ae'),stone=lin('#a3a393'),cream=lin('#eadfc4'),roofCol=lin('#7b3f33'),roofDark=lin('#5c2f27'),yellow=lin('#e2bd3f'),red=lin('#b5402f'),ropeCol=lin('#23272a'),wood=lin('#6a503b'),black=lin('#1d2023');
 const m=mesher(),gl=mesher(4),signs=[];
 // Lamps for dusk and night (hidden by day): see cableway-lights.mjs.
 const kit=createLightKit(),lights=kit.builder();
 // Ground height under a point of the line (d along, z to the right).
 const ground=(d,z)=>{const [x,y]=ropewayPoint(d,-z);return mountainSurfaceHeight(x,y);};
 const fromMap=(x,y,h)=>{const [d,q]=ropewayCoordinates(x,y);return [d,h,-q];};
 // Sample distances: coarse on the open spans, fine where the ropes bend over a saddle.
 const bends=[ROPEWAY_STATION,...ROPEWAY_TOWERS.map(t=>t.d),SPAN-ROPEWAY_STATION],ds=[];
 for(let d=0;d<SPAN;d+=bends.some(b=>Math.abs(d-b)<ROPEWAY_SADDLE+7.5)?1.5:6)ds.push(d);
 ds.push(SPAN);
 // Ropes: per lane two thick track ropes (they run on over a saddle to the weights at the bottom) and the thin haul rope
 // between them, which loops round the big wheel at each end.
 const ropeLines=[];
 for(const lane of[-1,1]){for(const e of[-1,1]){const z=lane*G+e*ROPE_SIDE,pts=[[-8.4,ROPEWAY_FLOOR[0]+4.3,z],[-8.4,zL-.8,z]];for(const deg of[150,120,90]){const a=deg*Math.PI/180;pts.push([-7.6+.8*Math.cos(a),zL-.8+.8*Math.sin(a),z]);}
   for(const d of ds)pts.push([d,ropewayRopeHeight(d),z]);pts.push([SPAN+.9,zU,z]);m.tube(pts,.055,4,ropeCol);ropeLines.push(pts);}}
 {const pts=[];for(const d of ds)pts.push([d,ropewayRopeHeight(d)-WHEEL_DROP,G]);for(let i=0;i<=12;i++){const a=i/12*Math.PI;pts.push([SPAN+WHEEL_BACK+G*Math.sin(a),zU-WHEEL_DROP,G*Math.cos(a)]);}
  for(let i=ds.length-1;i>=0;i--)pts.push([ds[i],ropewayRopeHeight(ds[i])-WHEEL_DROP,-G]);for(let i=0;i<=12;i++){const a=i/12*Math.PI;pts.push([-WHEEL_BACK-G*Math.sin(a),zL-WHEEL_DROP,-G*Math.cos(a)]);}pts.push(pts[0]);m.tube(pts,.034,3,ropeCol);ropeLines.push(pts);}
 // The same ropes again as one-pixel lines, so they still read as lines from across the valley.
 {const v=[];for(const pts of ropeLines)for(let i=1;i<pts.length;i++)v.push(...pts[i-1],...pts[i]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));geos.push(g);const mat=new T.LineBasicMaterial({color:'#2f3437',transparent:true,opacity:.8});mats.push(mat);const far=new T.LineSegments(g,mat);far.name='ropeway-ropes-far';line.add(far);}
 // A shoe under each track rope, following the curve of the rope so the rope lies on it.
 const shoes=(from,to,zc)=>{for(const e of[-1,1]){const n=Math.ceil((to-from)/1.6),z=zc+e*SHOE;for(let i=0;i<n;i++){const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;m.beam([a,ropewayRopeHeight(a)-.255,z],[b,ropewayRopeHeight(b)-.255,z],.3,steelDark,.4);}}};
 // Towers: a lattice mast that flares to the ground, a T-shaped head, and for each lane a gantry carrying the saddle.
 for(const t of ROPEWAY_TOWERS){
  const x=t.d,k=(ropewayRopeHeight(x+5)-ropewayRopeHeight(x-5))/10,y0=ground(x,0)+1,yN=t.top-9.5,yT=t.top+1.5,flare=1.1+(yN-y0)*.105,levels=[];
  for(let i=0;i<=2;i++)levels.push({y:yT-(yT-yN)*i/2,w:.85+.25*i/2,neck:true});
  for(let i=1;i<=6;i++){const f=(i/6)**1.2;levels.push({y:yN-(yN-y0)*f,w:1.1+(flare-1.1)*f});}
  const corner=(L,sx,sz)=>[x+sx*L.w,L.y,sz*L.w],corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let i=0;i<levels.length;i++){const L=levels[i],N=levels[i+1];for(let c=0;c<4;c++){const a=corners[c],b=corners[(c+1)%4];m.beam(corner(L,...a),corner(L,...b),.15,steel);
    if(N){m.beam(corner(L,...a),corner(N,...a),L.neck?.26:.34,steel);m.beam(corner(L,...a),corner(N,...b),.13,steel);if(!L.neck||i%2)m.beam(corner(L,...b),corner(N,...a),.13,steel);}}}
  // Each leg runs on down to its own block of concrete in the slope.
  const base=levels.at(-1);for(const [sx,sz]of corners){const p=corner(base,sx,sz),g0=ground(p[0],p[2]);if(g0<p[1])m.beam(p,[p[0],g0,p[2]],.34,steel);m.box(p[0]-.9,p[0]+.9,g0-1.5,Math.max(g0+.5,Math.min(p[1],g0+1.2)),p[2]-.9,p[2]+.9,concrete);}
  // Ladder up the valley side, with a rest stage where the mast narrows.
  for(let i=1;i<levels.length;i++){const a=levels[i-1],b=levels[i];for(const z of[-.24,.24])m.beam([x-a.w-.22,a.y,z],[x-b.w-.22,b.y,z],.06,steelDark);for(let j=1;j<=6;j++){const f=j/6.5;m.beam([x-a.w-(b.w-a.w)*f-.22,a.y+(b.y-a.y)*f,-.24],[x-a.w-(b.w-a.w)*f-.22,a.y+(b.y-a.y)*f,.24],.035,steelDark);}}
  m.box(x-2.1,x+1.4,yN-.06,yN,-1.5,1.5,steelDark);for(const z of[-1.5,1.5])m.beam([x-2.1,yN+1,z],[x+1.4,yN+1,z],.05,steelDark);for(const px of[-2.1,1.4])for(const z of[-1.5,1.5])m.beam([x+px,yN,z],[x+px,yN+1,z],.05,steelDark);
  // Head beam with knee braces, and a walkway with hand rails on top.
  const yH=t.top+1.9,reach=G+1.3;m.box(x-.38,x+.38,yH-.4,yH+.4,-reach,reach,steel);
  for(const s of[-1,1]){m.beam([x,t.top-2.6,s*.9],[x,yH-.4,s*(G-1.1)],.22,steel);m.box(x-.9,x+.9,yH+.4,yH+.46,s>0?.3:-reach,s>0?reach:-.3,steelDark);
   for(const px of[-.9,.9]){m.beam([x+px,yH+1.45,s*.3],[x+px,yH+1.45,s*reach],.05,steelDark);for(let z=.3;z<=reach+.01;z+=(reach-.3)/3)m.beam([x+px,yH+.46,s*z],[x+px,yH+1.45,s*z],.05,steelDark);}}
  m.box(x-.14,x+.14,yH+.46,yH+.9,-.14,.14,red);
  // Red warning lamps on top of the head, one over each end, seen from across the valley at night.
  for(const s of[-1,1]){lights.box(x,yH+1.62,s*(reach-.1),.26,.22,.26,LAMP_RED);lights.glow(x,yH+1.72,s*(reach-.1),LAMP_RED,true);}
  for(const lane of[-1,1]){const zc=lane*G,yg=d=>yH+k*(d-x);
   m.beam([x-6.2,yg(x-6.2),zc],[x+6.2,yg(x+6.2),zc],.36,steel,.5);shoes(x-6.6,x+6.6,zc);
   for(const off of[-5.6,-2.8,0,2.8,5.6]){const d=x+off,ys=ropewayRopeHeight(d)-.255;m.beam([d,yg(d),zc-.9],[d,yg(d),zc+.9],.16,steel);
    for(const e of[-1,1]){m.beam([d,yg(d),zc+e*.86],[d,ys,zc+e*.86],.14,steel);m.beam([d,ys,zc+e*.9],[d,ys,zc+e*SHOE],.16,steelDark,.2);}
    // Sheave that carries the haul rope between the two shoes.
    m.cyl([d,ropewayRopeHeight(d)-WHEEL_DROP-.034-.15,zc],2,.15,.07,10,red);m.beam([d,ropewayRopeHeight(d)-WHEEL_DROP-.184,zc-.4],[d,ropewayRopeHeight(d)-WHEEL_DROP-.184,zc+.4],.06,steelDark);}}
 }
 // Stations. Built looking out along the line: a = metres from the rope anchor towards the valley span, y above the platform.
 function station(upper){
  const sg=upper?-1:1,D0=upper?SPAN:0,F=ROPEWAY_FLOOR[upper?1:0],back=upper?8:10.5,front=ROPEWAY_STATION,entry=upper?1:-1;
  const place=p=>[D0+sg*p[0],F+p[1],sg*p[2]];m.xf=gl.xf={p:place,n:n=>[sg*n[0],n[1],sg*n[2]]};
  const land=(a,z)=>ground(D0+sg*a,sg*z)-F,rope=a=>ropewayRopeHeight(D0+sg*a)-F,roofAt=a=>7.7+.05*(a+back),R0=7.7+.05*back;
  let low=0;for(let a=-back;a<=front;a+=1.5)for(const z of[-8,-4,0,4,8])low=Math.min(low,land(a,z));
  // Concrete base down into the slope, then the floors: a concourse at the back, one platform between the berths and one outside each.
  m.box(-back,front,-1.5,-.45,-8,8,concrete);
  {// Where the hill falls away the deck stands on concrete legs with cross ties; where the ground is close it sits on a solid footing.
   const as=[-back,-back/2,0,front/3,front*2/3,front],zs=[-8,-2.7,2.7,8],inset=(v,lo,hi)=>v===lo?v+.55:v===hi?v-.55:v;
   for(let i=0;i<as.length-1;i++)for(let j=0;j<zs.length-1;j++){const c=[land(as[i],zs[j]),land(as[i+1],zs[j]),land(as[i],zs[j+1]),land(as[i+1],zs[j+1])];if(Math.max(...c)>-4.2)m.box(as[i],as[i+1],Math.min(...c)-1.2,-1.5,zs[j],zs[j+1],concrete);}
   const foot=as.map(a=>zs.map(z=>land(inset(a,-back,front),inset(z,-8,8))));
   as.forEach((a,i)=>zs.forEach((z,j)=>{const x=inset(a,-back,front),y=inset(z,-8,8),g=foot[i][j];if(g>-4.2)return;m.box(x-.5,x+.5,g-1.5,-1.5,y-.5,y+.5,concrete);m.box(x-.95,x+.95,g-1.5,g+.35,y-.95,y+.95,concreteDark);
    for(const [k,l]of[[i+1,j],[i,j+1]]){if(k>=as.length||l>=zs.length)continue;const x2=inset(as[k],-back,front),y2=inset(zs[l],-8,8),top=Math.max(g,foot[k][l]);for(let h=-6.5;h>top+2.5;h-=6)m.beam([x,h,y],[x2,h,y2],.42,concrete);}}));}
  m.box(-back,2.5,-.45,0,-8,8,paving);m.box(2.5,front,-.45,0,-1.85,1.85,paving);
  for(const s of[-1,1]){m.box(2.5,front,-.45,0,s>0?4.55:-8,s>0?8:-4.55,paving);for(const [z0,z1]of[[1.35,1.65],[4.75,5.05]])m.box(3,front,0,.015,Math.min(s*z0,s*z1),Math.max(s*z0,s*z1),yellow);}
  // Roof rising towards the open valley end, on steel posts, with a dark fascia.
  m.box(-back-.8,front+2.5,R0,R0+.3,-8.8,8.8,roofCol,.05);m.box(-back-.6,front+2.3,R0-.07,R0,-8.6,8.6,cream,.05);
  for(const s of[-1,1])m.box(-back-.8,front+2.5,R0-.3,R0+.42,Math.min(s*8.6,s*8.85),Math.max(s*8.6,s*8.85),roofDark,.05);
  m.box(front+2.3,front+2.55,R0-.3,R0+.42,-8.85,8.85,roofDark,.05);m.box(-back-.85,-back-.6,R0-.3,R0+.42,-8.85,8.85,roofDark,.05);
  for(const a of[-back+.4,2.5,9.75,16.6])for(const s of[-1,1])m.box(a-.22,a+.22,0,roofAt(a),s*7.7-.22,s*7.7+.22,steelDark);
  for(const a of[2.9,16.6])m.box(a-.2,a+.2,0,roofAt(a),-.2,.2,steelDark);
  // Cross girders hold the shoes that the carriage rolls onto inside the station.
  for(const a of[1,9,16.6]){m.box(a-.2,a+.2,6.95,7.45,-7.7,7.7,steelDark);for(const lane of[-1,1])for(const e of[-1,1]){const z=lane*G+e*.86,y=rope(a)-.255;m.beam([a,6.95,z],[a,y,z],.14,steelDark);m.beam([a,y,z],[a,y,lane*G+e*SHOE],.16,steelDark,.2);}}
  m.xf=null;for(const lane of[-1,1])shoes(upper?SPAN-front-4.5:0,upper?SPAN:front+4.5,lane*G);m.xf=gl.xf;
  // Walls: stone below, glass above, cream to the roof. Open towards the valley and at the doorway on the entry side.
  m.box(-back,-back+.3,0,roofAt(-back),-8,8,cream);
  for(const s of[-1,1]){const z=s*7.85,parts=s===entry?[[-back,-1.6],[1.6,11]]:[[-back,11]];
   for(const [a0,a1]of parts){m.box(a0,a1,0,1,z-.14,z+.14,stone);gl.quad([[a0,1,z],[a1,1,z],[a1,4.6,z],[a0,4.6,z]],[[.3,.42,.46,.34],[.3,.42,.46,.34],[.5,.66,.7,.22],[.5,.66,.7,.22]],[0,0,s]);
    for(let i=0,n=Math.round((a1-a0)/2.4);i<=n;i++){const a=a0+(a1-a0)*i/n;m.box(a-.05,a+.05,1,4.6,z-.08,z+.08,steelDark);}}
   m.box(-back,11,4.6,7.75,z-.12,z+.12,cream);m.box(-back,11,R0-.85,R0-.02,z-.12,z+.12,cream,.05);
   if(s===entry){m.box(-1.6,1.6,2.7,4.6,z-.12,z+.12,cream);for(const a of[-1.6,1.6])m.box(a-.1,a+.1,0,2.7,z-.16,z+.16,steelDark);}}
  // Railings: along the open sides, across the valley end, and beside the berths where no cabin door stops.
  const fence=(a0,z0,a1,z1)=>{const n=Math.max(1,Math.round(Math.hypot(a1-a0,z1-z0)/1.5));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,z=z0+(z1-z0)*i/n;m.beam([a,0,z],[a,1.1,z],.06,steelDark);}for(const y of[.58,1.1])m.beam([a0,y,z0],[a1,y,z1],.05,steelDark);};
  for(const s of[-1,1]){fence(11,s*7.85,front-.1,s*7.85);fence(front-.1,s*4.65,front-.1,s*7.85);fence(12.4,s*4.65,front-.1,s*4.65);fence(12.4,s*1.75,front-.1,s*1.75);fence(2.6,s*4.65,5,s*4.65);fence(2.6,s*1.75,5,s*1.75);}
  fence(front-.1,-1.75,front-.1,1.75);
  // The big wheel that the haul rope runs round, on an upright shaft from the machine below.
  const wy=H-WHEEL_DROP;m.cyl([-WHEEL_BACK,(1.3+wy)/2,0],1,.2,(wy-1.3)/2,10,steelDark);m.box(-WHEEL_BACK-1.3,-WHEEL_BACK+1.3,0,1.3,-1.1,1.1,upper?red:lin('#4f7a68'));m.box(-WHEEL_BACK-2.7,-WHEEL_BACK-1.3,.15,1.05,-.5,.5,steelDark);
  m.box(-WHEEL_BACK-.5,-WHEEL_BACK+.5,1.3,1.75,-.5,.5,steelDark);fence(-WHEEL_BACK-3,-1.7,-WHEEL_BACK+1.7,-1.7);fence(-WHEEL_BACK-3,1.7,-WHEEL_BACK+1.7,1.7);fence(-WHEEL_BACK+1.7,-1.7,-WHEEL_BACK+1.7,1.7);
  if(upper){// The track ropes end on anchor drums hung from a girder.
   m.box(-1.1,-.7,6.95,7.45,-7.7,7.7,steelDark);for(const lane of[-1,1]){m.cyl([-.9,H,lane*G],2,.42,.78,12,steelDark);for(const e of[-1,1])m.beam([-.9,6.95,lane*G+e*.7],[-.9,H,lane*G+e*.7],.16,steelDark);}}
  else for(const lane of[-1,1]){// At the bottom they turn down over a saddle to a hanging block of concrete that keeps them tight.
   const z=lane*G;m.cyl([-7.6,H-.8,z],2,.745,.72,14,steelDark);for(const a of[-9.55,-7.25])for(const e of[-1,1]){m.box(a-.09,a+.09,0,6.9,z+e*1.25-.09,z+e*1.25+.09,steelDark);}
   for(const e of[-1,1]){m.beam([-9.55,6.9,z+e*1.25],[-7.25,6.9,z+e*1.25],.18,steelDark);m.beam([-7.6,H-.8,z+e*.8],[-7.25,6.9,z+e*1.25],.12,steelDark);}for(const a of[-9.55,-7.25])m.beam([a,6.9,z-1.25],[a,6.9,z+1.25],.18,steelDark);
   m.box(-9.3,-7.5,1.3,4.3,z-1.05,z+1.05,concreteDark);for(const [y0,c]of[[2.2,yellow],[2.5,black],[2.8,yellow]])m.box(-9.32,-7.48,y0,y0+.3,z-1.07,z+1.07,c);fence(-6.9,z-1.5,-6.9,z+1.5);}
  // Steps down to the ground outside the doorway.
  const z0=8,side=(a,b)=>[Math.min(entry*a,entry*b),Math.max(entry*a,entry*b)];m.box(-1.9,1.9,-.45,0,...side(z0,z0+1.7),paving);m.box(-1.9,1.9,low-2,-.45,...side(z0,z0+1.7),concrete);
  let end=z0+1.7,drop=0;for(let i=1;i<=44;i++){const y=-.17*i;if(y<land(0,entry*(end+.16))+.06)break;m.box(-1.9,1.9,Math.min(y-1.2,land(0,entry*(end+.3))-1),y,...side(end,end+.32),stone);end+=.32;drop=y;}
  for(const a of[-1.9,1.9]){m.beam([a,1,entry*z0],[a,1,entry*(z0+1.7)],.05,steelDark);m.beam([a,1,entry*(z0+1.7)],[a,drop+1,entry*end],.05,steelDark);for(const [zz,yy]of[[z0+.05,0],[z0+1.7,0],[end,drop]])m.beam([a,yy,entry*zz],[a,yy+1,entry*zz],.06,steelDark);}
  // Signs: the station name above the valley end, the boarding sign over the door, and a note beside the machinery.
  const sign=(slot,a,y,z,w,n)=>{const c=place([a,y,z]),nn=[sg*n[0],0,sg*n[2]],r=[nn[2],0,-nn[0]],h=w/8;signs.push({slot,p:[[c[0]-r[0]*w/2,c[1]-h,c[2]-r[2]*w/2],[c[0]+r[0]*w/2,c[1]-h,c[2]+r[2]*w/2],[c[0]+r[0]*w/2,c[1]+h,c[2]+r[2]*w/2],[c[0]-r[0]*w/2,c[1]+h,c[2]-r[2]*w/2]]});};
  const by=roofAt(front+1.4)+2.45;m.box(front+1.25,front+1.4,by-1.95,by+1.95,-7.5,7.5,cream);for(const z of[-6,0,6])m.box(front+1.2,front+1.32,by-2.6,by-1.9,z-.08,z+.08,steelDark);
  sign(5,front+1.41,by+.93,0,7.2,[1,0,0]);sign(upper?1:2,front+1.41,by-.93,0,7.2,[1,0,0]);
  sign(0,0,3.65,entry*8,5.6,[0,0,entry]);sign(upper?3:4,-back+.31,5.6,0,7,[1,0,0]);sign(upper?1:2,-back-.01,4.2,0,5,[-1,0,0]);
  // Night: lamps under the roof over the three platforms and the concourse, pools of light on the floors, and a lamp over the door.
  lights.transform(place);
  for(const a of[4,8.5,13])for(const z of[0,-6.3,6.3]){lights.box(a,6.82,z,1.6,.06,.26,LAMP_WARM);lights.glow(a,6.74,z,LAMP_WARM);lights.floor(a,.02,z,4.2,z?3.3:3.6);}
  for(const z of[-4.5,0,4.5]){const a=-back/2;lights.box(a,7.2,z,1.6,.06,.26,LAMP_WARM);lights.glow(a,7.12,z,LAMP_WARM);lights.floor(a,.02,z,5,4.2);}
  // Two lamps on the valley-side fascia mark the station from afar.
  for(const z of[-5.2,5.2]){lights.box(front+2.6,R0-.12,z,.1,.22,1.3,LAMP_WARM);lights.glow(front+2.75,R0-.2,z,LAMP_WARM,true);}
  lights.box(0,2.9,entry*8.08,.8,.08,.14,LAMP_WARM);lights.glow(0,2.84,entry*8.25,LAMP_WARM);lights.floor(0,.03,entry*8.85,3.6,1.6);
  lights.transform(null);
  m.xf=gl.xf=null;return {entry,end,drop,F,D0,sg};
 }
 const lower=station(false),upper=station(true);
 // Footpaths on the ground: from the bus turning circle to the lower station, and across the summit from the funicular.
 const path=(a,b,width,col)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2),dir=unit([b[0]-a[0],0,b[1]-a[1]]),sx=-dir[2]*width/2,sy=dir[0]*width/2,rows=[];for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;rows.push([[x-sx,y-sy],[x+sx,y+sy]].map(p=>fromMap(p[0],p[1],Math.max(mountainSurfaceHeight(p[0],p[1]),mountainSurfaceHeight(x,y))+.14)));}
  for(let i=1;i<rows.length;i++)m.quad([rows[i-1][0],rows[i-1][1],rows[i][1],rows[i][0]],col,[0,1,0]);};
 const foot=s=>ropewayPoint(s.D0,-s.sg*s.entry*(s.end+.3));
 path(foot(lower),[86.5,484.5],2.6,paving);
 path(foot(upper),[CABLE_UPPER[0]+CABLE_DIRECTION[0]*10+CABLE_DIRECTION[1]*7.6,CABLE_UPPER[1]+CABLE_DIRECTION[1]*10-CABLE_DIRECTION[0]*7.6],2.6,paving);
 // Night: small lights set flush into both footpaths, each with a pool of light on the paving.
 const pathLights=(a,b)=>{const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(len/9)),nx=-(b[1]-a[1])/len*1.3,ny=(b[0]-a[0])/len*1.3;
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,h=Math.max(mountainSurfaceHeight(x,y),mountainSurfaceHeight(x+nx,y+ny),mountainSurfaceHeight(x-nx,y-ny))+.14,[d,,q]=fromMap(x,y,h);
   lights.box(d,h+.02,q,.28,.05,.28,LAMP_WARM);lights.glow(d,h+.3,q,LAMP_WARM);lights.floor(d,h+.03,q,2.8,2.8);}};
 pathLights(foot(lower),[86.5,484.5]);pathLights(foot(upper),[CABLE_UPPER[0]+CABLE_DIRECTION[0]*10+CABLE_DIRECTION[1]*7.6,CABLE_UPPER[1]+CABLE_DIRECTION[1]*10-CABLE_DIRECTION[0]*7.6]);
 const paintMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:.08}),glassMat=new T.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.12,metalness:.2,depthWrite:false,side:T.DoubleSide});mats.push(paintMat,glassMat);
 const fixed=new T.Mesh(m.geometry(),paintMat);fixed.name='ropeway-structure';fixed.receiveShadow=true;const panes=new T.Mesh(gl.geometry(),glassMat);panes.renderOrder=1;line.add(fixed,panes);geos.push(fixed.geometry,panes.geometry);
 // All the sign boards share one painted sheet.
 {const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');SIGN_TEXT.forEach((text,i)=>{const x=(i%2)*512,y=Math.floor(i/2)*128,color=i===1||i===3?'#7b3f33':'#294b3e';ctx.fillStyle='#f5ebcf';ctx.fillRect(x,y,512,128);ctx.strokeStyle=color;ctx.lineWidth=8;ctx.strokeRect(x+6,y+6,500,116);ctx.fillStyle=color;ctx.font='bold 60px sans-serif';ctx.textAlign='center';ctx.fillText(text,x+256,y+85,476);});
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;textures.push(tex);const mat=new T.MeshBasicMaterial({map:tex});mats.push(mat);const v=[],uv=[];
  for(const s of signs){const u0=(s.slot%2)/2,v1=1-Math.floor(s.slot/2)/4,u1=u0+.5,v0=v1-.25,q=[[s.p[0],u0,v0],[s.p[1],u1,v0],[s.p[2],u1,v1],[s.p[0],u0,v0],[s.p[2],u1,v1],[s.p[3],u0,v1]];for(const [p,a,b]of q){v.push(...p);uv.push(a,b);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geos.push(g);const boards=new T.Mesh(g,mat);boards.name='ropeway-signs';line.add(boards);}
 // The two big wheels turn with the haul rope.
 const wm=mesher();wm.torus([0,0,0],1,G,.13,36,6,red);wm.torus([0,0,0],1,G-.32,.06,36,4,steelDark);for(let i=0;i<6;i++){const a=i*Math.PI/3;wm.beam([.3*Math.cos(a),0,.3*Math.sin(a)],[(G-.1)*Math.cos(a),0,(G-.1)*Math.sin(a)],.16,steelDark,.12);}wm.cyl([0,0,0],1,.42,.22,12,steelDark);
 const wheelGeo=wm.geometry();geos.push(wheelGeo);const wheels=[[-WHEEL_BACK,zL-WHEEL_DROP],[SPAN+WHEEL_BACK,zU-WHEEL_DROP]].map(([d,y])=>{const o=new T.Mesh(wheelGeo,paintMat);o.position.set(d,y,0);line.add(o);return o;});
 // Cabins.
 const cabinMats=ropewayCabinMaterials();mats.push(...Object.values(cabinMats));
 lights.build(line,'ropeway-night');
 const cabins=ROPEWAY_CABINS.map(cabin=>{const built=buildRopewayCabin(cabin.id,cabinMats,true);root.add(built.g);geos.push(...built.geometries);
  // The two ceiling lamps inside, lit from dusk on.
  const inside=kit.builder();for(const s of[-1,1])inside.box(0,-ROPEWAY_HANG+2.15,s*.25,3.2,.03,.14,[1,.95,.82]);inside.glow(0,-ROPEWAY_HANG+1.5,0,LAMP_WARM.map(v=>v*.6));inside.build(built.hang,'ropeway-cabin-lamps');
  return {...cabin,...built};});
 function update(time){
  const state=ropewayFrame(time);
  state.cabins.forEach((c,i)=>{const cabin=cabins[i],p=c.pose;cabin.g.position.set(p[0],p[3],-p[1]);cabin.g.rotation.y=p[2];cabin.carriage.rotation.z=p[4];cabin.hang.rotation.z=c.swing;cabin.setDoors(c.doors);});
  wheels[0].rotation.y=state.rope/G;wheels[1].rotation.y=-state.rope/G;return state;
 }
 function setPhase(phase){const level=kit.setPhase(phase);setGlassGlow(cabinMats.glass,level,{strength:.85});setGlassGlow(glassMat,level,{strength:.9});return level;}
 update(0);setPhase('day');
 return {root,update,setPhase,cabins,lights:kit,triangles:m.count()+gl.count()+wm.count()*2+cabins.reduce((n,c)=>n+c.triangles,0),dispose(){for(const g of geos)g.dispose();for(const x of mats)x.dispose();for(const t of textures)t.dispose();kit.dispose();}};
}
