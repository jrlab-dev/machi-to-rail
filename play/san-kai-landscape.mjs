import * as T from 'three';
import {stations,length} from './san-kai-route.mjs?v=rail-97';
import {center} from './san-kai-service.mjs?v=rail-97';
export function track(m,lane=-2.2,h=0){return new T.Vector3(center(m)+lane,h,-m)}
const cube=new T.BoxGeometry(1,1,1),pine=new T.ConeGeometry(1,1,7),hill=new T.ConeGeometry(1,1,13);
const stone=new T.MeshStandardMaterial({color:0xffffff,roughness:.85});
const lit=new T.MeshBasicMaterial({color:0xffffff});
const signCache=new Map(),colors=new Map();
function paint(color){
 if(!colors.has(color))colors.set(color,new T.Color(color));
 return colors.get(color);
}
const stationStyles=[
 ['#357b86','#59727b','#e3dfcf','#4d6065'],['#548763','#687e77','#eee0c6','#765f49'],
 ['#a35440','#615f60','#decab0','#654e44'],['#986544','#556d64','#dbccad','#674e3d'],
 ['#347c97','#528b99','#efe1c5','#5f6c68']
];
function stationStyle(i){return stationStyles[i<3?0:i<10?1:i<13?2:i<17?3:4];}
function signTexture(s,i,accent){
 if(signCache.has(s.name))return signCache.get(s.name);
 const c=document.createElement('canvas');c.width=512;c.height=176;const g=c.getContext('2d');
 g.fillStyle='#f8f4e6';g.fillRect(0,0,512,176);g.fillStyle=accent;g.fillRect(0,118,512,58);
 g.fillRect(18,22,58,58);g.fillStyle='#fff';g.textAlign='center';g.font='bold 32px sans-serif';g.fillText(String(i+1).padStart(2,'0'),47,63);
 g.fillStyle='#21383c';g.font='bold 60px sans-serif';g.fillText(s.name,286,85,395);
 g.fillStyle='#fff';g.font='bold 26px sans-serif';g.textAlign='left';g.fillText(stations[i-1]?.name||'始発',19,157);
 g.textAlign='right';g.fillText(stations[i+1]?.name||'終点',493,157);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map});signCache.set(s.name,material);return material;
}
function region(m){
 if(m<2100)return '都心';if(m<4210)return '郊外';if(m<5020)return '大川の鉄橋';
 if(m<9000)return '水郷の田園';if(m<11200)return '城下の街';if(m<15750)return '山あい';return '海辺の温泉郷';
}
export {region};
// Two outward-facing quads share a material and read correctly in both directions.
const signGeom=new T.BufferGeometry();
signGeom.setAttribute('position',new T.Float32BufferAttribute([-2.2,-.75,.03,2.2,-.75,.03,2.2,.75,.03,-2.2,.75,.03,2.2,-.75,-.03,-2.2,-.75,-.03,-2.2,.75,-.03,2.2,.75,-.03],3));
signGeom.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));
signGeom.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
function makeChunk(index){
 const start=index*100,end=start+100,mid=start+50,group=new T.Group(),batches=new Map();
 group.position.z=-start;
 const matrices=new T.Object3D();
 function shape(geo,x,y,m,w,h,d,color,rz=0,material=stone,ry=0){
  if(!batches.has(material))batches.set(material,new Map());
  const map=batches.get(material);if(!map.has(geo))map.set(geo,[]);
  matrices.position.set(x,y,start-m);matrices.scale.set(w,h,d);matrices.rotation.set(0,ry,rz);matrices.updateMatrix();
  map.get(geo).push([matrices.matrix.clone(),paint(color)]);
 }
 const box=(...args)=>shape(cube,...args);
 let seed=(Math.imul(index+99,1597334677)>>>0)||1;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const nearStation=stations.find(s=>Math.abs(s.m-mid)<100);
 const zone=region(mid),bridge=mid>=4300&&mid<5000,coast=mid>=15800;
 box(-160,-2,mid,320,3,100,zone==='山あい'?'#798558':'#a5ae78');
 box(166,coast?-3:-2,mid,334,coast?1:3,100,coast?'#629ba8':'#a5ae78');
 if(coast){
  box(center(mid)+4,-1.15,mid,40,1,100,'#c5b791');
  box(600,-3.1,mid,650,1,100,'#669eac');
  for(let k=0;k<16;k++){
   const x=36+rand()*255,m=start+rand()*100;
   box(x,-2.41,m,1+rand()*5,.05,1+rand()*9,'#8ab1b6');
  }
  if(index%3===0)shape(hill,168+rand()*50,-1,mid,37,13+rand()*11,50,'#718d88');
  if(mid>17200){
   const dockX=center(mid)+46;
   box(dockX,-.4,mid,4,.9,86,'#918878');
   if(index%2===0)box(dockX-9,-.3,mid,20,.9,3,'#9a907e');
   for(let k=0;k<3;k++){
    const m=start+20+24*k,x=dockX+5;
    box(x,-1.62,m,3.6,1.3,10,'#8c5850');box(x,-.85,m,3.35,.4,9,'#e2d4b4');
    box(x,-.01,m+1,2,1.55,3,'#e4dbb8');box(x,.21,m-.52,1.6,.54,.06,'#425e6a');
    box(x,2,m+3,.09,5.2,.09,'#8b8474');
   }
   box(dockX+2,1.4,mid+21,.2,4,.2,'#736957');box(dockX+2,3.6,mid+21,.6,.6,.6,'#ffdfa0',0,lit);
   if(index===180){
    shape(hill,80,0,mid,18,7,25,'#79847a');box(80,6.8,mid,3,10,3,'#eee5d8');
    box(80,9,mid,3.06,2,3.06,'#af5145');box(80,12.5,mid,3.4,1.6,3.4,'#ffdb91',0,lit);
   }
  }
 }
 if(bridge)box(0,-.4,mid,560,.35,100,'#6398a4');
 for(let m=start;m<end;m+=10){
  const x=center(m+5),yaw=-Math.atan2(center(m+10)-center(m),10);
  box(x,bridge?.65:.05,m+5,10,bridge?.9:1.8,10.15,bridge?'#626f72':'#8f8c7b',0,stone,yaw);
  for(const lane of [-2.2,2.2]){
   for(const offset of [-.72,.72])box(x+lane+offset,1.18,m+5,.12,.18,10.12,'#bbc0b9',0,stone,yaw);
   for(let k=0;k<10;k+=1.7)box(center(m+k)+lane,1.04,m+k,2.48,.14,.32,'#645c52',0,stone,yaw);
  }
  if(bridge){
   for(const side of [-1,1]){
    box(x+side*5.2,3.9,m, .28,6,.28,'#944d42');
    box(x+side*5.2,6.8,m+5,.4,.35,10.1,'#a65849');
    const beam=new T.Vector3(center(m+10)-center(m),5.8,-10);
    matrices.position.set(x+side*5.2,3.9,start-m-5);matrices.scale.set(.22,beam.length(),.24);
    matrices.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),beam.normalize());matrices.updateMatrix();
    batches.get(stone).get(cube).push([matrices.matrix.clone(),paint('#a25c50')]);
   }
   if(m%20===0)box(x,6.8,m,10.6,.25,.4,'#944d42');
  }
 }
 if(start>=15400&&start<15700){
  for(let m=start+5;m<end;m+=10){
   const x=center(m),yaw=-Math.atan2(center(m+5)-center(m-5),10);
   for(const side of [-1,1])box(x+side*8,4.5,m,1.4,11,10.3,'#4b504b',0,stone,yaw);
   box(x,10,m,18,2,10.3,'#4e554b',0,stone,yaw);
   if(m%30===5)box(x-7.22,5.2,m,.3,.32,1.6,'#ffe6a5',0,lit);
  }
  shape(hill,center(mid),30,mid,20,38,61,'#78836b');
 }
 for(const m of [start+25,start+75]){
  const mast=nearStation&&Math.abs(m-nearStation.m)<37?9.35:5.8;
  const pole=nearStation&&Math.abs(m-nearStation.m+9)<13?mast:-mast;
  box(center(m)+pole,4.0,m,.24,8.8,.24,'#737c77');
  box(center(m)+(pole-Math.sign(pole)*4)/2,8.4,m,4+mast,.18,.2,'#737c77');
  for(const lane of [-2.2,2.2])box(center(m)+lane,7.3,m+25,.04,.05,50.2,'#676c67',0,stone,-Math.atan2(center(m+50)-center(m),50));
 }
 if(!bridge){
  const city=zone==='都心'||zone==='城下の街', rural=zone==='水郷の田園',mountain=zone==='山あい';
  for(const side of [-1,1]){
   if(side===1&&coast)continue;
   if(rural)for(let n=0;n<3;n++)box(center(mid)+side*(44+n*49),-.37,mid,46,.34,94,['#a9af64','#819660','#bca66d'][n]);
   if(city)box(center(mid)+side*22,-.33,mid,7,.4,100,'#787971');
   const count=city?14:mountain?0:rural?2:5;
   for(let i=0;i<count;i++){
    const m=start+(i+.3)*100/count,x=center(m)+side*(city?30+rand()*75:26+rand()*62);
    const h=city?9+rand()*(zone==='都心'?47:21):4+rand()*5,w=city?7+rand()*9:7,d=city?7:8;
    if(nearStation&&Math.abs(m-nearStation.m)<40&&Math.abs(x-center(m))<23)continue;
    box(x,h/2-.45,m,w,h,d,['#cdc5b6','#b0bfc2','#cab8a8','#dfd5bc'][i%4]);
    box(x,h-.33,m,w+1,.53,d+.7,city?'#969e98':'#795f54');
    for(let yy=2.5;yy<h-1;yy+=3.3){
     box(x-side*(w/2+.02),yy,m,.12,.9,d*.65,'#667e85');
     box(x,yy,m-d/2-.03,w*.65,.8,.12,rand()>.55?'#e5c389':'#71868a',0,lit);
    }
   }
   if(mountain||coast||rural){
    shape(hill,center(mid)+side*(140+rand()*85),5,mid,90+rand()*80,50+rand()*(mountain?160:65),125,'#74846d');
   }
   for(let i=0;i<(mountain?42:7);i++){
    const m=start+rand()*100,x=center(m)+side*(13+rand()*110),h=4+rand()*9;
    if(nearStation&&Math.abs(m-nearStation.m)<38&&Math.abs(x-center(m))<22)continue;
    box(x,h*.23,m,.65,h*.54,.65,'#73624e');shape(pine,x,h*.64,m,h*.27,h*.82,h*.27,['#536f54','#607c56','#71845d'][i%3]);
   }
  }
 }
 for(const s of stations){
  if(Math.abs(s.m-mid)>92)continue;
  const a=Math.max(start,s.m-35),b=Math.min(end,s.m+35);
  if(a>=b)continue;
  const index=stations.indexOf(s),style=stationStyle(index);
  const [accent,roof,wall,timber]=style;
  const urban=index<3||index===7||index===12,port=index>=17;
  // Keep the deck edge parallel to the track, including across chunk boundaries.
  function strip(side,offset,y,width,height,lo,hi,color){
   for(let k=lo;k<hi;){
    const j=Math.min(hi,k+8),m=(k+j)/2;
    const yaw=-Math.atan2(center(j)-center(k),j-k);
    box(center(m)+side*offset,y,m,width,height,Math.hypot(j-k,center(j)-center(k))+.015,color,0,stone,yaw);
    k=j;
   }
  }
  for(const side of [-1,1]){
   // Stagger the canopies so that both platform views keep an open sightline.
   const roofStart=side<0?s.m+9:s.m-(urban?31:26);
   const roofEnd=side<0?s.m+(urban?34:27):s.m-(s.express?2:9);
   strip(side,6.65,-.26,4.9,4.52,a,b,'#827f78');
   strip(side,6.65,2.02,4.93,.12,a,b,'#c2bcb0');
   strip(side,4.40,2.09,.28,.035,a,b,'#e8be64');
   const lo=Math.max(a,roofStart),hi=Math.min(b,roofEnd);
   if(lo<hi){
    const m=(lo+hi)/2,x=center(m)+side*6.8,span=hi-lo;
    for(const half of [-1,1])box(x+half*1.30,5.79,m,2.70,.16,span,roof,-half*(urban?.045:.14));
    box(x+side*2.62,5.60,m,.12,.24,span,accent);
    box(x,5.48,m,.22,.26,span,timber);
   }
   for(let m=roofStart+2;m<roofEnd;m+=7){
    if(m<start||m>=end)continue;
    const x=center(m)+side*7.2;
    box(x,3.78,m,.20,3.4,.23,timber);
    box(x-side*.32,5.46,m,4.7,.18,.18,timber);
    box(x-side*.7,5.31,m,1.7,.10,.22,'#ffe7ad',0,lit);
   }
   // Expansion joints, queue marks and end railings give scale at platform level.
   for(let m=s.m-30;m<s.m+35;m+=10){
    if(m<start||m>=end)continue;
    const x=center(m)+side*6.65;
    box(x,2.084,m,4.86,.009,.036,'#948f82');
    box(x-side*1.67,2.097,m,.30,.018,.70,accent);
    if(Math.abs(m-s.m)>=20){
     box(x+side*2.24,2.70,m,.09,1.24,.09,timber);
     box(x+side*2.24,3.26,m+2.45,.09,.09,5,timber);
     box(x+side*2.24,2.85,m+2.45,.065,.06,5,timber);
     box(x+side*2.24,2.70,m+4.9,.09,1.24,.09,timber);
    }
   }
   const planter=s.m+(side<0?4:-4);
   if(planter>=start&&planter<end){
    const x=center(planter)+side*8.28;
    box(x,2.30,planter,.78,.44,2.5,urban?'#adaba3':'#9b7052');
    box(x,2.64,planter,.72,.32,2.34,'#587251');
    for(const d of [-.84,-.24,.48])box(x,2.84,planter+d,.36,.13,.28,port?'#eee1ac':'#d7a58e');
   }
   const bench=roofStart+8;
   if(bench>=start&&bench<end){
    const x=center(bench)+side*7.65;
    box(x,2.64,bench,.63,.14,3.3,'#a27855');
    box(x+side*.29,2.96,bench,.12,.53,3.3,timber);
    for(const d of [-1.17,1.17])box(x,2.34,bench+d,.41,.52,.17,'#485555');
   }
  }
  if(s.m<start||s.m>=end)continue;
  // The building is set back from the platform. The seaward side stays open.
  const side=port?-1:1,m=s.m+(port?25:12),x=center(m)+side*12.6;
  const span=s.express?21:urban?14:10,h=s.express?4.5:3.7;
  box(x,.56,m,7,3.00,span+1.2,'#88857d');
  box(x,2.05+h/2,m,6.55,h,span,wall);
  const front=x-side*3.32;
  box(front,2.49,m,.12,.8,span,accent);
  for(let d=-span/2+1.8;d<span/2-1;d+=3.3){
   box(front-side*.04,4.15,m+d,.12,1.98,2.65,timber);
   box(front-side*.12,4.16,m+d,.08,1.72,2.37,'#799296');
   box(front-side*.18,4.15,m+d,.07,1.76,.09,timber);
  }
  box(front-side*.21,3.55,m,.15,2.92,2.15,'#37494a');
  box(front-side*.31,3.98,m,.08,1.82,1.78,'#8ca8a6');
  box(front-side*.38,3.70,m,.06,2.58,.08,timber);
  if(urban){
   box(x,2.22+h,m,7.75,.36,span+1.35,roof);
   box(x-side*3.84,2.18+h,m,.12,.23,span+1.35,accent);
   if(s.express)box(x,2.69+h,m+2,3.45,.62,span*.46,'#859695');
  }else{
   for(const half of [-1,1])box(x+half*1.86,2.57+h,m,3.91,.21,span+1.5,roof,-half*.23);
   box(x,3.02+h,m,.24,.18,span+1.55,timber);
  }
  box(front-side*.91,5.15,m,2.10,.19,s.express?7.5:4.5,accent);
  for(const end of [-1,1])box(front-side*1.72,3.60,m+end*(s.express?3.4:2),.16,3.05,.16,timber);
  if(index===19){
   // Split entrance curtains of the hot-spring port, set back behind the platform.
   for(let n=-2;n<=2;n++)box(front-side*1.65,4.69,m+n*.52,.08,.70,.47,'#2b6874');
   box(x,7.66,m,2.0,.48,6.4,roof);
  }else if(index===0){
   box(x,7.64,m-5,3.2,1.1,3.4,wall);
   box(x,8.27,m-5,3.65,.19,3.85,roof);
   box(x-side*1.63,7.69,m-5,.08,.67,2.52,'#7b999f');
  }
  const sx=center(s.m)-7.65;
  for(const d of [-1.72,1.72])box(sx+d,3.03,s.m,.13,1.9,.15,'#546266');
  const sign=new T.Mesh(signGeom,signTexture(s,index,accent));
  sign.position.set(sx,4.30,start-s.m);group.add(sign);
 }
 for(const [material,map] of batches)for(const [geo,rows] of map){
  const mesh=new T.InstancedMesh(geo,material,rows.length);
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});group.add(mesh);
 }
 return group;
}
export function landscape(scene){
 const chunks=new Map();
 let current,previousDirection,pending=[];
 return (m,forward=1)=>{
  const id=Math.floor(m/100),direction=forward>.25?1:forward<-.25?-1:0;
  if(id!==current||direction!==previousDirection){
   current=id;previousDirection=direction;
   const first=Math.max(-3,id-(direction<0?10:direction>0?3:6));
   const last=Math.min(Math.ceil(length/100)+8,id+(direction>0?10:direction<0?3:7));
   for(const [key,g] of chunks)if(key<first||key>last){
    scene.remove(g);g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});chunks.delete(key);
   }
   pending=[];
   for(let k=first;k<=last;k++)if(!chunks.has(k))pending.push(k);
   pending.sort((a,b)=>Math.abs(a-id)-Math.abs(b-id)||direction*(b-a));
  }
  // A camera cut can replace the entire window. Build only the nearest missing chunk this frame.
  if(pending.length){
   const key=pending.shift(),g=makeChunk(key);chunks.set(key,g);scene.add(g);
  }
 };
}
