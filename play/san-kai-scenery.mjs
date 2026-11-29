import * as T from 'three';
import {center} from './san-kai-service.mjs?v=rail-97';

// Each silhouette is shared by every chunk. Faceted sides keep the ridgelines,
// rocks and boats legible at dusk without textures or per-building draw calls.
function loft(rings){
  const xyz=[];
  function face(a,b,c){xyz.push(...a,...b,...c);}
  const n=rings[0].length;
  for(let k=1;k<rings.length;k++){
    const bottom=rings[k-1],top=rings[k];
    for(let j=0;j<n;j++){
      const i=(j+1)%n;
      face(bottom[j],top[j],bottom[i]);face(bottom[i],top[j],top[i]);
    }
  }
  const bottom=rings[0],top=rings.at(-1);
  for(let j=1;j<n-1;j++){
    face(bottom[0],bottom[j],bottom[j+1]);face(top[0],top[j+1],top[j]);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.computeVertexNormals();return geometry;
}
const rim=[[-.50,-.14],[-.35,-.44],[.07,-.50],[.35,-.33],[.50,.09],[.30,.41],[-.09,.50],[-.44,.31]];
function rockRing(scale,y,dx=0,dz=0){
  return rim.map(([x,z])=>[dx+x*scale,y,dz+z*scale]);
}
const rock=loft([rockRing(1,0),rockRing(.83,.36,.035,-.025),rockRing(.48,.82,-.055,-.04),rockRing(.17,1,-.095,.025)]);
const boatRim=[[-.45,-.49],[.45,-.49],[.50,.06],[.34,.34],[0,.50],[-.34,.34],[-.50,.06]];
const hull=loft([boatRim.map(([x,z])=>[x*.67,0,z*.86]),boatRim.map(([x,z])=>[x,.9+Math.max(0,z)*.22,z])]);
function rectangle(x,y,z){return [[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];}
const roof=loft([rectangle(.5,0,.5),rectangle(.47,.22,.47),rectangle(.08,1,.33)]);
const round=new T.CylinderGeometry(.5,.5,1,12);
const tower=new T.CylinderGeometry(.34,.5,1,12);
const lanternCap=new T.ConeGeometry(.5,1,12);
function bridgeArch(){
  const profile=new T.Shape();
  for(let i=0;i<=12;i++){
    const u=i/12-.5,y=1-4*u*u;
    if(i===0)profile.moveTo(u,y);
    else profile.lineTo(u,y);
  }
  for(let i=12;i>=0;i--){
    const u=i/12-.5;
    profile.lineTo(u,1-4*u*u-.052);
  }
  profile.closePath();
  const arch=new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false});
  arch.translate(0,0,-.5);arch.rotateY(Math.PI/2);
  return arch;
}
const arch=bridgeArch();
const ridgeColors=['#707f76','#63796d','#798878','#64796f'];
const cliffColors=['#8a887c','#9b9482','#858b81','#a39d89'];

function addMountains({index,mid,box,shape,lit}){
  const x=center(mid),i=index;
  for(const side of [-1,1]){
    // The overlapping slopes have independent summit heights and overlapping feet.
    const h=97+51*Math.sin(i*.41+side)+26*Math.sin(i*.92);
    shape(rock,x+side*(235+45*Math.sin(i*.35)), -10,mid,285,h,250,ridgeColors[(i+(side+1))%4]);
    if(i%2===0)shape(rock,x+side*510,-18,mid+27,460,165+72*Math.cos(i*.41),475,'#71838a');
  }
  if(mid<12300||mid>=13900)return;
  const bank=x-40+4*Math.sin(i*.32);
  box(bank,-.32,mid,28,.43,100,'#527c80');
  for(let k=0;k<3;k++){
    const m=mid-32+k*30,variation=Math.sin(i*2+k);
    shape(rock,bank-17,-1.15,m,18+6*variation,9+4*variation,36,cliffColors[(i+k)%4]);
    shape(rock,bank+10,-.42,m+3,7,2.4+variation,12,'#8e958a');
    box(bank+6,-.077,m+3,2.7,.045,5.5,'#acbfb2',0,undefined,variation*.17);
  }
  if(i===129||i===136){
    // A pale ribbon running down the ravine wall into the stream.
    shape(rock,bank-23,-1,mid,25,27,36,'#8a8c80');
    for(let j=0;j<3;j++){
      const face=bank-15+j*2.5;
      box(face,18-j*6.8,mid,2.2,7.2,2.7,'#a8c5c6',.19,lit);
      box(face+.7,14.5-j*6.8,mid,4.7,.40,5.2,'#b9cfc9');
    }
  }
}

