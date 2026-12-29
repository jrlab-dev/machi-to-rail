import {stableWindows} from './street-view.mjs?v=1';
import * as T from 'three';
import {isMidori,sampleItem,sampleRoute,ROAD_TYPES,STREET_ITEMS} from './core.mjs?v=town-edit-1';
import {STATION} from './district.mjs?v=rail-97';
import {CROSSING,mountainHeight} from './district-landscape.mjs?v=rail-97';

export function createDistrictRenderer(){
  const cube=new T.BoxGeometry(1,1,1),sphere=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,6),disc=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),dummy=new T.Object3D();
  // Break up the shared crown silhouette without increasing the leaf mesh size.
  const round=new T.CylinderGeometry(.5,.5,1,24);
  const crown=sphere.attributes.position;
  for(let i=0;i<crown.count;i++){
    const x=crown.getX(i),y=crown.getY(i),z=crown.getZ(i);
    const k=1+.069*Math.sin(x*9+z*6+y*3)+.038*Math.cos(y*10-z*7);
    crown.setXYZ(i,x*k,y*k,z*k);
  }
  const mats=new Map(),emissive=[],textures=[];let phase='day';
  function mat(key,color,extra={}){const m=new T.MeshStandardMaterial({color,roughness:.85,...extra});mats.set(key,m);if(extra.emissive)emissive.push(m);return m}
  mat('concrete','#bfc3bc');mat('platform','#8e9694');mat('paving','#d2d0c4');mat('edge','#eee9d8');mat('yellow','#d5b553');
  mat('steel','#657676',{metalness:.45,roughness:.65});mat('roof','#3b5556',{metalness:.3});mat('dark','#323f42');mat('wood','#947150');mat('trunk','#645140');
  mat('leaf','#4e7150');mat('leafLight','#719159');mat('leafDark','#365f50');mat('grass','#83906c');mat('water','#547f8c',{metalness:.4,roughness:.25});mat('hill','#8daba4');mat('hillFar','#a4bab3');
  mat('ballast','#7c7d76');mat('sleeper','#6f6a5c');mat('rail','#bec6c4',{metalness:.8,roughness:.32});mat('white','#e6e7df');mat('asphalt','#646968');mat('rubber','#444a49');
  mat('lamp','#f0e1b3',{emissive:'#ffdda1',emissiveIntensity:0});mat('blue','#3f737e');
  function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.push(t);return t}
  mat('car','#ffffff');mat('hillGreen','#6e935f');mat('spray','#b2e7ed',{emissive:'#71d1d4',emissiveIntensity:0});mat('fountain','#6fbeca',{emissive:'#2c7a89',emissiveIntensity:0});
  mat('clock','#ffffff',{map:canvasTexture(96,96,c=>{
    c.fillStyle='#374b49';c.fillRect(0,0,96,96);c.translate(48,48);
    c.fillStyle='#fff6db';c.beginPath();c.arc(0,0,42,0,Math.PI*2);c.fill();
    c.fillStyle='#374b49';for(let j=0;j<12;j++){c.fillRect(-1.5,-38,3,6);c.rotate(Math.PI/6);}
    c.rotate(-1);c.fillRect(-3,-23,6,26);c.rotate(2);c.fillRect(-2,-30,4,32);
  })});
  const glow=canvasTexture(64,64,(c)=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,221,157,.42)');g.addColorStop(.4,'rgba(255,221,157,.23)');g.addColorStop(1,'rgba(255,221,157,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
  mats.set('pool',new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,opacity:0}));
  const forest=canvasTexture(256,256,(c,w,h)=>{c.fillStyle='#c0c7be';c.fillRect(0,0,w,h);let seed=927;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);for(let i=0;i<6500;i++){const x=random()*w,y=random()*h,r=.6+random()*2,v=Math.floor(137+random()*90);c.fillStyle=`rgb(${v},${v+4},${v})`;c.beginPath();c.ellipse(x,y,r,r*.7,0,0,Math.PI*2);c.fill();}});forest.wrapS=forest.wrapT=T.RepeatWrapping;
  for(const [key,base]of[['grass',[133,148,115]],['ballast',[133,129,117]],['paving',[191,192,181]]]){
    const map=canvasTexture(512,512,(c,w,h)=>{const pixels=c.createImageData(w,h);let seed=713;for(let i=0;i<w*h;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=(seed/4294967296-.5)*(key==='ballast'?65:13);for(let j=0;j<3;j++)pixels.data[i*4+j]=base[j]+n;pixels.data[i*4+3]=255;}c.putImageData(pixels,0,0);if(key==='paving'){c.strokeStyle='#aeb3a5';c.lineWidth=.4;for(let i=0;i<512;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,512);c.moveTo(0,i);c.lineTo(512,i);c.stroke();}}});mats.get(key).map=map;mats.get(key).color.set('#ffffff');
  }
  for(let variant=0;variant<7;variant++){
    const colors=['#b6bbb7','#b8b1a4','#889da5','#bfc4c1','#aeb6b5','#d0c4b0','#8eabae'];
    const paint=(ctx,w,h,lights)=>{
      ctx.fillStyle=lights?'#000':colors[variant];ctx.fillRect(0,0,w,h);
      const cols=variant===6?8:5,rows=variant===5?3:10,cw=w/cols,rh=h/rows;
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const n=Math.floor(Math.abs(Math.sin(x*37+y*151+variant*79))*100003);
        const blind=n%5===0?.42:n%3===1?.19:0,px=x*cw+cw*.16,py=y*rh+rh*.15,ww=cw*.7,hh=rh*.67;
        if(lights){
          if(n%13<5){
            ctx.fillStyle=['#ffc784','#c6d9df','#cf945f','#edc496','#ac926c'][Math.floor(n/17)%5];
            ctx.fillRect(px,py+blind*hh,ww,hh*(1-blind));
            ctx.fillStyle='#483d32';ctx.fillRect(px+ww*.48,py,1.5,hh);
          }
          continue;
        }
        ctx.fillStyle='#606e71';ctx.fillRect(px-2,py-2,ww+4,hh+4);
        const g=ctx.createLinearGradient(0,py,0,py+hh);g.addColorStop(0,'#4a687b');g.addColorStop(.55,'#81989b');g.addColorStop(1,'#4e646d');ctx.fillStyle=g;ctx.fillRect(px,py,ww,hh);
        ctx.fillStyle='#b0bfbb';ctx.fillRect(px+ww*.49,py,1,hh);
        ctx.fillStyle='rgba(22,49,62,'+(n%6*.055)+')';ctx.fillRect(px,py,ww,hh);
        if(blind){ctx.fillStyle='#b8b5a5';ctx.fillRect(px,py,ww,hh*blind);}
      }
      if(!lights){ctx.fillStyle='rgba(30,40,40,.2)';for(let y=0;y<rows;y++)ctx.fillRect(0,y*rh-2,w,3);}
    };
    stableWindows(mat('facade'+variant,'#ffffff',{map:canvasTexture(256,512,(c,w,h)=>paint(c,w,h,false)),emissiveMap:canvasTexture(256,512,(c,w,h)=>paint(c,w,h,true)),emissive:'#ffffff',emissiveIntensity:0,roughness:variant===2||variant===6?.4:.88}));
  }
  const signCache=new Map();
  function sign(text,sub='MIDORI CENTRAL',color='#276452'){
    const key=text+'|'+sub;if(signCache.has(key))return signCache.get(key);
    const map=canvasTexture(1024,256,(c,w,h)=>{c.fillStyle='#f3f0e5';c.fillRect(0,0,w,h);c.fillStyle=color;c.fillRect(0,h*.68,w,h*.17);c.fillStyle='#213c39';c.font='bold 82px sans-serif';c.textAlign='center';c.fillText(text,w/2,112);c.font='28px sans-serif';c.fillText(sub,w/2,157);});
    const name='sign'+signCache.size;mat(name,'#ffffff',{map,emissiveMap:map,emissive:'#ffffff',emissiveIntensity:0});signCache.set(key,name);return name;
  }
  const stationSign=sign(STATION.name),cafeSign=sign('COFFEE','ROASTERY & CAFE','#926547'),marketSign=sign('MARKET','FRESH & LOCAL','#486957');
  function build(town,route,opposite,kit,stations=[],outer=null){
    const group=new T.Group(),buckets=new Map();group.name='station-district';
    function shape(key,w,h,d,x,y,z,angle=0,kind='box',color=null,tilt=0){
      const id=key+'/'+kind;if(!buckets.has(id))buckets.set(id,{key,kind,items:[]});buckets.get(id).items.push({w,h,d,x,y,z,angle,color,tilt});
    }
    const box=(key,w,h,d,x,y,z,a=0)=>shape(key,w,h,d,x,y,z,a);
    const tree=(x,z,scale=1)=>{box('trunk',.35,3*scale,.35,x,1.0*scale,z);shape('leaf',2.4*scale,2.7*scale,2.4*scale,x,3.4*scale,z,0,'sphere');shape('leafLight',1.73*scale,1.97*scale,1.81*scale,x+scale,3.75*scale,z+.65*scale,0,'sphere');};
    const city=isMidori(town);
    if(!route||town.props.some(p=>STREET_ITEMS[p.type]))dressTown(town,route?null:kit,stations,{shape,box,tree},outer);
    if(!city){
      for(const p of town.props)if(p.type==='tree')tree(p.pose[0],-p.pose[1],p.scale);
    }else{
    // The sample's fixed decorations yield to newly laid track and stations.
    const reserved=[];
    if(!route&&kit){
      for(const it of town.rails)for(const r of kit.pieces[it.piece].routes){
        const n=Math.ceil(r.length/4);
        for(let j=0;j<=n;j++)reserved.push(sampleItem(it,r,j/n));
      }
    }
    const clear=(x,z)=>!reserved.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z+v)<5)&&
      !stations.some(g=>Math.hypot(x-g.cx,z+g.cy)<g.length/2+8)&&
      !town.props.some(p=>!ROAD_TYPES.includes(p.type)&&Math.hypot(x-p.pose[0],z+p.pose[1])<(p.type==='tree'?3:STREET_ITEMS[p.type]?Math.hypot(...STREET_ITEMS[p.type])+2:9));
    // Pavement and park islands form a coherent ground plane inside the loop.
    box('grass',650,.02,520,200,-.49,-140);
    box('paving',406,.02,262,197,-.455,-140);
    box('paving',246,.02,60,205,-.455,65);
    box('grass',146,.09,55,101,-.28,-190);box('grass',148,.09,55,295,-.28,-90);
    for(const [x,z]of [[30,-182],[55,-190],[80,-178],[100,-201],[131,-181],[161,-199],[243,-88],[279,-89],[310,-98],[350,-88]])if(clear(x,z))tree(x,z,1.6);
    // Station forecourt connects to the existing east-west street.
    box('paving',260,.12,28,210,-.27,-20);
    for(const x of[96,126,286,316]){if(!clear(x,-23))continue;box('concrete',8,.6,4,x,.05,-23);box('grass',7.6,.12,3.6,x,.4,-23);tree(x,-23,1.2);}
    for(const p of town.props.filter(p=>!ROAD_TYPES.includes(p.type)&&!STREET_ITEMS[p.type]&&p.type!=='warehouse')){
      const [x,y,a]=p.pose,z=-y;if(p.type==='tree'){tree(x,z,p.scale);continue;}
      const small=p.type==='shop',h=(small?5.2:p.type==='hotel'?31:p.type==='office'?23:17)*p.scale,w=small?15:16,d=small?13:14;
      const variant=small?5:p.type==='office'?p.uid%2===0?2:6:p.type==='hotel'?3:p.uid%2;
      const local=(dx,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),z-dx*Math.sin(a)+dz*Math.cos(a)];
      box('paving',w+3,.14,d+3,x,-.22,z,a);shape('facade'+variant,w,h,d,x,h/2-.18,z,a,'box',p.tint);
      box('roof',w+.4,.25,d+.4,x,h,z,a);const [rx,rz]=local(0,-d/2);box('edge',w+.2,.5,.2,rx,h+.2,rz,a);
      // A recessed ground floor, entrance canopy, rooftop plant and parapet.
      const [ex,ez]=local(-w/2-.25,0);box('dark',.2,2.6,small?8:4,ex,1.2,ez,a);
      box(small?(p.uid%3===0?'wood':p.uid%3===1?'blue':'roof'):'concrete',2.2,.16,small?d:5,ex,2.7,ez,a);
      if(small){const [sx,sz]=local(-w/2-1.3,0);box(p.uid%2?cafeSign:marketSign,.12,.9,7,sx,3.5,sz,a);}
      else{box('concrete',3.2,1.3,3,x+2,h+.8,z,a);box('steel',2,.4,2,x-4,h+.5,z+3,a);for(const side of[-1,1]){const [px,pz]=local(side*(w/2-.15),0);box('concrete',.3,.65,d,px,h+.2,pz,a);}}
      if(p.type==='apartment')for(let floor=1;floor<h/3;floor++){const[px,pz]=local(-8.3,0);box('edge',1.1,.12,13.5,px,floor*3,pz,a);}
    }
    if(route){
    // Island platform: 2 m from each track centre, leaving the rolling stock clear.
    box('concrete',240,1.22,6,210,.29,5);box('platform',240,.10,6,210,.95,5);
    for(const z of[2.28,7.72])box('yellow',238,.035,.32,210,1.025,z);
    for(const z of[2.05,7.95])box('edge',240,.05,.1,210,1.03,z);
    box('roof',178,.22,5.8,210,4.35,5);box('edge',178,.12,.28,210,4.16,2.12);box('edge',178,.12,.28,210,4.16,7.88);
    for(let x=126;x<=294;x+=14){box('steel',.2,3.2,.2,x,2.65,5);box('steel',.16,.22,5.7,x,4.15,5);box('lamp',4,.05,.22,x,4.16,3.5);shape('pool',18,1,6,x,1.055,5,0,'disc');}
    for(const x of[117,158,257,304]){box(stationSign,5.5,1.05,.1,x,2.5,5);for(const dx of[-2.4,2.4])box('steel',.06,1.5,.06,x+dx,1.72,5);box('wood',3.5,.13,.7,x,1.47,4);box('steel',.12,.5,.5,x-1.2,1.21,4);box('steel',.12,.5,.5,x+1.2,1.21,4);}
    // Glazed footbridge clears both overhead wires, with stairs onto the island.
    box('concrete',10,.6,36,210,7.8,-5);box('facade2',10,3,36,210,9.6,-5);box('roof',11,.3,37,210,11.2,-5);
    for(const x of[206,214])for(const z of[13,-23])box('concrete',.6,8,.6,x,3.6,z);
    for(const z of[5,-21]){for(let i=0;i<34;i++){box('concrete',.52,.2*(i+1),2.8,187+i*.52,1+.1*(i+1),z);if(i%4===0)for(const side of[-1,1])box('steel',.05,1,.05,187+i*.52,1.5+.2*(i+1),z+side*1.45);}for(const side of[-1,1])shape('steel',18.45,.09,.09,195.6,5.5,z+side*1.45,0,'box',null,Math.atan2(6.6,17.16));}
    box('concrete',20,1,18,210,.1,-23);box(stationSign,12,2,.15,210,5.5,-32);box('roof',21,.22,20,210,6.8,-23);
    for(const x of[202,218])for(const z of[-15,-31])box('steel',.25,6,.25,x,3.2,z);
    // Decorative rail corridor is derived from the actual routes, never a picture.
    // A single continuous gravel ribbon covers both tracks and their separation.
    const bedPositions=[],bedUV=[],bedIndices=[];
    const bedSteps=Math.ceil(route.length/2);
    for(let i=0;i<=bedSteps;i++){
      const s=route.length*i/bedSteps,p=sampleRoute(route,s),a=p[2];
      for(const l of[-6,16]){bedPositions.push(p[0]+Math.sin(a)*l,-.285,-p[1]+Math.cos(a)*l);bedUV.push(s/6,(l+6)/6);}
      if(i<bedSteps){const n=i*2;bedIndices.push(n,n+1,n+2,n+1,n+3,n+2);}
    }
    const bedGeometry=new T.BufferGeometry();bedGeometry.setAttribute('position',new T.Float32BufferAttribute(bedPositions,3));bedGeometry.setAttribute('uv',new T.Float32BufferAttribute(bedUV,2));bedGeometry.setIndex(bedIndices);bedGeometry.computeVertexNormals();
    const bedMat=mats.get('ballast').clone(),bedMap=mats.get('ballast').map.clone();bedMap.wrapS=bedMap.wrapT=T.RepeatWrapping;bedMat.map=bedMap;bedMat.side=T.DoubleSide;bedMat.color.set('#d6d8d7');
    const bed=new T.Mesh(bedGeometry,bedMat);bed.name='continuous-gravel-corridor';bed.receiveShadow=true;bed.userData.ownedGeometry=true;bed.userData.ownedMaterial=true;bedMat.addEventListener('dispose',()=>bedMap.dispose());group.add(bed);
    for(const r of[route,opposite]){
      if(r===opposite)for(let s=0;s<r.length;s+=.75){const p=sampleRoute(r,s);box('sleeper',.2,.12,2.35,p[0],-.19,-p[1],p[2]);}
      for(let s=0;s<r.length;s+=3){const a=sampleRoute(r,s),b=sampleRoute(r,Math.min(s+3,r.length)),dx=b[0]-a[0],dy=b[1]-a[1],angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy),x=(a[0]+b[0])/2,z=-(a[1]+b[1])/2;
        box('ballast',len+.035,.16,3.2,x,-.35,z,angle);
        if(r===opposite)for(const side of[-1,1])box('rail',len+.01,.13,.065,x+Math.sin(angle)*.5685*side,-.015,z+Math.cos(angle)*.5685*side,angle);
      }
    }
    const wires=[];
    for(let s=0;s<route.length;s+=25){const p=sampleRoute(route,s);if(Math.abs(p[0]-CROSSING.x)<7&&p[1]>270)continue;const a=p[2],pos=(l,h)=>[p[0]+Math.sin(a)*l,h,-p[1]+Math.cos(a)*l];
      for(const l of[-4.5,14.5])box('steel',.23,7.3,.23,...pos(l,3.2));box('steel',.18,.2,19,...pos(5,6.75),a);
      for(const l of[0,10]){const[x,h,z]=pos(l,6.15);box('steel',.12,.6,.12,x,h+.25,z);}
    }
    for(const r of[route,opposite])for(let s=0;s<r.length;s+=5){const a=sampleRoute(r,s),b=sampleRoute(r,Math.min(s+5,r.length));wires.push(a[0],6.12,-a[1],b[0],6.12,-b[1]);}
    const wireGeometry=new T.BufferGeometry();wireGeometry.setAttribute('position',new T.Float32BufferAttribute(wires,3));
    const lines=new T.LineSegments(wireGeometry,new T.LineBasicMaterial({color:'#546467',transparent:true,opacity:.65}));lines.userData.ownedGeometry=true;lines.userData.ownedMaterial=true;group.add(lines);
    for(let s=0;s<route.length;s+=4){const p=sampleRoute(route,s),a=p[2];if(p[1]<1&&p[0]>80&&p[0]<340||p[1]>270&&Math.abs(p[0]-CROSSING.x)<7)continue;const x=p[0]-Math.sin(a)*4,z=-p[1]-Math.cos(a)*4;box('steel',.07,1.25,.07,x,.25,z);box('steel',4,.06,.06,x,.8,z,a);box('steel',4,.06,.06,x,.2,z,a);}
    // Road crosses both lines through flangeways; warning equipment stays outside.
    const cx=CROSSING.x;
    box('asphalt',6,.14,87,cx,-.21,-283.5);
    box('asphalt',14,.14,10,cx,-.21,-322);
    for(const side of[-1,1])for(const [cy,length]of[[256,24],[311,29]])box('white',.10,.02,length,cx+side*2.7,-.125,-cy);
    for(const y of[272,298])box('white',5.3,.025,.35,cx,-.115,-y);
    for(const y of[280,290]){
      box('rubber',6,.12,.94,cx,-.07,-y);
      for(const side of[-1,1])box('rubber',6,.12,1.12,cx,-.07,-y+side*1.22);
    }

    }
    // River and distant terrain give the horizon depth without hiding the line.
    box('water',3600,.02,66,200,-.465,-365);for(const z of[-330,-400])box('concrete',3600,.45,3,200,-.2,z);
    for(let layer=2;layer>=0;layer--){
      const nx=240,nz=30,positions=[],colors=[],uv=[],indices=[],base=new T.Color(['#526b5c','#708679','#8a9c94'][layer]);
      for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
        const x=-2300+i/nx*5000,t=j/nz,h=mountainHeight(x,t,layer);
        positions.push(x,h*.65-.45,-480-layer*340-t*680);
        uv.push(x/130,t*680/130);
        const shade=.86+.12*Math.sin(x*.017+t*31)+.06*Math.sin(x*.051-t*23),c=base.clone().multiplyScalar(shade);colors.push(c.r,c.g,c.b);
        if(i<nx&&j<nz){const n=j*(nx+1)+i;indices.push(n,n+nx+1,n+1,n+1,n+nx+1,n+nx+2);}
      }
      const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
      const material=new T.MeshStandardMaterial({vertexColors:true,map:forest,bumpMap:forest,bumpScale:.8,roughness:1,side:T.DoubleSide}),terrain=new T.Mesh(geometry,material);terrain.name='mountain-ridge-'+layer;terrain.userData.ownedGeometry=true;terrain.userData.ownedMaterial=true;group.add(terrain);
    }
    for(let x=35;x<=375;x+=28){if(!clear(x,-34))continue;box('steel',.13,6,.13,x,2.7,-34);box('steel',2,.12,.12,x+.9,5.7,-34);box('lamp',.9,.13,.45,x+1.3,5.6,-34);shape('pool',18,1,18,x+1.3,-.16,-34,0,'disc');}
    }
    for(const {key,kind,items}of buckets.values()){
      const mesh=new T.InstancedMesh(kind==='sphere'?sphere:kind==='cone'?cone:kind==='disc'?disc:kind==='round'?round:cube,mats.get(key),items.length);
      items.forEach((o,i)=>{dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(0,o.angle,o.tilt);dummy.scale.set(o.w,o.h,o.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(o.color)mesh.setColorAt(i,new T.Color(o.color));});
      mesh.castShadow=!['water','grass','paving','platform','ballast','sleeper','rail','lamp','pool'].includes(key);mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
    }
    setPhase(phase);return group;
  }
  function setPhase(next){phase=next;for(const m of emissive)m.emissiveIntensity=phase==='night'?1.35:phase==='sunset'?.35:0;mats.get('pool').visible=phase!=='day';mats.get('pool').opacity=phase==='night'?.8:phase==='sunset'?.2:0;}
  // The main line is assembled from kit parts. The parallel track uses boxes.
  // Both use local face normals so curves and switch blades keep their profile.
  function polishRail(m){
    m.color.set('#e0ded9');m.roughness=.46;m.metalness=.24;
    m.onBeforeCompile=shader=>{
      shader.fragmentShader='varying float polishedHead;\n'+shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(.32,.20,.135),vec3(1.),polishedHead);');
      shader.vertexShader='varying float polishedHead;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n polishedHead=smoothstep(.45,.94,normal.y);');
    };
  }
  polishRail(mats.get('rail'));
  function finishRails(parts){
    for(const {m} of parts){
      if(m.name==='SilverRail')polishRail(m);
      if(m.name==='CharcoalBallast'){
        // Share the existing noise tile and generate UVs after template merging.
        m.map=mats.get('ballast').map;m.color.set('#e7ded5');
        m.onBeforeCompile=shader=>{
          shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',
            '#include <uv_vertex>\n vMapUv=position.xz/5.+position.yy*.13;');
        };
      }
    }
    return parts;
  }
  return{build,setPhase,finishRails};
}

