import {cityIcons} from './america-icons.mjs';
import {liberty} from './america-liberty.mjs';
import {kit,travellers,board} from './america-detail.mjs';
import {terminal,park,sights,landmarks} from './america-places.mjs';
import {addUrbanBuildings} from './urban-buildings.mjs';
import {terrainMaterial,waterSurface} from './america-environment.mjs';
import * as T from './vendor/three.module.js';
import {routes,coast,lakes,cut,clamp,stations,landing} from './america-data.mjs';
const {sin,cos,PI,hypot,abs,max,min,floor}=Math, V=T.Vector3;
let seed=918273;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const pick=a=>a[floor(rand()*a.length)];
const W=401,H=351,idx=(x,z)=>Math.round(x/4)+Math.round(z/4)*W;
const height=new Float32Array(W*H),track=new Float32Array(W*H).fill(999),clear=new Float32Array(W*H).fill(999);
const roofs=new Float32Array(W*H);
export function obstruction(x,z){
 return max(ground(x,z),roofs[idx(x,z)]||0);
}
const near=(x,z)=>clear[idx(x,z)]??999;
export function ground(x,z){return height[idx(clamp(x,0,1600),clamp(z,0,1400))]||0}
const channel=z=>840-(z-718)*.72+38*sin(z/31);
const river=z=>1035+43*sin((z-420)/58)+21*sin(z/39);
export function world(scene,aircraft,vehicle){
 seed=918273;roofs.fill(0);clear.fill(999);track.fill(999);
 const root=new T.Group();scene.add(root);
 const unit=new T.BoxGeometry(),cone=new T.ConeGeometry(.5,1,6),tube=new T.CylinderGeometry(.5,.5,1,12),ball=new T.SphereGeometry(.5,10,6);
 const lighting=new T.BoxGeometry(),lightMat=new T.MeshBasicMaterial(),canopy=new T.DodecahedronGeometry(.5,0);
 const light=(...args)=>part(lighting,...args);
 const mat=new T.MeshLambertMaterial(),parts=new Map(),dummy=new T.Object3D();
 function part(geo,x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix();
  if(!parts.has(geo))parts.set(geo,[]);
  parts.get(geo).push([dummy.matrix.clone(),c]);
 }
 const metal=new T.BoxGeometry(),gatePaint=new T.MeshLambertMaterial({emissive:0xff4016});
 let gateSteel=null;
 const box=(...a)=>part(gateSteel?.has(a[6])?metal:unit,...a);
 function beam(a,b,w,h,c){
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
  box(x+dx/2,y+dy/2,z+dz/2,w,h,hypot(dx,dy,dz)+.12,c,Math.atan2(dx,dz),-Math.atan2(dy,hypot(dx,dz)));
 }
 const leaves=new T.MeshLambertMaterial();
 leaves.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 foliage;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfoliage=position;');
  s.fragmentShader='varying vec3 foliage;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 f=foliage*21.;
   float v=sin(f.x+sin(f.z*2.))*cos(f.y+sin(f.x*1.7))+sin(f.z+cos(f.y*3.));
   diffuseColor.rgb*=1.22+foliage.y*.93+v*.13;`);
 };
 function flush(){
  for(const [geo,all] of parts){
   // Three.js culls each instance batch together. Keep distant scenery outside the cab frustum.
   const chunks=new Map();
   for(const instance of all){
    const m=instance[0].elements;
    const key=all.length<2500?0:floor(m[12]/288)*10+floor(m[14]/288);
    if(!chunks.has(key))chunks.set(key,[]);
    chunks.get(key).push(instance);
   }
   for(const list of chunks.values()){
   let mesh=new T.InstancedMesh(geo,geo===metal?gatePaint:geo===lighting?lightMat:geo===canopy||geo===cone?leaves:mat,list.length);
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
   root.add(mesh);
   }
  }parts.clear();
 }
 for(const r of routes)for(let s=0;s<=r.len+1;s+=2){
  const {x,y,z}=r.at(s);
  for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
   const k=idx(x+4*a,z+4*b),d=hypot(k%W*4-x,floor(k/W)*4-z);
   clear[k]=min(clear[k],d);
   if(r.id!=='K')track[k]=min(track[k],y-3+max(0,d-8)*1.3);
  }
 }
 const zones=Object.values(landmarks);
 const edge=cut(coast),peaks=[[390,295,121],[510,259,153],[585,339,129],[651,249,165],[710,320,100],[434,429,88],[552,522,70],[320,274,57]];
 const mesas=[[655,786,62,48],[780,729,88,42],[864,790,70,32],[586,930,56,36],[781,988,71,61],[865,914,52,35],[687,1045,63,47],[524,1006,46,25]];
 const land=new T.PlaneGeometry(1600,1400,W-1,H-1);land.rotateX(-PI/2);land.translate(800,0,700);
 const pos=land.attributes.position,colors=new Float32Array(pos.count*3),color=new T.Color();
 for(let j=0;j<H;j++){
  const z=j*4,cuts=[];
  for(let k=1;k<edge.length;k++){
   const [a,b]=edge[k-1],[u,v]=edge[k];if((z>b)!==(z>v))cuts.push(a+(z-b)*(u-a)/(v-b));
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i<W;i++){
   const x=i*4,k=j*W+i;
   let margin=-1000;
   for(let n=0;n<cuts.length;n+=2)margin=max(margin,min(x-cuts[n],cuts[n+1]-x));
   const rough=sin(x*.09)*cos(z*.067)+sin(x*.04+z*.1)+.7*sin(x*.21)*cos(z*.17)+.38*sin(x*.38+z*.32);
   margin+=rough*3.5;
   margin=min(margin,z-165+12*sin(x*.027)+rough*2,1296-z+rough*3);
   for(const [a,b,w,d] of lakes)margin=min(margin,(hypot((x-a)/w,(z-b)/d)-1)*min(w,d));
   if(z>317)margin=min(margin,abs(x-river(z))-15);
   if(z>710){
    const width=10+clamp((z-885)/27,0,1)*clamp((1066-z)/25,0,1)*(5+2*sin(.073*z));
    margin=min(margin,abs(x-channel(z))-width);
   }
   if(z>910&&z<1090&&x>1120&&x<1310&&sin(x*.12)+cos(z*.105)>1.05)margin=min(margin,-3);
   if(x<206&&z<470)margin=min(margin,hypot(max(0,x-131)*.95,z-380)-70+rough*1.6);
   const desert=hypot((x-682)/335,(z-858)/245)+.048*rough+.09*sin(x*.036+z*.016);
   const rift=abs(x-channel(z));
   let y=5+rough*.64+1.6*sin(x/26)*sin(z/22);
   if(x<900&&z<660)for(const [a,b,h] of peaks)y=max(y,h*1.29-hypot(x-a,z-b)*(1.15+.19*sin(x/17)*cos(z/11))+rough*7);
   if(x<200&&z<530){
    const ramp=abs(z-380);
    y+=max(0,1-abs(ramp-93)/41)*min(1,abs(x-136)/35)*(17+rough*2.4);
    if(abs(x-136)<10&&ramp<116)y=min(y,13.4-max(0,ramp-72)*.225);
   }
   if(desert<1){
    y=max(y,min(19+rough*1.5,6+(1-desert)*45));
    // Wind-cut benches and branching ravines above the Colorado River.
    if(z>710&&x>510){
     const branch=abs(sin((z+.33*x)*.047+.72*sin(x*.063)+rough*.09));
     const rim=clamp((1-desert)*4,0,1);
     const sideValley=abs(sin(.041*x-.057*z+sin(.07*z)+.16*rough));
     const canyon=18+rim*(min(60,rift*.77)+rough*3.6-34*(1-branch)**3-18*(1-sideValley)**4);
     y=max(y,canyon);
    }
    for(const [a,b,h,w] of mesas){
     const wall=w*1.34-hypot((x-a)*.92,z-b)+rough*3.2+4*sin(x*.22+z*.09);
     y=max(y,min(h+32+rough*1.25+sin(z*.09)*3,27+2.72*wall));
    }
    if(y>22){
     const band=(y+sin(x*.028+z*.019)*2)/13;
     y+=2.45*sin((band-.5)*PI*2);
    }
   }
   if(hypot(x-475,z-744)<92||abs(x-552)<36&&abs(z-706)<26)y=min(y,7+rough*.3);
   y=min(track[k],y,margin*(desert<.85?1.52:.52)+max(0,margin-19)*2.9);y=max(-37,y);
   for(const [u,h,v] of zones)if(abs(x-u)<21&&abs(z-v)<16)y=min(y,h-1);
   height[k]=y;pos.setY(k,y);
   let c=y<0?'#75d7cc':y<3?'#f5d38a':desert<1?(y<24?'#e5a768':floor(y/8)%2?'#a14830':'#ca663c'):y>102+rough*7?'#f2f8fa':y>59?'#798181':y>15?'#51794c':z>966&&x>1100?'#69a663':'#89ae59';
   const tone=.94+rough*.048+rand()*.11+.09*sin(x*.023)*cos(z*.04);
   color.set(c).multiplyScalar(tone).toArray(colors,k*3);
  }
 }
 land.setAttribute('color',new T.BufferAttribute(colors,3));land.computeVertexNormals();
 const rockMaterial=terrainMaterial();root.add(new T.Mesh(land,rockMaterial));
 waterSurface(root,height,W,H);
 for(let x=691;x<954;x+=34)for(let z=393;z<662;z+=42){
  box(x,7.3,z,33,.5,41,pick(['#efc451','#e5a547','#b4ca43','#eaca64']));
  for(let n=-12;n<16;n+=5)box(x+n,7.65,z,.8,.16,40,'#be9538');
 }
 function tree(x,y,z,h,pine){
  part(unit,x,y+.18*h,z,h*.085,h*.57,h*.085,'#684832');
  if(pine){
   let c=pick(['#14614a','#225d38','#376e46','#224f32']);
   part(cone,x,y+h*.47,z,h*.6,h*.64,h*.6,c);
   part(cone,x,y+h*.74,z,h*.45,h*.68,h*.45,c);
  }else{
   const c=pick(['#528430','#397941','#739f40','#538f4e','#8da542']);
   part(canopy,x,y+h*.56,z,h*.91,h*.78,h*.8,c,rand()*6,.23);
   part(canopy,x+h*.11,y+h*.77,z+h*.09,h*.64,h*.55,h*.61,c,rand()*4,.34);
  }
 }
 const excluded=(x,z)=>zones.some(([a,,b])=>abs(x-a)<21&&abs(z-b)<16)||abs(x-552)<36&&abs(z-706)<26||abs(z-601)<48&&abs(x-261)<84||abs(z-802)<48&&abs(x-1234)<86||abs(x-136)<10&&abs(z-380)<118;
 for(let i=0;i<33300;i++){
  const x=86+rand()*1420,z=185+rand()*1080,y=ground(x,z);
  if(excluded(x,z)||y<3||y>88||near(x,z)<9||sin(x/29)*cos(z/36)+sin(z/14+x/47)*.7<-.33||hypot((x-682)/337,(z-858)/250)<1||x>674&&x<975&&z>370&&z<690||stations.some(([,a,b])=>hypot(x-a,z-b)<80))continue;
  tree(x,y-1,z,5+rand()*10,z<485||y>14||rand()<.27);
 }
 // Sandstone buttresses. Stacked rings share the same erosion profile, with
 // ledges at bedding planes and fractured edges cut along the vertical joints.
 const cliffs=[],faces=[],tints=[];
 function buttress(x,z,r,h,seed){
  const sides=14,base=cliffs.length/3;
  const rings=[[0,1.3],[.27,1],[.38,.86],[.41,.68],[.59,.63],[.62,.51],[.86,.49],[.89,.4],[.99,.39],[1,.31],[1.01,0]];
  const y0=max(-4,ground(x,z)-h*.52);
  for(let k=0;k<rings.length;k++)for(let j=0;j<sides;j++){
   const a=j*PI*2/sides,[v,w]=rings[k];
   const seam=.95+.13*sin(3*a+seed)+.095*cos(7*a+seed*4)+.08*sin(13*j+seed);
   const radius=w*r*(seam+.041*sin(k*8+j+seed));
   const u=x+sin(a)*radius+.072*h*v*cos(seed),b=z+cos(a)*radius*.83;
   const y=k===0?min(y0,ground(u,b)-3):y0+h*v+.72*sin(a*3+seed)*w;
   cliffs.push(u,y,b);tints.push(.59,.185,.075);
   const idxLocal=base+k*sides+j,next=base+k*sides+(j+1)%sides;
   if(k)faces.push(idxLocal-sides,next-sides,idxLocal,next-sides,next,idxLocal);
   if(w)roofs[idx(u,b)]=max(roofs[idx(u,b)],y);
  }
  for(let u=-r;u<=r;u+=2)for(let v=-r;v<=r;v+=2){
   const d=hypot(u,v)/r;
   if(d<1.15)roofs[idx(x+u,z+v)]=max(roofs[idx(x+u,z+v)],y0+h*clamp(1.58-d*1.4,0,1.02));
  }
 }
 // Place rocks only on dry slopes, clear of the track, platforms and trails.
 for(let i=0;i<435;i++){
  const x=714+174*sin(24.31*i),z=897+149*cos(5.41*i);
  const y=ground(x,z),r=3.4+3.1*(1+sin(i*4.67));
  if(y<9||y>99||near(x,z)<r*1.66+8||excluded(x,z)||hypot(x-685,z-883)<39)continue;
  const relief=max(...[[1,0],[-1,0],[0,1],[0,-1]].map(([u,v])=>y-ground(x+u*9,z+v*9)));
  if(relief<12)continue;
  buttress(x,z,r,min(42,relief+12),i);
 }
 const rockGeo=new T.BufferGeometry();
 rockGeo.setAttribute('position',new T.Float32BufferAttribute(cliffs,3));
 rockGeo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 rockGeo.setIndex(faces);rockGeo.computeVertexNormals();
 const spurs=new T.Mesh(rockGeo,rockMaterial);spurs.name='峡谷の岩壁';root.add(spurs);
 // Shoreline talus and scattered junipers on dry shelves.
 for(let i=1;i<1450;i++){
  const z=750+291*(i*.618034%1),x=channel(z)+sin(i*1.37)*(18+72*(i*.388%1));
  const gx=Math.floor(x/4)*4,gz=Math.floor(z/4)*4,u=(x-gx)/4,v=(z-gz)/4;
  const y=u+v<=1?ground(gx,gz)*(1-u-v)+u*ground(gx+4,gz)+v*ground(gx,gz+4):
   ground(gx+4,gz+4)*(u+v-1)+(1-u)*ground(gx,gz+4)+(1-v)*ground(gx+4,gz);
  if(near(x,z)<9||excluded(x,z))continue;
  if(y>-.45&&y<3.4){
   const r=1+2.9*abs(sin(4*i));
   part(canopy,x,y-.43,z,r*1.35,1.33*r,r,i%2?'#a45333':'#b96b4e',i,.22);
  }else if(y>25&&abs(ground(x+3,z)-y)<1.3&&abs(ground(x,z+3)-y)<1.8){
   part(canopy,x,y-.08,z,2.3,2.45,2.31,i%2?'#677335':'#595e2f',i);
  }
 }
 const lots=[],cars=[],parking=[];
 const icons=cityIcons({root,box,part,light,tube,beam,ball},(x,z,r,y)=>{
  for(let u=-r;u<=r;u+=2)for(let v=-r;v<=r;v+=2){
   const i=idx(x+u,z+v);roofs[i]=max(roofs[i],y);
  }
 });
 const streets=[[1,6,5,40],[5,7,6,111],[4,5,4,68],[7,6,4,32],[8,5,4,54],[10,5,4,28],[11,4,3,36],[16,2,2,14],[3,2,1,14],[0,2,2,16],[6,2,1,17]];
 for(const [id,n,m,h] of streets){
  const [,a,b]=stations[id];
  const roadTiles=new Set();
  for(let j=-n;j<=n;j++)for(let k=-m;k<=m;k++){
   let x=a+j*17,z=b+k*17,y=ground(x,z);
   if(y<2||y>10||excluded(x,z)||id===8&&abs(x-552)<46&&abs(z-706)<37)continue;
   const pavement=7.7;
   roadTiles.add(j+','+k);
   box(x,3.7,z,17,8,17,'#515757');
   box(x-8,7.76,z,.18,.09,5,'#ead3a0');box(x,7.76,z-8,5,.09,.17,'#efe1be');
   box(x,7.85,z,13,.4,13,'#c8c7b9');
   if((j+k)%3===0)for(let l=-2;l<=2;l++)box(x-5,7.79,z-8+l*.62,1.2,.07,.31,'#eae7db');
   if(near(x,z)<12||rand()<.13){
    box(x,8.14,z,12,.25,12,'#83a662');
    for(let u of [-4,4])if(near(x+u,z)>11)tree(x+u,8,z,6,false);
    continue;
   }
   const downtown=1-hypot(j/n,k/m)*.48;
   let v=6+rand()*h*max(.23,downtown),w=8+rand()*3;
   if(id===5&&j===2&&k===-2)v=112;
   const block=Math.abs(31*j+13*k+id),skyline=id===5||id===4;
   if(skyline&&block%3===1)v*=.48;
   const type=skyline?pick([0,1,2,3,5,5,0]):pick([1,2,3,4,0]);
   const crown=v>42&&block%4===0,cap=crown?18:0;
   const custom=(id===5||id===8)&&icons.lot(id,x,z,v,block);
   if(!custom){
    if(crown){
     for(let i=0;i<3;i++)box(x,10+v+i*3,z,w*(.77-.17*i),3.15,8-i*1.8,'#e4ceae');
     part(cone,x,20+v,z,4,7,4,'#739391');
     light(x,v+24,z,.52,.7,.52,'#ff3623');
    }else if(v>28&&block%3===2){
     for(let u of [-1,1])for(let t of [-1,1])box(x+u*w*.47,8+v/2,z+t*4.75,.48,v,.56,block%2?'#a65a3c':'#ebd9b9');
    }else if(block%4===0&&v<29){
     part(tube,x+2,v+11,z+1,2.5,3.4,2.5,'#965d44');
     part(cone,x+2,v+13.18,z+1,3,1.2,3,'#54413a');
    }
    for(let u=-7;u<=7;u+=2)for(let t=-7;t<=7;t+=2)roofs[idx(x+u,z+t)]=max(roofs[idx(x+u,z+t)],v+12+cap);
   }
   const lotSeed=floor(rand()*10000);
   if(!custom)lots.push({x,y:8,z,w,h:v,d:10,kind:type,near:true,seed:lotSeed});
   // Preserve the existing seeded sequence for trees, traffic and other towns.
   if(id===8){rand();rand()}
   if(!custom&&!crown&&v>61&&block%2===1){box(x,v+12,z,.5,8,.5,'#dddce1');light(x,v+16,z,.55,.7,.55,'#ff3623')}
   if((k+j)%2===0){
    box(x-6,11,z+6,.17,6,.17,'#3b4646');light(x-6,14,z+6,.8,.6,.75,'#fff2bc');
    tree(x+5,7.95,z-5,4.9,false);
   }
  }
  // Complete street blocks only. Opposite lanes share a rounded rectangle.
  if(vehicle)for(let j=-n;j<n;j+=4)for(let k=-m;k<m;k+=4){
   const ok=(j,k)=>roadTiles.has(j+','+k);
   if(![0,1,2].every(dx=>[0,1,2].every(dz=>ok(j+dx,k+dz))))continue;
   const x=a+j*17+8.5,z=b+k*17+8.5;
   let curve=new T.CurvePath();
   const u=16.2,e=3.4;
   const corner=[[-u,-u],[u,-u],[u,u],[-u,u]];
   for(let i=0;i<4;i++){
    const [x0,z0]=corner[i],[x1,z1]=corner[(i+1)%4],[x2,z2]=corner[(i+2)%4];
    let p=new V(x+x0+(x1-x0)*e/(2*u),7.82,z+z0+(z1-z0)*e/(2*u));
    let q=new V(x+x1-(x1-x0)*e/(2*u),7.82,z+z1-(z1-z0)*e/(2*u));
    let r=new V(x+x1+(x2-x1)*e/(2*u),7.82,z+z1+(z2-z1)*e/(2*u));
    curve.add(new T.LineCurve3(p,q));curve.add(new T.QuadraticBezierCurve3(q,new V(x+x1,7.82,z+z1),r));
   }
   const speed=.034+rand()*.032;
   for(let c=0;c<2;c++){
    const car=vehicle((cars.length+1)%3);root.add(car);
    cars.push({car,curve,shift:c*.5,speed});
   }
  }
 }
 icons.finish();
 if(typeof document!=='undefined')addUrbanBuildings(T,root,lots);
 // Farm houses, barns, silos, field boundaries and lines of windbreaks
 for(let i=0;i<1550;i++){
  const x=123+rand()*1280,z=232+rand()*915,y=ground(x,z);
  if(y<4||y>8||excluded(x,z)||near(x,z)<11||x>672&&x<970&&z>371&&z<687||hypot((x-682)/337,(z-858)/250)<1||streets.some(([id,n,m])=>abs(x-stations[id][1])<n*17+18&&abs(z-stations[id][2])<m*17+18))continue;
  if(sin(x/43)+sin(z/72)<.56)continue;
  box(x,y+.82,z,6,4,5,pick(['#e5d3ac','#e9ece4','#b94731']));
  const roof=pick(['#a94727','#52606a','#534338']);
  for(let u of [-1,1]){
   box(x+u*1.65,y+3.61,z,3.95,.37,5.8,roof,0,0,-u*.48);
   box(x+u*1.65,y+1.64,z+2.54,1.3,1.24,.12,'#384850');
  }
  tree(x+4,y,z+3,5,false);
 }
 const iron='#334963',ivory='#fff5d7',rust='#c1432c';
 // elevated ways, ties and rails
 const platforms=[],people=travellers(root),places={root,box,part,beam,ball,tube,light,people,vehicle};
 const airportTraffic=[],visits=new Map();
 const plaqueGeometry=new T.PlaneGeometry(5.8,1.12);
 function sign(label,line,color,x,y,z,yaw){
  if(typeof document==='undefined')return;
  const panel=document.createElement('canvas');panel.width=512;panel.height=100;
  let g=panel.getContext('2d');g.fillStyle='#f8f3df';g.fillRect(0,0,512,100);
  g.fillStyle=color;g.fillRect(0,0,90,100);g.fillRect(0,89,512,11);g.textAlign='center';
  g.fillStyle='white';g.font='bold 56px sans-serif';g.fillText(line,45,71);
  g.fillStyle='#142d3d';g.font='bold 42px sans-serif';g.fillText(label,299,60,398);
  const tex=new T.CanvasTexture(panel);tex.colorSpace=T.SRGBColorSpace;
  const base=new T.MeshBasicMaterial({map:tex});
  for(let turn of [0,PI]){
   let m=new T.Mesh(plaqueGeometry,base);m.rotation.y=yaw+turn;m.position.set(x,y,z);root.add(m)
  }
 }
 for(const r of routes){
  const mono=r.id==='L';
  // Provide a full car half-length and buffer clearance past each terminal axle.
  function trackPoint(s){
   const t=clamp(s,0,r.len),p=r.at(t);
   p.x-=sin(p.yaw)*(s-t);p.z-=cos(p.yaw)*(s-t);return p;
  }
  for(let s=-8,j=-2;s<r.len+8;s+=4,j++){
   let a=trackPoint(s),b=trackPoint(min(r.len+8,s+4));
   function span(dx,dy,w,h,c){
    const point=p=>[p.x+cos(p.yaw)*dx,p.y+dy,p.z-sin(p.yaw)*dx];
    beam(point(a),point(b),w,h,c);
   }
   const trestle=(r.id==='B'&&a.x>615&&a.x<794)||(r.id==='D'&&abs(a.x-river(a.z))<58)||r.id==='H';
   const gauge='ACFGJK'.includes(r.id)?.708:r.id==='H'?.525:.50;
   span(0,-.84,mono?1.74:4.02,1.12,trestle?'#934332':'#9f9f98');
   if(!mono){
    span(0,-.24,3.55,.18,trestle?'#6e4b42':'#73716e');
    for(let k=0;k<5;k++){
     const t=trackPoint(s+k*.8);
     box(t.x,t.y-.104,t.z,2.55,.14,.26,pick(['#59483b','#534339','#70584b']),t.yaw);
    }
    for(let side of [-1,1]){
     span(side*gauge,.015,.135,.18,'#555359');span(side*gauge,.126,.15,.05,'#c2c1bd');
     span(side*1.96,-.42,.23,.48,trestle?'#923a22':'#b5b2a8');
    }
   }
   if(j%4===0&&a.y>1){
    const bridge=trestle?'#7a4936':'#aaa99d';
    box(a.x,a.y/2-1,a.z,1.62,a.y,2.1,bridge,a.yaw);
    box(a.x,a.y-1.8,a.z,3.8,1.1,2.35,bridge,a.yaw);
    const g=max(0,ground(a.x,a.z));
    if(g<a.y-5)box(a.x,g+.55,a.z,3.4,2,3.6,'#8b8a7e',a.yaw);
   }
   if('BCGJ'.includes(r.id)){
    span(-.12,5.8,.047,.055,'#4a4543');
    if(j%6===0&&r.marks.every(s0=>abs(s-s0)>14)){
     box(a.x+cos(a.yaw)*2.03,a.y+2.82,a.z-sin(a.yaw)*2.03,.18,7.3,.18,'#53585d',a.yaw);
     box(a.x+cos(a.yaw)*.71,a.y+6.15,a.z-sin(a.yaw)*.71,3.1,.13,.14,iron,a.yaw);
     box(a.x,a.y+5.97,a.z,.12,.48,.12,iron);
    }
   }
   if(j%17===4&&!mono&&r.id!=='K'){
    const x=a.x-cos(a.yaw)*1.81,z=a.z+sin(a.yaw)*1.81;
    box(x,a.y+1.5,z,.15,3.4,.15,iron);
    box(x,a.y+3.4,z,.57,1.38,.32,'#19292c',a.yaw);
    light(x,a.y+3.73,z,.29,.29,.36,'#54ffc6',a.yaw);
   }
   if(r.id==='K'){
    const stop=s<36||s>r.len-40;
    for(let side of [-1,1]){
     span(side*8,3,.5,9,stop?'#dbdcd1':'#56626c');
     span(side*7.69,2.4,.16,.45,'#af6d25');span(side*7.67,3,.17,.51,'#514467');
     span(side*7.56,4.31,.23,.22,'#263442');
     if(j%2===0)light(a.x+side*2*cos(a.yaw),a.y+5.79,a.z-side*2*sin(a.yaw),.43,.11,3.51,'#fff3bb',a.yaw);
    }
    span(0,6.1,16,.45,'#576470');span(0,-1.34,16,.4,'#404650');
    if(s===-8||s+4>=r.len+8)box(a.x,a.y+2.5,a.z,16,8,.29,iron,a.yaw);
   }
   if(trestle){
    for(const side of [-1,1]){
     const x=a.x+cos(a.yaw)*side*1.8,z=a.z-sin(a.yaw)*side*1.8;
     const u=b.x+cos(b.yaw)*side*1.8,v=b.z-sin(b.yaw)*side*1.8;
     span(side*1.8,-1,.44,.55,rust);span(side*1.8,-7,.44,.55,rust);
     beam([x,a.y-(j%2?7:1),z],[u,b.y-(j%2?1:7),v],.32,.32,rust);
     if(j%2===0)box(x,a.y-4,z,.35,6,.35,rust);
    }
   }
  }
  for(const s of [-7,r.len+7]){
   const p=trackPoint(s);
   box(p.x,p.y+.55,p.z,2.35,1.05,.6,iron,p.yaw);
   for(const u of [-.75,0,.75])light(p.x+cos(p.yaw)*u,p.y+.81,p.z-sin(p.yaw)*u,.36,.38,.66,'#ff743c',p.yaw);
  }
  for(let s of r.marks){
   // Keep the canopy on the clear side of each transfer station.
   const candidates=[];
   for(let delta of [0,10,-10,18,-18])for(let side of [1,-1]){
    const m=r.at(clamp(s+delta,9,r.len-9));
    const axis=m.yaw;
    let score=abs(delta)+Number(side===1)*.1;
    const samples=[];
    for(let v=-9;v<=9;v+=3){
     let x=m.x+side*5*cos(axis)+sin(axis)*v,z=m.z+v*cos(axis)-side*5*sin(axis);
     samples.push([x,z]);
     for(const [a,b] of platforms)score+=max(0,7-hypot(a-x,b-z))*40;
     if(near(x,z)<2.6)score+=4;
    }
    candidates.push({m,axis,side,samples,score});
   }
   const {m:p,axis:yaw,side,samples}=candidates.sort((a,b)=>a.score-b.score)[0];platforms.push(...samples);
   function local(dx,y,z,w,h,d,c){box(p.x+dx*cos(yaw)+sin(yaw)*z,p.y+y,p.z+z*cos(yaw)-sin(yaw)*dx,w,h,d,c,yaw)}
   local(side*4.65,0,0,4.8,1.43,22,'#d3ceb9');
   local(side*2.65,.74,0,.39,.08,21.9,'#f6bf37');
   for(let dz=-10;dz<11;dz+=2)local(side*2.31,.76,dz,.14,.09,1.04,'#fffce2');
   local(side*4.9,5.5,0,4.6,.3,19.5,'#e4e4db');
   local(side*4.9,5.72,0,4.86,.21,19.8,r.color);
   for(let dz of [-8,0,8]){
    local(side*6,3,dz,.24,5.5,.24,iron);local(side*5,5.18,dz,4.52,.23,.29,iron);
    local(side*5,1.093,dz,.65,.76,.74,'#85868a');
   }
   for(let dz of [-6,6]){
    local(side*5.6,1.33,dz,1,.17,3.6,'#995331');local(side*6.07,1.68,dz,.13,.8,3.6,'#c78648');
    for(let u of [-1,1])local(side*5.6,1,dz+u,.48,.58,.2,iron);
    local(side*5,4.95,dz,.41,.13,3.4,ivory);
   }
   const st=r.stops[r.marks.indexOf(s)];
   sign(stations[st][0],r.id,r.color,p.x+side*4.5*cos(yaw),p.y+4.3,p.z-side*4.5*sin(yaw),yaw+PI/2);
   const point=(u,h,v)=>[p.x+u*cos(yaw)+sin(yaw)*v,p.y+h,p.z+v*cos(yaw)-u*sin(yaw)];
   for(let k=0;k<4;k++){
    people.add(...point(side*3.34,.72,k*4.52-6.8),yaw-side*PI/2,undefined,0,k===2?.73:1);
   }
   people.add(...point(side*4.56,.72,0),yaw,2,7.7);
   for(let v of [-9,9]){
    local(side*6.8,1.36,v,.15,1.35,.15,iron);
    local(side*6.8,1.94,v,.1,.085,3.66,iron);
   }
   local(side*5.9,1.89,2.7,1.2,2.39,1.82,r.color);
   local(side*5.24,2.13,2.7,.15,1.15,1.6,'#ceedee');
   for(let i=0;i<4;i++)local(side*5.14,2.15,2.13+i*.38,.09,.71,.19,['#df6243','#f4bc54','#1d8285','#4397da'][i]);
   local(side*5.2,1.17,2.7,.21,.35,1.34,iron);
   if(!visits.has(st))visits.set(st,[point(side*4.22,2.47,-9.8),point(side*3.24,2.38,2.2)]);
  }
 }
 // Golden Gate. Keep towers, the cable saddle, suspenders and traffic on one profile.
 const vermilion='#df492c',steelRed='#b33622',lip='#fb7042';
 gateSteel=new Set([vermilion,steelRed,lip]);
 const deck=z=>14-max(0,abs(z-380)-72)*.225;
 const cable=z=>{
  const d=abs(z-380);
  return d<=60?17.3+25.2*(d/60)**2:42.5-(d-60)*1.101+.005*(d-60)**2;
 };
 const gateTraffic=[];
 for(const z of [320,440]){
  part(tube,136,.45,z,22,2.4,11,'#b7a78e');
  box(136,2,z,16,1.7,6,'#d9c6a5');
  for(const side of [-1,1]){
   const x=136+side*5.62;
   box(x,3.3,z,3.5,1.5,4.8,'#af9d84');
   for(const [lo,hi,w] of [[4,13,2.26],[13,22,1.95],[22,30,1.74],[30,37,1.54],[37,42.5,1.35]]){
    box(x,(lo+hi)/2,z,w,hi-lo,2.37,vermilion);
    for(const d of [-1,1]){
     box(x+d*(w/2-.1),(lo+hi)/2,z,.28,hi-lo,2.75,steelRed);
     box(x,(lo+hi)/2,z+1.2*d,.21,hi-lo,.16,lip);
    }
    box(x,hi,z,w+.25,.28,2.76,steelRed);
   }
   box(x,42.77,z,1.17,.65,2.42,vermilion);
   light(x,43.24,z,.4,.32,.42,'#ff2a17');
   beam([x,4,z],[272-x,11.4,z],.88,.69,steelRed);
  }
  for(const h of [11.4,22,29.6,36.2,41.86]){
   box(136,h,z,10.3,1.38,1.96,vermilion);
   for(const dy of [-.68,.68])box(136,h+dy,z,10.4,.16,2.19,steelRed);
   if(h>14)for(const side of [-1,1])
    beam([136+3.44*side,h-.48,z],[136+4.95*side,h-2,z],1.67,.44,steelRed);
  }
 }
 for(let z=268;z<492;z+=4){
  const a=deck(z),b=deck(z+4);
  const strip=(x,h,w,d,color)=>beam([x,a+h,z],[x,b+h,z+4],w,d,color);
  strip(136,-.29,10.4,.58,'#494e55');
  strip(136,.027,.16,.05,'#ffbc46');
  for(const side of [-1,1]){
   const x=136+side*5.62;
   strip(136+side*4.5,.074,1.16,.15,'#baa79b');
   strip(136+side*4.99,.88,.16,.15,vermilion);
   strip(136+side*4.99,.44,.12,.11,steelRed);
   box(136+side*4.99,a+.49,z,.14,.97,.14,steelRed);
   if(z%8===0){
    box(136+side*4.17,a+1.76,z,.1,3.52,.1,steelRed);
    box(136+side*3.81,a+3.5,z,.84,.12,.16,steelRed);
    light(136+side*3.54,a+3.41,z,.48,.12,.22,'#ffe29c');
   }
   if(z>=292&&z<468){
    strip(x,-.36,.39,.38,vermilion);strip(x,-2.33,.38,.27,steelRed);
    beam([x,a-.38,z],[x,(a+b)/2-2.33,z+2],.19,.21,vermilion);
    beam([x,(a+b)/2-2.33,z+2],[x,b-.38,z+4],.19,.21,vermilion);
    beam([x,cable(z),z],[x,cable(z+4),z+4],.32,.32,vermilion);
    if(z!==320&&z!==440){
     box(x,(a+cable(z))/2-.15,z,.087,cable(z)-a+.41,.087,steelRed);
     box(x,cable(z),z,.42,.39,.32,lip);
     light(x,cable(z)+.21,z,.29,.29,.29,'#ffe6a2');
    }
   }
  }
  if(z>=292&&z<468)box(136,a-2.27,z,11.3,.32,.29,steelRed);
  for(let x=130;x<=142;x+=2)roofs[idx(x,z)]=max(a+4,abs(z-380)<=88?cable(z)+1:0);
 }
 for(const end of [-1,1]){
  const z=380+end*88;
  for(const s of [-1,1]){
   box(136+s*5.62,8,z,2.1,15,5.6,'#c2a78b');
   box(136+s*5.62,15.55,z,2.36,.4,5.86,'#f0cca7');
  }
  for(let i=0;i<3;i++){
   const v=z+end*i*8;box(136,deck(v)/2-1,v,10,deck(v)+1,1.57,'#ad9075');
  }
  // Recessed portals cover the traffic turnaround at the ends of the approach ramps.
  const mouth=380+end*104;
  for(const s of [-1,1]){
   box(136+s*5.5,5,mouth+end*5,2.2,11,11,'#86786b');
   box(136+s*5.4,6,mouth,2.4,9,1,'#cabba4');
   light(136+s*2.1,9.2,mouth-end*.59,.79,.22,.23,'#ffdd80');
  }
  box(136,10.22,mouth+end*5,13.2,2,11,'#cabba4');
  box(136,11.37,mouth+end*5,14,.42,11.6,'#76685b');
  box(136,5,380+end*115,13,12,1,'#292725');
  for(let x=130;x<=142;x+=2)for(let i=0;i<=12;i+=2)roofs[idx(x,mouth+end*i)]=12;
  if(vehicle)for(let i=0;i<7;i++){
   const car=vehicle((i+Number(end===1))%3);root.add(car);
   car.name='金門橋の車';gateTraffic.push({car,end,offset:32*i+3*sin(i*7)+end*6});
  }
 }
 gateSteel=null;
 for(let [x,z] of [[707,478],[721,478],[860,514],[874,514]]){
  part(tube,x,15,z,12,22,12,'#ebe4d1');part(cone,x,29,z,14,7,14,rust);
 }
 // Small air pads on station roofs
 for(let i=1;i<stations.length;i++)if(i!==6){
  let [x,y,z]=landing(i);
  part(tube,x,y-4,z,19,1,19,iron);
  for(let dx of [-1.7,1.7])box(x+dx,y-3.4,z,.9,.2,6,ivory);
  box(x,y-3.4,z,4,.2,1,ivory);
  const r=routes.find(r=>r.stops.includes(i)),p=r.at(r.marks[r.stops.indexOf(i)]);
  // 柱は線路とホームを避けた、向かい合わせに近い2か所へ立てる
  for(const k of [0,PI]){
   let best;
   for(const turn of [0,.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1,1.2,-1.2])for(const away of [8,7,9]){
    const a=p.yaw+k+turn,u=x+away*cos(a),v=z-away*sin(a);
    let score=abs(turn)*.5+abs(away-8)*.3+max(0,3.2-near(u,v))*20;
    for(const [s,t] of platforms)score+=max(0,4-hypot(s-u,t-v))*12;
    if(!best||score<best[2])best=[u,v,score];
   }
   box(best[0],(y-4)/2,best[1],1,y-4,1,iron);
  }
 }
 sights(places);
 const wheel=park(places);let previous=0;
 for(let i=0;i<64;i++){
  const x=i<32?217+rand()*190:1180+rand()*158,z=i<32?985+rand()*80:1130+rand()*80;
  if(ground(x,z)<3||near(x,z)<10)continue;
  box(x,10,z,1.3,15,1.3,'#704f34');
  for(let j=0;j<6;j++)beam([x,18,z],[x+7*cos(j*PI/3),15,z+7*sin(j*PI/3)],2,1,'#32864b');
 }
 // harbor statue
 for(let k=0;k<9;k++){
  const x=1297+k*9,z=1014+k*4;
  if(ground(x,z)<2)continue;
  box(x,7,z,6,6,6,'#fff8d5');box(x,10,z,7,.52,7,'#e39353');
 }
 const lightStatue=liberty(root);
 for(let [x,z] of [[261,601],[1234,802]]){
  box(x,3.5,z-10,153,9,64,'#bcc2bd');box(x,8.2,z,146,.4,15,iron);
  for(let n=-64;n<70;n+=10)box(x+n,8.5,z,5,.2,.8,ivory);
  for(let side of [-1,1]){
   for(let u=-68;u<69;u+=5)light(x+u,8.59,z+side*7,.49,.22,.39,'#fff7bf');
   for(let u=-6;u<=6;u+=2)box(x+side*63,8.56,z+u,7,.16,.72,ivory);
   box(x+side*69,8.54,z,.55,.18,14,ivory);
  }
  airportTraffic.push(terminal(places,x,z,x>500));
  for(let u=-50;u<=50;u+=3)for(let v=-41;v<=-24;v+=3)roofs[idx(x+u,z+v)]=u<-36?38:21;
  if(!aircraft)continue;const jet=aircraft(false);jet.rotation.y=-PI/2;jet.position.set(x,11,z);jet.userData.run(0,0);root.add(jet);parking.push(jet);
 }
 // Rubber tubes, lashings, thwarts and six paddlers share geometry.
 const rubber=kit(),paddles=kit(),raftColor='#ff981b',charcoal='#27333d';
 rubber.box(0,.15,0,1.86,.25,4.15,charcoal);
 for(const z of [-1.25,0,1.25]){
  rubber.oval(0,.36,z,2,.43,.59,'#d2c2a2');
  for(const s of [-1,1]){
   const coat=z===0?'#068a95':z<0?'#ef5131':'#236ca4',skin=s<0?'#ebaa79':'#b47653';
   const x=.73*s;
   rubber.oval(x,.83,z,.56,.78,.53,coat);
   rubber.box(x,.89,z-.19,.48,.54,.22,'#ec5725');
   for(const dy of [.79,1])rubber.box(x,dy,z-.308,.49,.074,.032,charcoal);
   rubber.box(x,1.09,z-.31,.32,.065,.033,'#ffdf55');
   rubber.oval(x,1.36,z,.46,.51,.45,skin);
   rubber.oval(x,1.52,z,.56,.32,.55,z<0?'#e7f5eb':'#ffcd28');
   rubber.oval(x,1.48,z+.14,.57,.08,.44,'#f6b327');
   rubber.box(x,1.37,z-.209,.4,.07,.03,charcoal);
   for(const d of [-1,1]){
    rubber.oval(x+d*.125,.58,z+.25,.21,.27,.67,'#28354b');
    rubber.oval(x+d*.093,1.345,z+.21,.066,.07,.045,'#261e1b');
    const end=d===1?1.29:.74,ey=d===1?.87:1.29;
    const start=.73+d*.23;
    rubber.box(s*(start+end)/2,(1+ey)/2,z+.11,.17,.17,.52,coat,-Math.atan2(ey-1,.32),s*Math.atan2(end-start,.32));
    rubber.oval(s*end,ey,z+.29,.174,.172,.17,skin);
   }
   paddles.box(1.52*s,-.34,z+.29,.07,2.23,.07,'#e0e5e8',0,0,s*.91);
   paddles.oval(2.35*s,-.99,z+.29,.31,.8,.09,'#ffcf2e',0,0,s*.91);
   paddles.oval(.68*s,.32,z+.29,.13,.12,.22,charcoal);
  }
 }
 for(const s of [-1,1]){
  rubber.cyl(1.02*s,.36,0,.68,4.14,.68,raftColor,PI/2);
  rubber.cyl(0,.36,s*2.07,.68,2.03,.68,raftColor,0,0,PI/2);
  for(const d of [-1,1])rubber.oval(d*1.02,.36,s*2.07,.68,.68,.68,raftColor);
  for(let z=-1.87;z<=1.9;z+=1.25)rubber.cyl(s*1.02,.36,z,.7,.14,.7,charcoal,PI/2);
  rubber.box(1.36*s,.39,0,.06,.07,4.19,charcoal);

 }
 const raft=rubber.finish(),stroke=paddles.finish();
 const foam=kit();
 for(let side of [-1,1])for(let j=0;j<17;j++){
  const x=side*(1.2+.051*j+.12*sin(j*12));
  foam.oval(x,0,.5-j*.31,.09+.21*abs(sin(3.7*j)),.043,.31+.32*cos(j)**2,'#b5ddd4',0,-.17*side);
 }
 const wake=foam.finish();root.add(wake);
 stroke.position.y=1.02;raft.add(stroke);
 raft.name='コロラド川のラフティング';root.add(raft);
 // Paddle steamer and wake
 const boat=new T.Group();root.add(boat);
 for(let i=0;i<3;i++){
  let m=new T.Mesh(unit,new T.MeshLambertMaterial({color:i===0?rust:ivory}));
  m.scale.set(11-i*2,3,26-i*5);m.position.y=1+i*3;boat.add(m);
 }
 function floatPart(x,y,z,w,h,d,c){
  const m=new T.Mesh(unit,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);boat.add(m);return m;
 }
 for(let i=0;i<2;i++){
  floatPart(0,5+3*i,0,10-2*i,.6,23-4*i,ivory);
  for(let j=-3;j<=3;j++)floatPart(0,4+3*i,j*2,9.1-2*i,1.4,1.2,'#2a5362');
 }
 for(let x of [-5,5]){
  floatPart(x,5,-3,.55,8,.55,rust);
  floatPart(x,6,-3,.8,1.5,.8,iron);
 }
 for(let x of [-3,3]){let m=new T.Mesh(tube,new T.MeshLambertMaterial({color:iron}));m.position.set(x,11,-4);m.scale.set(2,9,2);boat.add(m)}
 for(let side of [-1,1]){
  floatPart(side*4.68,6.46,0,.11,.12,21,rust);
  for(let j=-10;j<=10;j+=2)floatPart(side*4.68,5.88,j,.11,1.27,.11,ivory);
 }
 for(let i=-4;i<=4;i++)floatPart(i,5.86,10.99,.11,1.24,.11,ivory);
 floatPart(0,6.46,10.99,9.47,.12,.12,rust);
 const paddle=new T.Group();boat.add(paddle);paddle.position.set(0,2,13);
 for(let j=0;j<10;j++){
  const blade=floatPart(0,0,0,9,1.24,.36,rust);
  paddle.add(blade);blade.position.set(0,2.5*sin(j*PI/5),2.5*cos(j*PI/5));blade.rotation.x=-j*PI/5;
 }
 flush();
 lightMat.color.setScalar(.98);
 root.traverse(o=>{if(o.isMesh&&!o.parent.isScene){o.receiveShadow=true;o.castShadow=o.isInstancedMesh&&o.material!==lightMat||o.geometry===land||o===spurs}});
 function step(time,camera,air,phase=0){
  gatePaint.emissiveIntensity=phase===2?.205:phase===1?.095:0;
  icons.update(time,phase);
  lightStatue(time,camera,phase);
  const bend=946+29*sin(time*.076);
  stroke.rotation.x=.12*sin(4*time);
  raft.position.set(channel(bend),-.056+.034*sin(time*3),bend);
  raft.rotation.set(.027*sin(time*2),Math.atan2(channel(bend+1)-channel(bend),1)+PI*.5*(1-Math.tanh(6*cos(time*.076))),.048*sin(time*2.9));
  wake.position.set(raft.position.x,.012,raft.position.z);
  wake.rotation.y=raft.rotation.y;
  wake.scale.z=.91+.13*sin(6*time);
  wake.visible=raft.visible=!camera||camera.position.distanceToSquared(raft.position)<380**2;
  for(const {car,end,offset} of gateTraffic){
   const z=380+end*((time*9+offset+224)%224-112);
   car.position.set(136+end*1.94,deck(z)+.04,z);
   car.visible=abs(z-380)<109&&(!camera||camera.position.distanceToSquared(car.position)<330**2);
   if(car.visible)car.lookAt(car.position.x,deck(z+end)+.04,z+end);
  }
  people.update(time,camera);root.userData.mill.rotation.z=time*.72;
  for(const run of airportTraffic)run(time);
  for(const {car,curve,shift,speed} of cars){
   const t=(shift+time*speed)%1;
   const p=curve.getPoint(t);car.visible=!camera||camera.position.distanceToSquared(p)<310**2;
   if(car.visible){car.position.copy(p);car.lookAt(curve.getPoint((t+.006)%1))}
  }
  for(const jet of parking)jet.visible=!air||air.isHeli||hypot(air.x-jet.position.x,air.z-jet.position.z)>180;

  wheel.userData.turnWheel(time-previous);previous=time;paddle.rotation.x=time*2.7;
  let z=1030+83*sin(time*.1);
  boat.position.set(river(z),0,z);boat.rotation.y=Math.atan2(river(z+1)-river(z),1)+PI*.5*(1+Math.tanh(6*cos(time*.1)));
 };
 return Object.assign(step,{wheel,visits,people,boat,raft});
}
