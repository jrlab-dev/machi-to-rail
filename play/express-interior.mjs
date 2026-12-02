import * as T from 'three';
import {cabinSeat} from './rider-seating.mjs';
import {riderPortrait} from './hidden-riders.mjs?v=riding-1';

// Interior coordinates are metres from the passenger or driver seat, +X forward.
const cabSections={
  'maglev': [[.85,1.19,-.60],[2.8,1.18,-.52],[6.3,.98,-.70],[9.5,.67,-.95],[12.2,.07,-1.25]],
  'limited-panorama': [[1.22,1.18,-.82],[2.7,1.20,-.82],[3.53,1.15,-1.02],[3.96,1.03,-1.26]],
  'limited-stream': [[.84,1.36,-.65],[2.05,1.32,-.59],[2.75,1.16,-.90],[2.98,1.02,-1.10]],
  'express-long': [[.85,1.35,-.70],[2.1,1.36,-.57],[4.8,1.22,-.69],[8.2,.92,-.96],[10.7,.53,-1.15],[11.8,.08,-1.34]],
  'express-short': [[.82,1.34,-.66],[1.8,1.30,-.48],[3.3,1.17,-.60],[5.1,.88,-.86],[6.1,.50,-1.04],[6.5,.08,-1.20]],
  'express-retro': [[.75,1.40,-.63],[1.6,1.38,-.53],[2.6,1.24,-.61],[3.6,.98,-.83],[4.15,.62,-1.08],[4.50,.08,-1.39]]
};
const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88,emissive:0x17191b});
function builder(){
  const points=[],colors=[],tint=new T.Color();
  function face(vertices,color){
    tint.set(color);
    for(const p of vertices){points.push(...p);colors.push(tint.r,tint.g,tint.b);}
  }
  function quad(a,b,c,d,color){face([a,b,c,a,c,d],color);}
  function box(x,y,z,w,h,d,color){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,u=y+h/2,v=y-h/2;
    quad([a,u,l],[a,u,r],[b,u,r],[b,u,l],color);
    quad([a,v,l],[b,v,l],[b,v,r],[a,v,r],color);
    quad([a,v,r],[b,v,r],[b,u,r],[a,u,r],color);
    quad([b,v,l],[a,v,l],[a,u,l],[b,u,l],color);
    quad([a,v,l],[a,v,r],[a,u,r],[a,u,l],color);
    quad([b,v,r],[b,v,l],[b,u,l],[b,u,r],color);
  }
  function finish(mat=material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();g.computeBoundingSphere();return new T.Mesh(g,mat);
  }
  return {face,quad,box,finish};
}
function saloon(type){
  const {box,quad,face,finish}=builder();
  const cream=type==='steam'?'#b79571':'#e2d9c7',trim='#aca391',rubber='#555953',cloth=({'limited-classic':'#925a4f','limited-stream':'#297578','limited-panorama':'#875447',maglev:'#536183',steam:'#3f655a'})[type]||'#445e76';
  const backColor=type==='steam'?'#805f47':cloth;
  const sideColor=type==='steam'?'#a98158':new T.Color(cloth).lerp(new T.Color('#a9adb4'),.12);
  box(0,1.13,0,13,.15,3.12,'#726f68');box(0,3.27,0,13,.12,3.15,cream);
  for(const s of [-1,1]){
    const z=s*1.51;
    box(0,1.54,z,13,.68,.11,cream);box(0,3.00,z,13,.45,.11,cream);
    box(0,1.85,s*1.46,13,.07,.19,trim);
    box(0,2.98,s*1.29,13,.07,.43,'#bdb4a2');
    box(0,3.08,s*1.09,13,.045,.06,'#fff1c9');
    for(let i=-4;i<=4;i++){
      const x=i*1.45;
      for(const edge of [-1,1]){
        box(x+edge*.60,2.33,z,.058,.91,.10,rubber);
        box(x,2.33+edge*.46,z,1.23,.052,.10,rubber);
        for(const end of [-1,1]){
          const xx=x+edge*.58,yy=2.33+end*.44;
          face([[xx,yy,z],[xx-edge*.088,yy,z],[xx,yy-end*.088,z]],rubber);
        }
      }
      if(i<4)box(x+.725,2.33,z,.235,.96,.085,cream);
      // Wall brackets carry the luggage shelf and the seats share a floor pedestal.
      box(x,3.07,s*1.29,.055,.19,.34,trim);
      if(Math.abs(i)>2)continue;
      box(x-.29,1.34,s*.88,.30,.29,.40,'#666964');
      box(x-.29,1.47,s*.88,.42,.08,.88,'#565b58');
      for(const seatZ of [.64,1.12]){
        const back=x-.57,sz=s*seatZ;
        box(x-.28,1.56,sz,.59,.16,.45,cloth);
        // A raked back with rounded shoulders and a separate tray on its rear.
        const rim=[[-.21,1.57],[.21,1.57],[.22,2.11],[.18,2.23],[.13,2.27],[-.13,2.27],[-.18,2.23],[-.22,2.11]];
        const edge=(i,depth)=>{const [z,y]=rim[i];return [back-(y-1.57)*.16+depth,y,sz+z];};
        for(let k=0;k<rim.length;k++){
          const j=(k+1)%rim.length;
          face([[back+.03,1.94,sz],edge(k,.09),edge(j,.09)],cloth);
          face([[back-.11,1.94,sz],edge(j,-.065),edge(k,-.065)],backColor);
          quad(edge(k,-.065),edge(j,-.065),edge(j,.09),edge(k,.09),sideColor);
        }
        if(type==='steam')continue;
        box(back-.038,2.19,sz,.178,.15,.28,'#e4dfce');
        box(back-.125,1.91,sz,.026,.28,.33,'#6b7883');
        box(back-.146,2.03,sz,.015,.035,.07,'#484e52');
      }
      box(x-.24,1.75,s*.41,.43,.065,.055,'#63676a');
    }
  }
  for(const x of [-6.42,6.42]){
    box(x,2.19,0,.13,2.08,3.12,cream);
    box(x-Math.sign(x)*.08,2.14,0,.05,1.89,.84,'#8d9291');
    box(x-Math.sign(x)*.12,2.43,0,.04,.67,.51,'#56696d');
  }
  return finish();
}
// Local railcars use longitudinal seating. Keep the commuter posts and rails on
// the same axes as the automatic scenic camera's clearance checks.
function localSaloon(type){
  const {box,quad,finish}=builder();
  const tram=type==='tram',suspended=type==='suspended-monorail',island=type==='monorail';
  const wall=tram?'#ddcaad':suspended?'#d6e3e6':island?'#e0e7db':'#e1e5dc';
  const seat=tram?'#8c5844':suspended?'#476e93':island?'#307773':'#547a6c';
  const floor=tram?'#947f69':'#858b87',metal='#a7b2b5';
  box(0,1.08,0,19,.1,2.8,floor);
  box(0,3.35,0,19,.12,2.9,wall);
  for(const side of [-1,1]){
    const z=side*1.43;
    box(0,1.46,z,19,.70,.075,wall);box(0,3.14,z,19,.35,.075,wall);
    box(0,1.82,z,19,.06,.13,'#69716e');
    box(0,3.02,side*.79,17,.055,.055,metal);
    for(const x of [-7.5,-4.5,-1.5,1.5,4.5,7.5])
      box(x,3.17,side*.79,.045,.30,.045,metal);
    // The last window post meets an opaque return at each vestibule.
    for(const x of [-9.25,9.25])box(x,2.39,z,.51,1.20,.08,wall);
    for(let i=-3;i<=3;i++){
      const x=i*3;
      box(x,2.39,z,.12,1.20,.09,wall);
      for(const edge of [-1,1])box(x+edge*.075,2.39,z,.028,1.20,.10,'#555f60');
      if(i===3)continue;
      const center=x+1.5;
      box(center,1.24,side*1.23,2.64,.25,.35,'#666d68');
      box(center,1.45,side*1.14,2.75,.19,.50,seat);
      box(center,1.63,side*1.35,2.75,.37,.13,seat);
      for(const seam of [-.9,-.45,0,.45,.9])
        box(center+seam,1.552,side*1.14,.014,.014,.48,'#798781');
      box(x+.16,1.69,side*1.12,.043,.035,.45,metal);
      if(tram)box(x,2.26,side*.94,.04,1.54,.04,'#e5b357');
      if(i<-2||i>1)continue;
      for(const handle of [x,center]){
        box(handle,2.87,side*.79,.035,.26,.035,'#ded9ca');
        // An open eight-sided handgrip in the plane of the aisle.
        for(let k=0;k<8;k++){
          const vertex=(n,r)=>[handle+r*Math.cos(n*Math.PI/4),2.635+r*Math.sin(n*Math.PI/4),side*.79];
          quad(vertex(k,.108),vertex(k+1,.108),vertex(k+1,.079),vertex(k,.079),'#ede9db');
        }
      }
    }
  }
  for(const end of [-1,1]){
    box(end*9.48,2.21,0,.10,2.20,2.86,wall);
    box(end*9.40,2.17,0,.06,1.88,.77,'#879593');
    box(end*9.35,2.45,0,.03,.63,.53,'#485b5d');
  }
  const mesh=finish();
  if(tram)mesh.scale.set(.62,.92,.78);
  else if(island||suspended)mesh.scale.set(.78,1,1);
  return mesh;
}
function freightCab(){
  const {box,finish}=builder();
  const wall='#879b92',seal='#454f50';
  box(0,1.55,0,2.75,.12,2.78,'#626e69');
  box(0,3.68,0,2.75,.11,2.8,wall);
  for(const side of [-1,1]){
    const z=side*1.38;
    box(0,1.99,z,2.75,.77,.08,wall);
    box(0,3.54,z,2.75,.20,.08,wall);
    for(const sideEnd of [-1,1]){
      box(sideEnd*1.20,2.91,z,.35,1.09,.10,wall);
      box(sideEnd*1.025,2.91,z,.048,1.09,.11,seal);
    }
    for(const y of [2.39,3.42])box(0,y,z,2.15,.055,.12,seal);
  }
  box(-1.34,2.62,0,.10,2.07,2.80,wall);
  box(-1.27,2.52,0,.06,1.76,.65,'#5d706a');
  // The desk is built against the front bulkhead below the windscreen.
  box(1.32,1.92,0,.11,.66,2.80,wall);
  box(1.32,3.52,0,.11,.30,2.80,wall);
  for(const side of [-1,1])box(1.32,2.82,side*1.31,.11,1.16,.18,wall);
  box(1.32,2.82,0,.10,1.16,.095,seal);
  box(1.11,2.16,0,.49,.18,2.66,'#576660');
  return finish();
}
function nose(type){
  const {quad,finish}=builder(),sections=cabSections[type];
  // Crown and shoulders taper independently. The far end belongs to this driving cab.
  const ring=([x,width,top])=>[-1,-.72,-.33,0,.33,.72,1].map(k=>[x,top-.39*k*k,k*width]);
  for(let i=1;i<sections.length;i++){
    const a=ring(sections[i-1]),b=ring(sections[i]);
    for(let k=1;k<a.length;k++)quad(a[k-1],a[k],b[k],b[k-1],['#c0c0c0','#dddddd','#f5f5f5','#ffffff','#eaeaea','#c9c9c9'][k-1]);
  }
  const mesh=finish(material.clone());mesh.name='cab-bonnet';return mesh;
}
export function createExpressInterior(){
  const root=new T.Group(),noses=new Map(),rooms=new Map();
  root.visible=false;
  const passengers=new T.Group();root.add(passengers);
  let occupiedCar=null,occupiedFacing;
  function seatPassengers(car,facing,type){
    if(car===occupiedCar&&facing===occupiedFacing)return;
    occupiedCar=car;occupiedFacing=facing;passengers.clear();
    const rows=Array.from(car?.riderRows||[]).sort((a,b)=>Math.abs(a.row.position.x)-Math.abs(b.row.position.x));
    const nextSeat=new Map();
    for(const {side,cast} of rows){
      // Choose seats of the occupied car only, using the same cast on the
      // inward-facing representation. This also follows the other train on reversals.
      const seatSide=side*facing;
      for(const id of cast){
        const slot=nextSeat.get(seatSide)||0;
        nextSeat.set(seatSide,slot+1);
        const seat=cabinSeat(type,seatSide,slot);
        if(!seat)continue;
        const person=riderPortrait(id,seat);
        person.position.set(seat.x,seat.y,seat.z);person.rotation.y=seat.yaw;
        passengers.add(person);
      }
    }
  }
  function update({type,mode,pose,offset,height,color,cars}){
    const front=mode==='front',active=!!pose&&(front?Object.hasOwn(cabSections,type):mode==='left'||mode==='right');
    root.visible=active;if(!active)return;
    let part;
    if(front){part=noses.get(type);if(!part){part=nose(type);noses.set(type,part);root.add(part);}part.material.color.set(color);}
    else{
      const key=type.startsWith('express-')?'express':type;
      part=rooms.get(key);
      if(!part){
        const local=['original','tram','monorail','suspended-monorail'].includes(type);
        part=type==='freight'?freightCab():local?localSaloon(type):saloon(type);
        rooms.set(key,part);root.add(part);
      }
    }
    for(const child of root.children)child.visible=child===part;
    if(!front&&cars?.length){
      let car=cars[0],nearest=Infinity;
      for(const candidate of cars){
        const pos=candidate.parts.body.position,dx=pos.x-pose[0],dz=pos.z+pose[1],distance=dx*dx+dz*dz;
        if(distance<nearest){nearest=distance;car=candidate;}
      }
      const facing=Math.cos(car.parts.body.rotation.y-pose[2])<0?-1:1;
      seatPassengers(car,facing,type);
      passengers.visible=true;passengers.position.x=offset;
    }
    root.position.set(pose[0],pose[3]||0,-pose[1]);root.rotation.set(0,pose[2],pose[4]||0,'YXZ');
    part.position.set(offset,front?height:0,0);
  }
  return {root,update};
}
