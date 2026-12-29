import {createSuspendedTrain,linkGangways} from './suspended-train.mjs?v=joint-1';
import {islandCarLength} from './island-route.mjs?v=rail-90';
import * as T from 'three';

// Rings taper the panoramic cab. The low skirts flank the single guide beam.
export function createIslandTrain(formation,suspended=false,other=false,design=null){
  if(suspended)return createSuspendedTrain(formation,other,design);
  const stripe=other?'#b75d32':'#008c8e';
  const root=new T.Group(),resources=[],materials=new Map(),cube=new T.BoxGeometry();
  resources.push(cube);
  function material(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.44,metalness:.18}));
    const m=materials.get(color);if(color==='#193f4b')m.name='TintGlass';
    if(color==='#153d49')m.userData.windscreen=true;
    m.userData.stockLamp=color==='#fff2b0';
    m.userData.decorationSurface=['#e5e8dd',stripe,'#e4a553','#bacdcb'].includes(color);
    return m;
  }
  function block(parent,x,h,z,w,height,d,color){
    const m=new T.Mesh(cube,material(color));m.position.set(x,h,z);m.scale.set(w,height,d);parent.add(m);return m;
  }
  // Reuse one laminated window and a second texture for the raked windshield.
  function pane(key,cab){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=320;
    const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,0,320);
    for(const [y,col] of [[0,'#162f40'],[.45,'#62828e'],[.57,'#8fa5a6'],[1,'#254653']])g.addColorStop(y,col);
    c.fillStyle='#162932';c.fillRect(0,0,512,320);
    c.beginPath();c.roundRect(10,10,492,300,24);c.clip();c.fillStyle=g;c.fillRect(0,0,512,320);
    c.fillStyle='#304c58';
    if(cab){
      c.fillRect(0,254,512,66);c.fillRect(252,0,8,320);
      for(const x of [53,305]){
        c.fillStyle='#0c1820';c.fillRect(x,226,167,10);c.beginPath();c.moveTo(x,302);c.lineTo(x+83,234);
        c.lineWidth=9;c.strokeStyle='#14242a';c.stroke();
      }
    }else{
      c.fillRect(16,213,480,90);
      for(let x=0;x<512;x+=112){
        c.fillStyle='#16303a';c.beginPath();c.roundRect(x+13,142,112,157,16);c.fill();
        c.fillStyle='#43818a';c.beginPath();c.roundRect(x+19,150,99,146,14);c.fill();
        c.fillStyle='#afbdaf';c.fillRect(x+24,153,89,17);
        c.fillStyle='#225867';c.fillRect(x+25,180,84,103);
      }
      c.fillStyle='#bccac1';c.fillRect(15,22,480,8);c.fillRect(339,27,7,271);
      for(let x=26;x<500;x+=77){
        c.fillStyle='#d9d6bd';c.fillRect(x,30,4,32);c.strokeStyle=c.fillStyle;c.lineWidth=5;
        c.beginPath();c.arc(x+2,73,11,0,2*Math.PI);c.stroke();
      }
    }
    c.fillStyle='#e1f8fa38';c.beginPath();c.moveTo(220,0);c.lineTo(330,0);c.lineTo(120,320);c.lineTo(10,320);c.fill();
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;resources.push(map);
    const m=material(key);m.userData.farTint=m.color.clone();m.map=map;m.color.set('#ecfafa');
  }
  pane('#153d49',true);pane('#193f4b',false);
  function batchBlocks(parent){
    const byMaterial=new Map();
    for(const child of [...parent.children])if(child.geometry===cube&&child.material.name!=='TintGlass'){
      const list=byMaterial.get(child.material)||[];list.push(child);byMaterial.set(child.material,list);
    }
    for(const [mat,list]of byMaterial){if(list.length<2)continue;const positions=[],normals=[],uvs=[],indices=[];
      for(const child of list){child.updateMatrix();const geometry=cube.clone().applyMatrix4(child.matrix),offset=positions.length/3;
        positions.push(...geometry.attributes.position.array);normals.push(...geometry.attributes.normal.array);uvs.push(...geometry.attributes.uv.array);// Narrow skirt seams only show on the outside.
        const ix=child.userData.skirtSeam?geometry.index.array.subarray(child.position.z>0?24:30,child.position.z>0?30:36):geometry.index.array;
        indices.push(...Array.from(ix,i=>i+offset));geometry.dispose();parent.remove(child);
      }
      const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new T.Int8BufferAttribute(normals.map(v=>Math.round(v*127)),3,true));geometry.setAttribute('uv',new T.Uint8BufferAttribute(uvs.map(v=>v*255),2,true));geometry.setIndex(indices);resources.push(geometry);parent.add(new T.Mesh(geometry,mat));
    }
    for(const child of parent.children)if(child.isGroup)batchBlocks(child);
  }
  const endX=7.60; // 15.75 m pitch, 0.55 m clear between end walls.
  function shell(body,cab){
    const rings=[[-endX,1.34,1,3.36],[-7.15,1.43,.92,3.47],[5.35,1.43,.92,3.47],cab?[6.78,1.31,.98,3.21]:[7.15,1.43,.92,3.47],cab?[7.63,1.08,1.15,2.38]:[endX,1.34,1,3.36]];
    const points=[],indices=[],g=new T.BufferGeometry();
    for(const [x,w,b,t] of rings)for(const [y,z] of [[b,-w*.82],[b+.27,-w],[t-.31,-w],[t,-w*.77],[t,w*.77],[t-.31,w],[b+.27,w],[b,w*.82]])points.push(x,y,z);
    for(let j=0;j<4;j++)for(let k=0;k<8;k++){if(j===1&&(k===1||k===5))continue;const a=j*8+k,b=j*8+(k+1)%8;indices.push(a,a+8,b,b,a+8,b+8);}
    for(let k=1;k<7;k++)indices.push(0,k,k+1,32,33+k,32+k);
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();resources.push(g);
    const m=new T.Mesh(g,material('#e5e8dd'));m.material.side=T.DoubleSide;body.add(m);
    if(cab){const face=new T.BufferGeometry();
      const rows=[[6.77,3.23,1.00],[7.66,2.39,.86],[7.66,2.07,.89]],v=[];
      for(const [x,y,w] of rows)v.push(x,y,-w,x,y,w);
      face.setAttribute('uv',new T.Float32BufferAttribute([1,1,0,1,1,.23,0,.23,1,0,0,0],2));face.setAttribute('position',new T.Float32BufferAttribute(v,3));face.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);face.computeVertexNormals();resources.push(face);
      const glass=material('#153d49');glass.side=T.DoubleSide;body.add(new T.Mesh(face,glass));
      block(body,7.648,1.962,0,.043,.084,1.91,stripe);
      block(body,7.647,1.538,0,.04,.06,1.92,'#e4a553');
      block(body,7.64,1.348,0,.05,.15,.89,'#34474b');
      for(const side of [-1,1]){
        block(body,7.651,1.78,side*.73,.064,.235,.576,'#34474b');
        block(body,7.65,1.78,side*.73,.08,.136,.447,'#fff2b0');
      }}
  }
  const cars=formation.cars.map((car,i)=>{
    const body=new T.Group(),doors=[];root.add(body);shell(body,car.kind==='cab');
    for(const side of [-1,1]){
      for(const [start,end] of [[-7.15,-5.36],[-3.94,3.81],[5.23,5.35]]){
        block(body,(start+end)/2,2.175,side*1.421,end-start,1.97,.018,'#e5e8dd');
      }
      for(const [start,end] of [[-6.95,-5.36],[-3.94,3.81],[5.23,6.95]]){
        block(body,(start+end)/2,1.63,side*1.436,end-start,.29,.035,stripe);
        block(body,(start+end)/2,1.40,side*1.439,end-start,.085,.04,'#e4a553');
      }
      block(body,-.3,.61,side*.92,13.5,.85,.42,'#34474b');
      for(const x of [-5.24,-3.59,-1.94,-.29,1.36,3.01,4.66])block(body,x,.6,side*1.133,.032,.8,.011,'#789196').userData.skirtSeam=true;
      for(const x of [-6.35,-2.7,-1.32,.05,1.42,2.79,6.04])block(body,x,2.58,side*1.44,1.19,.94,.044,'#193f4b');
      if(car.kind==='cab')for(const x of [-4.65,4.52])block(body,x,2.08,side*.34,1.6,2.14,.025,'#34474b');
      for(const x of [-4.65,4.52])for(const half of [-1,1]){
        const leaf=new T.Group(),baseX=x+half*.36,baseZ=side*1.47;
        leaf.position.set(baseX,0,baseZ);leaf.userData={side,half,baseX,baseZ,travel:.68};body.add(leaf);doors.push(leaf);
        block(leaf,0,2.1,0,.69,2.12,.065,'#bacdcb');block(leaf,0,2.57,side*.047,.50,.89,.04,'#193f4b');block(leaf,0,1.63,side*.047,.68,.26,.04,stripe);
      }
    }
    if(car.kind==='middle'){
      block(body,0,1.005,0,14.35,.12,2.84,'#898f89');
      for(const side of [-1,1]){
        block(body,0,1.49,side*1.08,6.5,.21,.52,'#43606a');
        block(body,0,1.82,side*1.31,6.5,.55,.09,'#547a7b');
      }
    }
    block(body,-1,3.55,0,5,.24,1.3,'#9aa9a8');
    // Recessed ventilation slots and raised rims give the roof unit a readable profile.
    for(const z of[-.61,.61])block(body,-1,3.684,z,4.84,.028,.045,'#d2dcda');
    for(let j=0;j<9;j++)block(body,-3.12+j*.53,3.679,0,.28,.018,1.08,'#596c70');
    for(const side of[-1,1]){
      block(body,-.3,.992,side*1.143,13.35,.055,.034,'#789196');
      for(const x of[-4.65,4.52])block(body,x,3.186,side*1.445,1.45,.055,.045,'#a9b9b7');
    }
    // Panel breaks below the stripe avoid the windows and the sliding door travel.
    for(const side of[-1,1])for(const x of[-2.2,.8,2.7])block(body,x,1.19,side*1.442,.018,.19,.016,'#a0aaa2');
    const parts={body};
    for(const [name,x] of [['bogieFront',4.7],['bogieBack',-4.7]]){
      const group=new T.Group();root.add(group);parts[name]=group;
      for(const side of [-1,1])block(group,x,.20,side*.66,1.15,.68,.30,'#27373a');
    }
    return {parts,doors,doorTargets:[],bogieOffsets:[4.7,-4.7],bogieOffset:4.7,tail:formation.count>1&&i===formation.count-1};
  });
  for(const car of cars)for(const part of Object.values(car.parts))batchBlocks(part);
  linkGangways(cars,resources,endX-.02);
  function apply(d){
    for(const [color,key] of [['#e5e8dd','body'],[stripe,'stripe'],['#e4a553','stripe2'],['#bacdcb','door'],['#9aa9a8','roof']])materials.get(color)?.color.set(d[key]);
  }
  if(design)apply(design);
  return {root,cars,length:islandCarLength,train:'monorail',paint:{apply,dispose(){resources.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}}};
}
