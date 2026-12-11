import * as T from 'three';
import {createDeckWalk, bodyRadius} from './island-deck-walk.mjs?v=deck-walk-1';

export const shipFloorNames = {1:'入口・ショップ',2:'ショッピング',3:'レストラン',4:'オフィス',8:'オフィス'};
const liftX = 7.6, liftZ = -8.6, rise = 5.2;
const liftFront = -6.7, liftSeat = -9.55;
const upX = -2.35, downX = .05, lowZ = 5.95, highZ = -6.22;
const stepZ = 5.34, stepEndZ = -6.48, upperYaw = 1.98, liftExitYaw = 2.64;
const smooth = t => {t=clamp(t,0,1);return t*t*(3-2*t);};
const lerp = (a,b,t) => a+(b-a)*t;
const loadFloor = {
  3: () => import('./island-ship-restaurant.mjs?v=ship-interior-walk-2'),
  4: () => import('./island-ship-offices.mjs?v=ship-interior-walk-2'),
  8: () => import('./island-ship-offices.mjs?v=ship-interior-walk-2')
};
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const floorY = f => (f - 1) * rise;
const pad = (floor, x, z) => ({x,y:floorY(floor),z});
const escalatorAt = floor => floor===1 ? {x:upX,z:lowZ,dir:-1} : {x:downX,z:highZ,dir:1};

function decor(scene) {
  const group = new T.Group();
  scene.add(group);
  const geometry = new T.BoxGeometry(), cylinder=new T.CylinderGeometry(.5,.5,1,20), material = new T.MeshLambertMaterial();
  const lampMaterial=new T.MeshBasicMaterial();
  const glassMaterial=new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false});
  const meshes = [], signs = [], solid = [], walking = [];
  const dummy = new T.Object3D();
  const rows = [], cylinders=[], lights=[], panes=[];
  function box(x,y,z,w,h,d,color,rotation=0) {
    rows.push([x,y,z,w,h,d,color,rotation]);
  }
  function block(x,y,z,w,h,d) { solid.push({x,y,z,w,h,d}); }
  function obstacle(x,y,z,w,h,d,color) {
    box(x,y,z,w,h,d,color);block(x,y,z,w,h,d);
  }
  const round=(...values)=>cylinders.push(values);
  const glow=(...values)=>lights.push(values);
  const glass=(...values)=>panes.push(values);
  function slab(x,y,z,w,d,color) {
    box(x,y-.14,z,w,.28,d,color);
    walking.push({x,y,z,w,d});
  }
  function sign(str,x,y,z,color='#113b43',background='#fff4da',width=4,yaw=0) {
    const canvas = document.createElement('canvas');
    canvas.width=384; canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=background;ctx.fillRect(0,0,384,96);ctx.fillStyle=color;ctx.fillRect(17,19,5,58);
    ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(str,198,50,333);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const mesh = new T.Mesh(new T.PlaneGeometry(width,width/4),new T.MeshBasicMaterial({map:texture}));
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;group.add(mesh);signs.push(mesh);
  }
  function batch(items, surface=material, shape=geometry) {
    const mesh = new T.InstancedMesh(shape,surface,items.length);
    items.forEach(([x,y,z,w,h,d,color,a=0],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,0,0);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(color));
    });
    group.add(mesh);meshes.push(mesh);
    return mesh;
  }
  function finish(){
    if(rows.length)batch(rows);
    if(cylinders.length)batch(cylinders,material,cylinder);
    if(lights.length)batch(lights,lampMaterial);
    if(panes.length)batch(panes,glassMaterial);
  }
  function clear() {
    for (const mesh of meshes.splice(0)) {group.remove(mesh);mesh.dispose();}
    for (const sign of signs.splice(0)) {
      group.remove(sign);sign.material.map.dispose();sign.material.dispose();sign.geometry.dispose();
    }
    rows.length=solid.length=walking.length=cylinders.length=lights.length=panes.length=0;
  }
  function navigation(floor) {
    const y = floorY(floor);
    const tiles = walking.filter(r=>r.y===y);
    const blockers=solid.filter(r=>r.y+r.h/2>y+.22 && r.y-r.h/2<y+1.8);
    const inside = (r,x,z,p) => Math.abs(r.x-x) < r.w/2+p && Math.abs(r.z-z) < r.d/2+p;
    const valid = (x,z) => tiles.some(r=>inside(r,x,z,-bodyRadius)) && !blockers.some(r=>inside(r,x,z,bodyRadius));
    return {valid,floor:()=>y,move(p,dx,dz){
      const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));
      for(let i=0;i<steps;i++){
        if(valid(p.x+dx/steps,p.z))p={...p,x:p.x+dx/steps};
        if(valid(p.x,p.z+dz/steps))p={...p,z:p.z+dz/steps};
      }
      return p;
    }};
  }
  return {group,box,obstacle,block,round,glow,glass,slab,sign,batch,finish,clear,navigation,
    dispose(){clear();geometry.dispose();cylinder.dispose();material.dispose();lampMaterial.dispose();glassMaterial.dispose();group.removeFromParent();}};
}

