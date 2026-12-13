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
    for(const side of [-1,1]){
      const x=x0+128+side*104;
      for(let i=-5;i<=5;i++){
        const len=i%2?7:13;
        line(x-side*19,128+i*18,x-side*(19-len),128+i*18,'#98c7c6',2);
      }
      g.fillStyle='#02191e';g.fillRect(x-23,110,46,36);
      g.strokeStyle='#8ddaca';g.lineWidth=2;g.strokeRect(x-23,110,46,36);
      text(String(side<0?speed:altitude),x,135,19,'#fff2c0');
    }
    text('MIRAI',x0+128,20,15,'#7ce9c9');
    text('KM/H',x0+24,248,12,'#9fc4c8');text('M',x0+232,248,12,'#9fc4c8');
  }
  function compass(x0,heading){
    g.fillStyle='#0b1418';g.fillRect(x0,0,256,256);
    const cx=x0+128,cy=215,r=170;
    g.save();g.beginPath();g.rect(x0,0,256,256);g.clip();
    for(const r of [54,110]){
      g.strokeStyle='#275455';g.lineWidth=2;g.beginPath();g.arc(cx,cy,r,Math.PI,2*Math.PI);g.stroke();
    }
    line(cx,cy,cx,58,'#488688',2);
    for(let i=0;i<5;i++)line(cx-6,cy-32-i*29,cx+6,cy-32-i*29,'#4e9a9c',2);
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
    const sheen=g.createLinearGradient(0,0,96,256);
    sheen.addColorStop(0,'#abdff528');sheen.addColorStop(.41,'#8ebed70d');sheen.addColorStop(.42,'#c4fff100');
    g.fillStyle=sheen;g.fillRect(0,0,1024,256);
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
  const center=.40,screensAt=[-.14,.14,.457,.765],tilt=new T.Euler(0,0,.10);
  // Recessed instruments, with a single sloped panel shared by the two pilots.
  const panelAt=(u,r,depth=0)=>at(.752-(u+.365)*.10-depth,u,r);
  const trimBox=(u,r,d,w,h,tint,l=.012)=>box(C,panelAt(u,r,d),[l,h,w],tint,tilt);
  for(const r of screensAt){
    trimBox(-.365,r,-.008,.275,.28,'#77898c',.023);
    trimBox(-.365,r,-.003,.266,.269,'#18282c',.011);
    for(const end of [-1,1]){
      trimBox(-.365+end*.128,r,.003,.252,.005,end>0?'#92a6a8':'#354244');
      trimBox(-.365,r+end*.128,.004,.008,.246,'#283337');
    }
    for(let i=0;i<5;i++)trimBox(-.523,r+(i-2)*.043,.001,.033,.022,i===2?'#669c96':'#283437',.019);
  }
  for(const r of [-.48,.986]){
    trimBox(-.36,r,-.006,.164,.278,shield,.026);
    for(let i=0;i<3;i++){
      const y=-.272-i*.084;
      for(const [rad,depth,tint] of [[.035,.012,'#a1aaa5'],[.030,.02,seal]]){
        const geo=new T.CylinderGeometry(rad,rad,.015,16);
        geo.rotateZ(Math.PI/2+.10);geo.translate(...panelAt(y,r,depth).toArray());piece(C,geo,tint);
      }
      trimBox(y,r,.030,.024,.004,'#ffd586');
    }
  }
  box(C,at(.74,-.155,center),[.34,.06,2.10],shield);
  box(C,at(.93,-.175,center),[.06,.07,2.10],'#1b2124');
  box(C,at(.80,-.42,center),[.06,.50,2.10],panel,new T.Euler(0,0,.10));
  box(C,at(.72,-.70,center),[.30,.10,2.10],trim);
  // The eyebrow, rubber trim and the recessed controls sit below the glass.
  box(C,at(.565,-.134,center),[.022,.015,2.11],'#58626a');
  box(C,at(.561,-.147,center),[.017,.006,2.1],'#a8926a');
  for(const r of [-.36,0,.36,.72,1.08]){
    box(C,at(.565,-.166,r),[.021,.045,.351],'#334649');
    box(C,at(.549,-.166,r),[.014,.032,.105],seal);
    for(let i=-2;i<=2;i++)box(C,at(.54,-.166,r+i*.018),[.005,.008,.011],i===1?'#f7b565':'#82d6bd');
    for(const end of [-1,1]){
      const knob=new T.CylinderGeometry(.015,.014,.033,12);
      knob.rotateZ(Math.PI/2);knob.translate(...at(.55,-.161,r+end*.098).toArray());piece(C,knob,'#829497');
      box(C,at(.532,-.159,r+end*.098),[.006,.019,.005],'#f7e1af');
      for(let i=0;i<2;i++)box(C,at(.551,-.166,r+end*(.135+i*.021)),[.015,.023,.016],i?seal:'#b28c58');
    }
  }
  // Center pedestal with two throttle levers between the seats.
  box(C,at(.30,-.62,center),[.62,.18,.34],trim);
  for(const dz of [-.06,.06])beam(C,at(.32,-.53,center+dz),at(.40,-.40,center+dz),.03,.03,'#c9cfcf');
  // The control yoke in front of the left seat.
  beam(C,at(.52,-.80,0),at(.46,-.42,0),.055,.055,'#2f383c');
  box(C,at(.45,-.40,0),[.05,.06,.30],'#262e31');
  for(const side of [-1,1])beam(C,at(.45,-.40,side*.15),at(.45,-.30,side*.17),.045,.05,'#262e31');
  for(const side of [-1,1]){
    box(C,at(.447,-.292,side*.17),[.055,.036,.054],'#354144');
    box(C,at(.424,-.284,side*.17),[.014,.018,.023],side<0?'#de7749':'#a0aba1');
    const r=side<0?-.71:1.51;
    box(C,at(.73,-.413,r),[.29,.47,.242],panel);
  }
  // Windscreen frame: center post on the cockpit center line, side posts, sill and brow.
  const bottom=f=>at(.92,-.13,f),top=f=>at(.66,.43,f);
  for(const r of [center,-.62,center*2+.62]){
    beam(C,bottom(r),top(r),.075,.085,frame);
    beam(C,bottom(r).add(new T.Vector3(-.05,0,.033)),top(r).add(new T.Vector3(-.05,0,.033)),.022,.009,'#a5b9b5');
    for(let i=1;i<6;i++){
      const p=bottom(r).lerp(top(r),i/6);
      box(C,p.add(new T.Vector3(-.087,0,0)),[.014,.009,.009],'#85938e');
    }
    beam(C,bottom(r).add(new T.Vector3(-.03,0,0)),top(r).add(new T.Vector3(-.03,0,0)),.10,.045,seal);
  }
  box(C,at(.60,.47,center),[.32,.08,2.30],frame);
  box(C,at(.595,.434,center),[.33,.015,2.28],seal);
  for(let k=-6;k<=6;k++){
    box(C,at(.526,.419,k*.104),[.176,.021,.096],trim);
    for(const dx of [-.034,0,.034])box(C,at(.495+dx,.404,k*.104),[.019,.012,.047],dx===0?'#89948c':'#283539');
  }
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
  const opening=(d=0,p=new T.Path())=>{
    const x=windowW/2+d,y=windowH/2+d,r=radius+d;
    p.moveTo(x-r,-y);p.quadraticCurveTo(x,-y,x,-y+r);
    p.lineTo(x,y-r);p.quadraticCurveTo(x,y,x-r,y);
    p.lineTo(-x+r,y);p.quadraticCurveTo(-x,y,-x,y-r);
    p.lineTo(-x,-y+r);p.quadraticCurveTo(-x,-y,-x+r,-y);p.closePath();return p;
  };
  for(const side of [-1,1]){
    const wall=new T.Shape();wall.moveTo(-1.8,-1.2);wall.lineTo(1.8,-1.2);wall.lineTo(1.8,1.2);wall.lineTo(-1.8,1.2);wall.closePath();wall.holes.push(opening());
    const place=g=>{g.rotateY(side>0?Math.PI:0);g.translate(cx+.06,cy-.04,side*CABIN_WALL);return g;};
    piece(W,place(new T.ShapeGeometry(wall,10)),'#f4efe3');
    // Far-to-near rings for the overlay. The flared reveal is wider at the seat.
    for(const [d,outer,z,depth,color] of [[0,.009,-.115,.008,'#293c47'],[.009,.028,-.107,.1,'#c4c6bc'],[.028,.046,-.007,.012,'#fff6df'],[.046,.051,.005,.002,'#acb7b2'],[.051,.075,.007,.002,'#eee8d8']]){
      const outline=opening(outer,new T.Shape());outline.holes.push(opening(d));
      const rim=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:8});rim.translate(0,0,z);
      piece(R,place(rim),color);
    }
    for(const [x,y,z,w,h,d,c] of [[0,.299,.01,.308,.045,.012,'#c8bda9'],[0,.306,.018,.12,.022,.014,'#ffefd3'],[0,.301,.026,.081,.006,.003,'#685f54'],[0,-.43,.014,2,.009,.02,'#60959a'],[0,-.46,.019,2,.042,.029,'#ced1c5']]){
      const detail=new T.BoxGeometry(w,h,d);detail.translate(x,y,z);piece(R,place(detail),c);
    }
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
  screensAt.forEach((r,slot)=>{
    const g=new T.PlaneGeometry(.241,.237),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(slot+uv.getX(i))/4);
    g.rotateY(-Math.PI/2);g.rotateZ(.10);const p=panelAt(-.365,r,.004);g.translate(p.x,p.y,p.z);screenParts.push(g);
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