function addRiver({index,mid,box,shape,lit}){
  const x=center(mid);
  if(index>=45&&index<=47){
    const yaw=-Math.atan2(center(mid+50)-center(mid-50),100);
    for(const side of [-1,1]){
      shape(arch,x+side*5.35,6.95,mid,.58,7.9,99.5,'#a64e3b',0,undefined,yaw);
      for(let station=-40;station<=40;station+=10){
        const m=mid+station,h=7.8*(1-(station/50)**2);
        box(center(m)+side*5.35,6.8+h/2,m,.27,h,.29,'#aa5342');
      }
    }
    for(const station of [-20,0,20]){
      const m=mid+station,h=6.8+7.8*(1-(station/50)**2);
      box(center(m),h,m,10.7,.29,.35,'#995241',0,undefined,yaw);
    }
  }
  for(const m of [mid-25,mid+25]){
    for(const side of [-1,1]){
      box(center(m)+side*5.23,1.4,m, .45,1.6,2.7,'#7f443c');
      box(center(m)+side*5.54,2.1,m, .42,.30,2.0,'#f4ca86',0,lit);
    }
    box(center(m),-.02,m,12.6,1.25,3.8,'#9b988e');
  }
  // A lower riverbank draws a horizon behind the open truss.
  for(const side of [-1,1]){
    shape(rock,x+side*214,-2,mid,92,5+index%3,134,'#a8aa88');
    if(index%2===0)shape(rock,x+side*270,-4,mid,95,17,154,'#778f72');
  }
  for(let n=0;n<7;n++){
    const ax=(n%2?1:-1)*(17+n*11),m=mid-40+(n*31+index*9)%83;
    box(x+ax,-.192,m,8+n%4*3,.016,.42,'#a4c3ba',0,undefined,.05*Math.sin(n+index));
  }
}

function addBoat({box,shape,stone,lit},x,m,size,tint,fishing){
  const s=size;
  shape(hull,x,-2.78,m,3.8*s,1.72*s,11*s,tint);
  shape(hull,x,-2.78+1.62*s,m,3.75*s,.23*s,10.95*s,'#e2dfc9');
  const deck=-2.78+1.85*s;
  box(x,deck+.85*s,m+1.7*s,2.7*s,1.7*s,3.6*s,'#e5e0ca');
  box(x,deck+1.1*s,m-.13*s,2.41*s,.67*s,.09*s,'#44616b');
  for(const side of [-1,1])box(x+side*1.38*s,deck+1.1*s,m+1.6*s,.08*s,.69*s,2.8*s,'#537277');
  box(x,deck+1.82*s,m+1.68*s,3.1*s,.22*s,4*s,tint);
  box(x,deck+2.25*s,m-2.15*s,.15*s,4.5*s,.15*s,'#7c7971');
  box(x,deck+4.44*s,m-2.15*s,.43*s,.32*s,.41*s,'#ffe2a3',0,lit);
  if(fishing){
    box(x,deck+2.93*s,m-2.15*s,4.7*s,.14*s,.18*s,'#867e6a',.07,stone);
    for(const side of [-1,1])box(x+side*1.47*s,deck+2.79*s,m-2.15*s,.33*s,.49*s,.33*s,'#efc889',0,lit);
    box(x+.4*s,deck+.27*s,m-3.8*s,1.6*s,.52*s,1.15*s,'#617e71');
  }
}

function addInn({index,mid,box,shape,lit}){
  // The landward facades face both the railway and the bay beyond it.
  const x=center(mid)-58,stories=index%2===0?3:2,w=18,d=34;
  const wall=stories===3?'#d4c6a9':'#bba98a',h=3.25*stories;
  box(x,h/2-.45,mid,w,h,d,wall);
  shape(roof,x,h-.45,mid,w+3,3.1,d+3,'#505c58');
  for(let floor=0;floor<stories;floor++){
    const y=1.45+floor*3.25;
    for(let j=-2;j<=2;j++){
      const m=mid+j*5.8,bright=(j+index+floor)%3!==0;
      box(x+w/2+.05,y,m,.13,1.8,4.5,bright?'#e9c891':'#81908c',0,bright?lit:undefined);
      box(x+w/2+.15,y,m,.12,1.86,.13,'#655e50');
    }
    box(x+w/2+.72,y-1.06,mid,1.65,.23,d+.6,'#6b6759');
  }
  box(x+w/2+2.3,3.3,mid,5.3,.34,7.2,'#596463');
  for(const side of [-1,1]){
    box(x+w/2+4.4,1.34,mid+side*2.9,.25,3.4,.25,'#756650');
    box(x+w/2+4.05,2.36,mid+side*2.12,.66,.92,.66,'#efc381',0,lit);
  }
}