// Use the same instanced shapes as the sample town. All dimensions are in map metres.
function dressTown(town,kit,stations,{shape,box,tree},outer){
  const fixture=(x,z,a,h=4.3)=>{
    const c=Math.cos(a),s=Math.sin(a);
    box('dark',.42,.54,.42,x,-.1,z,a);
    box('steel',.15,h+.21,.15,x,h/2-.1,z,a);
    box('roof',1.12,.14,.66,x+.34*c,h,z-.34*s,a);
    box('lamp',.85,.14,.49,x+.4*c,h-.14,z-.4*s,a);
    if(h===4.3)shape('pool',11,1,11,x+4*c,-.26,z-4*s,a,'disc');
    shape('pool',10,1,8,x+c,-.16,z-s,a,'disc');
  };
  const roads=town.props.filter(p=>p.type==='road');
  for(const p of town.props){
    if(!STREET_ITEMS[p.type])continue;
    const [x,y,a]=p.pose,z=-y,c=Math.cos(a),s=Math.sin(a);
    const pos=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
    // Bridge only short gaps to a matching, parallel street. Moving the road removes the apron.
    const approach=(sign,start,width,material)=>{
      let end=Infinity;
      for(const {pose:[rx,ry,b]} of roads){
        if(Math.abs(Math.cos(b-a))>.001)continue;
        const dx=rx-x,dz=-ry-z,across=sign*(dx*c-dz*s);
        if(Math.abs(dx*s+dz*c)>10.01||across<start+4||across>start+9)continue;
        end=Math.min(end,across-4);
      }
      if(!Number.isFinite(end)||end<=start)return;
      box(material,end-start,.16,width,...lift(pos(sign*(end+start)/2,0),-.39),a);
      if(p.type==='walk'){
        const [u,v]=pos(sign*(end+4),0);
        for(let i=-4;i<=4;i++)box('white',.43,.025,3.2,u+i*.85*c,-.365,v-i*.85*s,a);
      }
    };
    if(p.type==='walk'){approach(-1,5.99,3.95,'paving');approach(1,5.99,3.95,'paving');}
    if(p.type==='hall')approach(-1,9,8,'paving');
    if(p.type==='parking'){approach(-1,10,4,'asphalt');approach(1,10,4,'asphalt');}
    if(p.type==='park'){approach(-1,10,3.8,'paving');approach(1,10,3.8,'paving');}
    if(['hall','park','parking','hill','pond'].includes(p.type)){
      const put=(key,u,v,y,w,h,d,kind='box',color=null)=>{
        const [px,pz]=pos(u,v);shape(key,w,h,d,px,y,pz,a,kind,color);
      };
      const plant=(u,v,size)=>tree(...pos(u,v),size);
      if(p.type==='hall'){
        put('paving',0,0,-.34,18,.4,20);
        put('facade2',1,0,3,13,6,18);
        put('facade6',2,0,10,10,8,16);
        put('roof',2,0,14.1,10.5,.35,16.5);
        put('steel',3,3,14.65,3,1,3);
        put('edge',1,0,6.1,13.6,.32,18.7);
        put('dark',-5.6,0,1.65,.3,3.4,8);
        for(const sign of [-1,1]){
          put('lamp',-5.8,sign*1.26,1.38,.12,2.78,2.25);
          put('steel',-8,sign*4.1,1.8,.24,3.8,.24);
          put('blue',-5.65,sign*6.36,3.2,.55,.65,4.5);
        }
        put('roof',-7,0,3.66,3.6,.32,9.5);
        put('lamp',-8.25,0,3.44,.35,.12,8);
        put('yellow',-7.4,0,-.11,3,.05,.32);
        put('pool',-7,0,-.07,6,1,12,'disc');
        put('clock',-5.7,0,5,.3,2.1,2.1);
      }else if(p.type==='parking'){
        put('asphalt',0,0,-.35,20,.38,14);
        for(const sign of [-1,1]){
          for(let i=-3;i<=3;i++)put('white',i*3,sign*4.45,-.137,.11,.035,4.7);
          put('edge',0,sign*6.9,-.08,20,.17,.2);
        }
        for(const [u,v,color] of [[-7.5,-4.45,'#b65b44'],[-1.5,-4.45,'#ecead9'],[4.5,4.45,'#577d99']]){
          put('car',u,v,.4,1.85,.81,4.1,'box',color);
          put('dark',u,v,1,1.63,.68,2.62);
          put('car',u,v,1.38,1.71,.14,2.64,'box',color);
          for(const side of [-1,1])for(const end of [-1,1]){
            const [px,pz]=pos(u+.88*side,v+1.3*end);
            shape('rubber',.66,.22,.66,px,.19,pz,a,'round',null,Math.PI/2);
          }
        }
        fixture(...pos(9.58,-6.45),a+Math.PI);
      }else if(p.type==='park'){
        put('grass',0,0,-.36,20,.4,18);
        put('paving',0,0,-.14,20,.065,3.8);
        put('paving',0,0,-.128,4,.09,18);
        put('edge',0,0,.1,7,.5,7,'round');
        put('fountain',0,0,.356,6.4,.05,6.4,'round');
        put('concrete',0,0,1.03,.68,1.4,.68,'round');
        put('edge',0,0,1.64,3,.21,3,'round');
        put('fountain',0,0,1.77,2.7,.08,2.7,'round');
        for(let j=0;j<8;j++)put('spray',1.38*Math.cos(j*Math.PI/4),1.38*Math.sin(j*Math.PI/4),1.07,.09,1.42,.09);
        put('spray',0,0,2.48,.15,1.46,.15,'round');
        for(let j=0;j<6;j++)for(let k=1;k<=7;k++){
          const r=k*.16;
          put('spray',r*Math.cos(j*Math.PI/3),r*Math.sin(j*Math.PI/3),1.82+3.3*r-2.9*r*r,.115,.22,.115,'round');
        }
        put('pool',0,0,-.04,11,1,11,'disc');
        for(const side of [-1,1]){
          plant(7*side,6,1.18);plant(-7*side,-5.8,.89);
          put('wood',4.6*side,4,.38,2.85,.2,.8);
          for(const b of [-1,1])put('steel',4.6*side+b,4,.08,.18,.48,.65);
          fixture(...pos(5.1*side,-3.6),a+(side>0?Math.PI:0),3.8);
        }
      }else if(p.type==='pond'){
        put('grass',0,0,-.29,20,.32,16,'round');
        put('water',0,0,-.12,17,.12,13,'round');
        for(const side of [-1,1]){
          plant(7.1*side,4.6*side,1.26);
          put('concrete',6*side,-4.3*side,.12,2.7,1.1,1.6,'sphere');
          for(let j=0;j<4;j++)put('leaf',side*(3+j*.7),1+Math.sin(j),-.01,.55,.06,.51,'round');
        }
      }else{
        put('grass',0,0,-.27,24,.31,20,'round');
        for(const [u,v,h] of [[-3,0,8],[4,1,6],[0,-4,4.4]]){
          put('hillGreen',u,v,h/2-.18,14,h,11,'cone');
          put('leafLight',u,v,h*.85,4,h*.31,3.15,'cone');
        }
        for(const b of [-1,1]){plant(9*b,-4,.89);plant(-5*b,7,1.21);}
      }
      continue;
    }
    if(p.type==='lamp'){fixture(x,z,a);continue;}
    const plaza=p.type==='plaza',w=plaza?16:12,d=plaza?8:4;
    box('paving',w,.23,d,x,-.325,z,a);
    const tile=(key,u,v,height,width,depth,h)=>{const [px,pz]=pos(u,v);box(key,width,h,depth,px,height,pz,a);};
    for(const v of [-1,1])tile('edge',0,v*(d/2-.11),-.19,w,.2,.05);
    if(!plaza){tile('yellow',0,0,-.19,w,.28,.05);continue;}
    for(const sign of [-1,1]){
      tile('concrete',sign*6,0,.04,2.6,3.35,.52);
      tile('grass',sign*6,0,.33,2.37,3.08,.1);
      const [px,pz]=pos(sign*6,0);
      tree(px,pz,.86);
      fixture(...pos(sign*4.25,-2.8),a-Math.PI/2,3.55);
      tile('wood',sign*3,2.65,.3,2.5,.62,.16);
      for(const b of [-1,1])tile('steel',sign*3+b*.93,2.65,.02,.15,.46,.5);
    }
    tile('yellow',0,0,-.19,.32,d,.05);
    shape('pool',14,1,7.8,x,-.15,z,a,'disc');
  }
  for(const g of stations){
    const c=Math.cos(g.angle),s=Math.sin(g.angle),side=g.side==='right'?-1:1;
    const at=(u,v)=>[g.cx+u*c-v*s,-g.cy-u*s-v*c];
    const span=g.length*.75-1.2,n=Math.max(1,Math.floor(g.length*.75/14));
    for(const sign of g.side==='both'?[-1,1]:[side]){
      for(let i=0;i<n;i++)shape('pool',Math.min(18,span/n*1.35),1,4.9,...lift(at(-span/2+(i+.5)*span/n,sign*4.5),1.042),g.angle,'disc');
      for(const v of [2.12,6.88])box('edge',g.length*.75,.13,.16,...lift(at(0,sign*v),4.22),g.angle);
    }
    const front=(key,u,v,height,w,h,d)=>box(key,w,h,d,...lift(at(u,side*v),height),g.angle);
    front('roof',0,14.1,2.57,9,.22,2.55);
    front('lamp',0,14.75,2.425,6,.08,.18);
    front('paving',0,14.51,-.29,16,.15,3);
    front('yellow',0,14.5,-.19,.32,.05,3);
    front('edge',0,15.34,2.59,9,.11,.11);
    for(const sign of [-1,1]){
      front('steel',sign*4.1,15,.98,.15,3.05,.15);
      front('wood',sign*5,13.16,1.56,.18,4.05,.17);
      front('lamp',sign*4,13.1,1.98,1.85,.85,.07);
      front('lamp',sign*.8,13.1,1.39,1.37,1.53,.07);
      front('steel',sign*.8,13.16,1.65,1.4,.07,.08);
      front('steel',sign*1.58,13.16,1.05,.11,2.7,.07);
      front('steel',sign*4,13.15,2.1,.085,1.22,.07);
    }
    for(const u of [-6.6,6.6])fixture(...at(u,side*14.6),g.angle+(u>0?Math.PI:0),3.55);
    shape('pool',15,1,5.8,...lift(at(0,side*14.48),-.18),g.angle,'disc');
  }
  function lift([x,z],h){return [x,h,z];}
  if(!kit||!town.rails.length)return;
  if(outer){
    // Draw rails at the running surface, with both station tracks unobstructed.
    for(let d=0;d<outer.length;d+=.8){
      const [x,y,a]=sampleRoute(outer,d);
      box('sleeper',.21,.12,2.35,x,-.19,-y,a);
    }
    for(const part of outer.parts){
      const n=Math.ceil(part.r.length/2);
      for(let j=0;j<n;j++){
        const [u,v]=sampleItem(part.it,part.r,j/n),[w,t]=sampleItem(part.it,part.r,(j+1)/n);
        const a=Math.atan2(t-v,w-u),len=Math.hypot(w-u,t-v),x=(w+u)/2,z=-(v+t)/2;
        box('ballast',len+.045,.16,3.4,x,-.29,z,a);
        for(const s of [-1,1])box('rail',len+.06,.13,.065,x+Math.sin(a)*.5685*s,-.015,z+Math.cos(a)*.5685*s,a);
        box('steel',len+.015,.04,.04,x,6.12,z,a);
      }
      const [x,y,a]=sampleItem(part.it,part.r,.5),s=Math.sin(a),c=Math.cos(a);
      box('steel',.17,7.1,.17,x-5*s,3.09,-y-5*c,a);
      box('steel',.15,.15,10.6,x-5*s,6.58,-y-5*c,a);
      box('dark',.1,.46,.1,x,6.34,-y,a);
    }
  }
  const tracks=[],samples=[];
  for(const it of town.rails){
    const piece=kit.pieces[it.piece];
    if(!piece)continue;
    for(const r of piece.routes){
      const count=Math.ceil(r.length/3);
      for(let i=0;i<=count;i++)samples.push([it.uid,...sampleItem(it,r,i/count)]);
      if(piece.procedural||it.piece==='crossing'||piece.routes.length!==1||r.heightStart>0)continue;
      tracks.push({it,r});
    }
  }
  const poles=[];
  for(const {it,r} of tracks){
    const straight=it.piece.startsWith('straight_'),steps=straight?1:Math.ceil(r.length/3);
    for(let i=0;i<steps;i++){
      const p=sampleItem(it,r,i/steps),q=sampleItem(it,r,(i+1)/steps);
      const dx=q[0]-p[0],dy=q[1]-p[1],a=Math.atan2(dy,dx),len=Math.hypot(dx,dy);
      const x=(p[0]+q[0])/2,z=-(p[1]+q[1])/2;
      box('ballast',len+.018,.14,3.38,x,-.245,z,a);
      box('steel',len+.01,.035,.035,x,6.12,z,a);
    }
    const [x,y,a]=sampleItem(it,r,.5),s=Math.sin(a),c=Math.cos(a);
    if(poles.some(([u,v])=>(u-x)**2+(v-y)**2<17**2))continue;
    const station=stations.find(g=>Math.abs((x-g.cx)*Math.cos(g.angle)+(y-g.cy)*Math.sin(g.angle))<=g.length/2+2&&Math.abs((x-g.cx)*Math.sin(g.angle)-(y-g.cy)*Math.cos(g.angle))<1);
    const offset=station?.side==='both'?7.65:3.25;
    if(outer){
      box('dark',.1,.46,.1,x,6.34,-y,a);
      continue;
    }
    for(const sign of [-1,1]){
      const px=x-sign*s*offset,py=y+sign*c*offset;
      if(stations.some(g=>{const u=(px-g.cx)*Math.cos(g.angle)+(py-g.cy)*Math.sin(g.angle),v=-(px-g.cx)*Math.sin(g.angle)+(py-g.cy)*Math.cos(g.angle);
        return Math.abs(u)<g.length/2+1&&Math.abs(v)<7.4||Math.abs(u)<8.4&&Math.abs(v)<16.4;}))continue;
      if(samples.some(([id,u,v])=>id!==it.uid&&(px-u)**2+(py-v)**2<3.25**2))continue;
      if(town.props.some(p=>(p.pose[0]-px)**2+(p.pose[1]-py)**2<(p.type==='tree'?3:p.type==='lamp'?1.5:11)**2))continue;
      poles.push([x,y]);
      box('concrete',.51,.74,.51,px,-.04,-py,a);
      box('steel',.17,7.1,.17,px,3.09,-py,a);
      box('edge',.26,.18,.26,px,5.84,-py,a);
      box('steel',.15,.16,offset+.45,(x+px)/2,6.58,-(y+py)/2,a);
      box('dark',.1,.46,.1,x,6.34,-y,a);
      break;
    }
  }
}
