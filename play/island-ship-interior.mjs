import * as T from 'three';
import {createDeckWalk, bodyRadius} from './island-deck-walk.mjs?v=deck-walk-1';

export const shipFloorNames = {1:'入口・ショップ',2:'ショッピング',3:'レストラン',4:'オフィス',8:'オフィス'};
const liftX = 7.6, liftZ = -8.6, rise = 5.2;
const loadFloor = {
  3: () => import('./island-ship-restaurant.mjs?v=ship-interior-1'),
  4: () => import('./island-ship-offices.mjs?v=ship-interior-1'),
  8: () => import('./island-ship-offices.mjs?v=ship-interior-1')
};
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const floorY = f => (f - 1) * rise;
const pad = (floor, x, z) => ({x,y:floorY(floor),z});
const stairsAt = (floor,up) => pad(floor,up ? -2.35 : .05,floor===1 ? 3.7 : -6.25);

function decor(scene) {
  const group = new T.Group();
  scene.add(group);
  const geometry = new T.BoxGeometry(), material = new T.MeshLambertMaterial();
  const meshes = [], signs = [], solid = [], walking = [];
  const dummy = new T.Object3D();
  const rows = [];
  function box(x,y,z,w,h,d,color,rotation=0) {
    rows.push([x,y,z,w,h,d,color,rotation]);
  }
  function obstacle(x,y,z,w,h,d,color) {
    box(x,y,z,w,h,d,color);
    solid.push({x,y,z,w,h,d});
  }
  function slab(x,y,z,w,d,color) {
    box(x,y-.14,z,w,.28,d,color);
    walking.push({x,y,z,w,d});
  }
  function sign(str,x,y,z,color='#113b43',background='#fff4da',width=4) {
    const canvas = document.createElement('canvas');
    canvas.width=384; canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=background;ctx.fillRect(0,0,384,96);ctx.fillStyle=color;
    ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(str,192,50,352);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const mesh = new T.Mesh(new T.PlaneGeometry(width,width/4),new T.MeshBasicMaterial({map:texture}));
    mesh.position.set(x,y,z);group.add(mesh);signs.push(mesh);
  }
  function batch(items) {
    const mesh = new T.InstancedMesh(geometry,material,items.length);
    items.forEach(([x,y,z,w,h,d,color,a=0],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,0,0);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(color));
    });
    group.add(mesh);meshes.push(mesh);
    return mesh;
  }
  function finish() { batch(rows); }
  function clear() {
    for (const mesh of meshes.splice(0)) {group.remove(mesh);mesh.dispose();}
    for (const sign of signs.splice(0)) {
      group.remove(sign);sign.material.map.dispose();sign.material.dispose();sign.geometry.dispose();
    }
    rows.length=solid.length=walking.length=0;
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
  return {group,box,obstacle,slab,sign,batch,finish,clear,navigation,
    dispose(){clear();geometry.dispose();material.dispose();group.removeFromParent();}};
}

function shell(d,y,trim,floor) {
  const {box,sign}=d;
  if(floor!==1)box(0,y+4.9,-.25,22,.26,22,'#eee7d8');
  for (const x of [-11,11]) {
    box(x,y+2.36,-.25,.24,4.72,22,'#e2ded0');
    box(x*.985,y+.35,-.25,.14,.7,21.8,trim);
  }
  box(0,y+2.35,10.65,22,4.7,.3,'#d8d9ca');
  for(const x of [-10.7,-7,-3.5,0,3.5,7,10.7]){
    box(x,y+2.4,-11,.18,4.8,.34,'#526a6f');
    box(x,y+.66,-11,.22,1.32,.34,trim);
  }
  const sill=floor===3?.38:.96;
  box(0,y+sill/2,-11,22,sill,.3,'#d3dccd');
  box(0,y+3.95,-11,22,.26,.31,'#526a6f');
  for (const x of [-6,0,6]) for(const z of [-6,1,7]) {
    if(floor!==1)box(x,y+4.71,z,3.2,.09,.32,'#fff4d7');
  }
  box(liftX,y+1.4,liftZ-.53,2.8,2.8,.15,'#374f58');
  for(const x of [liftX-.55,liftX+.55])box(x,y+1.24,liftZ-.42,1.05,2.45,.12,'#8aa5a5');
  sign(floor+'F  エレベーター',liftX,y+3.05,liftZ-.4,'#f9ead3',trim,2.6);
}

