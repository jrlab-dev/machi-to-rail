import * as T from 'three';

const deck=90, towerX=-125, towerZ=-90, runwayZ=135;
const ivory='#e5e3ce', silver='#becac4', brass='#d3a86a', ink='#20454e';
const hullStations=[[-1100,105],[-1040,206],[-925,249],[-780,260],[575,260],[770,252],[890,228],[990,162],[1055,82],[1100,2]];
const towerLevels=[[0,32],[57,23],[124,14],[195,8.5],[227,7],[287,4.8],[317,3.8]];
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
  const levels=[[-12,.80],[-.6,.89],[3,.91],[39,.968],[48,.982],[61,.99],[86,1],[88.6,1],[deck,1]];
  const paints=['#884d43','#b16e51','#233f50','#344f5b','#cad7d2','#e2e1d2','#c69255','#e1e0cf'];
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
    face([a,deck,aw],[b,deck,bw],[b,deck,-bw],[a,deck,-aw],'#c7c2ac');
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
  function cylinder(a,b,diameter,color){
    const direction=new T.Vector3().subVectors(b,a);
    dummy.position.copy(a).lerp(b,.5);
    dummy.quaternion.setFromUnitVectors(kit.up,direction.clone().normalize());
    dummy.scale.set(diameter,direction.length(),diameter);dummy.updateMatrix();
    buckets.round.push([dummy.matrix.clone(),color]);
  }
  function finish(){
    for(const [kind,items] of Object.entries(buckets)){
      if(!items.length)continue;
      const mesh=new T.InstancedMesh(kit[kind],kit.material,items.length);
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));});
      mesh.computeBoundingSphere();group.add(mesh);
    }
  }
  return {box,round,beam,put,cylinder,finish};
}
// At the horizon, the two long city blocks read as the stepped saloons of a liner.
function distantLiner(out){
  for(const [x,width,depth,base,height] of [[0,1760,216,0,26],[-25,1560,196,26,23],
    [-70,1300,170,49,21],[-105,860,138,70,14]]){
    const z=-82;
    out.box(x,deck+base+height/2,z,width,height,depth,ivory);
    out.box(x,deck+base+height*.54,z,width+.7,height*.47,depth+1.4,'#3c6575');
    out.box(x,deck+base+height-1.15,z,width+4,2.3,depth+4,'#eae9db');
    for(let dx=-width/2+14;dx<width/2;dx+=38){
      for(const side of [-1,1])out.box(x+dx,deck+base+height*.54,z+side*(depth/2+.8),4,height*.48,1.1,ivory);
    }
  }
  for(const [base,top,width] of [[84,214,7.8],[214,308,5.8],[308,371,3.5],[371,408,2]])
    out.round(towerX,deck+(base+top)/2,towerZ,width,top-base,width,'#889698');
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
  return new T.Vector3(towerX+r*Math.cos(a),deck+y,towerZ+r*Math.sin(a));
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
  for(const [y,w,h,color] of [[218,42,3,brass],[222,49,5,ivory],[228,51,8,'#477381'],[234,53,3,ivory],
    [288,25,3,ivory],[291.5,27,4,'#4d7886'],[295,28,2,brass],[317,11,8,ivory],
    [337,6,34,silver],[359,4.2,14,ivory],[370,3.9,8,'#bc6248'],[382,3.1,16,ivory],[396,1.8,12,'#cc7750'],[405,1.1,6,ivory]]){
    out.round(towerX,deck+y,towerZ,w,h,w,color);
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
  for(let i=1;i<hullStations.length;i++){
    const [a,aw]=hullStations[i-1],[b,bw]=hullStations[i];
    for(const side of [-1,1]){
      for(const [y,ratio] of [[55,.988],[69,.995],[80,.999]]){
        const dz=(bw-aw)*side*ratio;
        const z=(aw+bw)*side*ratio/2,length=Math.hypot(b-a,dz),yaw=-Math.atan2(dz,b-a);
        out.box((a+b)/2,y,z,length,5.8,2.8,'#345769',yaw);
        out.box((a+b)/2,y-3.3,z+.55*side,length,1.15,5.4,ivory,yaw);
      }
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
const walkZ=x=>80+6.1*Math.sin((x+394)/58)+1.7*Math.sin((x+394)/32);

function gardenFurnishings(out){
  // Two staggered groves bend around the path, with clearings at the benches.
  for(let i=0;i<39;i++){
    const x=-379+i*30.5,z=i%2===0?66.6:94.0;
    if(Math.abs(z-walkZ(x))<8)continue;
    const height=5.5+1.45*(1+Math.sin(i*2.2));
    out.round(x,deck+.28,z,7.6,.16,7.6,'#71975d');
    out.round(x,deck+height*.27,z,.58,height*.54,.58,'#876e50');
    out.put('leaf',x,deck+height*.68,z,6.9,height*.79,6.2,i%3?'#53906a':'#4a8865');
    out.put('leaf',x-1.5,deck+height*.88,z+.4,4.8,height*.46,4.9,'#79a86b');
    if(i%3!==1)continue;
    const bz=walkZ(x)+(i%2?-4.2:4.2);
    for(const dx of [-1.05,1.05])out.box(x+dx,deck+.53,bz,.22,.74,.84,'#63726a');
    for(const dz of [-.3,0,.3])out.box(x,deck+.93,bz+dz,3.1,.15,.22,'#b78a58');
    const back=bz+(i%2?-.51:.51);
    out.box(x,deck+1.43,back,3.1,.58,.14,'#b48b60');
  }
  // Shaded seating pockets sit alongside the path between the flower beds.
  for(const x of [-244,67,384,695]){
    const z=walkZ(x)>80?68:92;
    for(const dx of [-4.5,4.5])for(const dz of [-1.65,1.65])
      out.box(x+dx,deck+1.93,z+dz,.25,3.5,.25,'#927551');
    for(const dz of [-1.68,1.68])out.box(x,deck+3.79,z+dz,10.6,.34,.28,'#957a59');
    for(let j=0;j<12;j++)out.box(x-5+j*.91,deck+4.0,z,.48,.18,4.4,'#d5b286');
    out.box(x,deck+.9,z,6.1,.32,1.0,'#b58f64');
    for(const dx of [-2.4,2.4])out.box(x+dx,deck+.55,z,.28,.57,.78,'#768778');
  }
  // Raised planting beds use low foliage clusters in broad ribbons of colour.
  for(let i=0;i<14;i++){
    const x=-362+i*84,z=walkZ(x)>80?66:94;
    out.box(x,deck+.38,z,19,.6,3.5,'#d3c4a5');
    out.box(x,deck+.77,z,18.1,.28,2.85,'#547651');
    for(let j=0;j<7;j++)
      out.put('leaf',x-7.8+j*2.6,deck+.99,z+(j%2?.38:-.38),2.8,1.05,1.8,['#bd6767','#deb36e','#a885a6'][i%3]);
  }
  for(const x of [858,879,900,921,942]){
    for(const z of [42,87]){
      const side=z===42?-1:1;
      out.round(x,deck+1.95,z,.23,3.7,.23,'#b19c7b');
      for(const dx of [-3.3,3.3]){
        const cx=x+dx;
        out.box(cx,deck+.71,z-side*2.3,1.58,.55,3.7,'#b89168');
        out.box(cx,deck+1.04,z-side*2.45,1.49,.16,3.07,'#e6ddbd');
        out.beam(new T.Vector3(cx-.63,deck+1.05,z-side*1.8),new T.Vector3(cx-.63,deck+1.64,z-side*.35),.18,'#a67e55');
        for(let k=0;k<5;k++)
          out.box(cx,deck+1.08+k*.135,z-side*(1.8-k*.33),1.53,.18,.36,'#ede2c5');
      }
    }
  }
}

// One vertex-coloured surface holds the curved path, tiled pool, water and striped parasols.
function gardenSurfaces(group,resources,progress){
  const pos=[],colors=[];
  function tri(a,b,c,tint){
    const color=new T.Color(tint);
    for(const v of [a,b,c]){pos.push(v[0],deck+v[1],v[2]);colors.push(color.r,color.g,color.b);}
  }
  function quad(a,b,c,d,tint){tri(a,b,c,tint);tri(a,c,d,tint);}
  function strip(a,b,halfWidth,h,tint){
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const ox=-dz*halfWidth/l,oz=dx*halfWidth/l;
    quad([a[0]-ox,h,a[1]-oz],[a[0]+ox,h,a[1]+oz],[b[0]+ox,h,b[1]+oz],[b[0]-ox,h,b[1]-oz],tint);
  }
  function oval(cx,cz,rx,rz,h,tint){
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
      tri([cx,h,cz],[cx+rx*Math.cos(b),h,cz+rz*Math.sin(b)],[cx+rx*Math.cos(a),h,cz+rz*Math.sin(a)],tint);
    }
  }
  const path=[[-414,59],[-407,67],[-395,75]];
  for(let x=-394;x<=807;x+=8){
    path.push([x,walkZ(x)]);
  }
  path.push([817,77],[825,73],[833,69],[847,66],[855,66]);
  quad([-396,.16,63],[-396,.16,98],[809,.16,98],[809,.16,63],'#82ab69');
  for(let i=1;i<path.length;i++)strip(path[i-1],path[i],2.55,.22,'#deccac');
  for(const x of [-244,67,384,695]){
    const z=walkZ(x)>80?68:92;
    strip([x,walkZ(x)],[x,z],1.35,.225,'#deccac');
    oval(x,z,6.8,3.2,.235,'#d5c0a0');
  }
  // Rounded teak surround, white coping, pale beach shelf and deeper turquoise basin.
  oval(900,65,67,30,.24,'#ad8862');
  oval(900,65,66.4,29.6,.26,'#d0ae80');
  for(let z=38;z<=92;z+=2.8){
    const span=66*Math.sqrt(1-((z-65)/29.4)**2);
    strip([900-span,z],[900+span,z],.052,.275,'#ae916e');
  }
  oval(900,65,54,18.8,.32,'#8f9c97');
  oval(900,65,53.6,18.5,.36,'#f3f0de');
  // The shelf deepens to the east. Interpolated colours keep the water continuous.
  const waterRings=[[900,51.8,16.65,'#a6e0d3'],[902,48,14.9,'#72d1c7'],
    [904,42.6,12.85,'#43bec0'],[911,28,8.9,'#29a7b2'],[913,0,0,'#239ead']];
  function waterPoint(r,i){
    const [cx,rx,rz,tint]=r,a=i*Math.PI/24;
    pos.push(cx+rx*Math.cos(a),deck+.39,65+rz*Math.sin(a));
    const c=new T.Color(tint);colors.push(c.r,c.g,c.b);
  }
  for(let k=1;k<waterRings.length;k++){
    const outer=waterRings[k-1],inner=waterRings[k];
    for(let i=0;i<48;i++){
      waterPoint(outer,i);waterPoint(inner,i);waterPoint(outer,i+1);
      if(inner[1]){waterPoint(inner,i);waterPoint(inner,i+1);waterPoint(outer,i+1);}
    }
  }
  for(let j=0;j<4;j++){
    const x=850+j*1.55,half=Math.sqrt(Math.max(0,1-((x-900)/51.8)**2))*16.65;
    strip([x,65-half*.83],[x,65+half*.83],.29,.415,'#b6e2d5');
  }
  for(let i=0;i<49;i++){
    const x=853+(i*23.4)%94,z=51+(i*11.36)%28;
    if(((x-900)/50)**2+((z-65)/15.5)**2>.92)continue;
    const w=1.0+(i%4)*.49;
    strip([x-w,z],[x,z+.38],.065,.42,'#a7dfd8');
    strip([x,z+.38],[x+w*.71,z+.10],.065,.42,'#b6e6dd');
  }
  for(const cx of [858,879,900,921,942])for(const cz of [42,87]){
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,b=(i+1)*Math.PI/5;
      const tint=i%2?'#fff1d7':(cx===879||cx===921?'#478984':'#d47760');
      const rim=t=>[cx+3.2*Math.cos(t),3.52,cz+3.2*Math.sin(t)];
      tri([cx,4.52,cz],rim(b),rim(a),tint);
      const mid=(a+b)/2;
      tri(rim(a),rim(b),[cx+3.12*Math.cos(mid),3.25,cz+3.12*Math.sin(mid)],tint);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide});
  useDistanceBlend(mat,progress,false);
  const mesh=new T.Mesh(geom,mat);mesh.name='甲板庭園とプール';group.add(mesh);resources.push(geom,mat);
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

}

// Draw actual trapezoidal steel plates, leaving narrow dark expansion joints.
function bowPlating(group,resources,progress){
  const positions=[],colors=[];
  const stations=[[1009,78],[1021,75],[1033,69],[1045,61],[1057,51],[1069,38],[1081,24],[1092,8]];
  const paints=['#818c87','#88928a','#7f8c87','#92998c'];
  for(let i=1;i<stations.length;i++){
    const [a,aw]=stations[i-1],[b,bw]=stations[i];
    for(let j=0;j<5;j++){
      const start=-1+.4*j,end=start+.4;
      const dark=new T.Color('#505f5f'),paint=new T.Color(paints[(i*3+j)%paints.length]);
      for(const [gap,height,color] of [[0,.12,dark],[.11,.14,paint]]){
        const v=[[a+gap,start*aw+gap],[a+gap,end*aw-gap],[b-gap,end*bw-gap],[b-gap,start*bw+gap]];
        for(const k of [0,1,2,0,2,3]){
          positions.push(v[k][0],deck+height,v[k][1]);colors.push(color.r,color.g,color.b);
        }
      }
    }
  }
  // Broad triangular flukes point upward, with a raised central ridge catching the light.
  for(const side of [-1,1])for(const k of [-1,1]){
    const mounted=(x,y,d)=>[1038-.630*x+.776*d,y,side*(102.8+.776*x+.630*d)];
    const tips=[mounted(k*3.9,46.5,1.5),mounted(k*8.1,46.8,1.5),mounted(k*5.1,52.0,1.6)];
    const ridge=mounted(k*5.6,47.6,2.8);
    for(let j=0;j<3;j++){
      const shade=new T.Color(['#637480','#77858c','#4c5f6b'][j]);
      const face=[tips[j],tips[(j+1)%3],ridge];
      if(k*side>0)face.reverse();
      for(const v of face){positions.push(...v);colors.push(shade.r,shade.g,shade.b);}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.89});
  useDistanceBlend(m,progress,false);resources.push(g,m);group.add(new T.Mesh(g,m));
}

function bowEquipment(out){
  const point=(x,y,z)=>new T.Vector3(x,deck+y,z);
  for(const side of [-1,1]){
    const z=side*32,y=3.05;
    // Horizontal warping drum on bearings, with coiled rope and brake motor.
    out.box(1033,deck+.38,z,12,.48,14.5,'#485b5e');
    for(const dz of [-6,6]){
      out.box(1033,deck+1.7,z+dz,5.4,2.3,1.45,'#586f70');
      out.box(1033,deck+2.95,z+dz,3.1,.68,1.55,'#879697');
    }
    const axle=(offset)=>point(1033,y,z+offset);
    out.cylinder(axle(-7),axle(7),1.15,'#41525a');
    out.cylinder(axle(-4.6),axle(4.6),3.55,'#76654e');
    for(const dz of [-4.8,4.8])out.cylinder(axle(dz-.24),axle(dz+.24),5.25,'#a66d45');
    for(let j=0;j<13;j++){
      const a=-4.48+j*.70;
      out.cylinder(axle(a),axle(a+.57),4.15,j%2?'#b6996b':'#c1a679');
    }
    out.cylinder(axle(6.9),axle(8.65),2.55,'#687f7f');
    out.box(1030,deck+1.05,z+7.7,4.1,1.5,2.15,'#b29a65');
    // Lead through paired fairlead rollers to the flared deck pipe.
    const guides=[point(1034,2.1,z),point(1047,.85,z),point(1061,.85,side*28),point(1072,.67,side*24)];
    for(let j=1;j<guides.length;j++)out.cylinder(guides[j-1],guides[j],.72,'#ad936c');
    out.box(1061,deck+.37,side*28,4.5,.4,7,'#495d61');
    for(const dz of [-1.8,1.8]){
      out.round(1061,deck+1.32,side*28+dz,1.6,1.7,1.6,'#7c9190');
      out.round(1061,deck+2.23,side*28+dz,2,.27,2,'#43545a');
    }
    out.round(1072,deck+.36,side*24,5.2,.39,3.5,'#9baa9f');
    out.round(1072,deck+.58,side*24,3.8,.12,2.1,'#36474e');
    // The hawse pipe and stocked anchor lie against the sloping bow plating.
    const cx=1038,cz=side*102.8;
    const normal=new T.Vector3(.776,0,.630*side),tangent=new T.Vector3(-.630,0,.776*side);
    const mounted=(lateral,height,offset)=>new T.Vector3(cx,height,cz)
      .addScaledVector(tangent,lateral).addScaledVector(normal,offset);
    out.cylinder(mounted(0,59,-1),mounted(0,59,1.5),9,'#a29b80');
    out.cylinder(mounted(0,59,1.48),mounted(0,59,1.7),6.9,'#283e4b');
    for(let j=0;j<4;j++){
      const y=59-j*1.05,w=j%2?.16:.48;
      const corners=[mounted(-w,y,2),mounted(0,y+.48,2.2),mounted(w,y,2),mounted(0,y-.91,2.2)];
      for(let n=0;n<4;n++)out.beam(corners[n],corners[(n+1)%4],.27,'#8d8170');
    }
    out.cylinder(mounted(.2,54.9,2),mounted(.2,43.2,1.2),1.48,'#51606a');
    for(const k of [-1,1]){
      out.beam(mounted(.2,43.2,1.2),mounted(k*5.3,46.5,1.8),1.37,'#546571');
      out.beam(mounted(k*5.3,46.5,1.8),mounted(k*5.6,48,1.8),1.55,'#637782');
    }
  }
}

// Continuous rails follow the surveyed hull contour, including the narrowing foredeck.
function maritimeDetails(out){
  for(let i=1;i<hullStations.length;i++){
    const [a,aw]=hullStations[i-1],[b,bw]=hullStations[i];
    const count=Math.ceil(Math.hypot(b-a,bw-aw)/12);
    for(const side of [-1,1]){
      const za=side*(aw-1.3),zb=side*(bw-1.3);
      for(const h of [.58,1.28]){
        out.beam(new T.Vector3(a,deck+h,za),new T.Vector3(b,deck+h,zb),.22,ivory);
      }
      for(let n=0;n<count;n++){
        const t=n/count,x=a+t*(b-a),width=aw+t*(bw-aw);
        out.box(x,deck+.67,side*(width-1.3),.32,1.34,.32,silver);
        if(i>1&&i<8&&n%2===0){
          for(const [y,ratio] of [[55,.988],[69,.995],[80,.999]]){
            out.box(x,y,side*(width*ratio+1.2),.82,6.6,2.0,ivory);
          }
        }
      }
    }
  }
  // Orange rescue tenders hang below their paired white gravity davits.
  for(const side of [-1,1]){
    for(let x=-732;x<=550;x+=78){
      const z=side*265;
      out.put('leaf',x,61.5,z,15.4,4.1,5.6,'#db7846');
      out.box(x,63.2,z,9.6,1.45,4.2,'#d9d9c6');
      out.box(x,63.5,z+side*2.1,6.8,.58,.18,ink);
      for(const dx of [-4.6,4.6]){
        out.beam(new T.Vector3(x+dx,65,side*259),new T.Vector3(x+dx,73,side*263.7),.9,ivory);
        out.box(x+dx,72.9,side*264.6,.74,.7,2.3,ivory);
        out.box(x+dx,68.4,z,.22,8.5,.22,ink);
      }
    }
  }
  bowEquipment(out);
  // Seaward maintenance strip: painted work bays, lashed stores and ventilation hatches.
  out.box(-26,deck+.11,207,1690,.18,43,'#a6a99d');
  for(const z of [186.5,227.5])out.box(-26,deck+.25,z,1690,.11,.56,'#e8d49c');
  for(let x=-811;x<775;x+=96){
    out.box(x,deck+.25,207,.32,.10,40,'#858e88');
    out.box(x+23,deck+.38,219,16,.43,9,'#718889');
    for(let j=0;j<6;j++)out.box(x+17+j*2.3,deck+.65,219,.64,.24,7,'#a8b5ad');
    for(const dx of [-8,8])out.box(x+dx,deck+.29,193,1.15,.13,6,'#dfbb64',-.64);
  }
  for(const x of [-660,-292,150,574]){
    for(let k=0;k<3;k++){
      const cx=x+k*14;
      out.box(cx,deck+1.45,211,12,2.9,3.1,k%2?'#a36e53':'#637f81');
      for(let j=0;j<8;j++)out.box(cx-5+j*1.45,deck+1.45,212.57,.19,2.55,.1,'#c7b699');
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
      basicCity(mid);tower(mid);lattice(mid);airfield(mid);seaTerminal(mid);gardenFurnishings(mid);mid.finish();
      gardenSurfaces(city,resources,progress);
      facades(city,resources,progress);
    }
    if(city)city.visible=t>0;
    if(distance<1950&&!streets){
      streets=new T.Group();streets.name='甲板上の人の縮尺';root.add(streets);
      const near=batch(streets,cityKit);cityDetails(near);promenade(near);maritimeDetails(near);near.finish();
      bowPlating(streets,resources,progress);
    }
    if(streets)streets.visible=distance<2000;
  }
  return {root,update,dispose(){
    root.traverse(object=>{if(object.isInstancedMesh)object.dispose();});
    resources.forEach(r=>r.dispose());root.clear();
  }};
}