function lighthouse({box,shape,lit},x,m){
  shape(rock,x,-3.0,m,29,5.6,42,'#8d9383');
  shape(tower,x,7.35,m,6.0,10.2,6.0,'#ded9c8');
  shape(round,x,9.2,m,4.70,1.65,4.70,'#a95342');
  shape(round,x,12.61,m,5.45,.51,5.45,'#5c6462');
  shape(round,x,13.68,m,3.57,1.9,3.57,'#ffdf96',0,lit);
  for(const side of [-1,1])box(x+side*1.74,13.65,m,.14,1.92,.15,'#525b59');
  shape(lanternCap,x,15.37,m,5.18,1.62,5.18,'#814e46');
}

function addCoast(ctx){
  const {index:i,mid,box,shape,lit}=ctx,x=center(mid);
  shape(rock,x-238,-12,mid,232,93+28*Math.sin(i*.46),212,'#718574');
  if(i%3===1){
    const islandX=164+39*Math.sin(i*1.3);
    shape(rock,islandX,-4.2,mid,72+12*Math.sin(i),21+11*Math.cos(i*.73),74,'#73867e');
    shape(rock,islandX+19,-3.2,mid+9,37,8,42,'#9a9e8e');
  }
  for(let n=0;n<9;n++){
    const m=mid-44+n*10.4,phase=i*.65+n*.53;
    const beach=x+27+2.2*Math.sin(phase);
    box(beach,-2.405,m,.45,.065,6.5,'#c7d6c7',0,undefined,.1*Math.cos(phase));
    box(beach+16+9*Math.cos(phase),-2.42,m+3,.86,.05,9.5,'#97bfbb',0,undefined,-.14);
    if(n%2===0)box(beach+54+n*15,-2.42,m,2.0,.05,6.5,'#94b8b5');
  }
  if(i===164)lighthouse(ctx,94,mid);
  if(i===166||i===172||i===175||i===178||i===180)addInn(ctx);
  if(i<172||i>180)return;
  const dockX=x+45;
  // Separate piers and mooring fingers leave open water between fishing berths.
  const dockLength=i%3===0?58:39;
  box(dockX,-.36,mid,4.1,.82,dockLength,'#9c907a');
  box((dockX+x+18)/2,-.32,mid+10,27,.75,3.8,'#aaa18c');
  for(const side of [-1,1]){
    const m=mid+side*(dockLength/2-5);
    box(dockX+3.9,-.39,m,11.8,.63,2.4,'#a1937b');
    for(const offset of [-1.5,7.8])box(dockX+offset,-1.18,m,.50,3.5,.50,'#706e62');
    addBoat(ctx,dockX+8.0,m-side*7.2,side>0?1:.85,side>0?'#5e8a8a':'#995d4c',i%2===0);
  }
  if(i%2===0){
    box(dockX,1.8,mid,.18,4.2,.19,'#6b6b5f');box(dockX,3.95,mid,.66,.64,.67,'#f9d28c',0,lit);
  }
  if(i>=176){
    box(114,-1.18,mid,4.6,3.1,100.05,'#8c918a');
    box(114,.46,mid,5.25,.20,100.05,'#c0baab');
    if(i===176){
      shape(tower,114,3.8,mid-47,2.66,6.5,2.66,'#b65c4d');
      shape(round,114,7.48,mid-47,1.57,.93,1.57,'#ffd3a0',0,lit);
    }
  }
  if(i===179)lighthouse(ctx,98,mid+30);
}

export function addTripScenery(chunk){
  const mid=chunk.index*100+50,ctx={...chunk,mid};
  if(mid>=4300&&mid<5000)addRiver(ctx);
  else if(mid>=11200&&mid<15750)addMountains(ctx);
  else if(mid>=15800)addCoast(ctx);
}
