import * as T from 'three';

const deck=40, towerX=-125, towerZ=-90, runwayZ=135;
const ivory='#e5e3ce', silver='#becac4', brass='#d3a86a', ink='#20454e';
const hullStations=[[-1100,105],[-1040,206],[-925,249],[-780,260],[575,260],[770,252],[890,228],[990,162],[1055,82],[1100,2]];
const towerLevels=[[40,32],[97,23],[164,14],[235,8.5],[267,7],[327,4.8],[357,3.8]];
const buildings=[];
for(let row=0;row<2;row++){
  for(let col=0;col<14;col++){
    const x=-855+col*128+(row?22:0),z=row?-152:-20;
    if(row&&Math.abs(x-330)<104||Math.abs(x-towerX)<70)continue;
    const height=[66,88,56,112,64,89,125][(col+row*3)%7];
    buildings.push({x,z,width:col%3===1?59:73,depth:row?42:40,height:height*(row?1:.83),style:(col+row)%4});
  }
}
const buildingColors=['#63939a','#517e89','#788e97','#659098'];

function buildHull(root,resources){
  const pos=[],colors=[];
  function face(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const p of [a,b,c,a,c,d]){pos.push(...p);colors.push(color.r,color.g,color.b);}
  }
  const levels=[[-12,.80],[-.6,.89],[3,.91],[23,.976],[29,.988],[37,1],[38.6,1],[40,1]];
  const paints=['#884d43','#b16e51','#233f50','#344f5b','#d4ded9','#c69255','#e1e0cf'];
  for(let i=1;i<hullStations.length;i++){
    const [a,aw]=hullStations[i-1],[b,bw]=hullStations[i];
    for(let k=1;k<levels.length;k++){
      const [lo,lw]=levels[k-1],[hi,hw]=levels[k];
      for(const side of [-1,1]){
        const pts=[[a,lo,side*aw*lw],[b,lo,side*bw*lw],[b,hi,side*bw*hw],[a,hi,side*aw*hw]];
        if(side<0)pts.reverse();
        face(...pts,paints[k-1]);
      }
    }
    face([a,40,aw],[b,40,bw],[b,40,-bw],[a,40,-aw],'#c7c2ac');
  }
  for(const [i,side] of [[0,-1],[hullStations.length-1,1]]){
    const [x,w]=hullStations[i];
    for(let k=1;k<levels.length;k++){
      const [lo,lw]=levels[k-1],[hi,hw]=levels[k];
      const pts=[[x,lo,w*lw],[x,lo,-w*lw],[x,hi,-w*hw],[x,hi,w*hw]];
      if(side<0)pts.reverse();face(...pts,paints[k-1]);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});resources.push(g,material);
  const hull=new T.Mesh(g,material);hull.name='藍色の船殻と甲板';root.add(hull);
}

