import {finishTrain} from './train-lighting.mjs';
import {routeMotion} from './ride-path.mjs';
// Only requested when a player actually adds one of the routes.
import * as T from 'three';
import {RIDES} from './ride-catalog.mjs';

const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x));
const steel='#50666c',stone='#ccd2cd',roof='#255d64',cream='#f8edd0',yellow='#ebae48';
function scenery(root,disposables){
  const batches=new Map(),dummy=new T.Object3D(),lit=new T.MeshBasicMaterial({color:cream});
  const solid=new T.MeshStandardMaterial({roughness:.78});
  disposables.push(lit,solid);
  let frame;
  function put(x,y,z,w,h,d,color,shape='box',slope=0,yaw=0){
    if(frame){
      const c=Math.cos(frame.a),v=Math.sin(frame.a);
      [x,z]=[frame.x+x*c+z*v,-frame.y-x*v+z*c];yaw+=frame.a;
    }
    if(!batches.has(shape))batches.set(shape,[]);
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,slope,'YXZ');dummy.updateMatrix();
    batches.get(shape).push([dummy.matrix.clone(),new T.Color(color)]);
  }
  function finish(){
    for(const [type,rows] of batches){
      const geo=type==='round'?new T.CylinderGeometry(.5,.5,1,56):type==='leaf'?new T.IcosahedronGeometry(.5,1):new T.BoxGeometry();
      const mesh=new T.InstancedMesh(geo,type==='lamp'?lit:solid,rows.length);
      rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
      mesh.castShadow=type!=='lamp';mesh.receiveShadow=true;root.add(mesh);
      disposables.push(geo,mesh);
    }
  }
  function station(x,y,z,w){
    put(x,y-.32,z,w,.6,3.1,stone);
    put(x,y+.02,z-Math.sign(z)*1.33,w,.04,.22,yellow);
    for(const side of [-1,1])put(x+side*w*.25,y+1.65,z,.2,3.3,.2,steel);
    put(x,y+3.35,z,w*.63,.27,3.5,roof);
    put(x,y+3.16,z,w*.57,.08,.35,cream,'lamp');
    put(x,y+.45,z,2.6,.16,.62,'#ad7950');
    for(const side of [-1,1])put(x+side,y+.21,z,.14,.45,.45,steel);
  }
  return {put,finish,station,at(p){frame=p;}};
}
function shuttle(time,half,seconds){
  const part=seconds+4,t=time%(part*2),dir=t<part?1:-1,u=t%part;
  const x=dir*half*(2*ease((u-4)/seconds)-1);
  return {dir,x,door:clamp(Math.min(u,4-u)*1.5)};
}
async function guideway(ctx,suspended,path){
  const {root,put,station,disposables}=ctx;
  const {createIslandTrain}=await import('./island-train.mjs?v=train-lamps-1');
  const model=createIslandTrain({count:2,cars:[{kind:'cab'},{kind:'cab'}]},suspended);
  const car=model.root,y=8,beam=suspended?y+5.25:y-.26;
  finishTrain(car);root.add(car);disposables.push(model.paint);
  model.cars.forEach((c,i)=>{
    for(const p of Object.values(c.parts)){p.position.x=i?-7.65:7.65;p.rotation.y=i?Math.PI:0;}
  });
  model.cars[0].updateGangway?.();
  // Batch only fixed formations. Custom tracks require independent bogie transforms.
  const solids=new Map(),lamps=new Set(),litBody=new Set();
  car.updateMatrixWorld(true);
  car.traverse(o=>{
    if(!o.isMesh||!o.material.emissive)return;
    const m=o.material,color=m.color.getHexString();
    if(m.name==='TintGlass'||m.userData.stockLamp)lamps.add(m);
    else if(m.map||color==='e5e8dd')litBody.add(m);
    else if(!path&&!o.isInstancedMesh&&o.geometry.type==='BoxGeometry'&&!o.parent.userData.travel){
      if(!solids.has(o.geometry))solids.set(o.geometry,[]);
      solids.get(o.geometry).push(o);
    }
  });
  for(const [geo,items] of solids){
    const surface=new T.MeshStandardMaterial({roughness:.55});
    const batch=new T.InstancedMesh(geo,surface,items.length);
    items.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);batch.setColorAt(i,o.material.color);o.removeFromParent()});
    car.add(batch);disposables.push(surface,batch);
  }
  let previous;

  function pier(x,base=-.5){
    const z=suspended?-3.2:0;
    put(x,(beam+.54+base)/2,z,1,beam+.54-base,1,stone);
    put(x,base+.55,z,2.5,1.1,2.5,steel);
    if(suspended)put(x,beam+.62,-1.55,1,.62,4.6,steel);
    else put(x,beam-1.1,0,2.6,1.2,1.66,steel);
  }
  function platform(x){
    station(x,y+1.05,3.18,34);
    for(const dx of [-13,13])put(x+dx,4,3.3,.8,9,.8,stone);
    put(x,4,5.9,5.9,9,3.2,steel);put(x,4,7.6,4.5,8.4,.32,'#568899');
    for(let i=0;i<4;i++)put(x,1.4+i*2,7.8,4.65,.11,.12,cream);
  }
  const motion=path&&routeMotion(path);
  if(path){
    for(let i=1;i<path.samples.length;i++){
      const p=path.samples[i-1],q=path.samples[i],dx=q.x-p.x,dy=q.y-p.y;
      const len=Math.hypot(dx,dy),yaw=Math.atan2(dy,dx);
      ctx.at({x:(p.x+q.x)/2,y:(p.y+q.y)/2,a:yaw});
      put(0,beam,0,len+.13,suspended?.94:1.12,suspended?1.46:.84,stone);
      put(0,beam+.24,.4,len+.17,.15,.85,steel);
    }
    for(const p of path.supports){ctx.at(p);pier(0,p.base);}
    for(const s of path.stops){ctx.at(path.at(s));platform(0);}
    ctx.at(null);
  }else{
    put(0,beam,0,158,suspended?.94:1.12,suspended?1.46:.84,stone);
    put(0,beam+.24,.4,158,.15,.85,steel);
    for(let x=-72;x<=72;x+=18)pier(x);
    for(const x of [-60,60])platform(x);
  }
  function followTrack(s,dir){
    model.cars.forEach(({parts},i)=>{
      const sign=i?-1:1,center=s+7.65*sign;
      const front=path.at(center+4.7*sign),back=path.at(center-4.7*sign);
      const body=parts.body;
      body.position.set((front.x+back.x)/2,y,-(front.y+back.y)/2);
      body.rotation.y=Math.atan2(front.y-back.y,front.x-back.x);
      for(const [target,p,offset] of [[parts.bogieFront,front,4.7],[parts.bogieBack,back,-4.7]]){
        const a=p.a+(i?Math.PI:0);
        target.rotation.y=a;
        target.position.set(p.x-Math.cos(a)*offset,y,-p.y+Math.sin(a)*offset);
      }
    });
    model.cars[0].updateGangway?.();
    const p=path.at(s),cab=path.at(s+dir*15.9);
    return {x:p.x,y:y+2,z:-p.y,a:p.a,d:40,front:0,cab:{...cab,a:cab.a+(dir<0?Math.PI:0)}};
  }
  return (time,phase)=>{
    const {x,s,dir,door}=motion?motion(time):shuttle(time+10,59,18);
    // Mirror the fixed timetable and the editor's acceleration curve.
    const speed=motion?Math.abs(motion(time+.01).s-motion(time-.01).s)*50:
      59*Math.PI/18*Math.sin(Math.PI*clamp(((time+10)%22-4)/18));
    if(previous!==phase){
      previous=phase;
      for(const m of lamps)m.emissive.set(phase==='night'?'#ffdc95':phase==='sunset'?'#916943':'#000000');
      for(const m of litBody){
        m.emissiveMap=m.map;m.emissive.set(phase==='night'?'#7a7363':'#000000');m.needsUpdate=true;
      }
    }
    model.cars.forEach((c,i)=>{
      for(const leaf of c.doors){
        const {side,half,baseX,travel}=leaf.userData;
        if(side===(i?-1:1))leaf.position.x=baseX+half*travel*door;
      }
    });
    if(path)return {...followTrack(s,dir),speed};
    car.position.set(x,y,0);
    return {x,speed,y:y+2,z:0,a:dir>0?0:Math.PI,d:40,front:15.8};
  };
}
function mountain(ctx,rope){
  const {put,root,disposables}=ctx;
  const start=rope?24:-39,peak=rope?48:36,end=rope?61:46,h=rope?28:37;
  const points=[],colors=[];
  const sections=[[start,0,8],[peak,h,13],[peak+2,h,13],[end,0,11]];
  function line([x,v,w]){
    return [[x,-.52,-18],[x,v*.72-.5,-w],[x,v-.5,-4],[x,v-.5,4],[x,v*.68-.5,w],[x,-.52,18]];
  }
  for(let i=1;i<sections.length;i++){
    const a=line(sections[i-1]),b=line(sections[i]);
    for(let k=0;k<5;k++){
      const col=new T.Color(['#6c8956','#7da364','#83a268','#749150','#567649'][k]);
      for(const v of [a[k],a[k+1],b[k],a[k+1],b[k+1],b[k]]){
        points.push(...v);colors.push(col.r,col.g,col.b);
      }
    }
  }
  const g=new T.BufferGeometry(),m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,m);root.add(mesh);disposables.push(g,m);
  for(const side of [-1,1])for(let i=1;i<=5;i++){
    const x=start+(peak-start)*i/6,y=h*i/6*.89,z=side*7;
    put(x,y+.8,z,.38,4,.38,'#756042');
    put(x,y+3,z,3.8,5,3.8,i%2?'#376753':'#598451','leaf');
  }
}
async function hills(ctx,rope){
  const {put,root,station,disposables}=ctx;
  mountain(ctx,rope);
  const model=rope?await import('./ropeway-renderer.mjs?v=lakeway-1'):await import('./cable-car-renderer.mjs?v=cableway-1');
  const mats=rope?model.ropewayCabinMaterials():model.cableCarMaterials();
  const craft=rope?model.buildRopewayCabin('lake-blue',mats):model.buildCableCar('cable-1',mats);
  root.add(craft.g);disposables.push(...craft.geometries,...Object.values(mats));
  const run=rope?48:30,slope=rope?.30:.50,angle=Math.atan(slope);
  const base=rope?24:19.6;
  const length=(run+7)*2/Math.cos(angle);
  for(const side of [-1,1])put(0,base-.08,side*(rope?.64:.6),length,.13,.13,steel,'box',angle);
  if(!rope){
    put(0,base-.4,0,length,.46,3,'#92968b','box',angle);
    for(let x=-36;x<=36;x+=.88)put(x,base+slope*x-.19,0,.22,.12,2.3,'#705d4b','box',angle);
  }
  for(const sign of [-1,1]){
    const x=sign*run,y=base+slope*x;
    if(rope){
      put(x,y/2,-3.35,.83,y+1.4,.83,stone);put(x,y+.58,-1.5,1,.7,5,steel);
      station(x,y-5.6,2.85,10);
      put(x,y-6.2,0,10,.48,3.2,steel);
      put(x,y-7,3,7,2.1,4,stone);
      if(sign<0)put(x,1.58,3,6,4.18,3.9,steel);
      else{
        for(const dx of [-4,4])for(const z of [-1,3.6])put(x+dx,(y-6.2)/2,z,.86,y-5.8,.86,stone);
        put(x,y-6.5,1.4,10,.6,6.2,steel);
        put(x,y-10,2.9,6.9,4.6,3.8,steel);
        for(let i=0;i<4;i++)put(x,y-9-i*.78,4.86,5.8,.43,.13,cream,'lamp');
      }
    }else{
      // A stepped platform follows the six level bays of the inclined car.
      for(let j=0;j<6;j++){
        const u=(j-2.5)*1.75,level=y+u*.5+.99;
        put(x+u,level-.76,2.7,1.75,1.47,2.7,stone);
        put(x+u,level,1.63,1.75,.052,.22,yellow);
        put(x+u,level+1,3.9,.09,2,.1,steel);
      }
      put(x,y+2,3.9,12,.1,.1,roof,'box',angle);
    }
  }
  if(rope)craft.carriage.rotation.z=angle;
  return (time,phase)=>{
    const {x,dir,door}=shuttle(time+7,run,rope?23:19),y=base+slope*x;
    craft.g.position.set(x,y,0);craft.setDoors(door);craft.setLamps?.(dir,phase!=='day');
    // Use the finished cabin itself. The gondola hangs level and the
    // funicular has a different floor height at each end.
    const eye=rope?-4.10:dir>0?4.083:-.24;
    return {x,y:y+eye-1,z:0,a:dir>0?0:Math.PI,d:rope?15:23,front:rope?1.27:dir>0?3.91:4.13,
      targetY:y+(rope?-4.15:2.2),pitch:rope?dir*.23:dir>0?.41:-.32};
  };
}
async function flight(ctx,heli){
  const {put,root,disposables}=ctx;
  if(heli){
    const {createHelicopter}=await import('./island-helicopter.mjs?v=heli-slide-1');
    const [craft]=createHelicopter(new T.Group(),()=>{},()=>{},disposables).aircraft;
    root.add(craft);
    put(0,-.39,0,28,.36,28,stone,'round');
    put(0,-.19,0,22,.06,22,cream,'round');
    put(0,-.15,0,21,.05,21,roof,'round');
    for(const x of [-2,2])put(x,-.1,0,.8,.05,7,cream);
    put(0,-.1,0,4,.05,1,cream);
    for(let i=0;i<12;i++)put(12*Math.cos(i*tau/12),0,12*Math.sin(i*tau/12),.48,.32,.48,yellow,'lamp');
    return time=>{
      const t=(time+4)%46,a=tau*ease((t-6)/31),x=50*Math.sin(a),z=50*(Math.cos(a)-1);
      const y=50*ease(Math.min(t,43-t)/9)-.08;
      craft.position.set(x,y,z);craft.rotation.set(.13*Math.sin(a/2),a,-.06*Math.sin(a/2),'YXZ');
      craft.children[1].rotation.y=time*25;craft.children[2].rotation.z=time*38;
      return {x,y:y+1.75,z,a,d:24,front:4.1};
    };
  }
  const {createAirlinerFactory}=await import('./island-airliner.mjs');
  const plane=createAirlinerFactory(disposables)();root.add(plane);plane.scale.setScalar(.65);
  put(0,-.4,0,220,.32,22,'#56626c');
  for(const sign of [-1,1]){
    put(0,-.22,sign*10,216,.04,.28,cream);
    for(let x=-104;x<=104;x+=8)put(x,-.10,sign*11,.29,.35,.29,cream,'lamp');
    for(let i=-4;i<=4;i++)put(sign*97,-.21,i*2,8,.04,.95,cream);
  }
  for(let x=-84;x<=84;x+=12)put(x,-.21,0,6,.05,.52,cream);
  put(0,1.7,18,43,4,8,stone);put(0,2.55,13.94,41,1.6,.24,'#426374');
  put(0,3.85,18,45,.4,9,roof);
  for(let x=-20;x<=20;x+=4)put(x,1.7,13.7,.33,4,.4,cream);
  put(-31,4,18,4,9,4,stone);put(-31,10,18,7,3.2,7,'#436475');
  put(-31,11.7,18,7.6,.4,7.6,roof);put(-31,12.4,18,.6,1,.6,'#ff7154','lamp');
  return time=>{
    const l=82,r=72,half=2*l+Math.PI*r,s=(time*21+61)%(2*half),q=s%half;
    const side=s<half?1:-1,b=Math.max(0,(q-2*l)/r),a=b+(side<0?Math.PI:0);
    const x=side*(b?l+r*Math.sin(b):q-l),z=r*(side*Math.cos(b)-1);
    const dist=Math.abs(s-l),u=clamp((Math.min(dist,2*half-dist)-26)/150);
    const y=70*ease(u)-.18,pitch=Math.sin(Math.PI*u)*.34*(s<l||s>half+l?-1:1);
    plane.position.set(x,y,z);plane.rotation.set(.28*Math.sin(b),a,pitch,'YXZ');plane.userData.animate(time,y);
    return {x,y:y+2.3,z,a,d:47,front:9,grade:pitch};
  };
}
// A continuous canal follows the centreline. Rounded pools at the ends give
// even the longest ship enough clearance to turn without touching the shore.
function canal({root,disposables},path){
  const xyz=[],colors=[],index=[],w=path.width;
  const bands=[[0,path.level,'#227d96'],[.73,path.level,'#3896ab'],[.91,path.level,'#71c3bc'],[.95,-.14,'#decda0'],[1,-.55,'#81a270']];
  const tint=bands.map(b=>new T.Color(b[2]));
  function strip(rows){
    let prev;
    for(const [p,a] of rows){
      const start=xyz.length/3;
      bands.forEach(([fraction,height],i)=>{
        xyz.push(p.x+w*fraction*Math.cos(a),height,-p.y-w*fraction*Math.sin(a));
        colors.push(...tint[i].toArray());
        if(i&&prev!=null)index.push(prev+i-1,prev+i,start+i,start+i,start+i-1,prev+i-1);
      });
      prev=start;
    }
  }
  for(const side of [-1,1])strip(path.samples.map(p=>[p,p.a+side*Math.PI/2]));
  if(!path.loop)for(const side of [-1,1]){
    const p=side<0?path.samples[0]:path.samples.at(-1);
    strip(Array.from({length:25},(_,j)=>[p,p.a+side*Math.PI/2-j*Math.PI/24]));
  }
  const g=new T.BufferGeometry(),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide});
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(index);g.computeVertexNormals();root.add(new T.Mesh(g,m));disposables.push(g,m);
}
async function harbor(ctx,large,sea,path){
  const {put,root,disposables}=ctx;
  const [,,w,h]=RIDES[large?'ship':'boat'],level=path?path.level:sea?-1.66:-.24;
  const motion=path&&routeMotion(path);
  if(path){if(!sea)canal(ctx,path);}
  else if(!sea){
    // One continuous surface, with shallow water fading into a narrow sloped shore.
    const pos=[],colors=[],indices=[],n=80;
    for(const [j,[r,y,color]] of [[0,level,'#237891'],[.80,level,'#348fa3'],[.946,level,'#63b9b4'],[.966,level+.09,'#d8c798'],[1,-.55,'#839b68']].entries()){
      const c=new T.Color(color);
      for(let i=0;i<n;i++){
        const a=tau*i/n,d=r*(.98+.012*Math.sin(5*a)+.008*Math.sin(9*a));
        pos.push(w*d*Math.cos(a),y,h*d*Math.sin(a));colors.push(c.r,c.g,c.b);
        const k=j*n+i,l=j*n+(i+1)%n;
        if(j)indices.push(k-n,l,k,k-n,l-n,l);
      }
    }
    const surface=new T.BufferGeometry(),blue=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,side:T.DoubleSide});
    surface.setAttribute('position',new T.Float32BufferAttribute(pos,3));surface.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    surface.setIndex(indices);surface.computeVertexNormals();root.add(new T.Mesh(surface,blue));disposables.push(surface,blue);
    for(const sign of [-1,1])for(let i=0;i<6;i++){
      const a=i*.24+.4;
      put(sign*w*.96*Math.sin(a),0,h*.96*Math.cos(a),2.9,1.6,2.3,i%2?'#aaa898':'#819879','leaf');
    }
  }
  if(path&&!sea){
    const p=path.at(path.length/2);
    ctx.at(p);
    const edge=path.width*.88;
    put(0,level+.54,edge,10,.46,2,'#bd8752');
    for(const x of [-4,4])put(x,level+.35,edge,.58,2,.58,steel);
    ctx.at(null);
  }
  if(!path)put(0,level+.54,h-3,16,.46,5,'#bd8752');
  if(!path)for(const x of [-7,7])for(const z of [h-1,h-5])put(x,level+.35,z,.58,2,.58,steel);
  let craft,city;
  if(large){
    const {createCityShip}=await import('./island-city-ship.mjs?v=night-lod-2');
    city=createCityShip({waterLevel:0});craft=city.root;craft.scale.setScalar(.024);
    // The full ocean wake extends kilometres beyond this harbour.
    for(const o of craft.children)if(o.geometry?.attributes.wakeData)o.visible=false;
    disposables.push(city);
  }else{
    const {createCruiseBoat,cruiseKit}=await import('./lake-cruise-model.mjs?v=cruise-water-4');
    const kit=cruiseKit();craft=createCruiseBoat(kit);disposables.push(kit);
  }
  root.add(craft);
  return (time,phase,close)=>{
    const u=time*(large?.068:.15),rx=large?52:34,rz=large?34:20;
    let x=rx*Math.sin(u),z=rz*Math.cos(u),a=Math.atan2(rz*Math.sin(u),rx*Math.cos(u));
    if(path){
      const {s,rotation}=motion(time),p=path.at(s);
      x=p.x;z=-p.y;a=p.a+rotation;
    }
    craft.position.set(x,level,z);craft.rotation.y=a+(large?0:Math.PI/2);
    city?.update(close?1955:3000,time,phase);
    return {x,y:level+(large?4.9:2.7),z,a,d:large?78:34,front:large?11:6};
  };
}
export async function makeRide(kind,water,path){
  const root=new T.Group(),disposables=[],ctx={root,disposables,...scenery(root,disposables)};
  function dispose(){
    root.removeFromParent();
    for(const d of new Set(disposables))d?.dispose?.();
    root.clear();
  }
  try{
    const step=await (kind==='mono'||kind==='hang'?guideway(ctx,kind==='hang',path):
      kind==='rope'||kind==='cable'?hills(ctx,kind==='rope'):
      kind==='heli'||kind==='plane'?flight(ctx,kind==='heli'):harbor(ctx,kind==='ship',water,path));
    ctx.finish();return {root,step,dispose};
  }catch(e){dispose();throw e;}
}