function liftDoors(d,y,z=liftZ){
  return d.batch([[-.56,1.3,-.03,1.08,2.58,.08,'#759195'],[.56,1.3,-.03,1.08,2.58,.08,'#759195']].map(
    ([x,h,depth,...rest])=>[liftX+x,y+h,z+depth,...rest]));
}
function liftCabin(d,y){
  const {box,glow}=d;
  const center=-9.63;
  box(liftX,y-.06,center,2.48,.12,2.64,'#d8c5ab');
  box(liftX,y+2.66,center,2.49,.13,2.68,'#eae2cf');
  for(const side of [-1,1]){
    const x=liftX+side*1.16;
    box(x,y+1.32,center,.16,2.58,2.65,'#516b6e');
    box(x-side*.083,y+.94,center,.04,.06,2.38,'#e9c897');
    box(x-side*.085,y+1.83,center,.024,1.4,2.2,'#aa8a68');
  }
  box(liftX,y+1.32,-10.97,2.45,2.64,.16,'#426364');
  box(liftX,y+1.74,-10.875,1.66,1.2,.03,'#90aaa3');
  glow(liftX,y+2.58,center,1.9,.025,.32,'#ffebc6');
}
function shell(d,y,trim,floor) {
  const {box,block,glow,glass,sign}=d;
  if(floor!==1)box(0,y+4.9,-.25,22,.26,22,'#ebeadf');
  for (const x of [-11,11]) {
    box(x,y+2.53,-.25,.24,5.06,22,'#e4ded0');
    box(x*.987,y+.42,-.25,.10,.84,21.8,trim);
    for(const z of [-9,-4.6,-.2,4.2,8.6]){
      box(x*.985,y+2.57,z,.15,5.04,.14,'#bfad93');
      glow(x*.976,y+2.61,z,.036,2.23,.048,'#edd6ac');
    }
  }
  box(0,y+2.53,10.65,22,5.06,.3,'#d9d8c9');
  box(0,y+.43,10.48,21.85,.86,.09,trim);
  for(const x of [-10.7,-7,-3.5,0,3.5,7,10.7]){
    box(x,y+2.51,-11,.16,5.03,.31,'#526a6f');
  }
  const sill=floor===3?.36:.56;
  box(0,y+sill/2,-11,22,sill,.3,'#d3dccd');
  box(0,y+3.95,-11,22,.19,.31,'#526a6f');
  glass(0,y+2.11,-11.1,21.4,3.55,.025,'#638b9c');
  if(floor!==1)for (const x of [-6,0,6]) for(const z of [-6,1,7]){
    box(x,y+4.73,z,3.4,.18,.36,'#c4bba8');
    glow(x,y+4.62,z,3.1,.025,.23,'#fff2d5');
  }
  block(liftX,y+1.5,liftZ-.72,2.75,3,1.48);
  liftCabin(d,y);
  // The doorway has an actual opening. Its movable leaves sit in front of the jamb.
  for(const side of [-1,1]){
    box(liftX+side*1.2,y+1.48,liftZ+.03,.18,2.96,.26,'#979a8a');
    glow(liftX+side*1.20,y+1.52,liftZ+.177,.038,2.34,.018,'#e9d4a4');
  }
  box(liftX,y+2.73,liftZ+.05,2.58,.29,.26,trim);
  box(liftX,y+.023,liftZ+.84,2.12,.028,1.33,'#a9a695');
  box(liftX+1.53,y+1.32,liftZ+.12,.23,.42,.075,'#2f494f');
  glow(liftX+1.53,y+1.36,liftZ+.17,.10,.10,.018,'#d9f8ac');
  sign(floor+'F  エレベーター',liftX,y+3.14,liftZ+.13,'#fff0ce',trim,3.05);
  return liftDoors(d,y);
}

