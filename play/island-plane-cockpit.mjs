import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
// Created only on boarding. X is the nose, Y is up and +Z is the right (starboard) side,
// the same frame as island-airliner.mjs. The cockpit is laid out around the left seat's eye.
export const COCKPIT_EYE=Object.freeze([12.25,3.70,-.40]);
// The passenger looks out of a cabin window from a little inside the wall.
export const CABIN_EYE=Object.freeze([6.10,3.60,1.12]);
const CABIN_WALL=1.62;

function screens(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
  const g=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const text=(s,x,y,size,color,align='center')=>{g.fillStyle=color;g.font='600 '+size+'px system-ui,sans-serif';g.textAlign=align;g.fillText(s,x,y);};
  const line=(x,y,u,v,color,w)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();};
  function attitude(x0,bank,pitch,speed,altitude){
    g.fillStyle='#0b1418';g.fillRect(x0,0,256,256);
    g.save();g.beginPath();g.rect(x0+46,30,164,196);g.clip();
    g.translate(x0+128,128);g.rotate(-bank);g.translate(0,pitch*260);
    g.fillStyle='#3f86b8';g.fillRect(-200,-400,400,400);g.fillStyle='#8a5a32';g.fillRect(-200,0,400,400);
    line(-200,0,200,0,'#ffffff',3);
    for(let i=-3;i<=3;i++)if(i){const h=i%2?14:26;line(-h,i*22,h,i*22,'#f1f5f2',2);}
    g.restore();
    line(x0+80,128,x0+112,128,'#ffd23f',6);line(x0+144,128,x0+176,128,'#ffd23f',6);g.fillStyle='#ffd23f';g.fillRect(x0+124,124,8,8);
    g.fillStyle='#1d2b31';g.fillRect(x0+4,30,40,196);g.fillRect(x0+212,30,40,196);
    text(String(speed),x0+24,134,19,'#f4f7ea');text(String(altitude),x0+232,134,18,'#f4f7ea');
    text('KM/H',x0+24,248,12,'#9fc4c8');text('M',x0+232,248,12,'#9fc4c8');
  }
  function compass(x0,heading){
    g.fillStyle='#0b1418';g.fillRect(x0,0,256,256);
    const cx=x0+128,cy=215,r=170;
    g.save();g.beginPath();g.rect(x0,0,256,256);g.clip();
    g.strokeStyle='#e8eee8';g.lineWidth=2;g.beginPath();g.arc(cx,cy,r,Math.PI*1.12,Math.PI*1.88);g.stroke();
    for(let d=0;d<360;d+=10){
      const a=(d-heading)*Math.PI/180-Math.PI/2;if(Math.cos(a+Math.PI/2)<.35)continue;
      const l=d%30?8:16;line(cx+r*Math.cos(a),cy+r*Math.sin(a),cx+(r-l)*Math.cos(a),cy+(r-l)*Math.sin(a),'#e8eee8',2);
      if(d%30===0)text(String(d/10),cx+(r-32)*Math.cos(a),cy+(r-32)*Math.sin(a)+6,17,'#e8eee8');
    }
    g.restore();
    g.fillStyle='#ffd23f';g.beginPath();g.moveTo(cx,cy-18);g.lineTo(cx-9,cy+6);g.lineTo(cx+9,cy+6);g.fill();
    line(cx,cy-r+4,cx,cy-r-14,'#ffd23f',4);
    g.fillStyle='#3fd17a';g.beginPath();g.arc(cx+52,cy-92,6,0,Math.PI*2);g.fill();
    text('HDG '+String(heading).padStart(3,'0'),cx,28,22,'#7ee0e8');
  }
  function engines(x0){
    g.fillStyle='#0b1418';g.fillRect(x0,0,256,256);
    for(const [i,label] of [[0,'1'],[1,'2']]){
      const cx=x0+70+i*116,cy=86;
      g.strokeStyle='#e8eee8';g.lineWidth=3;g.beginPath();g.arc(cx,cy,40,Math.PI*.8,Math.PI*2.05);g.stroke();
      line(cx,cy,cx+36*Math.cos(Math.PI*1.75),cy+36*Math.sin(Math.PI*1.75),'#3fd17a',4);
      text('N1 '+label,cx,cy+60,15,'#9fc4c8');
    }
    g.fillStyle='#17262c';g.fillRect(x0+18,170,220,62);
    text('FUEL  OK',x0+128,198,19,'#3fd17a');text('DOOR CLOSED',x0+128,224,15,'#e8eee8');
  }
  function paint(d){
    attitude(0,d.bank,d.pitch,d.speed,d.altitude);compass(256,d.heading);engines(512);attitude(768,d.bank,d.pitch,d.speed,d.altitude);
    texture.needsUpdate=true;
  }
  paint({bank:0,pitch:0,speed:0,altitude:0,heading:0});
  return {texture,paint};
}