function shop(d,y,x,z,title,accent) {
  const {box,obstacle,sign}=d;
  box(x,y+1.85,z-1.15,4.45,3.7,.2,'#d7c2a0');
  box(x,y+2.92,z+.4,4.5,.25,3.1,accent);
  obstacle(x,y+.48,z-.28,4.1,.96,1.22,'#9c6e50');
  box(x,y+1.01,z-.28,4.3,.14,1.36,'#f5e1b2');
  for(let i=0;i<7;i++){
    box(x-1.57+i*.52,y+1.34,z-.35,.28,.47,.32,['#d6ac5c','#e1b987','#889d88','#a06351'][i%4]);
    box(x-1.57+i*.52,y+1.9,z-1.0,.29,.49,.2,['#bf7756','#91a89e','#d7b578'][i%3]);
  }
  sign(title,x,y+2.86,z+1.98,'#fff6df',accent,3.7);
}

function shops(d,trim) {
  const {box,slab,obstacle,sign}=d;
  slab(0,0,-.2,21.6,21.6,'#d5b58c');
  for(const x of [-10,-4,2.6,10])box(x,.002,0,.038,.015,20.8,'#a38c6f');
  for(const x of [-7.65,6.85])slab(x,rise,0,6.4,21.6,'#decbb0');
  for(const z of [-8.7,8.4])slab(-.4,rise,z,12,4.62,'#decbb0');
  // Fill the ring seams so the walking tiles overlap by at least a body diameter.
  slab(0,rise,-8.35,19.5,5.3,'#decbb0');
  slab(0,rise,8.35,19.5,5.3,'#decbb0');
  shell(d,0,trim,1);shell(d,rise,trim,2);
  for(const x of [-4.2,3.75]) {
    box(x,rise+1.07,-.1,.12,.12,11.7,trim);
    for(let z=-5.7;z<=5.8;z+=2.3)box(x,rise+.45,z,.1,.9,.1,trim);
  }
  for(const z of [-5.78,5.78])box(-.2,rise+1.07,z,7.7,.12,.12,trim);
  shop(d,0,-7.4,-2.8,'ベーカリー','#91553d');
  shop(d,0,7.6,-2.2,'船の案内所',trim);
  shop(d,rise,-7.35,-3.2,'本と文具','#4b6c70');
  shop(d,rise,7.2,1,'海の雑貨','#a76745');
  for(const [x,z] of [[-8.5,5.9],[8.5,5.5],[-9.2,-8.2]]) {
    obstacle(x,.33,z,1.6,.66,1.1,'#987358');
    for(let i=-1;i<=1;i++)box(x+i*.36,.95+i*.08,z,.52,.74,.54,'#648866',i*.18);
  }
  sign('ツインビル  1F',0,2.8,-6.4,'#fff6df',trim,4.4);
  sign('2F  ショッピング',-5.9,rise+3.22,-5,'#fff6df',trim,3.2);
  // The handrails and the running treads are separate instanced batches.
  const items=[],angle=Math.atan2(rise,12),length=Math.hypot(rise,12);
  for(const x of [-2.35,.05]){
    box(x,rise/2-.18,-.6,1.2,.44,length,'#41505a',angle);
    for(const s of [-1,1]){
      box(x+s*.68,rise/2+.69,-.6,.14,.94,length,'#78928f',angle);
      box(x+s*.69,rise/2+1.15,-.6,.19,.13,length,'#31484c',angle);
    }
    for(let i=0;i<38;i++)items.push([x,0,0,1.18,.12,.34,'#aab8ad']);
  }
  return d.batch(items);
}

