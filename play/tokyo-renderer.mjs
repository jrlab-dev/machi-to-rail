import * as T from 'three';
import {glassHall,plazaCrowns} from './tokyo-landmarks.mjs?v=rail-90';
import {createSurfaceArt} from './tokyo-surface-art.mjs?v=metro-night-1';
import {createSurfaceDetails,platformSlab} from './tokyo-surface-platform.mjs?v=rail-90';
import {createPlatformInteriors} from './tokyo-platform-interior.mjs?v=rail-97';
import {tokyoGround,tokyoCuttings,tokyoTower,tokyoStations,tokyoLength,tokyoTrackSpacing,tokyoInnerDistance,tokyoPose} from './tokyo-route.mjs?v=rail-90';

// Use the same instance batches as the viaduct. The four splayed trusses
// narrow into a continuous shaft just below the first observation deck.
function towerPark(box,beam,tree){
  const {x,y}=tokyoTower,red='#e43816',ivory='#fff5dd',slate='#383f45';
  const angle=.31,c=Math.cos(angle),s=Math.sin(angle);
  const point=(u,v,h)=>[x+c*u-s*v,11+h,-y-s*u-c*v];
  function block(u,v,h,w,d,b,color,kind){
    const [X,Z,Y]=point(u,v,h);
    box(X,-Y,Z,w,d,b,color,angle,0,kind);
  }
  function bar(a,b,r,color=red){beam(point(...a),point(...b),r,r,color,'steel');}
  block(0,0,.05,256,246,.14,'#779654','lawn');
  block(0,0,.14,132,132,.12,'#c2bda7','plaza');
  block(0,0,.19,17,246,.08,'#decfb3','plaza');
  block(0,0,.19,256,17,.08,'#decfb3','plaza');
  for(const side of [-1,1]){
    for(let i=-5;i<=5;i++){
      if(!i)continue;
      for(const [u,v] of [[i*19,side*99],[side*108,i*17]]){
        const [X,,Y]=point(u,v,0);
        const size=2.4+.55*Math.sin(X);
        box(X,-Y,14.4,.68,.68,6.6,'#74553b');tree(X,-Y,18.5,size);
      }
    }
  }
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(const [u,v] of corners){
    block(u*50,v*50,2.3,18,18,4.25,'#a59c90');
    block(u*50,v*50,4.6,16,16,.5,slate);
  }
  block(0,0,8,47,46,15.6,'#e1d7c3');
  block(0,0,13,48,47,4,'#43717e');
  block(0,0,16,51,50,1.3,ivory);
  block(0,0,74,6,6,116,'#bd3624','steel');
  // [height, half span, width of each corner leg]
  const levels=[[4,56,13],[20,48,12],[36,41,11],[52,35,10],[68,30,9],[84,26,8],[100,23,7],[116,20,6],[132,18,5],[147,15,4],[161,13,3],[175,11,2],[189,9,2],[203,7,2],[217,6,2],[231,5,2],[245,4,2]];
  for(let face=0;face<4;face++){
    const [u,v]=corners[face],[U,V]=corners[(face+1)%4];
    const edge=([h,r],t)=>[r*(u+(U-u)*t),r*(v+(V-v)*t),h];
    for(let i=0;i<levels.length-1;i++){
      const a=levels[i],b=levels[i+1],w=i<8?1.08:.75;
      const color=i>=12&&i<14?ivory:red;
      bar(edge(a,0),edge(b,0),2.1*w,color);
      if(i<4){
        for(const sign of [0,1]){
          const t=a[2]/(2*a[1]),p=b[2]/(2*b[1]);
          const l=edge(a,sign?t:1-t),m=edge(b,sign?p:1-p);
          bar(l,m,1.35,color);
          bar(l,edge(b,1-sign),.91,color);
          bar(m,edge(a,1-sign),.91,color);
          bar(l,edge(a,1-sign),.94,color);
        }
      }else{
        bar(edge(a,0),edge(a,1),w,color);
        bar(edge(a,0),edge(b,1),w*.82,color);
        bar(edge(a,1),edge(b,0),w*.82,color);
      }
    }
    // Curved lower arch and its vertical hangers.
    const arc=t=>{
      const q=(2*t-1)**2,r=30+11*q;
      return edge([64-27*q,r],.5+(t-.5)*(1-11/r));
    };
    for(let i=0;i<12;i++){
      bar(arc(i/12),arc((i+1)/12),1.68);
      bar(arc(i/12),edge(levels[4],i/12),.86);
    }
  }
  for(const [h,w] of [[134,48],[226,23]]){
    block(0,0,h-6,w-5,w-5,5,red,'steel');
    block(0,0,h,w,w,11,ivory);
    for(const z of [-2,2])block(0,0,h+z,w+.6,w+.6,2.9,'#345969');
    for(const z of [-5,0,5])block(0,0,h+z,w+1,w+1,.66,'#ffcd73','lamp');
    for(const sign of [-1,1]){
      for(let j=-3;j<=3;j++){
        block(sign*(w/2+.4),j*w/8,h,.6,.55,10,ivory);
        block(j*w/8,sign*(w/2+.4),h,.55,.6,10,ivory);
      }
    }
    for(const [u,v] of corners){
      block(u*w/2,v*w/2,h+6,1.2,1.2,1.5,'#ff3822','lamp');
    }
    block(0,0,h+6,w+2,w+2,1.4,red,'steel');
  }
  for(let i=0;i<7;i++){
    const w=6-i*.78;
    block(0,0,249+i*8,w,w,8.2,i%2?ivory:red,'steel');
    if(i<4)block(0,0,245+i*8,w+3,w+3,1.2,red,'steel');
  }
  block(0,0,302,2,2,2.6,'#ff2211','lamp');
}