// Each level shares three meshes across all static details.
function batch(group,kit){
  const buckets={box:[],round:[],leaf:[]},dummy=new T.Object3D();
  function put(kind,x,y,z,w,h,d,color,rotation=0){
    dummy.position.set(x,y,z);dummy.rotation.set(0,rotation,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
    buckets[kind].push([dummy.matrix.clone(),color]);
  }
  function box(...args){put('box',...args);}
  function round(...args){put('round',...args);}
  function beam(a,b,width,color){
    const direction=new T.Vector3().subVectors(b,a);
    dummy.position.copy(a).lerp(b,.5);
    dummy.quaternion.setFromUnitVectors(kit.up,direction.clone().normalize());dummy.scale.set(width,direction.length(),width);dummy.updateMatrix();
    buckets.box.push([dummy.matrix.clone(),color]);
  }
  function finish(){
    for(const [kind,items] of Object.entries(buckets)){
      if(!items.length)continue;
      const mesh=new T.InstancedMesh(kit[kind],kit.material,items.length);
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));});
      mesh.computeBoundingSphere();group.add(mesh);
    }
  }
  return {box,round,beam,put,finish};
}
// At the horizon, the two long city blocks read as the stepped saloons of a liner.
function distantLiner(out){
  for(const [x,width,depth,base,height] of [[0,1760,216,40,26],[-25,1560,196,66,23],
    [-70,1300,170,89,21],[-105,860,138,110,14]]){
    const z=-82;
    out.box(x,base+height/2,z,width,height,depth,ivory);
    out.box(x,base+height*.54,z,width+.7,height*.47,depth+1.4,'#3c6575');
    out.box(x,base+height-1.15,z,width+4,2.3,depth+4,'#eae9db');
    for(let dx=-width/2+14;dx<width/2;dx+=38){
      for(const side of [-1,1])out.box(x+dx,base+height*.54,z+side*(depth/2+.8),4,height*.48,1.1,ivory);
    }
  }
  for(const [base,top,width] of [[124,254,7.8],[254,348,5.8],[348,411,3.5],[411,448,2]])
    out.round(towerX,(base+top)/2,towerZ,width,top-base,width,'#889698');
}