export function createShipInterior({side,setFloorLabel,status}) {
  const scene=new T.Scene();
  scene.background=new T.Color('#a1beca');
  const ambient=new T.HemisphereLight('#edf7ff','#d1aa79',2.1);scene.add(ambient);
  const light=new T.DirectionalLight('#fff0ce',1.6);
  light.position.set(-6,9,-12);scene.add(light);
  const decorSet=decor(scene), exterior=decor(scene), travelSet=decor(scene);
  const trim=side==='west'?'#815b42':'#316873';
  let floor=1,walker,steps,travel=null,loading=false,closed=false,time=0,phase;
  const matrix=new T.Matrix4(),scale=new T.Vector3(1.18,.12,.34),q=new T.Quaternion(),point=new T.Vector3();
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
  function show(next,build,arrival){
    floor=next;decorSet.clear();travelSet.clear();travel=null;steps=null;
    const y=floorY(next);
    if(next<=2)steps=shops(decorSet,trim);
    else {
      decorSet.slab(0,y,-.2,21.6,21.6,'#d3c0aa');
      shell(decorSet,y,trim,next);
      build(decorSet,y,trim,next,side);
    }
    decorSet.finish();outside(y);
    walker=createDeckWalk(decorSet.navigation(next));
    const at=arrival==='escalator'?stairsAt(next,next===2):arrival==='lift'?
      next>=3?pad(next,0,next===3?2.8:4.3):pad(next,liftX,liftZ+2.6):pad(1,.85,8.8);
    walker.start(at);
    const yaw=arrival==='lift'?(next===3?-.14:next<=2?2.23:0):arrival==='entry'?-.27:0;
    walker.teleport(at,yaw);
    setFloorLabel(next);
  }
  show(1,null,'entry');

  async function toFloor(next,kind){
    if(closed||loading||travel||next===floor||!(next in shipFloorNames))return false;
    if(!['lift','escalator'].includes(kind))return false;
    if(kind==='escalator' && (floor>2||next>2))return false;
    loading=true;walker.clearInput();
    if(next>2)status('行き先のフロアを準備しています…');
    try {
      const build=next>2?(await loadFloor[next]()).buildFloor:null;
      if(closed)return false;
      travel={next,kind,build,t:0,duration:kind==='lift'?3.6:6.5};
      if(kind==='lift'){
        travelSet.box(0,-.08,0,2.8,.16,3,'#c5ad92');
        travelSet.box(0,2.8,0,2.8,.14,3,'#fff1c8');
        for(const x of [-1.4,1.4])travelSet.box(x,1.4,0,.14,2.8,3,'#849d9c');
        travelSet.box(0,1.38,1.45,2.8,2.8,.14,'#ad8a67');
        travel.doors=travelSet.batch([[-.6,1.35,-1.43,1.2,2.7,.13,'#719393'],[.6,1.35,-1.43,1.2,2.7,.13,'#719393']]);
        travelSet.sign('海上都市  エレベーター',0,2.3,-1.33,'#fff5dc','#28434c',1.85);
        travelSet.finish();
      }
      status((kind==='lift'?'エレベーター':'エスカレーター')+'で '+next+'階へ');
      return true;
    }catch(error){
      if(!closed)status('フロアを読み込めませんでした。もう一度お試しください。');
      console.error(error);
      return false;
    }finally{loading=false;}
  }
  function tick(dt,lighting){
    if(lighting!==phase){
      phase=lighting;
      scene.background.set(phase==='night'?'#254355':phase==='sunset'?'#d2ac94':'#a1beca');
      light.intensity=phase==='night'?.35:1.6;
      ambient.intensity=phase==='night'?1.55:2.1;
    }
    time+=dt;
    if(steps){
      for(let i=0;i<76;i++){
        const up=i<38, offset=(i%38+(up?1:-1)*time*2+3800)%38/38;
        point.set(up?-2.35:.05,rise*offset+.08,5.4-12*offset);
        matrix.compose(point,q,scale);steps.setMatrixAt(i,matrix);
      }
      steps.instanceMatrix.needsUpdate=true;steps.frustumCulled=false;
    }
    if(travel){
      travel.t+=dt;
      if(travel.doors){
        const open=clamp(1-Math.min(travel.t,travel.duration-travel.t)/.72,0,1);
        for(let i=0;i<2;i++){
          matrix.makeScale(1.2,2.7,.13).setPosition((i===0?-1:1)*(.6+open*.72),1.35,-1.43);
          travel.doors.setMatrixAt(i,matrix);
        }
        travel.doors.instanceMatrix.needsUpdate=true;
      }
      if(travel.t>=travel.duration){
        const {next,build,kind}=travel;show(next,build,kind);
      }
    }else if(!loading)walker.tick(dt);
  }
  function shot(){
    if(!travel)return walker.shot();
    const t=clamp(travel.t/travel.duration,0,1),p=t*t*(3-2*t);
    if(travel.kind==='lift')return {position:[0,1.53,.98],target:[0,1.6,-1],fov:63};
    const up=floor===1,x=up?-2.35:.05,y=1.55+rise*(up?p:1-p),z=5.4-12*(up?p:1-p);
    return {position:[x,y,z],target:[x,y+(up?1:-.9),z+(up?-7:7)],fov:65};
  }
  // A lift ride renders the car alone, avoiding a second floor in GPU memory.
  const liftScene=new T.Scene();liftScene.background=new T.Color('#182f38');
  liftScene.add(new T.HemisphereLight('#fff1d7','#9d876b',2.5));
  liftScene.add(travelSet.group);
  return {get floor(){return floor;},get walker(){return walker;},get moving(){return loading||!!travel;},
    get scene(){return travel?.kind==='lift'?liftScene:scene;},shot,tick,toFloor,
    tap(ray){
      if(loading||travel)return;
      const p=ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-floorY(floor)),new T.Vector3());
      if(p)walker.goTo(p);
    },
    dispose(){closed=true;decorSet.dispose();travelSet.dispose();exterior.dispose();}};
}