function shop(d,y,x,z,title,accent) {
  const {box,obstacle,glow,glass,sign}=d;
  box(x,y+1.85,z-1.15,4.45,3.7,.2,'#d7c2a0');
  box(x,y+2.92,z+.4,4.5,.25,3.1,accent);
  obstacle(x,y+.48,z-.28,4.1,.96,1.22,'#9c6e50');
  box(x,y+1.01,z-.28,4.3,.14,1.36,'#e8d1ae');
  glow(x,y+.89,z+.414,3.9,.035,.032,'#fff0c8');
  for(const dx of [-2.1,2.1])box(x+dx,y+1.98,z+.77,.14,1.87,.18,accent);
  for(const level of [1.48,1.98,2.48]){
    box(x,y+level,z-1.0,4.0,.064,.5,'#b99875');
    glow(x,y+level-.057,z-.77,3.82,.031,.025,'#f7dca7');
  }
  glass(x,y+1.21,z+.36,3.96,.33,.027,'#a9d2d1');
  for(let i=0;i<7;i++){
    box(x-1.57+i*.52,y+1.34,z-.35,.28,.47,.32,['#d6ac5c','#e1b987','#889d88','#a06351'][i%4]);
    box(x-1.57+i*.52,y+1.9,z-1.0,.29,.49,.2,['#bf7756','#91a89e','#d7b578'][i%3]);
  }
  sign(title,x,y+2.86,z+1.98,'#fff6df',accent,3.7);
}

function shops(d,trim) {
  const {box,slab,obstacle,block,glass,glow,sign}=d;
  slab(0,0,-.2,21.6,21.6,'#d9d5c8');
  for(let x=-9;x<=9;x+=1.5)box(x,.003,-.13,.022,.012,20.9,'#b8b2a4');
  for(let z=-9;z<=9;z+=1.5)box(0,.003,z,21,.012,.022,'#b8b2a4');
  box(0,.018,8.8,5.8,.019,2.8,'#949d91');
  for(const x of [-3.05,3.05])box(x,.021,8.8,.041,.026,2.8,'#cfb082');
  for(const x of [-9.8,9.8])box(x,.011,-.2,1.5,.018,20.6,'#c9b49b');
  for(const x of [-7.65,6.85])slab(x,rise,0,6.4,21.6,'#decbb0');
  for(const z of [-8.7,8.4])slab(-.4,rise,z,12,4.62,'#decbb0');
  // Fill the ring seams so the walking tiles overlap by at least a body diameter.
  slab(0,rise,-8.35,19.5,5.3,'#decbb0');
  slab(0,rise,8.35,19.5,5.3,'#decbb0');
  const lifts=[shell(d,0,trim,1),shell(d,rise,trim,2)];
  for(const x of [-4.2,3.75]) {
    box(x,rise+1.07,-.1,.12,.12,11.7,trim);
    glass(x,rise+.49,-.1,.032,.85,11.6,'#8db6b7');
    glow(x,rise-.19,-.1,.09,.085,11.65,'#f4d5a1');
    for(let z=-5.7;z<=5.8;z+=2.3)box(x,rise+.45,z,.1,.9,.1,trim);
  }
  // The upper landing stays open at the two mouths of the escalators.
  for(const z of [-5.78,5.78]){
    for(const [x,w] of [[-3.86,.63],[2.11,3.27]]){
      box(x,rise+1.07,z,w,.12,.12,trim);
      glass(x,rise+.5,z,w,.9,.031,'#8db6b7');
      block(x,rise+.6,z,w,1.2,.09);
    }
  }
  for(const x of [-8.1,8.1])for(const z of [-2.5,3.1]){
    box(x,4.83,z,5.25,.17,.27,'#b7ad98');
    glow(x,4.735,z,4.98,.022,.16,'#fce4ac');
  }
  shop(d,0,-7.4,-2.8,'ベーカリー','#91553d');
  shop(d,0,7.6,-2.2,'船の案内所',trim);
  shop(d,rise,-7.35,-3.2,'本と文具','#4b6c70');
  shop(d,rise,7.2,1,'海の雑貨','#a76745');
  for(const [x,z] of [[-8.5,5.9],[8.5,5.5],[-9.2,-8.2]]) {
    obstacle(x,.33,z,1.6,.66,1.1,'#987358');
    for(let i=-1;i<=1;i++)box(x+i*.36,.95+i*.08,z,.52,.74,.54,'#648866',i*.18);
  }
  sign('船内案内  ·  1F',3.6,2.66,-6.3,'#fff6df',trim,3.8);
  sign('↑  エレベーター',5.19,3.27,2.75,'#fff5d9','#365d61',2.35);
  for(const z of [5.9,2.1,-1.7,-5.5]){
    box(4.25,.023,z,.23,.019,.44,'#598179');
    box(4.25,.024,z-.20,.39,.021,.15,'#598179');
  }
  sign('2F  ショッピング',-5.9,rise+3.01,-5,'#fff6df',trim,3.2);
  sign('売店・文具',-6.3,rise+2.67,-5.21,'#fff6df',trim,2.5,Math.PI);
  sign('↑  2F  商店',upX,2.66,4.84,'#fff7d9','#2d6863',1.98);
  sign('↓  1F  ロビー',downX,rise+2.23,-5.56,'#fff7d9','#8b5339',2,Math.PI);
  for(const f of [1,2]){
    const {x,z,dir}=escalatorAt(f),y=floorY(f),mark=f===1?'#2d6863':'#8b5339';
    box(x,y+.023,z-dir*.43,1.46,.027,1.57,mark);
    for(const dx of [-.52,.52])glow(x+dx,y+.049,z-dir*.2,.056,.025,1.15,'#eddcb1');
    for(const [w,n] of [[.56,0],[.33,.14],[.17,.27]])box(x,y+.044,z-dir*.43+dir*n,w,.018,.12,'#f7e9c5');
  }
  block(downX,1.1,2.91,1.32,2.15,4.36);
  block(upX,1.1,2.14,1.32,2.15,5.6);
  // The handrails and the running treads are separate instanced batches.
  const items=[],span=stepZ-stepEndZ,angle=Math.atan2(rise,span),length=Math.hypot(rise,span);
  for(const x of [upX,downX]){
    box(x,rise/2-.18,-.6,1.2,.44,length,'#41505a',angle);
    for(const s of [-1,1]){
      glass(x+s*.68,rise/2+.69,-.6,.074,.73,length,'#86a9ad',angle);
      box(x+s*.68,rise/2+.34,-.6,.13,.14,length,'#98aaa2',angle);
      box(x+s*.69,rise/2+1.15,-.6,.19,.13,length,'#31484c',angle);
    }
    for(let i=0;i<38;i++)items.push([x,0,0,1.18,.12,.33,i%5?'#a3aba3':'#bdbead']);
  }
  return {steps:d.batch(items),lifts};
}