// Complementary coverage keeps the glass and the opaque hull correctly depth-tested
// while the distant continuous decks resolve into the real streets behind them.
function useDistanceBlend(material,progress,distant){
  material.onBeforeCompile=shader=>{
    shader.uniforms.cityReveal=progress;
    shader.fragmentShader='uniform float cityReveal;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      vec2 pixel = mod(floor(gl_FragCoord.xy), 4.);
      vec2 low = mod(pixel, 2.);
      vec2 high = floor(pixel * .5);
      float threshold = (4. * (2. * low.x + 3. * low.y - 4. * low.x * low.y)
        + 2. * high.x + 3. * high.y - 4. * high.x * high.y + .5) / 16.;
      if (${distant?'threshold < cityReveal':'threshold >= cityReveal'}) discard;`);
  };
  material.customProgramCacheKey=()=>distant?'distant-saloons':'city-reveal';
}

function towerPoint(leg,y,r){
  const a=leg*2*Math.PI/3+.30;
  return new T.Vector3(towerX+r*Math.cos(a),y,towerZ+r*Math.sin(a));
}
function tower(out){
  for(let i=1;i<towerLevels.length;i++){
    const [ay,ar]=towerLevels[i-1],[by,br]=towerLevels[i];
    for(let leg=0;leg<3;leg++){
      const a=towerPoint(leg,ay,ar),b=towerPoint(leg,by,br);
      out.beam(a,b,i<3?4.8:3.2,ivory);
    }
  }
  // Stacked observation galleries give the mast a recognisable outline.
  for(const [y,w,h,color] of [[258,42,3,brass],[262,49,5,ivory],[268,51,8,'#477381'],[274,53,3,ivory],
    [328,25,3,ivory],[331.5,27,4,'#4d7886'],[335,28,2,brass],[357,11,8,ivory],
    [377,6,34,silver],[399,4.2,14,ivory],[410,3.9,8,'#bc6248'],[422,3.1,16,ivory],[436,1.8,12,'#cc7750'],[445,1.1,6,ivory]]){
    out.round(towerX,y,towerZ,w,h,w,color);
  }
}
function basicCity(out){
  // Pale terrace and roof ribbons sandwich the blue building fronts. In
  // silhouette the row reads as a long band of passenger windows.
  for(const rowZ of [-20,-152]){
    const rows=buildings.filter(b=>b.z===rowZ);
    for(const b of rows){
      const {x,z,width:w,depth:d,height:h,style}=b;
      out.box(x,deck+4,z,w+12,8,d+12,ivory);
      out.box(x,deck+8+h*.5,z,w,h,d,buildingColors[style]);
      out.box(x,deck+8+h+.8,z,w+2.8,2,d+3,silver);
      if(style===1||style===3){
        out.box(x+3,deck+14+h,z,w*.66,10,d*.7,buildingColors[style]);
        out.box(x+3,deck+19.7+h,z,w*.67,1.8,d*.72,ivory);
      }
    }
  }
  // Low bow bridge with wraparound glazing and a floating roof.
  out.box(844,deck+7,-30,118,14,56,ivory);
  out.box(854,deck+19,-30,109,10,52,ink);
  out.box(854,deck+25,-30,117,2.8,59,ivory);
  out.box(850,deck+28,-30,62,4.5,30,silver);
}
function deckOutline(out){
  // The overhanging white promenades sit above a continuous glazed saloon.
  // Their curved ends follow the narrowing hull towards the bow.
  for(let i=2;i<hullStations.length-1;i++){
    const [a,aw]=hullStations[i-1],[b,bw]=hullStations[i];
    for(const side of [-1,1]){
      const z=(aw+bw)*side/2,length=Math.hypot(b-a,bw-aw),yaw=-Math.atan2((bw-aw)*side,b-a);
      out.box((a+b)/2,32,z*.993,length,5.7,2.4,'#345769',yaw);
      out.box((a+b)/2,35.55,z*.999,length,1.45,4.7,ivory,yaw);
      out.box((a+b)/2,28.6,z*.987,length,1.3,3.6,ivory,yaw);
    }
  }
  out.box(0,deck+.26,runwayZ,1790,.42,64,'#495862');
}
function lattice(out){
  for(let i=1;i<towerLevels.length;i++){
    const [ay,ar]=towerLevels[i-1],[by,br]=towerLevels[i];
    const steps=i<4?5:3;
    for(let j=0;j<steps;j++){
      const t=j/steps,u=(j+1)/steps;
      for(let leg=0;leg<3;leg++){
        const p=towerPoint(leg,ay+(by-ay)*t,ar+(br-ar)*t);
        const q=towerPoint(leg+1,ay+(by-ay)*u,ar+(br-ar)*u);
        const r=towerPoint(leg+1,ay+(by-ay)*t,ar+(br-ar)*t);
        const s=towerPoint(leg,ay+(by-ay)*u,ar+(br-ar)*u);
        out.beam(p,q,i<3?1.45:.85,silver);
        out.beam(r,s,i<3?1.45:.85,ivory);
        out.beam(p,r,i<3?1.5:1,brass);
      }
    }
  }
  out.round(towerX,deck+1,towerZ,90,2,90,'#b59e7e');
  out.round(towerX,deck+2.5,towerZ,72,2,72,'#d0c9b8');
}
function facades(root,resources,progress){
  const c=document.createElement('canvas');c.width=64;c.height=64;
  const g=c.getContext('2d');g.fillStyle='#aecace';g.fillRect(0,0,64,64);
  g.fillStyle='#5b8998';g.fillRect(4,4,56,45);g.fillStyle='#789fa9';g.fillRect(7,6,50,11);
  g.fillStyle='#304f60';g.fillRect(4,42,56,8);g.fillStyle='#d2d7cf';g.fillRect(0,54,64,6);
  g.fillStyle='#889ca0';g.fillRect(29,4,3,46);
  const texture=new T.CanvasTexture(c);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const pos=[],uv=[],colors=[];
  function wall(a,b,h,tint){
    const w=Math.hypot(b[0]-a[0],b[1]-a[1]),u=Math.max(1,Math.round(w/4)),v=Math.max(1,Math.round(h/4));
    const color=new T.Color(tint);
    for(const [p,y,tx,ty] of [[a,0,0,0],[b,0,u,0],[b,h,u,v],[a,0,0,0],[b,h,u,v],[a,h,0,v]]){
      pos.push(p[0],deck+8+y,p[1]);uv.push(tx,ty);colors.push(color.r,color.g,color.b);
    }
  }
  for(const b of buildings){
    const {x,z,width,depth,height,style}=b;
    const w=width/2+.20,d=depth/2+.20,tint=['#e7e0c5','#b1ddde','#c5cadb','#c5e3c9'][style];
    const pts=[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]];
    for(let i=0;i<4;i++)wall(pts[i],pts[(i+1)%4],height,tint);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map:texture,vertexColors:true,roughness:.66});
  useDistanceBlend(mat,progress,false);
  const mesh=new T.Mesh(geom,mat);mesh.name='ビルの各階と窓';root.add(mesh);resources.push(geom,texture,mat);
}
function airfield(out){
  const y=deck+.56;
  for(const z of [runwayZ-31,runwayZ+31])out.box(0,y,z,1786,.10,.90,'#eee8d0');
  for(let x=-824;x<=824;x+=48)out.box(x,y,runwayZ,23,.12,1.15,ivory);
  for(const sign of [-1,1]){
    for(let lane=-5;lane<=5;lane++){
      if(lane)out.box(sign*865,y,runwayZ+lane*4.7,25,.12,2.3,ivory);
    }
    for(const x of [715,620])for(const z of [-14,14])out.box(sign*x,y,runwayZ+z,24,.12,2.8,ivory);
  }
  for(let x=-860;x<=860;x+=42)for(const z of [-34,34])out.round(x,y+.05,runwayZ+z,.9,.22,.9,'#efce7e');
  // Set the helipad markings slightly above the deck without raising the landing surface.
  out.round(330,deck+.07,-155,50,.12,50,'#e6d4ab');
  out.round(330,deck+.15,-155,48,.10,48,'#50716c');
  out.round(330,deck+.23,-155,35,.10,35,ivory);out.round(330,deck+.31,-155,33.8,.10,33.8,'#50716c');
  for(const x of [-4,4])out.box(330+x,deck+.4,-155,2,.08,14,'#fff1ce');
  out.box(330,deck+.4,-155,8,.08,2,'#fff1ce');
  for(let k=0;k<12;k++){const a=k*Math.PI/6;out.round(330+24*Math.cos(a),deck+.4,-155+24*Math.sin(a),.75,.4,.75,'#f2ba58');}
}
function seaTerminal(out){
  // A glass concourse lines the airfield. Sawtooth roof, jetway and apron
  // vehicles stay clear of the runway and the helicopter approach.
  out.box(-486,deck+5,46,137,10,29,'#48818a');
  out.box(-486,deck+1,46,144,2.0,33,ivory);
  for(let x=-554;x<-414;x+=14){
    out.box(x,deck+5.8,60.8,.7,9,.8,silver);
    out.box(x+5,deck+10.4,46,14.8,1.25,34,'#dfe5d8');
    out.beam(new T.Vector3(x,deck+10.8,29),new T.Vector3(x+9,deck+13.4,61),.8,brass);
  }
  for(const x of [-517,-457]){out.box(x,deck+4.3,68,4.3,3.6,15,ivory);out.box(x,deck+4.7,68,4.45,.9,14,'#547a7f');}
  // Covered passenger terrace on the western side of the landing circle.
  out.box(269,deck+2.9,-156,34,5.8,16,'#648b8a');out.box(269,deck+6.2,-156,38,1,19,ivory);
  for(let x=246;x<=294;x+=8)out.box(x,deck+2.8,-140,.5,5.6,.5,'#78938f');
  out.box(270,deck+5.8,-140,51,.55,5,brass);
}
function cityDetails(out){
  // Two longitudinal boulevards and short crossing streets between blocks.
  for(const z of [25,-91,-214]){
    out.box(-30,deck+.13,z,1750,.23,13,'#656e6e');
    for(let x=-888;x<844;x+=29)out.box(x,deck+.29,z,9,.10,.32,'#dfddc8');
  }
  for(let x=-920;x<=880;x+=128){
    if(Math.abs(x-towerX)<50)continue;
    out.box(x,deck+.11,-93,10,.18,237,'#6b7471');
  }
  const accents=['#bc6a4e','#e5d5a9','#609396','#d8a858'];
  for(let i=0;i<42;i++){
    const x=-837+(i*263)%1650,z=[25,-91,-214][i%3]+(i%2?3:-3);
    const coach=i%8===0,length=coach?10:4.5;
    out.box(x,deck+(coach?1.25:.83),z,length,coach?2.3:1.4,coach?2.7:2,accents[i%4]);
    out.box(x-.2,deck+(coach?2.14:1.46),z,length*.68,coach?.56:.62,coach?2.72:1.72,'#496a72');
  }
  for(let i=0;i<39;i++){
    const x=-887+i*44;
    for(const z of [39,-199]){
      if(x>-570&&x<-400&&z>0)continue;
      out.round(x,deck+2.5,z,.7,5,.7,'#82745d');
      out.put('leaf',x,deck+6,z,5.7,7,5.7,i%3===0?'#659678':'#527e66');
    }
  }
  for(const {x,z,width:w,height:h,style} of buildings){
    for(const side of [-1,1])out.box(x+side*(w/2+.45),deck+8+h*.5,z,1.2,h,2.1,ivory);
    if(style%2===0)out.box(x+7,deck+h+11,z-3,w*.29,4.2,9,'#a9b8b1');
  }
  for(let x=-862;x<=697;x+=37){
    for(const side of [-1,1]){
      const w=x< -780?255:260;
      out.box(x,deck+.66,side*(w-3),1.8,1.3,.8,silver);
      out.box(x+18,deck+1.25,side*(w-3),37,.3,.4,'#e1ddc9');
    }
  }
}

function promenade(out){
  for(let i=0;i<buildings.length;i++){
    const b=buildings[i],{x,z,width:w,depth:d,height:h,style}=b;
    const streetZ=z+d/2+3;
    // The ground-floor arcade has colourful awnings and glazed shop fronts.
    out.box(x,deck+3.2,streetZ,w+8,4.5,2,'#315d69');
    for(let j=-1;j<=1;j++){
      const shopX=x+j*(w+6)/3;
      out.box(shopX,deck+5.2,streetZ+1.2,(w+3)/3,.6,3.6,['#c58c58','#608b85','#c27761','#c1ad75'][(i+j+2)%4]);
      out.box(shopX,deck+2.3,streetZ+1.2,.26,3.9,.2,ivory);
    }
    // Penthouses, rooftop gardens and sun fins vary the skyline even when
    // the aligned facades still read as the fenestration of an ocean liner.
    if(style===0){
      out.box(x,deck+h+9.5,z,w*.8,.7,d*.74,'#789778');
      for(const side of [-1,1])out.box(x+side*w*.37,deck+h+10.3,z,1.5,1.3,d*.75,ivory);
    }else if(style===2){
      for(const side of [-1,1])out.box(x+side*(w*.45),deck+8+h*.53,z+d/2+.8,1.4,h*1.06,2.2,brass);
      out.beam(new T.Vector3(x-w*.45,deck+h*1.06+8,z+d/2),new T.Vector3(x+w*.45,deck+h+17,z+d/2),1.35,ivory);
    }
    const next=buildings[i+1];
    if(i%4===1&&next&&next.z===z&&next.x-x<150){
      const l=x+w/2,r=next.x-next.width/2,y=deck+25;
      out.box((l+r)/2,y,z,r-l,5,8,'#759a9e');
      for(const k of [-1,1])out.box((l+r)/2,y+k*2.7,z,r-l,.6,9.3,ivory);
    }
  }
  // Bays of lifeboats and promenade posts make the immense side recognisable
  // at sea level. Their size is realistic relative to the trees and buses.
  for(const side of [-1,1])for(let x=-768;x<=561;x+=20){
    out.box(x,32,side*260.1,.72,5.8,1.5,ivory);
    if(Math.abs(x%100)<38){
      out.put('leaf',x,24,side*257,12.4,3.5,4.4,'#d88b4e');
      out.box(x,25.5,side*257,8.5,.9,3.2,ivory);
    }
  }
  // Low terraced gardens form a second scale of city blocks, with walkways
  // threading between the skyscrapers, rather than isolated tower models.
  for(const x of [-764,-508,-252,4,516,772]){
    const z=-64;
    out.box(x,deck+.46,z,95,.85,27,'#d0bda0');
    out.box(x-4,deck+.93,z,77,.22,21,'#6e9b77');
    for(let j=0;j<5;j++){
      const ax=x-34+j*14;out.box(ax,deck+1.0,z+8,5.5,1.2,1.5,'#ae815e');
      out.round(ax,deck+2.5,z-3,.64,4.8,.64,'#927e62');
      out.put('leaf',ax,deck+5.8,z-3,6.5,5.2,6.5,j%2?'#5b886c':'#769875');
    }
    out.box(x+29,deck+2.6,z-4,10,4.4,6,'#b89573');
    out.box(x+29,deck+5,z-4,14,.7,8.5,'#d88a65');
  }
  // Curved, glass-fronted bow decks break the rectangular street grid.
  for(const [y,w,d,color] of [[2.4,124,67,ivory],[6.2,117,61,'#568693'],[9.1,123,65,ivory],
    [12.7,100,50,'#72979d'],[15.2,107,54,ivory],[17,81,39,'#829976']]){
    out.round(956,deck+y,-29,w, y===2.4?4.8:3.4,d,color);
  }
  // Light poles and benches beside the passenger terrace and along streets.
  for(let x=-840;x<=820;x+=52){
    for(const z of [33,-205]){
      out.box(x,deck+3.5,z,.34,7,.34,'#6d8081');out.box(x+.9,deck+7.1,z,2.2,.26,.6,ivory);
    }
  }
}

export function createCityShip(){
  const root=new T.Group();root.name='海上都市船';
  const resources=[];
  const kit={box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,24),leaf:new T.IcosahedronGeometry(.5,0),
    material:new T.MeshStandardMaterial({roughness:.77}),up:new T.Vector3(0,1,0)};
  resources.push(kit.box,kit.round,kit.leaf,kit.material);
  buildHull(root,resources);
  const base=batch(root,kit);deckOutline(base);base.finish();
  const progress={value:0};
  const farKit={...kit,material:kit.material.clone()},cityKit={...kit,material:kit.material.clone()};
  resources.push(farKit.material,cityKit.material);
  useDistanceBlend(farKit.material,progress,true);
  useDistanceBlend(cityKit.material,progress,false);
  const liner=new T.Group();liner.name='遠くに見える客船の窓とマスト';root.add(liner);
  const distant=batch(liner,farKit);distantLiner(distant);distant.finish();
  let city=null,streets=null;
  function update(distance){
    const t=T.MathUtils.clamp((2800-distance)/900,0,1);
    progress.value=t*t*(3-2*t);
    liner.visible=t<1;
    if(t>0&&!city){
      city=new T.Group();city.name='街の窓と展望塔';root.add(city);
      const mid=batch(city,cityKit);
      basicCity(mid);tower(mid);lattice(mid);airfield(mid);seaTerminal(mid);mid.finish();
      facades(city,resources,progress);
    }
    if(city)city.visible=t>0;
    if(distance<1950&&!streets){
      streets=new T.Group();streets.name='甲板上の人の縮尺';root.add(streets);
      const near=batch(streets,cityKit);cityDetails(near);promenade(near);near.finish();
    }
    if(streets)streets.visible=distance<2000;
  }
  return {root,update,dispose(){
    root.traverse(object=>{if(object.isInstancedMesh)object.dispose();});
    resources.forEach(r=>r.dispose());root.clear();
  }};
}