export function createPlaneCockpit(scene){
  const root=new T.Group();root.name='遊覧機の操縦席と窓枠';scene.add(root);
  const parts={cockpit:[],windows:[]};
  // Eye-relative boxes: f = forward, u = up, r = right of the seat's eye.
  function piece(list,geometry,tint){
    const g=geometry.index?geometry.toNonIndexed():geometry;if(g!==geometry)geometry.dispose();
    g.deleteAttribute('uv');
    const c=new T.Color(tint),values=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3)c.toArray(values,i);
    g.setAttribute('color',new T.BufferAttribute(values,3));list.push(g);
  }
  const E=new T.Vector3(...COCKPIT_EYE),at=(f,u,r)=>new T.Vector3(E.x+f,E.y+u,E.z+r);
  function box(list,center,size,tint,rotation=null){
    const g=new T.BoxGeometry(...size);
    if(rotation)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(rotation));
    g.translate(center.x,center.y,center.z);piece(list,g,tint);
  }
  // A square bar between two points.
  function beam(list,a,b,width,depth,tint){
    const g=new T.BoxGeometry(width,a.distanceTo(b),depth),dir=b.clone().sub(a).normalize();
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir));
    const mid=a.clone().add(b).multiplyScalar(.5);g.translate(mid.x,mid.y,mid.z);piece(list,g,tint);
  }
  const C=parts.cockpit,panel='#4f5d64',shield='#252d31',frame='#7e898c',seal='#1d2326',trim='#3b464b';
  // Glare shield and the instrument panel below it, spanning both seats.
  const center=.40;
  box(C,at(.74,-.155,center),[.34,.06,2.10],shield);
  box(C,at(.93,-.175,center),[.06,.07,2.10],'#1b2124');
  box(C,at(.80,-.42,center),[.06,.50,2.10],panel,new T.Euler(0,0,.10));
  box(C,at(.72,-.70,center),[.30,.10,2.10],trim);
  // Center pedestal with two throttle levers between the seats.
  box(C,at(.30,-.62,center),[.62,.18,.34],trim);
  for(const dz of [-.06,.06])beam(C,at(.32,-.53,center+dz),at(.40,-.40,center+dz),.03,.03,'#c9cfcf');
  // The control yoke in front of the left seat.
  beam(C,at(.52,-.80,0),at(.46,-.42,0),.055,.055,'#2f383c');
  box(C,at(.45,-.40,0),[.05,.06,.30],'#262e31');
  for(const side of [-1,1])beam(C,at(.45,-.40,side*.15),at(.45,-.30,side*.17),.045,.05,'#262e31');
  // Windscreen frame: center post on the cockpit center line, side posts, sill and brow.
  const bottom=f=>at(.92,-.13,f),top=f=>at(.66,.43,f);
  for(const r of [center,-.62,center*2+.62]){
    beam(C,bottom(r),top(r),.075,.085,frame);
    beam(C,bottom(r).add(new T.Vector3(-.03,0,0)),top(r).add(new T.Vector3(-.03,0,0)),.10,.045,seal);
  }
  box(C,at(.60,.47,center),[.32,.08,2.30],frame);
  box(C,at(.30,.53,center),[.70,.06,2.30],'#6c777b');
  for(let i=0;i<5;i++)box(C,at(.28,.495,center-.55+i*.27),[.30,.012,.20],'#2c3438');
  // Side walls with the sliding window frames.
  for(const r of [-.86,center*2+.86]){
    box(C,at(.25,-.26,r),[1.40,.07,.10],frame);
    box(C,at(.25,-.55,r),[1.40,.55,.05],panel);
    beam(C,at(.05,-.24,r),at(.02,.47,r),.07,.08,frame);
    beam(C,at(-.55,-.24,r),at(-.58,.47,r),.07,.08,frame);
    box(C,at(-.10,.50,r),[1.30,.06,.09],frame);
    box(C,at(-.70,.10,r),[.20,.90,.06],panel);
  }
  const cockpitGeo=mergeGeometries(parts.cockpit);parts.cockpit.forEach(g=>g.dispose());
  // Cabin window: a cream wall with a rounded opening and a deep rim, on both sides.
  const W=parts.windows,R=[],[cx,cy]=CABIN_EYE,windowW=.50,windowH=.60,radius=.16;
  const opening=()=>{const p=new T.Path(),x=-windowW/2,y=-windowH/2;
    p.moveTo(x+radius,y);p.lineTo(-x-radius,y);p.quadraticCurveTo(-x,y,-x,y+radius);p.lineTo(-x,-y-radius);p.quadraticCurveTo(-x,-y,-x-radius,-y);
    p.lineTo(x+radius,-y);p.quadraticCurveTo(x,-y,x,-y-radius);p.lineTo(x,y+radius);p.quadraticCurveTo(x,y,x+radius,y);return p;};
  for(const side of [-1,1]){
    const wall=new T.Shape();wall.moveTo(-1.8,-1.2);wall.lineTo(1.8,-1.2);wall.lineTo(1.8,1.2);wall.lineTo(-1.8,1.2);wall.closePath();wall.holes.push(opening());
    const place=g=>{g.rotateY(side>0?Math.PI:0);g.translate(cx+.06,cy-.04,side*CABIN_WALL);return g;};
    piece(W,place(new T.ShapeGeometry(wall,12)),'#e6e1d2');
    const rim=new T.Shape();rim.moveTo(-windowW/2-.06,-windowH/2-.06);rim.lineTo(windowW/2+.06,-windowH/2-.06);rim.lineTo(windowW/2+.06,windowH/2+.06);rim.lineTo(-windowW/2-.06,windowH/2+.06);rim.closePath();rim.holes.push(opening());
    const deep=new T.ExtrudeGeometry(rim,{depth:.12,bevelEnabled:false,curveSegments:12});deep.translate(0,0,-.12);
    piece(R,place(deep),'#cfcabb');
    // The blind sits rolled up above the opening.
    const blind=new T.BoxGeometry(windowW*.9,.05,.04);blind.translate(0,windowH/2+.02,.01);piece(R,place(blind),'#b9b3a2');
  }
  const windowGeo=mergeGeometries(parts.windows),rimGeo=mergeGeometries(R);parts.windows.forEach(g=>g.dispose());R.forEach(g=>g.dispose());
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.05,side:T.DoubleSide});
  const cockpit=new T.Mesh(cockpitGeo,material);cockpit.name='遊覧機の操縦席';
  // The cabin wall is always the nearest surface: draw it over the airliner's own inner faces.
  const overlay=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,depthTest:false,depthWrite:false,transparent:true,opacity:1});
  const wall=new T.Mesh(windowGeo,overlay),rim=new T.Mesh(rimGeo,overlay);wall.renderOrder=20;rim.renderOrder=21;
  const windows=new T.Group();windows.add(wall,rim);windows.name='遊覧機の客室窓';
  // Four displays share one canvas: left PFD and ND, center engines, right PFD.
  const display=screens(),screenMat=new T.MeshBasicMaterial({map:display.texture,toneMapped:false});
  const screenParts=[];
  [[-.36,0],[-.06,1],[center+.02,2],[center+.42,3]].forEach(([r,slot])=>{
    const g=new T.PlaneGeometry(.26,.24),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(slot+uv.getX(i))/4);
    g.rotateY(-Math.PI/2);g.rotateZ(.10);const p=at(.752,-.40,r);g.translate(p.x,p.y,p.z);screenParts.push(g);
  });
  const screenGeo=mergeGeometries(screenParts);screenParts.forEach(g=>g.dispose());
  const displays=new T.Mesh(screenGeo,screenMat);displays.name='遊覧機の操縦席・計器';
  const cockpitGroup=new T.Group();cockpitGroup.add(cockpit,displays);
  root.add(cockpitGroup,windows);
  let previous=null;
  return {update(pose,view,seconds=0){
    root.visible=!!pose&&view!=='outside';if(!root.visible){if(!pose)previous=null;return;}
    root.position.set(pose.x,pose.y,pose.z);root.rotation.set(pose.bank,pose.yaw,pose.pitch,'YZX');
    cockpitGroup.visible=view==='front';windows.visible=view==='left'||view==='right';
    if(view!=='front')return;
    const dt=previous?seconds-previous.seconds:0;if(previous&&dt>=0&&dt<.2)return;
    const valid=previous&&dt>0&&dt<2;
    display.paint({bank:pose.bank||0,pitch:pose.pitch||0,altitude:Math.max(0,Math.round(pose.y)),
      speed:valid?Math.round(Math.hypot(pose.x-previous.x,pose.z-previous.z)*3.6/dt):0,
      heading:Math.round((450-pose.yaw*180/Math.PI)%360+360)%360});
    previous={x:pose.x,y:pose.y,z:pose.z,seconds};
  },
  dispose(){scene.remove(root);cockpitGeo.dispose();windowGeo.dispose();rimGeo.dispose();screenGeo.dispose();material.dispose();overlay.dispose();screenMat.dispose();display.texture.dispose();}};
}