export function createShipInterior({side,setFloorLabel,status}) {
  const scene=new T.Scene();
  scene.background=new T.Color('#a1beca');
  const ambient=new T.HemisphereLight('#edf7ff','#d1aa79',2.1);scene.add(ambient);
  const light=new T.DirectionalLight('#fff0ce',1.6);
  light.position.set(-6,9,-12);scene.add(light);
  const decorSet=decor(scene), exterior=decor(scene), travelSet=decor(scene);
  const trim=side==='west'?'#815b42':'#316873';
  let floor=1,walker,steps,hallDoors,travel=null,loading=false,closed=false,time=0,phase;
  const liftScene=new T.Scene();
  liftScene.background=new T.Color('#182f38');
  liftScene.add(new T.HemisphereLight('#fff1d7','#a4937f',2.15));
  liftScene.add(travelSet.group);
  const matrix=new T.Matrix4(),scale=new T.Vector3(1.18,.12,.33),q=new T.Quaternion(),point=new T.Vector3();
  function outside(y){
    exterior.clear();
    const sea=Math.min(-12,y-18);
    exterior.box(0,sea-.5,-205,700,1,630,'#6399ae');
    for(let i=0;i<21;i++)exterior.box((i%5-2)*53,sea+.03,-60-i*17,22+i%7*6,.04,.18,'#84b8c4');
    exterior.box(0,-.65,-23,110,1.25,28,'#b9ae9b');
    const x=side==='west'?27:-28;
    exterior.box(x,18,-33,18,38,15,side==='west'?'#6f9196':'#567d89');
    for(let h=3;h<37;h+=3.2)exterior.box(x,h,-25.4,18.2,.23,.26,'#c4d4ce');
    exterior.finish();
  }
  function populate(next,build){
    floor=next;decorSet.clear();steps=null;
    const y=floorY(next);
    if(next<=2){
      const model=shops(decorSet,trim);steps=model.steps;hallDoors=model.lifts[next-1];
    }else {
      decorSet.slab(0,y,-.2,21.6,21.6,'#d4d0c2');
      hallDoors=shell(decorSet,y,trim,next);
      build(decorSet,y,trim,next,side);
    }
    decorSet.finish();outside(y);
  }
  function walkFrom(at,yaw){
    walker=createDeckWalk(decorSet.navigation(floor));
    walker.start(at);
    walker.teleport(at,yaw);
    setFloorLabel(floor);
  }
  populate(1);
  walkFrom(pad(1,.85,8.8),-.27);

  function near(p=walker.position){
    if(!p||travel||loading)return null;
    if(Math.abs(p.x-liftX)<1.45&&p.z>liftZ&&p.z<liftFront+1.10)return 'lift';
    if(floor>2)return null;
    const entry=escalatorAt(floor);
    if(Math.abs(p.x-entry.x)<.87&&Math.abs(p.z-entry.z)<1.42)return 'escalator';
    return null;
  }

  async function toFloor(next,kind,local=false){
    if(closed||loading||travel||next===floor||!Object.hasOwn(shipFloorNames,next))return false;
    if(!['lift','escalator'].includes(kind)||local&&near()!==kind)return false;
    if(kind==='escalator' && (floor>2||next>2))return false;
    loading=true;walker.clearInput();
    if(next>2)status('行き先のフロアを準備しています…');
    try {
      const build=next>2?(await loadFloor[next]()).buildFloor:null;
      if(closed)return false;
      const entry=escalatorAt(floor);
      const at=kind==='lift'?pad(floor,liftX,liftFront):pad(floor,entry.x,entry.z-entry.dir*.36);
      const from=local?walker.shot():null;
      travel={next,kind,build,t:0,origin:floor,at,from};
      if(kind==='lift'){
        travel.exitAt=3.5+Math.min(1.2,Math.abs(next-floor)*.18);
        travel.duration=travel.exitAt+1.15;
        liftCabin(travelSet,at.y);
        travel.cabDoors=liftDoors(travelSet,at.y);
        travelSet.finish();
      }else travel.duration=6.5;
      status((kind==='lift'?'エレベーター':'エスカレーター')+'で '+next+'階へ');
      return true;
    }catch(error){
      if(!closed)status('フロアを読み込めませんでした。もう一度お試しください。');
      console.error(error);
      return false;
    }finally{loading=false;}
  }

  function moveDoors(mesh,y,opening){
    for(let i=0;i<2;i++){
      matrix.makeScale(1.08,2.58,.08).setPosition(liftX+(i===0?-1:1)*(.56+opening*1.10),y+1.3,liftZ-.03);
      mesh.setMatrixAt(i,matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=false;
  }
  function tick(dt,lighting){
    if(lighting!==phase){
      phase=lighting;
      scene.background.set(phase==='night'?'#254355':phase==='sunset'?'#d2ac94':'#a1beca');
      light.intensity=phase==='night'?.38:1.48;
      ambient.intensity=phase==='night'?1.60:2.05;
    }
    time+=dt;
    if(steps){
      for(let i=0;i<76;i++){
        const up=i<38, offset=(i%38+38+((up?1:-1)*time*(38/5.05))%38)%38/38;
        point.set(up?upX:downX,rise*offset+.08,lerp(stepZ,stepEndZ,offset));
        matrix.compose(point,q,scale);steps.setMatrixAt(i,matrix);
      }
      steps.instanceMatrix.needsUpdate=true;steps.frustumCulled=false;
    }
    if(travel){
      const ride=travel;
      ride.t=Math.min(ride.duration,ride.t+dt);
      if(ride.kind==='lift'){
        if(ride.t<1.35)moveDoors(hallDoors,ride.at.y,smooth(ride.t/.55));
        else if(ride.t<ride.exitAt){
          const open=1-smooth((ride.t-1.35)/.55)+smooth((ride.t-ride.exitAt+.55)/.55);
          moveDoors(ride.cabDoors,ride.at.y,open);
        }else{
          if(floor!==ride.next)populate(ride.next,ride.build);
          moveDoors(hallDoors,floorY(floor),1-smooth((ride.t-ride.exitAt-.76)/.39));
        }
      }
      if(ride.t>=ride.duration){
        travel=null;travelSet.clear();
        if(ride.kind==='lift')walkFrom(pad(floor,liftX,liftFront),liftExitYaw);
        else{
          populate(ride.next,ride.build);
          const up=ride.origin===1;
          walkFrom(pad(floor,up?upX:downX,up?-7.42:6.82),up?upperYaw:Math.PI);
        }
      }
    }else if(!loading){
      const before=walker.position;
      walker.tick(dt);
      if(floor<=2){
        const p=walker.position,entry=escalatorAt(floor);
        if(Math.abs(p.x-entry.x)<.65&&(before.z-entry.z)*entry.dir<0&&(p.z-entry.z)*entry.dir>=0){
          void toFloor(3-floor,'escalator',true);
        }
      }
    }
  }
  function facingShot(x,y,z,yaw,pitch=0,fov=69){
    return {position:[x,y,z],target:[x-Math.sin(yaw)*12,y+Math.tan(pitch)*12,z-Math.cos(yaw)*12],fov};
  }
  function approachShot(ride,x,y,z,yaw,pitch,portion){
    const from=ride.from;
    if(!from)return facingShot(x,y,z,yaw,pitch);
    const [a,b,c]=from.position,[u,v,w]=from.target;
    const initial=Math.atan2(a-u,c-w),tilt=Math.atan2(v-b,Math.hypot(u-a,w-c));
    const angle=initial+Math.atan2(Math.sin(yaw-initial),Math.cos(yaw-initial))*portion;
    return facingShot(lerp(a,x,portion),lerp(b,y,portion),lerp(c,z,portion),angle,lerp(tilt,pitch,portion));
  }
  function shot(){
    if(!travel)return walker.shot();
    const ride=travel;
    if(ride.kind==='lift'){
      if(ride.t<1.35){
        const p=smooth(ride.t/1.35);
        return approachShot(ride,liftX,ride.at.y+1.55,liftSeat,0,0,p);
      }
      if(ride.t<ride.exitAt){
        const turn=smooth((ride.t-1.92)/1.26);
        return facingShot(liftX,ride.at.y+1.55,liftSeat,Math.PI*turn,0,69);
      }
      const exit=ride.t-ride.exitAt;
      return facingShot(liftX,floorY(ride.next)+1.55,lerp(liftSeat,liftFront,smooth(exit/1.02)),
        lerp(Math.PI,liftExitYaw,smooth((exit-.62)/.53)));
    }
    const up=ride.origin===1,x=up?upX:downX,ground=ride.at.y+1.55;
    if(ride.t<.75)return approachShot(ride,x,ground,up?stepZ:stepEndZ,up?0:Math.PI,0,smooth(ride.t/.75));
    const p=clamp((ride.t-.75)/5.05,0,1),level=up?p:1-p;
    const out=smooth((ride.t-5.8)/.7);
    return facingShot(x,1.55+rise*level,lerp(stepZ,stepEndZ,level)+out*(up?-.94:1.48),up?upperYaw*out:Math.PI,
      (up?.11:-.12)*Math.sin(p*Math.PI));
  }
  return {get floor(){return floor;},get walker(){return walker;},get moving(){return loading||!!travel;},
    get scene(){return travel?.kind==='lift'&&travel.t>=1.35&&travel.t<travel.exitAt?liftScene:scene;},
    near,shot,tick,toFloor,
    tap(ray){
      if(loading||travel)return;
      const y=floorY(floor);
      const door=ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-liftZ),new T.Vector3());
      if(door&&Math.abs(door.x-liftX)<1.18&&door.y>=y&&door.y<y+2.65){
        if(near()==='lift')return 'lift';
        walker.goTo(pad(floor,liftX,liftFront));return;
      }
      const p=ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),new T.Vector3());
      if(!p)return;
      if(floor<=2){
        const entry=escalatorAt(floor);
        if(Math.abs(p.x-entry.x)<.64&&(p.z-entry.z)*entry.dir>=0&&Math.abs(p.z-entry.z)<3){
          walker.goTo(pad(floor,entry.x,entry.z+entry.dir*.20));return;
        }
      }
      walker.goTo(p);
    },
    dispose(){closed=true;decorSet.dispose();travelSet.dispose();exterior.dispose();}};
}