function facadeTexture(){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
  const g=canvas.getContext('2d');g.fillStyle='#b8c1c0';g.fillRect(0,0,256,512);
  for(let row=0;row<32;row++)for(let col=0;col<16;col++){
    const tone=(col*17+row*13+Math.floor(row/5)*7)%13;
    g.fillStyle=tone<3?'#bacdd1':tone>9?'#718a98':'#8da7b3';
    g.fillRect(col*16+1,row*16+1,14,11);
    g.fillStyle='#d3dcda';g.fillRect(col*16,row*16+13,16,2);
  }
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
}
// One lining segment seen broadside through a passenger window (about 6 m square).
function tunnelLining(lit){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const g=canvas.getContext('2d'),base=g.createLinearGradient(0,0,0,256);
  base.addColorStop(0,'#41474a');base.addColorStop(.45,'#656a69');base.addColorStop(1,'#343e40');
  g.fillStyle=base;g.fillRect(0,0,256,256);
  let seed=842;
  for(let i=0;i<2800;i++){
    seed=(1664525*seed+1013904223)>>>0;g.fillStyle=i%2?'#b8bab31d':'#18242826';
    g.fillRect(seed%256,(seed>>>12)%256,1+(seed>>>24)%3,2);
  }
  if(lit){
    const glow=g.createRadialGradient(128,147,5,128,147,130);
    glow.addColorStop(0,'#fff1cbce');glow.addColorStop(.34,'#efdbac80');glow.addColorStop(1,'#eed8a100');
    g.fillStyle=glow;g.fillRect(0,0,256,256);
  }
  for(const x of [1,128,254]){
    g.fillStyle='#2c373c88';g.fillRect(x,0,2,256);
    for(const y of [58,105,205]){g.fillStyle='#404947';g.fillRect(x<128?x+4:x-6,y,3,3);}
  }
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
}
function signTexture(station){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=176;
  const g=canvas.getContext('2d');g.fillStyle='#f3f2e9';g.fillRect(0,0,768,176);
  g.fillStyle='#057e7c';g.fillRect(0,130,768,22);g.fillStyle='#1b3437';
  g.font='bold 83px system-ui';g.textAlign='center';g.fillText(station,384,102);
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
}
export function createTokyoRenderer(loader,onError){
  const root=new T.Group(),surface=new T.Group(),sections=[];
  root.add(surface);
  const cube=new T.BoxGeometry(),dummy=new T.Object3D(),materials=new Map(),textures=[];
  const facade=facadeTexture();textures.push(facade);
  for(const lit of [false,true]){
    const image=tunnelLining(lit);textures.push(image);
    materials.set((lit?'lit-wall':'wall')+'/#ffffff',new T.MeshBasicMaterial({map:image}));
  }
  const batches=new Map(),instanceTints=new Map();
  let group=root,disposed=false,landmark=null;
  function material(color,kind='plain'){
    if(materials.has(kind))return materials.get(kind);
    if(kind==='plain'||kind==='lawn'||kind==='plaza'||kind==='steel'||kind==='lamp'){
      const m=kind==='lamp'?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.83});
      materials.set(kind,m);instanceTints.set(m,[]);return m;
    }
    const key=kind+'/'+color;
    if(!materials.has(key)){
      const art=createSurfaceArt(kind,textures);
      const m=art|| (kind==='lamp'?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.83,map:kind==='windows'?facade:null}));
      if(art){materials.set(kind,m);instanceTints.set(m,[]);}
      else materials.set(key,m);
      return m;
    }
    return materials.get(key);
  }
  function box(x,y,z,length,width,height,color,angle=0,pitch=0,kind='plain',roll=0){
    const m=material(color,kind);
    if(!batches.has(m))batches.set(m,[]);
    dummy.position.set(x,z,-y);dummy.rotation.set(roll,angle,pitch,'YXZ');dummy.scale.set(length,height,width);dummy.updateMatrix();
    batches.get(m).push(dummy.matrix.clone());
    instanceTints.get(m)?.push(color);
  }
  function flush(){
    for(const [m,list] of batches){
      const mesh=new T.InstancedMesh(cube,m,list.length);
      const tints=instanceTints.get(m);
      if(tints){const tint=new T.Color();tints.forEach((color,i)=>mesh.setColorAt(i,tint.set(color)));tints.length=0;}
      list.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();group.add(mesh);
    }
    batches.clear();
  }
  function at(s,offset,z,length,width,height,color,kind){
    const [x,y,a,h,p]=tokyoPose(s);
    box(x-offset*Math.sin(a),y+offset*Math.cos(a),h+z,length,width,height,color,a,p,kind);
  }
  function tunnelWall(i,s,side,wall,top,stride){
    // Offset opposite walls by one segment so the two windows see different landmarks.
    const bay=i+(side>0?0:1),lit=bay%2===0,niche=bay%19===5;
    const inner=wall-.175,depth=niche?.95:0;
    at(s,side*(wall+depth),top/2-.17,stride+.18,.35,top+.34,'#ffffff',lit?'lit-wall':'wall');
    if(niche){
      for(const end of [-1,1])at(s+end*(stride/2-.1),side*(inner+depth/2),top/2-.17,.22,depth+.15,top+.34,'#565f61');
      at(s,side*(inner+depth/2),top-.09,stride,depth+.35,.28,'#545e60');
      at(s,side*(inner+depth/2),.12,stride,depth+.65,.36,'#778080');
      at(s,side*(inner+depth-.05),2.18,1.15,.10,1.8,'#505d60');
      at(s,side*(inner+depth-.12),2.60,.58,.06,.25,'#a6c4ae');
    }
    const face=inner+depth;
    if(lit){
      at(s,side*(face-.085),2.65,1.65,.20,.33,'#454e52');
      at(s,side*(face-.21),2.65,1.40,.10,.18,'#ffebbe','lamp');
    }else if(bay%7===3&&!niche){
      at(s,side*(face-.1),2.0,1.06,.21,1.32,'#808c8a');
      at(s,side*(face-.23),2.2,.45,.05,.17,'#c4b78a');
    }
    for(const z of [1.1,1.33])at(s,side*(inner-.09),z,stride+.16,.085,.075,'#323e42');
    at(s-1.85,side*(inner-.16),1.22,.12,.22,.42,'#7e8988');
  }
  // Keep each stretch bounded so a cab in the tunnel only draws nearby construction.
  const steps=Math.ceil(tokyoLength/6),stride=tokyoLength/steps;
  for(let i=0;i<steps;i++){
    if(i%28===0){group=new T.Group();root.add(group);sections.push(group);group.userData.center=tokyoPose(Math.min(tokyoLength,(i+14)*stride));}
    const s=(i+.5)*stride,[x,y,heading,h,grade]=tokyoPose(s);
    const station=tokyoStations.find(t=>t.underground&&Math.abs(t.s-s)<132);
    const mid=tokyoTrackSpacing/2,wall=station?10:mid+3.55;
    for(const offset of [0,tokyoTrackSpacing]){
      const span=offset?tokyoInnerDistance(s+stride/2)-tokyoInnerDistance(s-stride/2):stride;
      if(h>=12)at(s,offset,-.39,span+.08,5,.58,'#ffffff','ballast');
      else at(s,offset,-.42,span+.08,5,.58,'#595755');
      for(const v of [-.565,.565])at(s,offset+v,-.065,span+.055,.10,.13,'#b5bec1');
      if(h<12)for(let k=-2;k<=2;k++)at(s+k*stride/5,offset,-.15,.22,2.25,.14,'#93928a');
    }
    if(h<12){
      const ceiling=h<5.8;
      const top=ceiling?6.45:Math.max(.35,11.55-h);
      for(const side of [-1,1]){
        if(ceiling&&!station)tunnelWall(i,s,side,wall+side*mid,top,stride);
        else at(s,mid+side*wall,top/2-.17,stride+.18,.35,top+.34,station?'#b3c0ba':'#687178');
      }
      at(s,mid,-.63,stride+.24,2*wall+.55,.35,'#545956');
      if(ceiling){
        if(!station){
          at(s,mid,.12,stride+.20,1.3,.48,'#777e7d');
          if(i%4===0)at(s,mid,3.38,.55,.65,6.2,'#778080');
        }
        if(station){
          at(s,mid-wall+.22,1.1,stride+.14,.12,.23,'#718d8b');
          if(i%2===0)at(s,mid-wall+.22,3.1,.12,.17,6.2,'#96a19a');
        }
        at(s,mid,6.54,stride+.2,wall*2+.5,.35,station?'#859491':'#515d63');
        if(station&&i%2===0)at(s,4,4.6,2.6,.14,.13,'#fff1c4','lamp');
        if(station)at(s,mid-wall+.2,2.65,stride+.12,.10,.14,'#078688');
      }
    }else{
      for(const v of [0,tokyoTrackSpacing])at(s,v,-.95,stride+.14,5.7,.8,'#aaa69b');
      if(i%4===0)for(const v of [0,tokyoTrackSpacing])at(s,v,-3.7,1.45,2.8,5,'#aaa69b');
      if(i%6===0){
        at(s,tokyoTrackSpacing+2.7,3.2,.12,.15,6.4,'#566667');at(s,tokyoTrackSpacing+1.35,6,.13,2.9,.13,'#566667');
        at(s,-2.7,3.2,.12,.15,6.4,'#566667');at(s,-1.35,6,.13,2.9,.13,'#566667');
      }
      // The support is centred on every sixth segment. Short spans follow the curve.
      const sag=u=>6.06+.42*((u-3)/3)**2;
      const phase=i%6,start=sag((phase+5.5)%6),end=sag((phase+.5)%6);
      for(const v of [0,tokyoTrackSpacing]){
        const run=v?tokyoInnerDistance(s+stride/2)-tokyoInnerDistance(s-stride/2):stride;
        at(s,v,5.75,run+.035,.04,.05,'#485050');
        box(x-v*Math.sin(heading),y+v*Math.cos(heading),h+(start+end)/2,
          run+.04,.042,.042,'#485050',heading,grade+Math.atan2(end-start,run));
        const rise=(start+end)/2-5.75;
        at(s,v,5.75+rise/2,.034,.034,rise,'#485050');
        if(phase===0)at(s,v,6.23,.10,.12,.51,'#566667');
      }
    }
    if(i%28===27||i===steps-1)flush();
  }
  function stationPlatform(x,y,z,length,width,name,angle=0,underground=false,roof='#79918d',tokyoIsland=false){
    function part(u,v,h,l,w,b,color,kind){box(x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle),z+h,l,w,b,color,angle,0,kind);}
    if(tokyoIsland){
      platformSlab(box,y,z+.43,length,width,1.2,'#aaa9a1');
      platformSlab(box,y,z+1.09,length,width,.16,'#c1c0b5');
    }else{
      part(0,0,.43,length,width,1.20,'#aaa9a1');part(0,0,1.09,length,width,.16,'#c1c0b5');
    }
    for(const side of [-1,1])part(0,side*(width/2-.45),1.18,length,.31,.035,tokyoIsland?'#ffffff':'#f1c444',tokyoIsland?'tactile':'plain');
    if(!underground)part(0,0,5.55,length-12,width-.4,.25,roof);
    if(tokyoIsland)part(0,0,5.412,length-12,width-.42,.025,'#ffffff','soffit');
    if(underground)return;
    for(let u=-length/2+9;u<length/2-6;u+=15){
      if(tokyoIsland&&Math.abs(u+48)<7.2)continue;
      part(u,0,3.28,.26,.27,4.3,'#61817d');part(u,0,5.33,.24,width-.55,.20,'#b9c7c3');
      if(!tokyoIsland&&Math.round((u+length/2-9)/15)%3===0){
        part(u,1,1.66,3.2,.57,.22,'#96755d');part(u,1.30,2.0,3.2,.12,.68,'#a28367');
      }
    }
    if(name==='有楽町'){
      const key='yurakucho-sign';
      if(!materials.has(key)){
        const t=signTexture(name);textures.push(t);materials.set(key,new T.MeshBasicMaterial({map:t}));
      }
      const boards=[];
      for(const u of [-108,-48,42,108]){
        part(u,0,4.32,.15,3.56,.83,'#364142');
        for(const side of [-1,1]){
          part(u,side*1.18,5.03,.07,.07,.68,'#788985');
          dummy.position.set(x+u+side*.085,z+4.32,-y);dummy.rotation.set(0,side*Math.PI/2,0);
          dummy.scale.set(3.48,.77,1);dummy.updateMatrix();boards.push(dummy.matrix.clone());
        }
      }
      for(const u of [-72,0,72]){
        part(u,0,3.56,4.1,.15,1.02,'#364142');
        for(const side of [-1,1]){
          part(u+side*1.5,0,4.75,.07,.07,1.33,'#788985');
          dummy.position.set(x+u,z+3.56,-y+side*.085);dummy.rotation.set(0,side>0?0:Math.PI,0);
          dummy.scale.set(4,.96,1);dummy.updateMatrix();boards.push(dummy.matrix.clone());
        }
      }
      for(let u=-108;u<=108;u+=18)for(const side of [-1,1])part(u,side*1.86,5.18,4.8,.15,.08,'#fff3cc');
      const signs=new T.InstancedMesh(new T.PlaneGeometry(),materials.get(key),boards.length);
      boards.forEach((m,i)=>signs.setMatrixAt(i,m));signs.computeBoundingSphere();group.add(signs);
      return;
    }
    if(!name)return;
    const t=signTexture(name);textures.push(t);
    const m=new T.MeshBasicMaterial({map:t,side:T.DoubleSide});materials.set('sign-'+name+'-'+x,m);
    for(const u of [-length*.34,0,length*.34]){
      const sign=new T.Mesh(new T.PlaneGeometry(4.6,1.1),m);
      sign.position.set(x+u*Math.cos(angle),z+3.2,-y-u*Math.sin(angle));sign.rotation.y=angle+(Math.cos(angle)>0?0:Math.PI);
      group.add(sign);
    }
  }
  const undergroundPlatforms=new T.Group();root.add(undergroundPlatforms);group=undergroundPlatforms;
  for(const station of tokyoStations.filter(t=>t.underground)){
    const [x,y,a,z]=tokyoPose(station.s);
    const mid=tokyoTrackSpacing/2;
    stationPlatform(x-mid*Math.sin(a),y+mid*Math.cos(a),z,245,9,station.name,a,true);
  }
  flush();
  const interior=createPlatformInteriors(box,flush,value=>{group=value;});root.add(interior.root);
  function tokyoPlatforms(){
    const fittings=createSurfaceDetails(surface,box,materials,textures);
    const groups=[[1,2],[3,4],[5,6],[7,8],[9,10],[20,21],[22,23],[14,15],[16,17],[18,19]];
    groups.forEach(([a,b],i)=>{
      const y=6.1+(i-2)*18.8,z=a===1?25:18,length=a>=14?410:a===1?250:a<7?245:320;
      const width=a>=14?10:9;
      stationPlatform(0,y,z,length,width,'',0,false,i<5?'#879a94':'#babfc1',a===5);
      fittings.platform(a,b,y,z,length,width);
      for(const side of [-1,1]){
        if(a===5)continue;
        const v=y+side*(width/2+(a>=14?1.72:1.6)),gauge=a>=14?1.435:1.067;
        box(0,v,z-.43,length+32,3,.65,'#ffffff',0,0,a>=14?'standardBallast':'ballast');
        for(const r of [-1,1])box(0,v+gauge*r/2,z-.035,length+32,.095,.12,'#bcc4c4');
      }
      if(a===5)platformSlab(box,y,z-1.35,length+35,18.65,1.4,'#a49f94');
      else box(0,y,z-1.35,length+35,18.65,1.4,'#a49f94');
    });
    fittings.finish();
    // Continue the adjacent commuter lines beyond Tokyo's platform ends to Yurakucho.
    for(const y of [-18.8,-6.6]){
      const edge=245/2+16;
      for(const [from,to] of [[-330,-edge],[edge,925]]){
        const x=(from+to)/2,l=to-from;
        box(x,y,16.8,l,4.4,1.55,'#98958d');
        box(x,y,17.68,l,3.1,.45,'#ffffff',0,0,'ballast');
        for(const side of [-1,1])box(x,y+side*.565,17.96,l,.09,.12,'#bac4c6');
        for(let u=from+8;u<to;u+=24)box(u,y,13.5,1.75,2.45,5.7,'#9f9b90');
      }
    }
    stationPlatform(760,-12.7,18,245,9,'有楽町',0,false,'#909b92');
    stationPlatform(760,6.1,18,245,9,'有楽町',0,false,'#7d9689');
  }
  const existingBlocks=[];
  function building(x,y,w,d,height,body,base=11){
    existingBlocks.push({x,y,w:w+.25,d:d+.25});
    const finish=(Math.round(x)+Math.round(y))%3===0?'stone':'glass';
    box(x,y,base+height/2,w,d,height,body,0,0,finish);
    box(x,y,base+height+.21,w+.25,d+.25,.55,'#a4afb0');
    box(x-w*.13,y,base+height+1.6,w*.35,d*.38,2.7,'#849397');
  }
  function beam(a,b,width,height,color,kind){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dy,dz);
    box((a[0]+b[0])/2,-(a[2]+b[2])/2,(a[1]+b[1])/2,length,width,height,color,
      Math.atan2(-dz,dx),Math.asin(dy/length),kind);
  }
  const trees=[];
  function tree(x,y,z,scale){
    trees.push([x,y,z,scale]);
    for(const side of [-1,1])beam([x,z-2.1*scale,-y],[x+side*1.15*scale,z,-y+side*.55*scale],.16*scale,.20*scale,'#82715a');
  }
  function spots(name,points,light){
    const c=document.createElement('canvas');c.width=c.height=64;
    const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
    const tint=light?'255,198,98':'37,44,30';
    for(const [stop,alpha] of [[0,.54],[.54,.26],[1,0]])r.addColorStop(stop,'rgba('+tint+','+alpha+')');
    g.fillStyle=r;g.fillRect(0,0,64,64);
    const map=new T.CanvasTexture(c);textures.push(map);map.colorSpace=T.SRGBColorSpace;
    const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:light?T.AdditiveBlending:T.NormalBlending});
    materials.set(name,m);
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(),m,points.length);
    points.forEach(([x,y,z,w,d],i)=>{
      dummy.position.set(x,z,-y);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(w,d,1);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
    });
    surface.add(mesh);
  }
  function streetLights(){
    const pools=[];
    function lamp(x,y){
      box(x,y,14.65,.2,.2,7.3,'#526174');
      box(x,y,18.47,1.35,1,.57,'#ffe3a4',0,0,'lamp');
      pools.push([x,y,11.27,32,28]);
    }
    for(const y of [-195,-312,210,315]){
      for(let x=-873;x<1090;x+=40)lamp(x,y+5);
    }
    for(const y of [-125,-245,-365,813,940]){
      for(let x=1110;x<2280;x+=42)lamp(x,y+6);
    }
    for(const y of [-34,40])for(let x=1060;x<1690;x+=32)lamp(x,y+5);
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24;
      pools.push([1695+242*Math.cos(a),355+242*Math.sin(a),11.17,32,32]);
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      pools.push([tokyoTower.x+96*Math.cos(a),tokyoTower.y+96*Math.sin(a),11.35,51,49]);
    }
    for(const dx of [-45,45])for(const dy of [-45,45]){
      pools.push([tokyoTower.x+dx,tokyoTower.y+dy,11.38,103,103]);
    }
    // Place lights beyond both tracks, including the full curve. Keep
    // the catenary area and train clearance free.
    for(let s=2160;s<=4035;s+=36){
      const [x,y,a,h]=tokyoPose(s);
      for(const offset of [-2.72,tokyoTrackSpacing+2.72]){
        at(s,offset,-.28,.48,.55,.56,'#879091');
        at(s,offset,2.42,.13,.15,4.84,'#6d7880');
        at(s,offset,4.94,.85,.46,.34,'#ffe6ac','lamp');
        pools.push([x-offset*Math.sin(a),y+offset*Math.cos(a),11.19,27,27]);
      }
    }
    spots('streetlights',pools,true);
  }
  // Leave a clear walk along the axis of the central portico.
  function promenade(){
    const pools=[],shadows=[];
    function lamp(x,y){
      pools.push([x,y,11.32,12,12]);
      box(x,y,13.91,.16,.16,5.36,'#384c50');
      box(x,y,11.62,.42,.42,.77,'#465253');
      box(x,y,16.65,.64,.64,.66,'#ffedbc',0,0,'lamp');
      box(x,y,17.04,.87,.87,.13,'#3b5055');
    }
    for(const sign of [-1,1]){
      const X=u=>sign*u;
      for(const x of [9,10,28,32])box(X(x),-146,11.26,x===10?.35:.62,74,.038,'#897f74');
      for(let i=0;i<8;i++){
        const y=-117-i*8;
        box(X(19),y,11.27,17.5,.36,.052,'#b6ab9c');
        if(i%2===0)lamp(X(29.7),y);
      }
      for(const y of [-122,-170]){
        box(X(67),y,11.53,62,2.6,.34,'#cbbfae');
        box(X(67),y,11.84,61,2,.49,'#526d44');
        for(let i=0;i<20;i++)box(X(38.5+i*3),y,12.13,2.55,1.5,.21,['#e78568','#ffe6bc','#c54d53','#eca69a'][i%4]);
      }
      for(let j=0;j<5;j++){
        const x=X(40+13*j);
        tree(x,-127,15.3,1.3+.16*Math.sin(x));box(x,-127,12.9,.42,.42,3.2,'#785f47');
        shadows.push([x+1,-126,11.49,9,7]);
        for(const y of [-118,-174]){
          box(x,y,11.5,3.95,.72,.56,'#706859');
          box(x,y,11.86,4.4,.94,.18,'#ae7042');
        }
        lamp(x,-113);
      }
      for(let j=0;j<7;j++)box(X(13+j*2.25),-110,11.69,.28,.28,.94,'#555959');
    }
    // Small groups keep the central route open.
    for(const [x,y,n] of [[-8,-104,3],[6,-101,2],[-18,-123,2],[16,-129,3],[-42,-115,2],[45,-114,3],[23,-149,2],[-4,-116,1],[37,-109,2],[-65,-107,3],[74,-117,2]]){
      for(let j=0;j<n;j++){
        const u=x+j*.95,v=y+Math.sin(x+j),k=j===2?.76:1;
        const coat=['#9c4836','#365673','#e4c465','#5a897c','#ebdfca'][Math.abs(x+j)%5];
        for(const dx of [-.11,.11])box(u+dx,v,11.25+.32*k,.15,.21,.64*k,'#363e48');
        box(u,v,11.25+.97*k,.49*k,.33,.79*k,coat);
        box(u,v,11.25+1.52*k,.32*k,.33,.35*k,'#cd9673');
        box(u,v,11.25+1.69*k,.36*k,.36,.16*k,'#473830');
        if(j===0)box(u-.49,v,11.59,.38,.33,.65,'#926046');
        shadows.push([u+.32,v+.24,11.295,1.85,1.15]);
      }
    }
    for(let x=-124;x<=124;x+=16)pools.push([x,-102,11.36,27,23]);
    spots('footlights',pools,true);spots('shade',shadows,false);
    const board=document.createElement('canvas');board.width=512;board.height=96;
    const ctx=board.getContext('2d');ctx.fillStyle='#233734';ctx.fillRect(0,0,512,96);
    ctx.strokeStyle=ctx.fillStyle='#ffedbe';ctx.lineWidth=3;ctx.strokeRect(5,5,502,86);
    ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText('東 京 駅',256,67);
    const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;textures.push(map);
    const m=new T.MeshBasicMaterial({map});materials.set('plaque',m);
    const plaque=new T.Mesh(new T.PlaneGeometry(6.4,1.01),m);
    plaque.position.set(0,17.26,99.29);surface.add(plaque);
  }
  function viaductEdge(){
    for(const [y,top] of [[-20.87,18],[-4.54,18]]){
      for(const h of [.35,1.05])box(503,y,top+h,714,.12,.11,'#809297');
      box(503,y,top-.55,714,.28,1.35,'#b3aea3');
      for(let x=146;x<=860;x+=6)box(x,y,top+.46,.115,.13,1.28,'#728589');
    }
    for(let x=265;x<885;x+=24){
      const y=29+Math.sin(x)*1.7;
      tree(x,y,18.9,1.45+.23*Math.sin(x));box(x,y,14.9,.47,.47,7.8,'#786551');
    }
  }

  function stationSquare(){
    promenade();
    // GSI orthophoto: the central plaza opens west, with the avenue between two towers.
    box(0,-139,11.11,292,115,.23,'#ffffff',0,0,'granite');
    box(0,-280,11.15,33,220,.23,'#ffffff',0,0,'granite');
    for(const side of [-1,1]){
      box(side*67,-146,11.33,65.8,52.8,.22,'#bcb7a7');
      box(side*67,-146,11.34,65,52,.24,'#91a377');
      if(!materials.has('tree-shadow')){
        const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
        const shade=ctx.createRadialGradient(32,32,2,32,32,30);
        shade.addColorStop(0,'rgba(45,49,36,.41)');shade.addColorStop(.52,'rgba(54,55,42,.22)');shade.addColorStop(1,'rgba(54,55,42,0)');
        ctx.fillStyle=shade;ctx.fillRect(0,0,64,64);
        const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.repeat.x=8;textures.push(map);
        materials.set('tree-shadow',new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
      }
      const shade=new T.Mesh(new T.PlaneGeometry(88,8),materials.get('tree-shadow'));
      shade.rotation.x=-Math.PI/2;shade.position.set(side*68.5+.7,11.24,181.5);surface.add(shade);
      for(let j=0;j<8;j++){
        const x=side*(30+j*11);
        tree(x,-181,15.1,1.13+.09*Math.sin(x));
        box(x,-181,12.2,.52,.52,2.3,'#82715a');
      }
    }
    building(68,-248,80,55,120,'#ddd8ca');building(68,-248,66,43,34,'#c1ccd0',131);
    building(-67,-250,84,53,115,'#c0c6c4');building(-67,-250,69,47,53,'#c9c9c0',126);
    glassHall(surface,materials,(a,b,w,h)=>beam(a,b,w,h,'#dae0da'));
    for(let i=0;i<4;i++)building(520+i*47,-108,40,42,36+i%2*8,'#c2c5be');
  }
  function towerDistrict(){
    // The outer promenade follows the track. Paint lawns, paths and planted
    // borders together so the whole garden takes a single draw call.
    const garden=document.createElement('canvas');garden.width=garden.height=1024;
    const g=garden.getContext('2d');
    g.translate(512,512);g.scale(512/288,512/288);
    function ring(r,tint,width){
      g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.strokeStyle=tint;g.lineWidth=width;g.stroke();
    }
    g.fillStyle='#75935d';g.fillRect(-288,-288,576,576);
    for(let k=0;k<12;k++){
      g.rotate(Math.PI/6);
      g.fillStyle=k%2?'#88a660':'#90ab69';
      g.beginPath();g.arc(0,0,236,0,Math.PI/6);g.lineTo(0,0);g.fill();
      g.fillStyle='#d4c09c';g.fillRect(-6,-266,12,266);
      g.fillStyle='#e9d8ac';g.fillRect(-4,-266,8,266);
    }
    for(const [r,t,w] of [[284,'#696f67',8],[266,'#516d48',25],[248,'#e6d3ac',12],[235,'#5e7c47',6],[196,'#d4c19d',6],[168,'#72934b',14]])ring(r,t,w);
    for(let j=0;j<24;j++){
      g.rotate(Math.PI/12);g.fillStyle=j%2?'#de9b68':'#f3cd82';
      g.fillRect(-13,-238,26,5);
    }
    const map=new T.CanvasTexture(garden);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.anisotropy=4;textures.push(map);
    const grass=new T.MeshStandardMaterial({map,emissiveMap:map,roughness:1});
    const lawn=new T.Mesh(new T.CircleGeometry(288,80),grass);
    lawn.userData.landmarkGeometry=true;lawn.rotation.x=-Math.PI/2;
    lawn.position.set(1695,11.015,-355);materials.set('garden',grass);surface.add(lawn);
    for(let j=0;j<96;j++){
      const a=j*Math.PI/48,c=Math.cos(a),s=Math.sin(a);
      const x=1695+266*c,y=355+266*s,k=2.6+Math.sin(5*j)*.7;
      box(x,y,14.4,.7,.7,6.8,'#65513c');tree(x,y,18.6,k);
      if(j%2===0){
        const u=1695+242*c,v=355+242*s;
        box(u,v,13.1,.32,.32,4.2,'#424948');box(u,v,15.5,1.3,1.3,.8,'#ffdc89',0,0,'lamp');
      }
    }
    towerPark(box,beam,tree);
    // Keep the station approach and the view across the inside of the bend open.
    const colors=['#d2d9d8','#ede2cf','#a2bdc9','#c3c3b7'];
    for(let i=0;i<12;i++){
      const x=1160+i*103;
      for(const [j,y] of [-434,-303,-183,-78,89,196,338,470,570,878,1010].entries()){
        if(y>0&&y<800&&i>1&&i<10)continue;
        const k=i*17+j*43;
        const low=y===-78||y===89||(i===10&&y>0&&y<800);
        const height=low?11+k%9:28+k%84;
        building(x+(k%21),y,46+k%19,39+k%28,height,colors[k%4]);
      }
    }
    for(let i=0;i<18;i++){
      const x=-755+i*101;
      for(const y of [545,645,827,955]){
        const k=i*37+y;
        building(x+k%24,y,46+k%23,49+k%18,22+k%92,colors[k%4]);
      }
    }
    for(let i=0;i<15;i++){
      const x=1390+i*62;
      building(x,-507,38,48,70+(i*47)%105,colors[i%4]);
      building(x,1090,39,49,70+(i*67)%113,colors[(i+1)%4]);
    }
    for(const y of [-125,-245,-365,813,940])box(1700,y,11.04,1200,16,.12,'#6c777c');
    for(let i=0;i<12;i++)box(1120+i*103,-248,11.06,11,440,.12,'#777e7f');
    for(const y of [-34,40]){
      box(1375,y,11.03,640,14,.11,'#687379');
      for(let i=0;i<32;i++)box(1065+20*i,y,11.11,8,.33,.03,'#f3e4c6');
    }
    for(let i=0;i<52;i++){
      const [x,y,a]=tokyoPose(2220+i*31);
      const u=x-57*Math.sin(a),v=y+57*Math.cos(a);
      if(Math.hypot(u-1695,v-355)<283)continue;
      box(u,v,14,.46,.46,6,'#69503c');tree(u,v,17.9,1.8+.25*Math.cos(i));
    }
    plazaCrowns(surface,materials,trees);
  }
  function streetGrid(){
    const bounds=tokyoGround;
    const outline=new T.Shape();
    outline.moveTo(bounds[0],bounds[2]);outline.lineTo(bounds[1],bounds[2]);outline.lineTo(bounds[1],bounds[3]);outline.lineTo(bounds[0],bounds[3]);outline.closePath();
    for(const [start,end] of tokyoCuttings){
      const left=[],right=[];
      for(let d=start;d<=end;d+=5){const [x,y,a]=tokyoPose(d);
        left.push(new T.Vector2(x-(tokyoTrackSpacing+4.1)*Math.sin(a),y+(tokyoTrackSpacing+4.1)*Math.cos(a)));
        right.push(new T.Vector2(x+4.1*Math.sin(a),y-4.1*Math.cos(a)));
      }
      outline.holes.push(new T.Path([...left,...right.reverse()]));
    }
    const geo=new T.ShapeGeometry(outline),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+1550)/2880,(uv.getY(i)+650)/1330);
    geo.rotateX(-Math.PI/2);
    const map=new T.TextureLoader().load(new URL('./assets/tokyo-aerial.webp',import.meta.url).href);
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.anisotropy=4;textures.push(map);
    // Leave depth precision for the lawn and pavement at long viewing distances.
    const groundMat=new T.MeshBasicMaterial({map,color:'#e6e9e4',polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});materials.set('aerial',groundMat);
    const terrain=new T.Mesh(geo,groundMat);terrain.position.y=10.97;terrain.userData.terrain=true;group.add(terrain);
    for(const y of [-195,-312,210,315]){
      box(100,y,11.05,2050,13,.11,'#727b7e');
      for(let x=-880;x<1100;x+=18)box(x,y,11.13,6,.20,.035,'#e2ded0');
    }
    for(let x=-850;x<=1070;x+=105){
      for(const side of [-1,1])box(x,side*250,11.06,10,479,.11,'#7c8382');
      for(const y of [-377,-255,-135,-55,165,257,375]){
        if((Math.abs(x)<205&&y<0&&y>-315)||(x>465&&x<735&&y<0&&y>-155)||(Math.abs(x)<260&&y>0&&y<180))continue;
        const i=Math.round((x+850)/105),j=Math.round((y+380)/55);
        if(x>870&&y>0)continue;
        building(x+37,y,40+(i*7+j)%21,31+(i+j*3)%17,18+((i*53+j*19)%90),['#e6dfcf','#c6d3d5','#dadbd4'][(i+j)%3]);
      }
    }
    // Shopfronts and street furniture make the interval to Yurakucho legible from a window.
    for(let x=260;x<920;x+=24){
      const i=Math.round((x-260)/24),side=i%2?1:-1;
      if(side<0 && x>500&&x<710)continue;
      box(x,side*20,14.1,17,11,6.2,['#c3b3a3','#c5c1b2','#b3b9b5'][i%3]);
      box(x,side*14.4,13.3,14,.25,3.65,'#ffffff',0,0,'shop');
      box(x,side*13.9,15.57,16,1.25,.43,['#4f897e','#ae6d51','#8b805d'][i%3]);
      box(x+5,side*12.5,13.8,.18,.18,5.45,'#566266');
      box(x+5,side*12.2,16.45,.92,1,.15,'#ecedcc');
    }
    for(let x=-290;x<830;x+=32){
      box(x,-201,14.2,.47,.5,6.0,'#7b6756');tree(x,-201,18.1,1.22+.13*Math.cos(x));
    }
    import('./urban-route-scenes.mjs?v=rail-93').then(({dressTokyo})=>{
      if(!disposed)dressTokyo(T,surface,existingBlocks);
    });
    viaductEdge();
    streetLights();
    for(let x=250;x<900;x+=22){
      box(x,-5.8,14.4,1.6,2.4,6.55,'#aca69d');
      box(x,-2.6,16.6,2.0,8.3,.65,'#9e9990');
    }
  }
  const stages=[tokyoPlatforms,stationSquare,streetGrid,towerDistrict];
  let stage=0;
  async function loadStation(){
    try{
      const r=await fetch(new URL('./assets/tokyo-marunouchi.glb.gz?v=plaza-1',import.meta.url));
      if(!r.ok)throw Error('駅舎を読みこめませんでした');
      const buffer=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      if(disposed)return;
      const {scene}=await loader.parseAsync(buffer,'');
      landmark=scene;
      if(disposed){releaseLandmark();return;}
      scene.position.set(0,11,89);surface.add(scene);
    }catch(e){if(!disposed)onError('東京駅舎の読みこみに失敗しました。'+e.message);}
  }
  function releaseLandmark(){landmark?.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of [].concat(o.material))m.dispose();});}
  const cityLights=[
    ['stone','#ffffff',1.24],['glass','#ffffff',.95],['shop','#ffcf94',1],
    ['garden','#91a2ac',.58],['lawn','#34482d',1],['plaza','#8f6f48',.67],
    ['ballast','#444658',.92],['standardBallast','#444658',.92]
  ];
  let requested=false;
  return {root,update(body,mode,hidden,phase='day',tour=false){
    root.visible=!hidden;if(hidden)return;interior.update(body);
    const approach=!body||body[3]>0||mode==='orbit'||mode==='station';
    if(approach&&!requested){requested=true;loadStation();}
    if(requested&&stage<stages.length){group=surface;stages[stage++]();flush();}
    const overview=mode==='orbit'||mode==='station';
    const aerial=materials.get('aerial');
    if(aerial)aerial.color.set(phase==='day'?'#e6e9e4':phase==='night'?'#64789b':'#c99876');
    const brightness=phase==='night'?1:phase==='sunset'?.32:0;
    for(const [key,light,power] of cityLights){
      const m=materials.get(key);
      if(!m)continue;
      m.emissive.set(light);
      m.emissiveIntensity=brightness*power;
    }
    const roads=materials.get('streetlights');
    if(roads){roads.visible=brightness>0;roads.opacity=.73*brightness;}
    const steel=materials.get('steel');
    if(steel){
      steel.emissive.set('#ff5212');
      steel.emissiveIntensity=phase==='day'?0:phase==='night'?.94:.38;
    }
    const lights=materials.get('footlights');
    if(lights)lights.opacity=phase==='day'?0:phase==='night'?.85:.32;
    if(landmark && landmark.userData.phase!==phase){
      landmark.userData.phase=phase;
      landmark.traverse(o=>{
        const m=o.material;
        if(!m?.emissive)return;
        const glass=m.name.includes('窓ガラス');
        m.emissive.set(glass?'#ffcb74':'#ff8644');
        m.emissiveIntensity=phase==='day'?0:glass?1.18:m.name.includes('赤レンガ')?.31:.048;
      });
    }
    undergroundPlatforms.visible=interior.root.visible=!tour;
    surface.visible=overview||(body?.[3]??0)>2.8;
    for(const section of sections){
      const [x,y]=section.userData.center;
      // The parallel return tunnel is sealed off along the straight.
      const otherTunnel=body&&body[3]<1&&body[0]>-1130&&body[0]<830&&Math.abs(body[1]-y)>200;
      section.visible=tour?section.userData.center[3]>0:overview||!body||(!otherTunnel&&Math.hypot(x-body[0],y-body[1])<600);
    }
  },dispose(){
    disposed=true;root.remove(interior.root);interior.dispose();releaseLandmark();cube.dispose();for(const m of materials.values())m.dispose();textures.forEach(t=>t.dispose());
    root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.landmarkGeometry||o.userData.terrain||o.geometry?.type==='PlaneGeometry')o.geometry.dispose();});
  }};
}
