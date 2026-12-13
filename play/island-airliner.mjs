import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';

// X is noseward and +Z is the starboard side. Each station is
// [longitudinal position, center height, horizontal radius, vertical radius].
const stations=[
  [-16,3.83,.05,.08],[-15,3.72,.39,.4],[-12.8,3.48,1.08,.98],
  [-10,3.24,1.55,1.52],[-7,3.16,1.72,1.7],[7.8,3.16,1.72,1.7],
  [10.2,3.14,1.65,1.64],[12.2,3.02,1.46,1.43],[13.5,2.87,1.18,1.03],
  [14.8,2.65,.82,.63],[15.65,2.6,.37,.32],[15.9,2.59,.025,.035]
];
function fuselage(){
  const positions=[],uv=[],indices=[],steps=48;
  for(const [x,y,w,h] of stations){
    for(let j=0;j<=steps;j++){
      const a=(j/steps-.25)*2*Math.PI;
      positions.push(x,y+h*Math.sin(a),w*Math.cos(a));
      uv.push((x+16)/31.9,j/steps);
    }
  }
  for(let i=0;i<stations.length-1;i++)for(let j=0;j<steps;j++){
    const k=i*(steps+1)+j,l=k+steps+1;
    indices.push(k,l,k+1,k+1,l,l+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  return g;
}
function islandLivery(){
  const c=document.createElement('canvas');c.width=2048;c.height=768;
  const ctx=c.getContext('2d'),w=c.width,h=c.height;
  ctx.fillStyle='#f5f5ec';ctx.fillRect(0,0,w,h);
  for(const side of [1,-1]){
    ctx.save();
    if(side===-1){ctx.translate(0,h);ctx.scale(1,-1);}
    const belt=new Path2D();
    belt.moveTo(0,449);belt.bezierCurveTo(330,480,485,599,900,603);
    belt.bezierCurveTo(1370,612,1730,604,2048,584);
    belt.lineTo(w,h);belt.lineTo(0,h);belt.closePath();
    ctx.fillStyle='#146575';ctx.fill(belt);
    ctx.strokeStyle='#d9ad69';ctx.lineWidth=5;ctx.stroke(belt);
    const ribbon=new Path2D();
    ribbon.moveTo(0,446);ribbon.bezierCurveTo(256,517,349,582,900,579);
    ribbon.bezierCurveTo(1340,584,1740,576,2000,574);
    ribbon.bezierCurveTo(1600,595,1230,601,900,595);
    ribbon.bezierCurveTo(368,592,231,523,0,446);
    ctx.fillStyle='#3ca7ad';ctx.fill(ribbon);
    const reflection=ctx.createLinearGradient(0,530,0,564);
    reflection?.addColorStop(0,'#98d0d6');reflection?.addColorStop(.42,'#316071');reflection?.addColorStop(1,'#182f42');
    ctx.fillStyle='#204852';
    for(let x=420;x<=1600;x+=46){
      if(x<470||x>1540)continue;
      ctx.fillStyle='#859698';ctx.beginPath();ctx.roundRect(x-2,532,26,34,10);ctx.fill();
      ctx.fillStyle=reflection||'#265563';ctx.beginPath();ctx.roundRect(x,534,22,30,8);ctx.fill();
      ctx.fillStyle='#85aeb7';ctx.fillRect(x+4,538,13,3);ctx.fillStyle='#204852';
    }
    for(const x of [394,1620]){
      ctx.lineWidth=2;ctx.strokeStyle='#879c9d';ctx.beginPath();ctx.roundRect(x,524,39,74,7);ctx.stroke();
      ctx.fillStyle='#254956';ctx.beginPath();ctx.roundRect(x+12,535,16,18,4);ctx.fill();
      ctx.fillStyle='#ce9754';ctx.fillRect(x+27,564,8,3);
    }
    // Wrap the windscreen up and around the narrowing nose.
    for(const pane of [[[1734,531],[1740,493],[1771,480],[1777,520]],[[1784,518],[1778,478],[1835,459],[1855,494]],[[1862,491],[1841,456],[1880,419],[1904,459]]]){
      const glass=ctx.createLinearGradient(0,pane[2][1],0,pane[0][1]);
      glass?.addColorStop(0,'#8cc3ca');glass?.addColorStop(.5,'#355769');glass?.addColorStop(.55,'#1c3e4e');glass?.addColorStop(1,'#0f2530');
      ctx.fillStyle=glass||'#1c3e4e';ctx.beginPath();pane.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    }
    ctx.fillStyle='#248690';ctx.beginPath();ctx.moveTo(1204,485);ctx.lineTo(1315,510);ctx.lineTo(1242,515);ctx.closePath();ctx.fill();
    ctx.fillStyle='#d8a354';ctx.beginPath();ctx.moveTo(1204,485);ctx.lineTo(1268,513);ctx.lineTo(1242,515);ctx.closePath();ctx.fill();
    ctx.save();ctx.translate(1460,514);if(side===-1)ctx.scale(-1,-1);
    ctx.font='bold 31px sans-serif';ctx.textAlign='center';ctx.fillStyle='#15515e';ctx.fillText('MIRAI ISLAND',0,0);
    ctx.restore();ctx.restore();
  }
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
// Batch all rigid details, keeping just the turbines and landing gear movable.
function batch(){
  const parts=[];
  return {
    add(geometry,tint,x=0,y=0,z=0){
      let g=geometry;
      if(g.index){g=geometry.toNonIndexed();geometry.dispose();}
      g.deleteAttribute('uv');g.translate(x,y,z);
      const color=new T.Color(tint),values=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<values.length;i+=3)color.toArray(values,i);
      g.setAttribute('color',new T.BufferAttribute(values,3));parts.push(g);
    },
    finish(){const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());return g;}
  };
}
function patch(group,a,b,c,d,color){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
  g.computeVertexNormals();group.add(g,color);
}
function revolved(group,profile,tint,x,y,z){
  const g=new T.LatheGeometry(profile.map(([ax,r])=>new T.Vector2(r,ax)),40);
  g.rotateZ(-Math.PI/2);group.add(g,tint,x,y,z);
}
function engine(shell,fan,side){
  const z=side*5.25,y=2.05;
  revolved(shell,[[-2.1,.64],[-1.7,.86],[-.6,.99],[1.35,1.02],[2.04,.97]],'#287583',.55,y,z);
  revolved(shell,[[-1.13,.94],[-.94,.963]],'#e6b668',.55,y,z);
  revolved(shell,[[-.85,.973],[-.78,.979]],'#e8ebe1',.55,y,z);
  revolved(shell,[[2.04,.97],[2.18,.93],[2.19,.84],[2.08,.80]],'#c9d3d7',.55,y,z);
  revolved(shell,[[2.08,.80],[1.65,.76],[1.54,.74]],'#293e48',.55,y,z);
  revolved(shell,[[1.54,.74],[1.54,.01]],'#162c36',.55,y,z);
  revolved(shell,[[-2.13,.64],[-2.25,.56],[-2.24,.4]],'#68777c',.55,y,z);
  revolved(shell,[[-2.38,.08],[-2.21,.39],[-1.96,.45]],'#334854',.55,y,z);
  patch(shell,[1,2.91,z],[-1.85,2.8,z],[-2.3,3.17,z],[.25,3.24,z],'#b0c1c5');
  // Fan geometry is built at the origin and shared by both engines.
  if(side<0)return;
  const vertex=(r,a,x)=>[x,r*Math.cos(a),r*Math.sin(a)];
  for(let n=0;n<22;n++){
    const a=n*Math.PI*2/22;
    patch(fan,vertex(.15,a,0),vertex(.735,a+.24,-.09),vertex(.735,a+.40,-.13),vertex(.15,a+.16,-.02),n%2?'#839297':'#687d85');
  }
  revolved(fan,[[0,.19],[.08,.17],[.22,.06],[.24,.01]],'#bfcacc',0,0,0);
}
const wingSections=[
  [1.22,3.95,-4.8,2.93,.39],[4.5,2.0,-5.23,3.05,.29],
  [7.6,.14,-5.98,3.27,.23],[11.8,-3.25,-7.05,3.62,.15],
  [15.25,-6.6,-8.04,4.17,.08],[15.76,-7.25,-8.12,5.28,.045]
];
// Sample upper and lower skins with a rounded leading edge and a thin trailing edge.
function wingPoint(section,chord,side,top=true){
  const [span,front,rear,height,thickness]=section;
  const arch=Math.sin(Math.PI*Math.sqrt(chord));
  return [front+(rear-front)*chord,height+thickness*arch*(top?1:-.63),span*side];
}
function wing(shell,side){
  const chords=[0,.04,.13,.50,.69,.705,.97,1];
  for(let i=1;i<wingSections.length;i++){
    const a=wingSections[i-1],b=wingSections[i];
    for(let k=1;k<chords.length;k++){
      const u=chords[k-1],v=chords[k];
      for(const top of [true,false]){
        const tint=i===5?(k<=2?'#e9b962':'#217486'):k<=2?'#b6c6cd':k===5?'#8e9ea3':k===6?'#c6d0d1':top?'#e3e8e6':'#b3c4c9';
        patch(shell,wingPoint(a,u,side,top),wingPoint(b,u,side,top),wingPoint(b,v,side,top),wingPoint(a,v,side,top),tint);
      }
    }
    if(i<5){
      // Chordwise joints separate flap and aileron panels on the upper skin.
      const next=b.map((v,k)=>v+(a[k]-v)*.016);
      const above=(section,u)=>{const p=wingPoint(section,u,side);p[1]+=.009;return p;};
      patch(shell,above(b,.705),above(next,.705),above(next,.97),above(b,.97),'#91a0a4');
    }
  }
}
function tail(shell,side){
  const s=side;
  shell.add(new T.SphereGeometry(.114,8,5),s>0?'#21bf92':'#f44a38',-6.73,4.24,15.29*s);
  patch(shell,[-9,3.831,s],[-9.46,3.847,s],[-14.16,4.766,s*6.1],[-13.9,4.758,s*6.1],'#779ca2');
  patch(shell,[-9,3.82,s],[-12.4,3.95,s],[-15.3,4.72,s*6.1],[-13.9,4.74,s*6.1],'#c9d8d9');
  const fin=[[-7.7,4.28,.23*s],[-14.5,4,.19*s],[-15.25,9.38,.06*s],[-13.9,9.5,.06*s]];
  patch(shell,...fin,'#196875');
  patch(shell,[-10.6,6.55,.185*s],[-13.3,5.6,.19*s],[-14.99,7.65,.115*s],[-14.92,8.24,.105*s],'#e8b461');
  patch(shell,[-14.92,8.24,.105*s],[-12.15,7.72,.14*s],[-11.79,7.34,.155*s],[-13.1,7.55,.15*s],'#e6f2ec');
}
function landingGear(){
  const g=batch();
  for(const [x,z,r] of [[9.8,0,.36],[-1.9,1.46,.48],[-1.9,-1.46,.48]]){
    g.add(new T.CylinderGeometry(.12,.10,1.42,10),'#8d9da1',x,r+.67,z);
    for(const s of [-1,1]){
      const wheel=new T.CylinderGeometry(r,r,.23,20);wheel.rotateX(Math.PI/2);
      g.add(wheel,'#283438',x,r,z+s*.2);
      const hub=new T.CylinderGeometry(r*.52,r*.52,.04,16);hub.rotateX(Math.PI/2);
      g.add(hub,'#a1adaf',x,r,z+s*.324);
    }
  }
  return g.finish();
}
export function createAirlinerFactory(resources){
  const body=fuselage(),livery=islandLivery(),shell=batch(),rotor=batch();
  for(const side of [-1,1]){wing(shell,side);tail(shell,side);engine(shell,rotor,side);}
  const fixed=shell.finish(),fan=rotor.finish(),gear=landingGear();
  const painted=new T.MeshStandardMaterial({map:livery,roughness:.42});
  const alloy=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.16,side:T.DoubleSide});
  resources.push(body,livery,fixed,fan,gear,painted,alloy);
  return function createAirliner(){
    const plane=new T.Group(),wheels=new T.Mesh(gear,alloy);
    const fans=[-1,1].map(side=>{
      const mesh=new T.Mesh(fan,alloy);mesh.position.set(2.22,2.05,side*5.25);return mesh;
    });
    plane.add(new T.Mesh(body,painted),new T.Mesh(fixed,alloy),wheels,...fans);
    plane.userData.animate=(time,height)=>{
      const retract=T.MathUtils.smoothstep(height,8,29);
      wheels.visible=retract<1;wheels.position.y=1.6*retract;
      for(const rotor of fans)rotor.rotation.x=time*7;
    };
    return plane;
  };
}
