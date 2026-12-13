import * as T from 'three';
import {addShipPool} from './island-pool.mjs?v=pool-cove-1';
import {shipPose,shipSpeed,shipToWorld} from './island-voyage.mjs?v=liner-sailing-1';

const deck=90, towerX=-125, towerZ=-90, runwayZ=135;
const ivory='#e5e3ce', silver='#becac4', brass='#d3a86a', ink='#20454e';
const hullStations=[[-1100,105],[-1040,206],[-925,249],[-780,260],[575,260],[770,252],[890,228],[990,162],[1055,82],[1100,2]];
const poolWater={x:900,z:65,rx:51.8,rz:16.65,innerX:35,innerZ:6.7,current:1.38,level:deck+.39,depth:2.4,diveLayer:29,
  bay:{x:909,z:40.5,rz:35}};
const poolSeats=[[859,83.5],[879,87.7],[900,88.8],[921,87.7],[941,83.5],
  [859,33.6],[878,25.6],[930,27.2],[941,33.6]];
export const deckWalkLayout={deck,hull:hullStations,pool:poolWater};
const towerLevels=[[0,32],[57,23],[124,16],[195,12],[227,11],[242,10.5],[287,4.8],[317,3.8]];
const saloons=[[0,1760,216,0,26],[-25,1560,196,26,23],[-70,1300,170,49,21],[-105,860,138,70,14]];
const saloonZ=-82;
const mast=[[84,214,7.8],[214,308,5.8],[308,371,3.5],[371,408,2]];

function saloonMast(out){
  for(const [base,top,width] of mast)
    out.round(towerX,deck+(base+top)/2,towerZ,width,top-base,width,'#889698');
}
function saloonFronts(out){
  for(const [cx,width,depth,base,height] of saloons){
    out.box(cx,deck+base+height/2,saloonZ,width,height,depth,ivory);
    out.box(cx,deck+base+height*.54,saloonZ,width+.7,height*.47,depth+1.4,'#3c6575');
    out.box(cx,deck+base+height-1.15,saloonZ,width+4,2.3,depth+4,'#eae9db');
    for(let dx=-width/2+14;dx<width/2;dx+=38){
      for(const side of [-1,1])out.box(cx+dx,deck+base+height*.54,saloonZ+side*(depth/2+.8),4,height*.48,1.1,ivory);
    }
  }
}

const skybridgeDistricts=[
  {xs:[-373,-259],doorX:-364,z:-14,width:55,depth:47,heights:[89,82],bridge:63,trim:'#c39458',glazing:'#487a81',warm:true},
  {xs:[68,184],doorX:76,z:-18,width:51,depth:42,heights:[81,89],bridge:46,trim:'#92babe',glazing:'#507d92',warm:false}
];
function twinLobby(out,site){
  const {xs:[x],z,width:w,depth:d,doorX,trim,warm}=site;
  const front=z+d/2-1.5,back=front-23,roomHalf=11,opening=3.5,floor=deck+.62;
  const wall=warm?'#c7bfac':'#bfccc6',frame=warm?'#836e52':'#597f80';
  const left=x-(w-3)/2,right=x+(w-3)/2;
  for(const [a,b] of [[left,doorX-roomHalf],[doorX+roomHalf,right]]){
    if(b>a)out.box((a+b)/2,deck+3.78,z,b-a,6.96,d-3,'#477078');
  }
  const rear=z-d/2+1.5;
  out.box(doorX,deck+3.75,(back+rear)/2,roomHalf*2,6.9,back-rear,wall);
  for(const side of [-1,1]){
    const jamb=doorX+side*(opening+.10);
    out.box(jamb,floor+2.22,front,.20,4.44,.31,trim);
    out.box(doorX+side*(roomHalf-.12),floor+3.10,(back+front)/2,.24,6.2,23,wall);
    out.box(doorX+side*(roomHalf-.29),floor+.46,(back+front)/2,.14,.78,23,frame);
    const lightX=doorX+side*(opening+(roomHalf-opening)/2);
    out.box(lightX,floor+.28,front,roomHalf-opening,.55,.29,frame);
    out.box(lightX,floor+4.35,front,roomHalf-opening,.15,.29,silver);
    for(let j=0;j<3;j++)out.box(doorX+side*(opening+.37+j*2.7),floor+2.35,front,.11,4.0,.15,silver);
    out.box(doorX+side*(opening+.55),floor+1.32,front-.26,.09,.75,.08,trim);
  }
  out.box(doorX,floor+5.46,front,roomHalf*2,2.0,.4,wall);
  out.box(doorX,floor+4.54,front,7.45,.18,.41,trim);
  out.box(doorX,floor+6.56,(front+back)/2,roomHalf*2,.3,23.25,wall);
  for(const side of [-1,1]){
    out.box(doorX+side*5.7,floor+6.36,(front+back)/2,.23,.08,21,'#fff1c7');
    out.box(doorX+side*9.8,floor+.30,back+6.7,1.1,.55,4.7,frame);
    out.box(doorX+side*9.8,floor+.63,back+6.7,1.24,.22,4.9,warm?'#b48b66':'#739891');
  }
  for(let j=0;j<4;j++){
    const cz=front-3.5-j*4.6;
    out.box(doorX,floor+.018,cz,20.6,.027,.045,'#a69f90');
  }
  if(warm){
    out.box(doorX,floor+2.45,back+.22,17.4,4.75,.39,'#74644f');
    for(let i=-8;i<=8;i++)out.box(doorX+i,floor+2.45,back+.46,.075,4.55,.08,'#a68a69');
    out.box(doorX,floor+.60,back+3.5,8.6,1.2,2.1,'#695e4c');
    out.box(doorX,floor+1.28,back+3.5,8.95,.16,2.4,'#c4b395');

  }else{
    out.box(doorX,floor+2.38,back+.18,18,4.7,.28,'#456f71');
    for(let i=-4;i<=4;i++)out.box(doorX+i*1.82,floor+2.45,back+.45,.10,4.4,.14,'#8bada5');
    for(let row=0;row<3;row++)for(let j=0;j<12;j++){
      const x=doorX-8+j*1.32,y1=floor+2.35+row*.39+Math.sin(j*.58+row*.5)*.52;
      const y2=floor+2.35+row*.39+Math.sin((j+1)*.58+row*.5)*.52;
      out.beam(new T.Vector3(x,y1,back+.55),new T.Vector3(x+1.32,y2,back+.55),.052,'#b8c7a6');
    }
    out.box(doorX,floor+.65,back+2.4,4.8,.23,1.1,'#ae8862');
    for(const side of [-1,1]){
      const cx=doorX+5.4*side;
      out.box(cx,floor+.36,back+2.75,5.25,.72,2.6,'#a69c84');
      out.box(cx,floor+.75,back+2.75,4.98,.11,2.35,'#647e57');
      for(let i=0;i<3;i++){
        const px=cx+side*(i-1)*1.42,pz=back+2.7+(i%2)*.42;
        const h=[1.53,2.70,1.95][(i+(side>0?1:0))%3];
        out.round(px,floor+.77+h*.44,pz,.13,h*.9,.13,'#8e7756');
        const tips=floor+.78+h;
        for(let k=0;k<6;k++){
          const angle=k*Math.PI/3+i*.83;
          const fx=px+Math.cos(angle)*.45,fz=pz+Math.sin(angle)*.45;
          out.put('leaf',fx,tips-.12+(k%2)*.11,fz,1.38,.40,.49,k%2?'#749e72':'#588767',-angle);
        }
      }
    }
  }
}

function lobbyShipModel(streets,kit,resources){
  const site=skybridgeDistricts[0],model=new T.Group();
  model.name='西棟ロビー・海上都市船の展示模型';
  model.position.set(site.doorX,deck+2.0,site.z+site.depth/2-21);
  model.rotation.y=.15;model.scale.setScalar(.00377);
  buildHull(model,resources);
  model.children[0].name='展示模型の船殻';
  const details=batch(model,kit);
  saloonFronts(details);saloonMast(details);tower(details);deckOutline(details);
  for(let x=-820;x<850;x+=80)details.box(x,deck+1.05,runwayZ,36,.55,2.7,ivory);
  details.round(330,deck+1,-155,52,1.6,52,'#56857f');
  details.finish();streets.add(model);
}

function createLobbyDoors(group,kit,resources){
  const glassMaterial=new T.MeshBasicMaterial({color:'#94c3c4',transparent:true,opacity:.25,side:T.DoubleSide,depthWrite:false});
  glassMaterial.forceSinglePass=true;
  const plane=new T.PlaneGeometry(1,1),glass=new T.InstancedMesh(plane,glassMaterial,4);
  const frames=new T.InstancedMesh(kit.box,kit.material,16);
  glass.name='西東ロビーの可動ガラス戸';frames.name='西東ロビーの戸の枠';
  group.add(glass,frames);resources.push(glassMaterial,plane);
  const transform=new T.Object3D(),previous=[null,null];
  function place(mesh,i,x,y,z,w,h,d){
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);
  }
  for(let i=0;i<16;i++)frames.setColorAt(i,new T.Color(i%4===3?'#bad4cc':'#799593'));
  function update(west,east){
    let changed=false;
    for(let i=0;i<2;i++){
      const openness=T.MathUtils.clamp(i===0?west:east,0,1);if(openness===previous[i])continue;
      previous[i]=openness;changed=true;
      const site=skybridgeDistricts[i],z=site.z+site.depth/2-1.5+.14;
      for(let j=0;j<2;j++){
        const side=j===0?-1:1,leaf=i*2+j,cx=site.doorX+side*(1.765+openness*3.58);
        place(glass,leaf,cx,deck+2.88,z,3.5,4.38,1);
        place(frames,leaf*4,cx-side*1.72,deck+2.85,z,.065,4.45,.08);
        place(frames,leaf*4+1,cx,deck+.72,z,3.5,.13,.09);
        place(frames,leaf*4+2,cx,deck+5.03,z,3.5,.11,.085);
        place(frames,leaf*4+3,cx,deck+1.90,z+.01,3.38,.065,.055);
      }
    }
    if(changed){
      glass.instanceMatrix.needsUpdate=true;frames.instanceMatrix.needsUpdate=true;
      glass.computeBoundingSphere();frames.computeBoundingSphere();
    }
  }
  return update;
}

function pairedTowers(out){
  for(const site of skybridgeDistricts){
    const {xs,z,width:w,depth:d,heights,bridge,trim,glazing,warm}=site;
    for(const [i,x] of xs.entries()){
      const h=heights[i],crown=warm?9:13,body=h-crown,orientation=i===0?1:-1;
      out.box(x,deck+.31,z,w+5,.62,d+5,'#c6c6b7');
      if(i===0)twinLobby(out,site);
      else out.box(x,deck+3.95,z,w-3,7,d-3,'#395f67');
      out.box(x,deck+7.7,z,w+2,1.3,d+2,ivory);
      out.box(x+orientation*w*.16,deck+5.55,z+d*.5+1.9,w*.52,.7,7,trim);
      out.box(x,deck+(body+8)/2,z,w,body-8,d,glazing);
      for(const side of [-1,1]){
        for(const end of [-1,1])out.box(x+side*(w/2-.55),deck+(body+7)/2,z+end*(d/2-.48),1.65,body-7,1.55,ivory);
        for(let f=12;f<body-1;f+=7.2)
          out.box(x,deck+f,z+side*(d*.5+.59),w-.9,.38,1.15,'#a6bcba');
      }
      if(warm){
        for(const face of [-1,1]){
          const front=z+face*(d/2+1.05),outer=x-orientation*(w/2-2);
          for(let y=9;y<body-4;y+=22){
            const end=Math.min(body,y+22),mid=(y+end)/2;
            out.beam(new T.Vector3(outer,deck+y,front),new T.Vector3(outer+orientation*9,deck+mid,front),1.0,trim);
            out.beam(new T.Vector3(outer+orientation*9,deck+mid,front),new T.Vector3(outer,deck+end,front),1.0,trim);
          }
        }
        out.box(x,deck+body+.35,z,w+1.4,.85,d+1.4,ivory);
        out.box(x-orientation*2.4,deck+body+crown*.46,z,w*.78,crown*.88,d*.76,'#4e777a');
        out.box(x-orientation*2.4,deck+h-.30,z,w*.86,.65,d*.84,trim);
      }else{
        out.box(x,deck+body+.36,z,w+1.7,.88,d+1.6,ivory);
        out.box(x-orientation*w*.14,deck+body+crown*.49,z,w*.63,crown-.7,d*.8,glazing);
        out.box(x-orientation*w*.14,deck+h-.20,z,w*.69,.85,d*.86,ivory);
        for(const dx of [-.38,-.15,.10,.35])out.box(x+dx*w,deck+body*.52,z+d*.5+1.02,.76,body*.94,2.15,trim);
        out.box(x+orientation*w*.34,deck+body+1.03,z,w*.14,.55,d*.78,'#81a382');
      }
    }
    const a=xs[0]+w/2-.9,b=xs[1]-w/2+.9,cx=(a+b)/2,len=b-a;
    const floor=deck+bridge,height=warm?6.3:5.1,depth=warm?9.4:10.4;
    out.box(cx,floor-.63,z,len,1.26,depth+1.3,trim);
    out.box(cx,floor+height+.22,z,len,.55,depth+1.05,ivory);
    for(const side of [-1,1]){
      const f=z+side*depth*.5;
      out.box(cx,floor+1.06,f,len,1.72,.38,'#609096');
      out.box(cx,floor+.23,f,len,.25,.64,ivory);
      if(warm){
        const bays=7;
        for(let j=0;j<bays;j++){
          const x0=a+len*j/bays,x1=a+len*(j+1)/bays;
          out.beam(new T.Vector3(x0,floor+(j%2?height:.25),f),new T.Vector3(x1,floor+(j%2?.25:height),f),.55,trim);
        }
      }else{
        for(let x=a+4;x<b;x+=5.6)out.box(x,floor+height/2,f,.38,height,.55,ivory);
        out.box(cx,floor+height-.69,f,len,.56,.46,'#79a6aa');
      }
    }
    for(const edge of [a,b])out.box(edge,floor+height/2,z,1.9,height+1.1,depth+1.65,'#597c80');
    out.box(cx,deck+.13,z,len,.24,depth*2.7,'#b9b8a4');
    for(const side of [-1,1]){
      out.box(cx,deck+.48,z+side*9.5,len*.72,.68,2.6,'#a7ba9b');
      for(let x=a+8;x<b-4;x+=12)out.put('leaf',x,deck+1.34,z+side*9.5,4.6,1.7,1.9,'#709274');
    }
  }
}

function streetBlocks(){
  const blocks=[];
  for(const [tier,[cx,width,depth,base,h]] of saloons.entries()){
    const left=cx-width/2,right=cx+width/2;
    for(const side of [-1,1]){
      const outer=saloonZ+side*depth/2;
      const inner=side===1?-43:-106;
      const cuts=[[-763,-754],[-670,-659],[-519,-509],[-413,-400],[-280,-268],[-166,-83],
        [24,35],[145,157],[221,231],[400,411],[549,560],[654,665],[768,778]];
      if(side<0)cuts.push([245,424]);
      for(const {xs,width} of skybridgeDistricts){
        cuts.push(side>0?[xs[0]-width/2-7,xs[1]+width/2+7]:[xs[0]+width/2-3,xs[1]-width/2+3]);
      }
      let a=left;
      for(const [l,r] of cuts.sort((a,b)=>a[0]-b[0]).concat([[right,right]])){
        if(r<a||l>right)continue;
        if(l-a>7)blocks.push({tier,a,b:l,outer,inner,side,base,h,cx,width});
        a=Math.max(a,r);
      }
    }
  }
  return blocks;
}
const blocks=streetBlocks();

function buildHull(root,resources,lighting){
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
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 platePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nplatePoint=position;');
    shader.fragmentShader='varying vec3 platePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(platePoint.y>2.9 && platePoint.y<39.){
        float x=platePoint.x,y=platePoint.y;
        float line=8.+3.6*sin(x*.009)+16.*smoothstep(610.,1060.,x);
        float aa=clamp(fwidth(y)*.5,.11,2.);
        float trim=1.-smoothstep(.42,.42+aa,abs(y-line-2.8));
        float wave=1.-smoothstep(1.9,1.9+aa,abs(y-line));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.025,.41,.44),wave);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.57,.18),trim);
        diffuseColor.rgb+=vec3(.03,.055,.064)*smoothstep(3.,36.,y);
      }
      float nearSteel=1.-smoothstep(350.,1450.,length(vViewPosition));
      if(nearSteel>.001 && platePoint.y<48.){
        float s=platePoint.x+.26*abs(platePoint.z),y=platePoint.y;
        float course=floor((y+3.)/5.6);
        vec2 tile=vec2((s+mod(course,2.)*9.)/21.,(y+3.)/5.6);
        vec2 seam=min(fract(tile),1.-fract(tile))*vec2(21.,5.6);
        float weld=1.-smoothstep(.025,.12+fwidth(s)*.35,min(seam.x,seam.y));
        float plate=sin(dot(floor(tile),vec2(2.57,4.29)));
        float streak=pow(.5+.5*sin(s*.36+sin(s*.09)),7.)*(1.-smoothstep(4.,25.,y));
        diffuseColor.rgb*=1.+nearSteel*(plate*.026-.12*weld-.065*streak);
        vec2 port=vec2(mod(s+9.,18.)-9.,y-42.8);
        float oval=length(port/vec2(.94,.71));
        float rim=1.-smoothstep(.84,1.04+fwidth(oval)*.5,oval);
        float glass=1.-smoothstep(.57,.81+fwidth(oval)*.5,oval);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.38,.35),nearSteel*rim);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.049,.102,.13),nearSteel*glass);
        float station=min(abs(platePoint.x-1034.),abs(platePoint.x+1017.));
        float band=min(fract((y-1.)/1.8),1.-fract((y-1.)/1.8))*1.8;
        float tick=1.-smoothstep(.10,.17+fwidth(y)*.45,band);
        float lengthTick=mix(.61,1.16,mod(floor((y-.1)/1.8),2.));
        float gauge=tick*(1.-smoothstep(lengthTick,lengthTick+.16,station))*step(1.,y)*(1.-smoothstep(12.,12.4,y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.74,.65),nearSteel*gauge);
      }`);
  };
  material.customProgramCacheKey=()=>'liner-steel-plates';
  lighting?.shade(material);
  const hull=new T.Mesh(g,material);hull.name='藍色の船殻と甲板';root.add(hull);
}

function batch(group,kit){
  const buckets={box:[],round:[],leaf:[]},dummy=new T.Object3D();
  function put(kind,x,y,z,w,h,d,color,rotation=0,tilt=0){
    dummy.position.set(x,y,z);dummy.rotation.set(tilt,rotation,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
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
  function finish(scaleDetails=false){
    for(const [kind,items] of Object.entries(buckets)){
      if(!items.length)continue;
      const mesh=new T.InstancedMesh(kit[kind],kit.material,items.length);
      if(scaleDetails&&kind!=='leaf'){
        const thin=[];let farCount=0;
        for(const item of items){
          const {x,y,z}=dummy.scale.setFromMatrixScale(item[0]);
          const small=Math.max(x,y,z)<8&&((x<.35)+(y<.35)+(z<.35)>=2);
          if(small)thin.push(item);else items[farCount++]=item;
        }
        if(thin.length){
          const nearCount=items.length;
          for(let j=0;j<thin.length;j++)items[farCount+j]=thin[j];
          const eye=new T.Vector3(),size=new T.Vector2();
          const bounds=new T.Box3(new T.Vector3(-1105,85,-270),new T.Vector3(1105,187,270));
          mesh.onBeforeRender=(renderer,scene,camera)=>{
            eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(dummy.matrix.copy(mesh.matrixWorld).invert());
            const focal=renderer.getDrawingBufferSize(size).y*camera.projectionMatrix.elements[5]*.5;
            mesh.count=camera.isPerspectiveCamera&&bounds.distanceToPoint(eye)>.42*focal?farCount:nearCount;
          };
        }
      }
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));});
      mesh.computeBoundingSphere();group.add(mesh);
    }
  }
  return {box,round,beam,put,cylinder,finish};
}
function useDistanceBlend(material,progress,distant=false){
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
  const a=leg*2*Math.PI/3;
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
  for(const [base,top,width] of mast){
    const start=Math.max(244,base);
    if(top>start)out.round(towerX,deck+(start+top)/2,towerZ,width,top-start,width,'#889698');
  }
  for(const [y,w,h,color] of [[288,25,3,ivory],[291.5,27,4,'#4d7886'],[295,28,2,brass],[317,11,8,ivory],
    [337,6,34,silver],[359,4.2,14,ivory],[370,3.9,8,'#bc6248'],[382,3.1,16,ivory],[396,1.8,12,'#cc7750'],[405,1.1,6,ivory]]){
    out.round(towerX,deck+y,towerZ,w,h,w,color);
  }
}
function towerInterior(city,kit,resources,progress){
  const group=new T.Group();group.name='塔内の昇降路と展望室';city.add(group);
  const out=batch(group,kit),positions=[],colors=[];
  const low=93.05,high=324.5;
  const vertex=(x,y,z)=>new T.Vector3(towerX+x,y,towerZ+z);
  function quad(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const p of [a,b,c,a,c,d]){
      positions.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b);
    }
  }
  function ring(inner,outer,top,thick,tint,entry=false,square=false){
    const n=48,gap=entry===true?.40:entry||0;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      if(gap&&Math.abs((a+b)/2-Math.PI/2)<gap)continue;
      const point=(angle,r,y,isInner=false)=>{
        if(square&&isInner)r/=Math.max(Math.abs(Math.cos(angle)),Math.abs(Math.sin(angle)));
        return vertex(Math.cos(angle)*r,y,Math.sin(angle)*r);
      };
      const ai=point(a,inner,top,true),bi=point(b,inner,top,true);
      const ao=point(a,outer,top),bo=point(b,outer,top);
      const down=v=>v.clone().add(new T.Vector3(0,-thick,0));
      quad(ai,bi,bo,ao,tint);quad(ao,bo,down(bo),down(ao),tint);
      quad(ai,down(ai),down(bi),bi,tint);quad(down(ai),down(ao),down(bo),down(bi),tint);
      if(gap){quad(ai,ao,down(ao),down(ai),tint);quad(bi,down(bi),down(bo),bo,tint);}
    }
  }
  ring(7.8,41,92,2,'#b59e7e',true);ring(7.8,33,93.02,1.05,'#d0c9b8',true);
  const approachTop=vertex(0,low,27),approachBottom=vertex(0,90.62,45);
  const offset=(p,x,y=0)=>p.clone().add(new T.Vector3(x,y,0));
  quad(offset(approachTop,-3.3),offset(approachBottom,-3.3),offset(approachBottom,3.3),offset(approachTop,3.3),'#ded1b7');
  out.box(towerX,low-.2,towerZ+14.72,6.6,.4,24.56,'#ded1b7');
  for(const side of [-1,1]){
    out.beam(offset(approachBottom,side*3.18,1.02),offset(approachTop,side*3.18,1.02),.075,brass);
    for(let j=0;j<=6;j++){
      const p=approachBottom.clone().lerp(approachTop,j/6);
      out.box(towerX+side*3.18,p.y+.49,p.z,.10,.98,.10,silver);
    }
    for(const z of [13,23])out.box(towerX+side*3.14,low+2.5,towerZ+z,.28,5,.28,ink);
    out.box(towerX+side*3.16,low+.45,towerZ+17.7,.23,.90,18.5,'#a8b9ad');
    const x=towerX+side*2.67;
    out.box(x,(low+high+4)/2,towerZ,.25,high-low+4,.35,ink);
    out.box(x-side*.15,(low+high+4)/2,towerZ,.10,high-low+4,.50,silver);
    for(let y=low+10;y<high-5;y+=20){
      out.beam(vertex(side*2.78,y,0),vertex(side*4.4,y+.8,0),.19,'#939f95');
    }
  }
  for(let y=100;y<high-2;y+=5)for(const side of [-1,1]){
    const x=towerX+side*2.82;
    out.box(x,y,towerZ,.17,.50,.62,'#778d8b');
    for(const dz of [-.23,.23])out.box(x-side*.11,y,towerZ+dz,.085,.16,.12,brass);
    if(y%25===0){
      out.box(towerX+side*3.55,y,towerZ+1.1,.23,.28,2.55,'#496a70');
      out.box(towerX+side*3.40,y+.025,towerZ+1.10,.06,.09,2.46,'#dec595');
    }
  }
  const floorTop=93.02,gap=[9*Math.PI/24,15*Math.PI/24];
  const railRun=(a,b)=>{
    const n=Math.max(1,Math.round(a.distanceTo(b)/2.15));
    out.beam(offset(a,0,1.02),offset(b,0,1.02),.075,brass);
    for(let j=0;j<=n;j++){const p=a.clone().lerp(b,j/n);out.box(p.x,floorTop+.49,p.z,.10,.98,.10,silver);}
  };
  for(let i=15;i<57;i++){
    const at=a=>vertex(32.7*Math.cos(a),floorTop,32.7*Math.sin(a));
    railRun(at(i*Math.PI/24),at((i+1)*Math.PI/24));
  }
  for(const [angle,side] of [[gap[0],-1],[gap[1],1]]){
    const n=new T.Vector3(-Math.sin(angle)*side*.2,0,Math.cos(angle)*side*.2);
    const at=r=>vertex(r*Math.cos(angle),floorTop,r*Math.sin(angle)).add(n);
    railRun(at(9.4),at(32.7));
  }
  out.box(towerX,low+5.10,towerZ+18,6.65,.23,12,'#d0bc91');
  for(const [y,side] of [[low,1],[high,-1]]){
    for(const x of [-1.24,1.24]){
      out.box(towerX+x,y+1.54,towerZ+side*2.56,.16,3.08,.20,'#798e89');
    }
    out.box(towerX,y+3.11,towerZ+side*2.56,2.68,.21,.21,brass);
  }
  ring(16,21,deck+219.5,3,brass,.14);ring(17,24.5,deck+224.5,5,ivory,.14);
  ring(19,25.5,deck+232,8,'#477381',.14);
  ring(2.44,26.5,high,2.5,'#d4c9b0',.14,true);
  ring(2.8,26.5,high+4.15,.38,ivory,false,true);
  for(const radius of [15.3,18.2,23.2])ring(radius,radius+.075,high+.008,.008,'#ad9874');
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,point=(r,y)=>vertex(r*Math.cos(a),y,r*Math.sin(a));
    out.beam(point(5.5,high+3.72),point(25.6,high+3.72),.17,'#ad9c80');
    out.beam(point(13,high+3.62),point(23,high+3.62),.07,'#fff1cd');
  }
  const glass=[],slotGlass=[];
  for(let i=11;i<13;i++)for(const y of [high,high-2.5]){
    const a=i*Math.PI/24,b=(i+1)*Math.PI/24,at=(angle,r)=>{
      const square=r<3?r/Math.max(Math.abs(Math.cos(angle)),Math.abs(Math.sin(angle))):r;
      return vertex(square*Math.cos(angle),y,square*Math.sin(angle));
    };
    for(const v of [at(a,2.44),at(b,2.44),at(b,26.5),at(a,2.44),at(b,26.5),at(a,26.5)])slotGlass.push(v.x,v.y,v.z);
  }
  for(let i=0;i<36;i++){
    const point=(j,r,h)=>vertex(r*Math.cos(j*Math.PI/18),high+h,r*Math.sin(j*Math.PI/18));
    const a=point(i,25.6,.20),b=point(i+1,25.6,.20),c=point(i+1,25.6,3.78),d=point(i,25.6,3.78);
    for(const v of [a,b,c,a,c,d])glass.push(v.x,v.y,v.z);
    out.beam(a,d,.095,'#849b94');
    out.beam(point(i,25.3,.98),point(i+1,25.3,.98),.075,brass);
    out.beam(point(i,25.6,.19),point(i+1,25.6,.19),.38,'#849b94');
  }
  function surface(name,vertices,material,shades){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    if(shades)geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    geometry.computeVertexNormals();const mesh=new T.Mesh(geometry,material);mesh.name=name;
    group.add(mesh);resources.push(geometry,material);useDistanceBlend(material,progress);
    if(shades)kit.lighting.shade(material);
  }
  out.finish();
  surface('塔の玄関・中央昇降路を囲む展望床',positions,
    new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide}),colors);
  surface('展望回廊の連続窓',glass,new T.MeshBasicMaterial({color:'#badede',transparent:true,opacity:.07,side:T.DoubleSide,depthWrite:false}));
  surface('展望床のガラス帯',slotGlass,new T.MeshBasicMaterial({color:'#a9d6d8',transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}));
}
function basicCity(out){
  pairedTowers(out);
  for(const {tier,a,b,outer,inner,side,base,h,cx,width} of blocks){
    const x=(a+b)/2,w=b-a,z=(outer+inner)/2,d=Math.abs(outer-inner);
    const arcade=tier===0?6:0;
    if(arcade){
      const wall=side===1?outer-14:outer+4;
      out.box(x,deck+arcade/2,(wall+inner)/2,w,arcade,Math.abs(wall-inner),'#5f878b');
    }
    out.box(x,deck+base+(h+arcade)/2,z,w,h-arcade,d,ivory);
    out.box(x,deck+base+h*.54,z,w+.7,h*.47,d+1.4,'#3c6575');
    out.box(x,deck+base+h-1.15,z,w+4,2.3,d+4,'#eae9db');
    for(let pier=cx-width/2+14;pier<cx+width/2;pier+=38){
      if(pier<a+2||pier>b-2)continue;
      out.box(pier,deck+base+h*.54,outer+side*.8,4,h*.48,1.1,ivory);
    }
  }
  out.box(844,deck+7,-30,118,14,56,ivory);
  out.box(854,deck+19,-30,109,10,52,ink);
  out.box(854,deck+25,-30,117,2.8,59,ivory);
  out.box(850,deck+28,-30,62,4.5,30,silver);
  out.box(854,deck+24.36,-30,117.18,.84,59.17,ink);
  out.box(854,deck+24.96,-30,117.23,.34,59.22,brass);
  for(const side of [-1,1]){
    out.box(844,deck+8,-30+side*28.08,118,.72,.33,brass);
    out.box(844,deck+4.7,-30+side*28.09,118,4.02,.46,'#325c66');
    for(let j=0;j<12;j++)out.box(789+j*10,deck+4.7,-30+side*28.27,.72,4.1,.37,ivory);
  }
  for(let j=0;j<6;j++)out.box(823+j*6.6,deck+30.53,-30,4.69,.58,26.7,ink);
}
function passengerGlass(root,kit,resources,night){
  const mat=new T.MeshStandardMaterial({color:'#275365',roughness:.26,metalness:.16});
  resources.push(mat);
  mat.onBeforeCompile=shader=>{
    shader.uniforms.linerNight=night;
    shader.vertexShader='varying vec3 cabin;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      cabin=vec3((position.x+.5)*length(instanceMatrix[0].xyz)/5.8,position.y+.5,
        dot(instanceMatrix[3].xyz,vec3(.71,.51,.17)));`);
    shader.fragmentShader='varying vec3 cabin; uniform float linerNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float room=fract(sin(floor(cabin.x)+floor(cabin.z)*71.3)*3762.16);
      vec2 pane=fract(cabin.xy);
      float aa=min(.25,fwidth(cabin.x)*.55);
      float border=smoothstep(.02-aa,.06+aa,min(pane.x,1.-pane.x));
      float glass=border*smoothstep(.06,.12,pane.y)*(1.-smoothstep(.88,.98,pane.y));
      float shade=smoothstep(.63+.28*room,.67+.28*room,pane.y);
      float curtain=(1.-smoothstep(.09,.17,min(pane.x,1.-pane.x)))*step(.5,room);
      float sill=1.-smoothstep(.25,.29,pane.y);
      float furnishing=sill*step(.25,room)*smoothstep(.25,.29,pane.x);
      float rail=1.-smoothstep(.01,.034+aa*.4,abs(pane.y-.22));
      float reflection=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      vec3 sky=mix(vec3(.022,.069,.092),vec3(.15,.37,.45),pane.y*.6+reflection*.52);
      vec3 interior=mix(vec3(.76,.29,.065),vec3(1.,.78,.44),room);
      sky*=1.-.35*shade-.23*curtain-.44*furnishing;
      vec3 glow=interior*smoothstep(.32,.52,room)*(.55+.4*pane.y)*(1.-shade*.58-curtain*.29-furnishing*.53);
      diffuseColor.rgb=mix(vec3(.55,.62,.58),vec3(.018,.056,.075),glass*(1.-rail*.65));
      totalEmissiveRadiance+=mix(sky*(.56+room*.33),glow+.09*sky,linerNight)*glass
        + vec3(1.,.56,.22)*linerNight*(1.-smoothstep(.01,.06,pane.y));`);
  };
  const group=new T.Group();group.name='海を映す三層の客室';root.add(group);
  return batch(group,{...kit,material:mat});
}

function linerCrest(root,resources){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff2cd';c.font='bold 89px sans-serif';c.textAlign='center';
  c.fillText('M  I  R  A  I',598,96);
  c.strokeStyle='#efbf73';c.lineWidth=6;
  c.beginPath();c.arc(238,59,39,Math.PI,Math.PI*2);c.stroke();
  for(const y of [64,81,98]){
    c.beginPath();c.moveTo(169,y);c.bezierCurveTo(222,y-32,253,y+30,307,y-5);c.stroke();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mat=new T.MeshBasicMaterial({map,alphaTest:.2,side:T.DoubleSide});
  const vertices=[],uv=[];
  for(const s of [-1,1])for(const cx of [-583,439]){
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const y=16.6+14*v;
      vertices.push(cx+s*(u-.5)*112,y,s*(260*(.91+.058*(y-3)/36)+.24));uv.push(u,v);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const mesh=new T.Mesh(geo,mat);mesh.name='両舷の朝日と船名';root.add(mesh);
  resources.push(map,mat,geo);
}

function towerBeacon(root,resources){
  const rotor=new T.Group();rotor.name='電波塔の回転灯';
  rotor.position.set(towerX,deck+399,towerZ);root.add(rotor);
  const common={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false};
  function add(geometry,vertexShader,fragmentShader){
    const material=new T.ShaderMaterial({...common,vertexShader,fragmentShader});
    const mesh=new T.Mesh(geometry,material);rotor.add(mesh);
    resources.push(geometry,material);
    return mesh;
  }
  const cone=new T.CylinderGeometry(59,2.3,740,32,1,true);
  cone.translate(0,370,0).rotateZ(-Math.PI/2-.055);
  add(cone,`
    varying float reach;
    varying float edge;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      reach=uv.y;
      edge=dot(normalMatrix*normal,normalize(-p.xyz));
      gl_Position=projectionMatrix*p;
    }`,`
    varying float reach;
    varying float edge;
    void main(){
      float beam=smoothstep(0.,.88,edge);
      float fade=(1.-smoothstep(.01,1.,reach))/(1.+reach*3.);
      gl_FragColor=vec4(mix(vec3(1.,.90,.62),vec3(.64,.84,1.),reach),beam*fade*.65);
    }`);
  const halo=add(new T.PlaneGeometry(1,1),`
    varying vec2 offset;
    varying float facing;
    void main(){
      vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      vec3 axis=normalize(mat3(modelViewMatrix)*vec3(1.,-.055,0.));
      facing=smoothstep(.88,1.,dot(axis,normalize(-p.xyz)));
      p.xyz-=normalize(p.xyz)*2.4;
      offset=position.xy*2.;
      p.xy+=offset*(20.+23.*facing)*clamp(-p.z/1050.,.53,3.);
      gl_Position=projectionMatrix*p;
    }`,`
    varying vec2 offset;
    varying float facing;
    void main(){
      float r=length(offset);
      float glow=exp(-6.*r)*(.73+facing)+1.3*exp(-160.*r*r);
      gl_FragColor=vec4(1.,.9,.67,glow*(1.-smoothstep(.65,1.,r)));
    }`);
  halo.frustumCulled=false;
  return rotor;
}

function nightEquipment(city,kit,resources,progress){
  const group=new T.Group();group.name='展望塔と滑走路の夜間照明';city.add(group);
  const material=new T.MeshBasicMaterial({toneMapped:false});
  resources.push(material);useDistanceBlend(material,progress);
  const out=batch(group,{...kit,material}),gold='#ffcb77',ice='#99edff';
  for(const side of [-1,1]){
    for(let x=-860;x<=860;x+=42){
      out.box(x,deck+.8,runwayZ+side*34,1.6,.36,1.35,ice);
    }
    for(let dz=-26;dz<=26;dz+=4)out.box(side*886,deck+.73,runwayZ+dz,1.2,.25,1.5,gold);
    for(let x=-763;x<570;x+=12){
      out.box(x,86.85,side*260.14,9,.72,.54,gold);
    }
    for(let x=-740;x<770;x+=48){
      out.box(x,deck+.08,side*231,1.28,.14,1.28,gold);
    }
  }
  for(let leg=0;leg<3;leg++)for(let i=1;i<towerLevels.length;i++){
    const [a,r]=towerLevels[i-1],[b,s]=towerLevels[i],offset=i<3?2.5:1.7;
    out.beam(towerPoint(leg,a,r+offset),towerPoint(leg,b,s+offset),1.32,ice);
  }
  for(const [y,r,color] of [[222,24.65,gold],[233,26.7,ice],[288,12.7,gold],[295,14.2,ice]]){
    for(let i=0;i<36;i++){
      if(y<240&&(i===8||i===9))continue;
      out.beam(towerPoint(i/12,y,r),towerPoint((i+1)/12,y,r),1.38,color);
    }
  }
  out.round(towerX,deck+408,towerZ,3.8,3.6,3.8,'#ff573c');
  out.finish();return group;
}

function bridgeEquipment(out){
  const point=(x,y,z)=>new T.Vector3(x,y,z);
  for(const side of [-1,1]){
    const z=-30+side*26;
    for(let j=0;j<20;j++)out.box(803+j*5.4,109,z,.48,9.8,.75,silver);
    out.box(891,104,z+side*9,32,1.5,21,ivory);
    out.box(891,107,z+side*10,25,4.9,17,'#285566');
    out.box(891,110,z+side*10,29,1.2,19,ivory);
    for(let i=-2;i<=2;i++)out.box(891+i*5.9,107,z+side*18.5,.45,5,.64,brass);
    for(const dx of [-9,9])out.beam(point(891+dx,97,z),point(891+dx,104,z+side*17),.97,silver);
    out.round(849,121,-30+side*19,9,3,9,ink);
    out.put('leaf',849,125,-30+side*19,10,10,10,ivory);
  }
  for(let i=-5;i<=5;i++)out.box(908.65,109,-30+i*5,1,9.7,.46,ivory);
  out.box(909,105,-30,1,1,54,brass);
  out.round(872,131,-30,2,23,2,ivory);
  for(const y of [125,132]){
    out.box(872,y,-30,2,1.2,148-y,silver);
    out.beam(point(872,y-4,-30),point(872,y,-30+(148-y)/2),.61,ivory);
  }
}

function deckOutline(out,windows=out){
  for(let i=1;i<hullStations.length;i++){
    const [a,aw]=hullStations[i-1],[b,bw]=hullStations[i];
    for(const side of [-1,1]){
      for(const [y,ratio] of [[55,.988],[69,.995],[80,.999]]){
        const dz=(bw-aw)*side*ratio;
        const z=(aw+bw)*side*ratio/2,length=Math.hypot(b-a,dz),yaw=-Math.atan2(dz,b-a);
        windows.box((a+b)/2,y,z,length,5.8,2.8,'#345769',yaw);
        out.box((a+b)/2,y-3.3,z+.55*side,length,1.15,5.4,ivory,yaw);
      }
    }
  }
  out.box(0,deck+.26,runwayZ,1790,.42,64,'#495862');
}
const sightSlot=2.5;
function faceX(y,r,x){
  const t=(r-x)/(1.5*r);
  return new T.Vector3(towerX+x,deck+y,towerZ+r*Math.sqrt(3)/2*t);
}
function lattice(out){
  function slotted(a,b,width,color,cut){
    const ax=a.x-towerX,bx=b.x-towerX,h=sightSlot+width/2;
    if(!cut||Math.min(ax,bx)>=h||Math.max(ax,bx)<=-h||Math.abs(ax-bx)<1e-6){out.beam(a,b,width,color);return;}
    const at=x=>a.clone().lerp(b,(x-ax)/(bx-ax));
    if(Math.min(ax,bx)<-h)out.beam(ax<bx?a:b,at(-h),width,color);
    if(Math.max(ax,bx)>h)out.beam(at(h),ax<bx?b:a,width,color);
  }
  for(let i=1;i<towerLevels.length;i++){
    const [ay,ar]=towerLevels[i-1],[by,br]=towerLevels[i];
    const steps=i<4?5:3;
    for(let j=0;j<steps;j++){
      const t=j/steps,u=(j+1)/steps;
      for(let leg=0;leg<3;leg++){
        const bottom=ay+(by-ay)*t,top=ay+(by-ay)*u;
        if((leg===0&&bottom<9)||(bottom<242&&top>232))continue;
        const p=towerPoint(leg,ay+(by-ay)*t,ar+(br-ar)*t);
        const q=towerPoint(leg+1,ay+(by-ay)*u,ar+(br-ar)*u);
        const r=towerPoint(leg+1,ay+(by-ay)*t,ar+(br-ar)*t);
        const s=towerPoint(leg,ay+(by-ay)*u,ar+(br-ar)*u);
        const cut=leg===0&&bottom<242;
        slotted(p,q,i<3?1.45:.85,silver,cut);
        slotted(r,s,i<3?1.45:.85,ivory,cut);
        slotted(p,r,i<3?1.5:1,brass,cut);
      }
    }
    if(ay<242)for(const side of [-1,1]){
      const x=side*(sightSlot+.35),top=Math.min(by,242),rt=ar+(br-ar)*(top-ay)/(by-ay);
      out.beam(faceX(Math.max(ay,9),ay===0?ar+(br-ar)*9/by:ar,x),faceX(top,rt,x),.5,silver);
    }
  }

}
function facades(root,resources,progress,night){
  const c=document.createElement('canvas');c.width=256;c.height=256;
  const g=c.getContext('2d');
  const glassColors=['#50778a','#577f89','#426577','#68838c','#527885'];
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    const x=col*64,y=row*64,seed=(row*7+col*11+row*col)%17;
    g.fillStyle='#acb9b8';g.fillRect(x,y,64,64);
    g.fillStyle='#304a54';g.fillRect(x+2,y+2,60,49);
    g.fillStyle=glassColors[seed%5];g.fillRect(x+4,y+4,56,44);
    g.fillStyle=seed%4===0?'#c9b694':'#849da4';g.fillRect(x+5,y+4,54,3+seed%10);
    if(seed%3===0){
      g.fillStyle='#334f58';g.fillRect(x+8,y+37,24,5);g.fillRect(x+12,y+29,8,8);
      g.fillStyle='#9faba4';g.fillRect(x+42,y+19,2,26);
    }
    g.fillStyle='#799298';g.fillRect(x+30,y+3,2,45);
    g.fillStyle='#536971';g.fillRect(x,y+51,64,4);
    g.fillStyle='#cad1c9';g.fillRect(x,y+56,64,3);
  }
  const texture=new T.CanvasTexture(c);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const pos=[],uv=[],colors=[];
  function wall(a,b,h,tint,base){
    const w=Math.hypot(b[0]-a[0],b[1]-a[1]),u=Math.max(1,Math.round(w/4)),v=Math.max(1,Math.round(h/4));
    const color=new T.Color(tint);
    for(const [p,y,tx,ty] of [[a,0,0,0],[b,0,u,0],[b,h,u,v],[a,0,0,0],[b,h,u,v],[a,h,0,v]]){
      pos.push(p[0],deck+base+y,p[1]);uv.push(tx/4,ty/4);colors.push(color.r,color.g,color.b);
    }
  }
  for(const {tier,a,b,outer,inner,side,base,h} of blocks){
    const low=base+h*.305,height=h*.47;
    const edge=outer+side*.73,back=inner-side*.73;
    const palette=['#bdcbc8','#c6d3da','#c3c0ac','#a6c3c3'];
    const tint=palette[Math.abs(Math.round(a))%palette.length];
    wall([a,edge],[b,edge],height,tint,low);
    for(const x of [a-.40,b+.40]){
      const start=tier===0?6.2:.55;
      wall([x,outer-side*2.5],[x,inner+side*2.5],h-start-1.25,tint,base+start);
    }
    wall([b,back],[a,back],height,'#a1c0ba',low);

    if(tier===0){
      const shop=side===1?outer-13.94:outer+3.94;
      wall([a,shop],[b,shop],5.4,'#b7c7bb',.3);
    }
  }
  for(const {xs,z,width,depth,heights,warm} of skybridgeDistricts){
    for(const [i,x] of xs.entries()){
      const w=width/2+.085,d=depth/2+.085,h=heights[i]-(warm?9:13)-8;
      const corners=[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]];
      for(let j=0;j<4;j++)wall(corners[j],corners[(j+1)%4],h,warm?'#b0bcb4':'#a8c2cc',8);
    }
  }
  const glass=[];
  for(const {xs,z,width,bridge,warm} of skybridgeDistricts){
    const a=xs[0]+width/2,b=xs[1]-width/2,h=warm?6.3:5.1,d=warm?9.4:10.4;
    for(const side of [-1,1]){
      const f=z+side*(d/2-.2),bottom=deck+bridge+1.82,top=deck+bridge+h-.15;
      for(const [x,y] of [[a,bottom],[b,bottom],[b,top],[a,bottom],[b,top],[a,top]])glass.push(x,y,f);
    }
  }
  for(const {doorX,z,depth} of skybridgeDistricts){
    const front=z+depth*.5-1.5;
    for(const side of [-1,1]){
      const a=doorX+side*3.62,b=doorX+side*10.92;
      for(const [x,y] of [[a,.90],[b,.90],[b,4.91],[a,.90],[b,4.91],[a,4.91]])glass.push(x,deck+y,front+.025);
    }
  }
  const glazingGeo=new T.BufferGeometry();glazingGeo.setAttribute('position',new T.Float32BufferAttribute(glass,3));
  const glazingMat=new T.MeshBasicMaterial({color:'#82b7b9',transparent:true,opacity:.29,side:T.DoubleSide,depthWrite:false});
  glazingMat.forceSinglePass=true;useDistanceBlend(glazingMat,progress);root.add(new T.Mesh(glazingGeo,glazingMat));resources.push(glazingGeo,glazingMat);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map:texture,vertexColors:true,roughness:.66,side:T.DoubleSide});
  useDistanceBlend(mat,progress);
  const blend=mat.onBeforeCompile;
  mat.onBeforeCompile=shader=>{
    blend(shader);shader.uniforms.linerNight=night;
    shader.fragmentShader='uniform float linerNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      if(linerNight>0.){
        vec2 cell=vMapUv*4.;
        float lit=fract(sin(dot(floor(cell),vec2(53.71,29.1)))*728.51);
        vec2 edge=abs(fract(cell)-vec2(.5,.56));
        vec2 footprint=fwidth(cell);
        float blur=smoothstep(.24,1.1,max(footprint.x,footprint.y));
        float pane=1.-smoothstep(.34-.18*blur,.41+.18*blur,max(edge.x,edge.y));
        float emission=mix(pane*smoothstep(.48,.74,lit),.22,blur);
        totalEmissiveRadiance+=linerNight*emission*vec3(1.,.61,.24)*diffuseColor.g*3.7;
      }`);
  };
  mat.customProgramCacheKey=()=>'city-cabin-light';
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
  out.round(330,deck+.07,-155,50,.12,50,'#e6d4ab');
  out.round(330,deck+.15,-155,48,.10,48,'#50716c');
  out.round(330,deck+.23,-155,35,.10,35,ivory);out.round(330,deck+.31,-155,33.8,.10,33.8,'#50716c');
  for(const x of [-4,4])out.box(330+x,deck+.4,-155,2,.08,14,'#fff1ce');
  out.box(330,deck+.4,-155,8,.08,2,'#fff1ce');
  for(let k=0;k<12;k++){const a=k*Math.PI/6;out.round(330+24*Math.cos(a),deck+.4,-155+24*Math.sin(a),.75,.4,.75,'#f2ba58');}
}
function seaTerminal(out){
  out.box(-486,deck+5,46,137,10,29,'#48818a');
  out.box(-486,deck+1,46,144,2.0,33,ivory);
  for(let x=-554;x<-414;x+=14){
    out.box(x,deck+5.8,60.8,.7,9,.8,silver);
    out.box(x+5,deck+10.4,46,14.8,1.25,34,'#dfe5d8');
    out.beam(new T.Vector3(x,deck+10.8,29),new T.Vector3(x+9,deck+13.4,61),.8,brass);
  }
  for(const x of [-517,-457]){out.box(x,deck+4.3,68,4.3,3.6,15,ivory);out.box(x,deck+4.7,68,4.45,.9,14,'#547a7f');}
  out.box(269,deck+2.9,-156,34,5.8,16,'#648b8a');out.box(269,deck+6.2,-156,38,1,19,ivory);
  for(let x=246;x<=294;x+=8)out.box(x,deck+2.8,-140,.5,5.6,.5,'#78938f');
  out.box(270,deck+5.8,-140,51,.55,5,brass);
}
const walkZ=x=>80+6.1*Math.sin((x+394)/58)+1.7*Math.sin((x+394)/32);

function deckIllumination(resources){
  const power={value:0},map={value:null};
  function shade(material){
    const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-promenade';
    material.onBeforeCompile=shader=>{
      compile.call(material,shader);
      shader.uniforms.deckPower=power;shader.uniforms.deckGlow=map;
      shader.vertexShader='varying vec3 deckPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        #ifdef USE_INSTANCING
          deckPoint=(instanceMatrix*vec4(position,1.)).xyz;
        #else
          deckPoint=position;
        #endif`);
      shader.fragmentShader='varying vec3 deckPoint; uniform float deckPower; uniform sampler2D deckGlow;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        if(deckPower>0. && deckPoint.y>=89.96 && deckPoint.y<99.){
          vec2 p=deckPoint.xz;
          float spill=texture2D(deckGlow,p/vec2(2048.,512.)+.5).r;
          float pool=1.-smoothstep(.98,1.08,length((p-vec2(900.,65.))/vec2(52.,p.y<65.?35.:16.7)));
          vec3 light=vec3(.075,.088,.115)+spill*vec3(.61,.43,.24);
          light=mix(light,vec3(.13,.55,.75),pool);
          totalEmissiveRadiance+=deckPower*diffuseColor.rgb*light*(1.-smoothstep(92.,99.,deckPoint.y));
        }`);
    };
  }
  function build(group,kit){
    const pixels=new Uint8Array(1024*256);
    function wash(x,z,rx,rz,strength){
      const cx=x*.5+511.5,cz=z*.5+127.5;
      for(let j=Math.max(0,Math.ceil(cz-rz/2));j<=Math.min(255,cz+rz/2);j++)
        for(let i=Math.max(0,Math.ceil(cx-rx/2));i<=Math.min(1023,cx+rx/2);i++){
          const f=1-4*(((i-cx)/rx)**2+((j-cz)/rz)**2);
          if(f>0){const n=j*1024+i;pixels[n]=Math.min(255,pixels[n]+Math.round(255*strength*f*f));}
        }
    }
    const lamps=new T.Group();lamps.name='甲板の歩行灯';group.add(lamps);
    const material=new T.MeshBasicMaterial({toneMapped:false});
    resources.push(material);
    const out=batch(lamps,{...kit,material}),warm='#ffe2a2',aqua='#8fe7e6';
    for(let x=-840;x<=820;x+=52)for(const z of [33,-205]){
      out.box(x+.9,deck+6.96,z,1.95,.065,.51,warm);
      wash(x+.9,z,28,22,.62);
    }
    for(let x=-880;x<=830;x+=12)for(const z of [22,-91,-214])wash(x,z,15,13,.38);
    for(let z=-88;z<=22;z+=10)wash(-123,z,10,12,.46);
    for(const [a,b] of kit.beltLights)out.beam(a,b,.15,'#f1c985');
    for(const x of [-920,-665,-407,-125,151,405,660,880])
      for(let z=-210;z<=26;z+=18)wash(x,z,10,21,.25);
    for(const {doorX:x,z,depth} of skybridgeDistricts){
      const front=z+depth/2-1.5;
      out.box(x,deck+5.08,front+.235,7.28,.12,.09,warm);
      for(const side of [-1,1]){
        out.box(x+side*5.7,deck+6.92,front-11.5,.24,.05,21,warm);
        out.box(x+side*4.4,deck+.682,22,.14,.03,15,warm);
      }
      for(const dz of [-13,0,11,21])wash(x,front+dz,16,15,.58);
    }
    for(const side of [-1,1]){
      const x=towerX+side*3.18;
      out.beam(new T.Vector3(x,91.54,-45),new T.Vector3(x,93.97,-63),.068,warm);
      out.box(x,94,-72,.14,.09,18,warm);
      out.box(-410+side*3.55,90.28,36,.09,.025,19,aqua);
      for(const z of [13,23])out.box(towerX+side*3.14,96.85,towerZ+z,.31,.52,.31,warm);
    }
    for(let z=32;z<62;z+=6)out.box(-413.96,91.38,z,.11,.13,3.6,warm);
    for(const z of [26,38,51,63])wash(-413,z,12,12,.53);
    for(const [x,z] of gardenLamps()){
      out.box(x,deck+1.09,z,.32,.33,.32,warm);
      wash(x,z,15,11,.89);
    }
    wash(840,61,13,9,1.25);
    for(const [x,z] of poolSeats){
      out.box(x,deck+3.13,z,.50,.16,.50,warm);
      wash(x,z,16,13,.65);
    }
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18,x=poolWater.x+(poolWater.rx+2.9)*Math.cos(a);
      const z=poolWater.z+((i>18?poolWater.bay.rz:poolWater.rz)+2.75)*Math.sin(a);
      out.box(x,deck+.30,z,.43,.04,.43,aqua);wash(x,z,9,8,.19);
    }
    out.finish();
    for(const mesh of lamps.children){mesh.userData.deckLight=true;mesh.raycast=()=>{};}
    map.value=new T.DataTexture(pixels,1024,256,T.RedFormat);
    map.value.minFilter=map.value.magFilter=T.LinearFilter;map.value.needsUpdate=true;
    resources.push(map.value);
    return lamps;
  }
  return {shade,build,power};
}
function* gardenLamps(){
  let side=1;
  for(let x=-390;x<810;x+=15){
    yield [x,walkZ(x)+side*3.15];side=-side;
  }
}

function gardenFurnishings(out){
  for(const [x,z] of gardenLamps()){
    out.box(x,deck+.55,z,.24,.8,.24,ink);
    out.box(x,deck+1.09,z,.30,.32,.30,ivory);
    out.box(x,deck+1.29,z,.39,.10,.39,brass);
  }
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
  for(const x of [-244,67,384,695]){
    const z=walkZ(x)>80?68:92;
    for(const dx of [-4.5,4.5])for(const dz of [-1.65,1.65])
      out.box(x+dx,deck+1.93,z+dz,.25,3.5,.25,'#927551');
    for(const dz of [-1.68,1.68])out.box(x,deck+3.79,z+dz,10.6,.34,.28,'#957a59');
    for(let j=0;j<12;j++)out.box(x-5+j*.91,deck+4.0,z,.48,.18,4.4,'#d5b286');
    out.box(x,deck+.9,z,6.1,.32,1.0,'#b58f64');
    for(const dx of [-2.4,2.4])out.box(x+dx,deck+.55,z,.28,.57,.78,'#768778');
  }
  for(let i=0;i<14;i++){
    const x=-362+i*84,z=walkZ(x)>80?66:94;
    out.box(x,deck+.38,z,19,.6,3.5,'#d3c4a5');
    out.box(x,deck+.77,z,18.1,.28,2.85,'#547651');
    for(let j=0;j<7;j++)
      out.put('leaf',x-7.8+j*2.6,deck+.99,z+(j%2?.38:-.38),2.8,1.05,1.8,['#bd6767','#deb36e','#a885a6'][i%3]);
  }
  for(const [x,z] of poolSeats){
    const side=z<poolWater.z?-1:1;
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

function gardenSurfaces(group,resources,progress,lighting){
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
  const paving=['#c5c1ac','#bebdaa','#c9c5b1','#c1bfac','#c7c3b0'];
  for(const [left,right] of [[-844,-560],[-406,811]]){
    quad([left,.09,30],[left,.09,61],[right,.09,61],[right,.09,30],'#93988e');
    for(let row=0;row<10;row++){
      const z=30+row*3.1;
      for(let start=left-(row%2)*3;start<right;start+=6){
        const a=Math.max(left,start)+.035,b=Math.min(start+6,right)-.035;
        quad([a,.105,z+.03],[a,.105,z+3.07],[b,.105,z+3.07],[b,.105,z+.03],
          paving[(Math.floor((start-left+6)/6)*3+row*7)%5]);
      }
    }
    for(const z of [31,59.8])quad([left,.12,z],[left,.12,z+.18],[right,.12,z+.18],[right,.12,z],'#9c865e');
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
  const centre=poolWater.z+(poolWater.rz-poolWater.bay.rz)/2;
  const half=(poolWater.rz+poolWater.bay.rz)/2+13;
  oval(poolWater.x,centre,67,half,.24,'#ad8862');
  oval(poolWater.x,centre,66.4,half-.4,.26,'#d0ae80');
  for(let z=centre-half+2;z<centre+half-1;z+=2.8){
    const span=66*Math.sqrt(1-((z-centre)/(half-.6))**2);
    strip([poolWater.x-span,z],[poolWater.x+span,z],.052,.275,'#ae916e');
  }
  function rim(i,x,z,h){
    const a=i*Math.PI/64;
    if(i>64)z+=poolWater.bay.rz-poolWater.rz;
    return [poolWater.x+x*Math.cos(a),h,poolWater.z+z*Math.sin(a)];
  }
  for(let i=0;i<128;i++){
    const mid=[poolWater.x,.36,poolWater.z];
    tri(mid,rim(i+1,53.6,18.5,.36),rim(i,53.6,18.5,.36),'#f3f0de');
    quad(rim(i,53.6,18.5,.36),rim(i+1,53.6,18.5,.36),rim(i+1,54,18.8,.26),rim(i,54,18.8,.26),'#8f9c97');
    const edge=(j,h)=>rim(j,poolWater.rx-.03,poolWater.rz-.03,h);
    quad(edge(i,.36),edge(i+1,.36),edge(i+1,.48),edge(i,.48),i%3?'#448c9d':'#8bc5ca');
    quad(edge(i,.48),edge(i+1,.48),rim(i+1,53.25,18.14,.48),rim(i,53.25,18.14,.48),i%2?'#fcf7e6':'#f4eddb');
    quad(rim(i,53.25,18.14,.48),rim(i+1,53.25,18.14,.48),rim(i+1,53.25,18.14,.36),rim(i,53.25,18.14,.36),'#cabd9d');
  }
  for(const [cx,cz] of poolSeats){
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
  useDistanceBlend(mat,progress);lighting.shade(mat);
  const mesh=new T.Mesh(geom,mat);mesh.name='甲板庭園とプール';group.add(mesh);resources.push(geom,mat);
}

function pedestrianTransit(group,kit,resources){
  const structure=batch(group,kit),pos=[],uv=[];
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const g=canvas.getContext('2d');
  g.fillStyle='#597575';g.fillRect(0,0,256,128);
  for(let j=0;j<128;j+=4){g.fillStyle='#708b87';g.fillRect(0,j,256,1);}
  for(let i=0;i<256;i+=32){g.fillStyle='#3c5356';g.fillRect(i,0,2,128);g.fillStyle='#a1aaa2';g.fillRect(i+2,0,1,128);}
  for(const y of [8,120]){g.strokeStyle='#dfd4ac';g.lineWidth=2;g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();}
  g.strokeStyle='#d0dbcc';g.lineWidth=4;g.beginPath();g.moveTo(106,50);g.lineTo(122,64);g.lineTo(106,78);g.stroke();
  const texture=new T.CanvasTexture(canvas);texture.wrapS=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  function belt(x,z,ex,ez){
    const dx=ex-x,dz=ez-z,length=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),ux=dx/length,uz=dz/length;
    function at(along,y,across){return new T.Vector3(x+ux*along-uz*across,deck+y,z+uz*along+ux*across);}
    function box(along,y,across,w,h,d,color){
      const p=at(along,y,across);structure.box(p.x,p.y,p.z,w,h,d,color,yaw);
    }
    box(length/2,.31,0,length,.56,3.53,'#8b9e97');
    for(const [s,w] of [[-1,0],[-1,1],[1,0],[1,0],[-1,1],[1,1]]){
      const across=s*1.34,p=at(w*length,.62,across);
      pos.push(p.x,p.y,p.z);uv.push(w*length/4,s<0?0:1);
    }
    for(const side of [-1,1]){
      const edge=side*1.65;
      box(length/2,.76,edge,length-.8,.3,.24,'#8ba69e');
      box(length/2,1.49,edge,length-2.8,.12,.19,'#405955');
      box(length/2,1.36,edge,length-2.8,.09,.13,'#c6ae7f');
      kit.beltLights.push([at(1.42,1.365,edge),at(length-1.42,1.365,edge)]);
      const bays=Math.ceil((length-4)/5.6);
      for(let j=0;j<=bays;j++)box(2+(length-4)*j/bays,1.06,edge,.13,.68,.12,silver);
      for(const end of [0,length]){
        const step=end===0?1:-1;
        structure.beam(at(end+.4*step,.7,edge),at(end+1.42*step,1.49,edge),.16,'#506c66');
      }
    }
    for(const end of [0,length]){
      const outside=end===0?-1:1;
      box(end+outside*.65,.27,0,1.3,.48,3.5,'#c4c4a7');
      box(end+outside*.11,.53,0,.21,.09,2.78,'#d9b561');
    }
  }
  for(const z of [22,-91,-214]){
    structure.box(-30,deck+.11,z,1740,.18,15.9,'#d3c9ad');
    const ranges=z===22?[[-882,-422],[-410,-371],[-357,-131],[-111,69],[83,238],[250,561],[573,819]]:
      z===-91?[[-862,-522],[-510,-190],[-65,223],[238,538],[552,808]]:
      [[-862,-480],[-466,-175],[-159,166],[180,494],[508,809]];
    for(const [a,b] of ranges){belt(a,z+3,b,z+3);belt(b,z-3,a,z-3);}
  }
  for(const x of [-332,-326,-320,-314,-308]){
    const rib=z=>new T.Vector3(x,deck+4.35+3.10*Math.sin(Math.PI*(z-12)/20),z);
    for(const z of [12,32]){
      structure.box(x,deck+2.12,z,.32,4.24,.36,'#547878');
      structure.box(x,deck+.27,z,.76,.54,.79,'#b8b5a6');
      structure.box(x,deck+3.85,z,.42,.25,.47,brass);
    }
    for(let z=12;z<32;z+=2)structure.beam(rib(z),rib(z+2),.30,'#ab825a');
  }
  for(const z of [12,13.3,15,17,20,24,27,29,30.7,32]){
    const y=deck+4.49+3.1*Math.sin(Math.PI*(z-12)/20);
    structure.box(-320,y,z,26,.18,.20,'#bd9b74');
  }
  for(const [x,z,len] of [[-294,32,12],[-271,33,14],[-239,32,12],[-205,31.8,13],[-176,32,12]]){
    structure.box(x,deck+.43,z,len,.75,3.6,'#899d98');
    structure.box(x,deck+.84,z,len+.25,.14,3.9,'#d2c4a7');
    structure.box(x,deck+.92,z,len-.52,.09,3.18,'#586e5a');
    for(let j=0;j<7;j++){
      const cx=x+(j-3)*len/8,cz=z+.58*Math.sin(2.4*j);
      structure.put('leaf',cx,deck+1.27,cz,1.75,.88,1.45,j%2?'#739789':'#5d816d');
      structure.round(cx,deck+1.62,cz,.09,1.30,.09,'#898957');
      structure.put('leaf',cx,deck+2.14,cz,.29,.68,.29,j%3?'#c59d6a':'#ad846d');
    }
    for(const dz of [-.28,.02,.32])structure.box(x,deck+.60,z-2.22+dz,len*.66,.17,.22,'#a77b51');
    for(const dx of [-.24,.24])structure.box(x+len*dx,deck+.31,z-2.22,.34,.52,.80,'#607b75');
  }
  for(const {doorX,z,depth,trim,warm} of skybridgeDistricts){
    const edge=z+(depth+5)/2;
    structure.box(doorX,deck+.31,22.5,14,.62,15,'#c6c7b8');
    structure.box(doorX,deck+.31,(edge+15)/2,20,.62,15-edge,'#d4cbb9');
    for(const side of [-1,1]){
      for(const laneZ of [19,25]){
        const bx=doorX+side*6.48;
        structure.box(bx,deck+.635,laneZ,.95,.028,2.8,'#b8b09a');
        structure.box(bx+side*.32,deck+.66,laneZ,.15,.03,2.82,'#d6b765');
        for(let j=-5;j<=5;j++)structure.box(bx,deck+.655,laneZ+j*.24,.61,.024,.045,'#7c8882');
      }
      structure.box(doorX+side*4.4,deck+.647,(edge+25)/2,.19,.05,25-edge,trim);
      const px=doorX+side*8;
      structure.box(px,deck+.95,edge+1.25,2.75,.66,1.64,warm?'#a49172':'#819b92');
      structure.put('leaf',px,deck+1.61,edge+1.25,2.53,1.02,1.48,warm?'#71936a':'#598e78');
    }
  }
  for(const x of [-920,-665,-407,-125,151,405,660,880]){
    structure.box(x,deck+.12,-92,10,.19,238,'#cfbea1');
  }
  structure.box(-410,deck+.16,33,12,.21,26,'#d7ccb1');
  structure.box(-121,deck+.31,23,20,.62,14,'#d7ccb1');
  structure.box(-122,deck+.15,-16,12,.21,75,'#d7ccb1');
  belt(-125,16,-125,-34);belt(-119,-34,-119,16);
  structure.box(-122,deck+.31,-39.5,11,.62,11,'#cec7ad');
  const low=93.05,high=324.5,liftX=towerX,liftZ=towerZ;
  const labels=document.createElement('canvas');labels.width=512;labels.height=320;
  const rampVertices=[];
  function ramp(a,b,width){
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),ox=-dz/length*width/2,oz=dx/length*width/2;
    const points=[[a[0]-ox,a[1],a[2]-oz],[a[0]+ox,a[1],a[2]+oz],[b[0]+ox,b[1],b[2]+oz],[b[0]-ox,b[1],b[2]-oz]];
    for(const i of [0,1,2,0,2,3])rampVertices.push(...points[i]);
  }
  ramp([-414,deck+.265,25],[-410,deck+.62,25],2.55);
  for(const {doorX} of skybridgeDistricts)ramp([doorX,deck+.105,33],[doorX,deck+.62,30],6);
  const rampGeometry=new T.BufferGeometry();rampGeometry.setAttribute('position',new T.Float32BufferAttribute(rampVertices,3));rampGeometry.computeVertexNormals();
  const rampMesh=new T.Mesh(rampGeometry,kit.material);rampMesh.name='甲板と入口広場の歩行坂';group.add(rampMesh);resources.push(rampGeometry);
  const labelG=labels.getContext('2d');
  for(const [i,title,sub] of [[0,'展望塔  →','OBSERVATION TOWER'],[1,'ターミナル  →','AIR TERMINAL'],[2,'展望エレベーター','OBSERVATORY LIFT'],[3,'西ツインビル','WEST LOBBY'],[4,'東ツインビル','EAST LOBBY']]){
    const y=i*64;labelG.fillStyle='#264f53';labelG.fillRect(0,y,512,64);
    labelG.fillStyle='#cfb978';labelG.fillRect(0,y,11,64);
    labelG.fillStyle='#f7ecd1';labelG.font='bold 34px sans-serif';labelG.fillText(title,24,y+35);
    labelG.fillStyle='#bdd4c9';labelG.font='15px sans-serif';labelG.fillText(sub,26,y+55);
  }
  const signPos=[],signUv=[];
  function sign(x,z,yaw,row,width,y){
    const tangent=new T.Vector3(-Math.sin(yaw),0,Math.cos(yaw));
    for(const [dx,dy] of [[-1,0],[1,0],[-1,1],[-1,1],[1,0],[1,1]]){
      signPos.push(x+dx*width/2*tangent.x,y+dy*.74,z+dx*width/2*tangent.z);
      signUv.push((dx+1)/2,1-(row+1-dy)/5);
    }
    if(row===2){
      const normal=new T.Vector3(-tangent.z,0,tangent.x);
      for(const [dx,dy] of [[1,0],[-1,0],[1,1],[1,1],[-1,0],[-1,1]]){
        signPos.push(x+dx*width/2*tangent.x-normal.x*.035,y+dy*.74,z+dx*width/2*tangent.z-normal.z*.035);
        signUv.push((1-dx)/2,1-(row+1-dy)/5);
      }
    }
    for(const dx of [-1,1])structure.box(x+dx*width*.46*tangent.x,(deck+y)/2,z+dx*width*.46*tangent.z,.12,y-deck,.12,'#71908c');
  }
  for(const site of skybridgeDistricts){
    const row=site.warm?3:4;
    sign(site.doorX+7.15,13.3,-Math.PI/2,row,3.95,deck+1.80);

  }
  sign(-377,28.8,0,0,4.6,deck+1.8);
  sign(-269,15.2,Math.PI,1,4.6,deck+1.8);
  sign(-151,28.8,0,0,4.6,deck+1.8);
  sign(-121.3,-42,-Math.PI/2,2,5.3,deck+2.5);
  const signGeo=new T.BufferGeometry();signGeo.setAttribute('position',new T.Float32BufferAttribute(signPos,3));
  signGeo.setAttribute('uv',new T.Float32BufferAttribute(signUv,2));
  const atlas=new T.CanvasTexture(labels);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  const signMat=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide});
  group.add(new T.Mesh(signGeo,signMat));resources.push(signGeo,atlas,signMat);
  structure.finish(true);
  const beltGeometry=new T.BufferGeometry();
  beltGeometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  beltGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));beltGeometry.computeVertexNormals();
  const beltMaterial=new T.MeshStandardMaterial({map:texture,roughness:.72,side:T.DoubleSide});
  kit.lighting.shade(beltMaterial);
  group.add(new T.Mesh(beltGeometry,beltMaterial));resources.push(texture,beltGeometry,beltMaterial);

  const car=new T.Group();car.name='塔のガラスエレベーター';group.add(car);
  const frame=batch(car,kit);
  const bronze='#ba9c65',nickel='#b2c4bd',rubber='#304747';
  const rail=(a,b,d,color)=>frame.cylinder(new T.Vector3(...a),new T.Vector3(...b),d,color);
  frame.box(0,-.25,0,4.7,.40,4.65,'#708580');
  frame.box(0,-.045,0,4.53,.09,4.45,'#ab9275');
  for(let i=-3;i<=3;i++)frame.box(i*.54,.003,0,.014,.006,4.30,'#7e6b58');
  frame.box(0,3.18,0,4.7,.24,4.65,ivory);
  frame.box(0,3.03,0,4.52,.07,4.42,'#bbac91');
  frame.box(0,2.982,0,3.83,.05,3.7,'#e2d4b6');
  for(const side of [-1,1]){
    frame.box(side*2.06,2.964,0,.13,.065,3.97,'#796b57');
    frame.box(side*2.06,2.926,0,.068,.015,3.81,'#fff1c8');
    frame.box(0,2.959,side*1.99,3.98,.085,.16,'#586a65');
    frame.box(0,2.909,side*1.99,3.68,.02,.055,'#fff2c9');
    for(const end of [-1,1]){
      frame.round(side*1.39,2.945,end*1.36,.24,.043,.24,'#7e7968');
      frame.round(side*1.39,2.919,end*1.36,.17,.014,.17,'#ffefd0');
      frame.box(side*2.225,1.51,end*2.17,.14,3.02,.14,rubber);
      frame.box(side*2.17,1.51,end*2.13,.07,3,.07,nickel);
      frame.box(side*2.13,1.52,end*2.11,.019,2.92,.022,bronze);
    }
    rail([side*2.06,.96,-2.03],[side*2.06,.96,2.03],.074,bronze);
    for(const z of [-1.69,-.58,.58,1.69]){
      rail([side*2.06,.945,z],[side*2.20,.86,z],.039,nickel);
      frame.box(side*2.19,.86,z,.035,.13,.10,'#748781');
    }
    frame.box(side*2.22,.145,0,.12,.29,4.30,'#728880');
    frame.box(side*2.17,.28,0,.046,.032,4.22,nickel);
    for(const end of [-1,1]){
      frame.box(side*1.58,.15,end*2.16,1.24,.30,.13,'#82968c');
      rail([side*1.08,.96,end*2.05],[side*2.04,.96,end*2.05],.07,bronze);
      frame.box(side*1.06,1.52,end*2.16,.045,2.9,.068,nickel);
    }
    frame.box(side*1.79,1.47,-2.15,.43,1.14,.13,bronze);
    frame.box(side*1.79,1.47,-2.139,.39,1.09,.127,'#26494e');
    for(let j=0;j<3;j++)frame.box(side*1.79,1.26+j*.14,-2.075,.058,.058,.018,j===2?'#c2e3c8':bronze);
    frame.box(0,.009,side*2.085,4.18,.016,.21,nickel);
    for(const z of [-.044,.016,.073])frame.box(0,.019,side*(2.085+z),4.10,.006,.011,rubber);
  }
  for(const z of [.04,.98])frame.box(2.165,.425,z,.095,.36,.065,'#718980');
  frame.box(2.085,.67,.525,.115,.43,1.29,bronze);
  frame.box(2.02,.67,.525,.030,.405,1.26,'#203b3d');
  for(const side of [-1,1]){
    const ledges=side>0?[[-2.02,-.18],[1.23,2.02]]:[[-2.02,2.02]];
    for(const [a,b] of ledges){
      frame.box(side*2.12,.79,(a+b)/2,.24,.09,b-a,'#936d50');
      frame.box(side*2.01,.78,(a+b)/2,.035,.043,b-a,bronze);
    }
    for(const end of [-1,1]){
      frame.box(side*1.60,.79,end*2.10,1.03,.09,.20,'#936d50');
      frame.box(side*2.13,2.72,end*2.08,.12,.25,.12,nickel);
      rail([side*2.13,2.83,end*1.94],[side*2.13,2.83,end*2.08],.065,bronze);
    }
  }
  for(const z of [-1.8,-1.36,1.38,1.82]){
    frame.box(0,.011,z,3.92,.009,.018,'#c6ab80');
  }
  for(const side of [-1,1]){
    frame.box(side*1.91,.013,0,.025,.012,3.61,bronze);
    frame.box(side*1.66,.014,0,.021,.012,2.72,nickel);
    for(let i=-3;i<=3;i++){
      frame.box(side*2.114,.325,i*.56,.041,.037,.51,bronze);
      frame.box(side*2.122,.325,i*.56,.034,.061,.41,'#fff1c5');
    }
    for(const end of [-1,1]){
      frame.box(side*1.97,.37,end*2.041,.152,.71,.163,'#667b74');
      frame.box(side*1.97,.741,end*2.041,.159,.033,.169,bronze);
    }
  }
  frame.finish();
  const display=document.createElement('canvas');display.width=472;display.height=144;
  const dial=display.getContext('2d'),dialTexture=new T.CanvasTexture(display);
  dialTexture.colorSpace=T.SRGBColorSpace;dialTexture.anisotropy=4;
  const dialGeo=new T.PlaneGeometry(1.21,.37);
  const dialMat=new T.MeshBasicMaterial({map:dialTexture,toneMapped:false});
  const gauge=new T.Mesh(dialGeo,dialMat);
  gauge.name='海面からの高さ';gauge.rotation.y=-Math.PI/2;gauge.position.set(2.001,.67,.525);car.add(gauge);
  resources.push(dialGeo,dialTexture,dialMat);
  let lastMetres=null,lastStatus='';
  function showHeight(height,previous){
    const metres=Math.round(height);
    const status=height<=low+.01?'甲板':height>=high-.01?'展望台':previous===null||height>previous?'▲':'▼';
    if(lastMetres===metres&&lastStatus===status)return;
    lastMetres=metres;lastStatus=status;
    dial.fillStyle='#102a32';dial.fillRect(0,0,472,144);
    dial.fillStyle='#1d3f47';dial.fillRect(0,0,472,37);
    dial.save();dial.translate(150,0);
    dial.textAlign='left';dial.font='bold 25px sans-serif';dial.fillStyle='#c0dbce';dial.fillText('海面から',12,31);
    dial.textAlign='right';dial.fillStyle='#f1ca84';dial.fillText(status,306,31);
    dial.fillStyle='#f0f5de';dial.font='bold 72px sans-serif';dial.fillText(String(metres),247,102);
    dial.font='30px sans-serif';dial.fillText('m',290,101);
    const fraction=T.MathUtils.clamp((height-low)/(high-low),0,1);
    dial.fillStyle='#446465';dial.fillRect(14,117,292,8);
    dial.fillStyle='#d9b776';dial.fillRect(14,117,292*fraction,8);
    for(let j=0;j<=8;j++){dial.fillStyle='#becfc3';dial.fillRect(14+j*36.4,126,1,5);}
    dial.restore();
    dial.strokeStyle='#82aba7';dial.lineWidth=3;dial.beginPath();
    for(const side of [-1,1]){
      dial.moveTo(67+side*33,113);dial.quadraticCurveTo(67+side*11,82,67+side*6,48);
      dial.lineTo(67+side*3,25);dial.lineTo(67,12);
    }
    dial.stroke();dial.fillStyle='#a89b70';dial.fillRect(55,43,24,5);
    dial.fillStyle='#57777b';dial.fillRect(14,113,111,3);
    const cursor=109-63*fraction;
    dial.fillStyle='#ffd381';dial.fillRect(54,cursor-1,27,3);
    dial.beginPath();dial.arc(67,cursor,5,0,Math.PI*2);dial.fill();
    dial.fillStyle='#c1d5cf';dial.font='17px sans-serif';dial.textAlign='center';dial.fillText('展望塔',67,137);
    dial.fillStyle='#45646a';dial.fillRect(140,12,2,119);
    dialTexture.needsUpdate=true;
  }
  const glassPos=[];
  function windowPane(x1,z1,x2,z2){
    for(const [x,y,z] of [[x1,.39,z1],[x2,.39,z2],[x2,3.03,z2],[x1,.39,z1],[x2,3.03,z2],[x1,3.03,z1]])glassPos.push(x,y,z);
  }
  windowPane(-2.23,-2.16,-2.23,2.16);windowPane(2.23,2.16,2.23,-2.16);
  for(const side of [-1,1])for(const end of [-1,1])
    windowPane(side*1.04,end*2.18,side*2.23,end*2.18);
  const glassGeo=new T.BufferGeometry();glassGeo.setAttribute('position',new T.Float32BufferAttribute(glassPos,3));
  const glassMat=new T.MeshBasicMaterial({color:'#99d8df',transparent:true,opacity:.065,side:T.DoubleSide,depthWrite:false});
  car.add(new T.Mesh(glassGeo,glassMat));resources.push(glassGeo,glassMat);
  const pane=document.createElement('canvas');pane.width=256;pane.height=128;
  const pg=pane.getContext('2d');
  for(let row=0;row<5;row++)for(let x=0;x<256;x+=8){
    const radius=2.1-.34*row;
    pg.fillStyle='rgba(67,103,104,.55)';
    for(const y of [3+row*4,125-row*4]){pg.beginPath();pg.arc(x+4*(row%2),y,radius,0,Math.PI*2);pg.fill();}
  }
  const paneMap=new T.CanvasTexture(pane);paneMap.colorSpace=T.SRGBColorSpace;
  const paneMat=new T.MeshBasicMaterial({map:paneMap,transparent:true,depthWrite:false,side:T.DoubleSide});
  paneMat.forceSinglePass=true;
  const paneGeo=new T.PlaneGeometry(4.21,2.58);
  for(const side of [-1,1]){
    const band=new T.Mesh(paneGeo,paneMat);band.rotation.y=side*Math.PI/2;
    band.position.set(side*2.217,1.70,0);car.add(band);
  }
  resources.push(paneMap,paneMat,paneGeo);
  const lampGeo=new T.PlaneGeometry(3.6,3.45),lampMat=new T.MeshBasicMaterial({color:'#fff3d2'});
  const lamp=new T.Mesh(lampGeo,lampMat);lamp.rotation.x=Math.PI/2;lamp.position.y=2.955;lamp.name='かごの天井照明';car.add(lamp);
  const glowMat=new T.MeshBasicMaterial({color:'#ffd894',transparent:true,opacity:.08,depthWrite:false});
  const glow=new T.Mesh(kit.box,glowMat);glow.scale.set(4.38,2.62,4.26);glow.position.y=1.71;glow.name='かごの明かり';car.add(glow);
  resources.push(lampGeo,lampMat,glowMat);
  car.position.set(liftX,low,liftZ);
  const leaves=new T.InstancedMesh(kit.box,glassMat,4);
  const trim=new T.InstancedMesh(kit.box,kit.material,8),dummy=new T.Object3D();
  for(let i=0;i<8;i++)trim.setColorAt(i,new T.Color(i%2?'#b3c4b8':'#7c9592'));
  car.add(leaves,trim);leaves.frustumCulled=false;trim.frustumCulled=false;
  const sills=new T.InstancedMesh(kit.box,kit.material,2);sills.name='上下乗り場の可動敷居';
  for(let i=0;i<2;i++)sills.setColorAt(i,new T.Color('#b7b9a6'));
  group.add(sills);sills.frustumCulled=false;
  let previousHeight=null,previousDoor=null;
  function setHeight(height,door=null){
    if(previousHeight===height&&previousDoor===door)return;
    if(previousHeight!==height)showHeight(height,previousHeight);
    previousHeight=height;previousDoor=door;car.position.y=height;
    let i=0;
    for(const end of [1,-1]){
      const distance=end===1?height-low:high-height;
      const open=door===null?1-T.MathUtils.smoothstep(distance,.002,.5):Math.max(0,end*door);
      const extension=distance<.003?open:0;
      dummy.position.set(liftX,(end===1?low:high)+.012,liftZ+end*(2.65-.32*extension));
      dummy.scale.set(2.08,.024,.39);dummy.updateMatrix();sills.setMatrixAt(end===1?0:1,dummy.matrix);
      for(const side of [-1,1]){
        const cx=side*(.53+open*1.05);
        function place(mesh,index,x,y,z,w,h,d){
          dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
        }
        place(leaves,i,cx,1.61,end*2.13,1.05,2.9,.018);
        place(trim,i*2,cx-side*.5,1.61,end*2.13,.046,2.91,.045);
        place(trim,i*2+1,cx,.23,end*2.13,1.05,.13,.052);i++;
      }
    }
    sills.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true;trim.instanceMatrix.needsUpdate=true;
  }
  setHeight(low);
  function figure(out,{shirt='#75a6a2',pants='#495662',shoes='#424845',hair='#514940',skin='#ddb292',hand='#d9af90',x:ox=0,z:oz=0,yaw=0,size=1}={}){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    function part(geometry,x,y,z,w,h,d,tint){
      const source=geometry.index?geometry.toNonIndexed():geometry;
      const verts=source.getAttribute('position'),color=new T.Color(tint);
      for(let j=0;j<verts.count;j++){
        const px=(x+verts.getX(j)*w)*size,pz=(z+verts.getZ(j)*d)*size;
        out.pos.push(ox+px*c-pz*s,(y+verts.getY(j)*h)*size,oz+px*s+pz*c);
        out.colors.push(color.r,color.g,color.b);
      }
      if(source!==geometry)source.dispose();
    }
    part(kit.leaf,0,1.53,0,.23,.31,.25,skin);
    part(kit.leaf,-.019,1.65,0,.24,.14,.26,hair);
    part(kit.box,0,1.08,0,.27,.63,.41,shirt);
    for(const side of [-1,1]){
      part(kit.box,0,.43,side*.109,.16,.69,.14,pants);
      part(kit.box,.045,.077,side*.109,.27,.14,.15,shoes);
      part(kit.box,0,1.06,side*.246,.15,.42,.11,shirt);
      part(kit.box,.013,.79,side*.246,.11,.16,.09,hand);
    }
    return out;
  }
  function figureGeometry(out){
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(out.pos,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(out.colors,3));geometry.computeVertexNormals();return geometry;
  }
  const personGeo=figureGeometry(figure({pos:[],colors:[]}));
  const personMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
  kit.lighting.shade(personMat);
  const riderMat=new T.MeshBasicMaterial({vertexColors:true});
  const riderGeo=figureGeometry(figure({pos:[],colors:[]},{shirt:'#e5412f',pants:'#23345c',hair:'#2b211c',size:1.04}));
  const rider=new T.Mesh(riderGeo,riderMat);rider.name='かごの乗客（主人公）';rider.visible=false;group.add(rider);
  const others={pos:[],colors:[]},face=Math.PI/2;
  figure(others,{shirt:'#f4c21d',pants:'#3b3f46',hair:'#3a2a1d',x:-1.38,z:1.28,yaw:face,size:1.02});
  figure(others,{shirt:'#ff79b4',pants:'#f4f1e6',hair:'#5a3a22',x:-.62,z:1.62,yaw:face,size:.7});
  figure(others,{shirt:'#2f8be0',pants:'#2c2c30',hair:'#1d1d1f',x:1.4,z:1.22,yaw:face+.35,size:1});
  const othersGeo=figureGeometry(others),riders=new T.Mesh(othersGeo,riderMat);
  riders.name='かごの乗客（ほかの人）';riders.visible=false;car.add(riders);
  resources.push(riderMat,riderGeo,othersGeo);
  function setRider(pose){
    rider.visible=riders.visible=!!pose;if(!pose)return;
    rider.position.set(pose.x,pose.y,pose.z);rider.rotation.y=-pose.yaw;
  }
  const walkRate=.24,easeOff=1,stepOff=1.8,landingFlush=new Set([-371,-357,-131,-111,69,83]);
  function landingY(endX,along,x,z){
    if(landingFlush.has(endX))return .62;
    let floor=.2;
    if(endX===-410&&z>20)floor=z>23.7&&z<26.3?Math.max(.265,.62-.355*Math.max(0,-410-x)/4):.265;
    else if((endX===-422||endX===238)&&z>25.45)floor=.25;
    const comb=.62-.09*Math.min(1,along/1.3);
    const t=Math.min(1,Math.max(0,(along-1.3)/.3)),u=t*t*(3-2*t);
    return comb+(floor-comb)*u;
  }
  function uTurn(endX,out,lane,r){
    const zIn=out>0?lane+r:lane-r,zOut=out>0?lane-r:lane+r,cx=endX+out*stepOff;
    const length=2*stepOff+Math.PI*r;
    const slow=2*easeOff/(1+walkRate),time=2*slow+(length-2*easeOff)/walkRate;
    function point(d){
      let x,z,dx,dz;
      if(d<stepOff){x=endX+out*d;z=zIn;dx=out;dz=0;}
      else if(d<stepOff+Math.PI*r){
        const a=(d-stepOff)/r,sz=zIn>zOut?1:-1;
        x=cx+out*r*Math.sin(a);z=lane+sz*r*Math.cos(a);dx=out*Math.cos(a);dz=-sz*Math.sin(a);
      }else{const back=length-d;x=endX+out*back;z=zOut;dx=-out;dz=0;}
      return {x,z,dx,dz,y:landingY(endX,Math.abs(x-endX),x,z)};
    }
    function at(t){
      const accel=(1-walkRate)/slow;
      let d;
      if(t<slow)d=t-accel*t*t/2;
      else if(t<time-slow)d=easeOff+(t-slow)*walkRate;
      else{const u=time-t;d=length-(u-accel*u*u/2);}
      return point(Math.min(length,Math.max(0,d)));
    }
    return {time,at};
  }
  const loops=[];
  for(const [a,b,lane] of [[-357,-131,22],[-410,-371,22],[-882,-422,22],[-111,69,22],[83,238,22],
    [-862,-522,-91],[-510,-190,-91],[238,538,-91],[-466,-175,-214],[180,494,-214]]){
    const length=b-a,count=2*Math.ceil(length/57);
    for(const r of [3.82,2.18]){
      const east=uTurn(b,1,lane,r),west=uTurn(a,-1,lane,r);
      const legs=[
        {time:length,at:t=>({x:a+t,z:lane+r,dx:1,dz:0,y:.62})},east,
        {time:length,at:t=>({x:b-t,z:lane-r,dx:-1,dz:0,y:.62})},west];
      loops.push({legs,cycle:legs.reduce((sum,leg)=>sum+leg.time,0),count:count/2,inner:r<3});
    }
  }
  const rides=[];
  for(const loop of loops)for(let j=0;j<loop.count;j++)
    rides.push({loop,offset:loop.cycle*(j+.37+(loop.inner?.5:0)+.21*(rides.length%3))/loop.count,size:.86+.14*((j+2)%3)/2});
  const people=new T.InstancedMesh(personGeo,personMat,rides.length);people.frustumCulled=false;
  rides.forEach((ride,j)=>people.setColorAt(j,new T.Color(['#ffdbbb','#eff4dc','#d1e2ed','#e9d1ce'][j%4])));
  group.add(people);resources.push(personGeo,personMat);
  const keepClear=.9;
  function moveBelts(distance,walker=null){
    texture.offset.x=-(distance/4%1);
    rides.forEach(({loop,offset,size},j)=>{
      let t=((distance+offset)%loop.cycle+loop.cycle)%loop.cycle,leg=loop.legs[0];
      for(leg of loop.legs){if(t<leg.time)break;t-=leg.time;}
      let {x,y,z,dx,dz}=leg.at(Math.min(t,leg.time));
      if(walker){
        const ox=x-walker.x,oz=z-walker.z,d=Math.hypot(ox,oz);
        if(d<keepClear){
          const nx=d>1e-4?ox/d:-dz,nz=d>1e-4?oz/d:dx;
          x=walker.x+nx*keepClear;z=walker.z+nz*keepClear;
        }
      }
      dummy.position.set(x,deck+y,z);dummy.scale.setScalar(size);
      dummy.rotation.y=-Math.atan2(dz,dx);dummy.updateMatrix();people.setMatrixAt(j,dummy.matrix);
    });
    dummy.rotation.y=0;dummy.scale.setScalar(1);people.instanceMatrix.needsUpdate=true;
  }
  return {setHeight,moveBelts,setRider};

}

function cityDetails(out){
  for(let i=0;i<39;i++){
    const x=-887+i*44;
    for(const z of [39,-199]){
      if(x>-570&&x<-400&&z>0)continue;
      if(z===39){
        out.box(x,deck+.32,z,6.4,.56,3.2,'#a6a79a');
        out.box(x,deck+.63,z,5.95,.12,2.76,'#748d70');
        for(const dz of [-1.7,1.7])out.box(x,deck+.55,z+dz,6.4,.19,.5,'#ab805c');
      }
      out.round(x,deck+2.5,z,.7,5,.7,'#82745d');
      out.put('leaf',x,deck+6,z,5.7,7,5.7,i%3===0?'#659678':'#527e66');
    }
  }

}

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
  useDistanceBlend(m,progress);resources.push(g,m);group.add(new T.Mesh(g,m));
}

function corsairFlag(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const g=canvas.getContext('2d'),ink='#1b2631',ivory='#fff2ca',brass='#deb877';
  function fill(path,color){g.fillStyle=color;g.fill(new Path2D(path));}
  g.fillStyle=ink;g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=64){
    g.fillStyle=x%128?'#202e3a':'#24343e';g.fillRect(x,0,63,512);
  }
  g.strokeStyle='#927d61';g.lineWidth=2;g.setLineDash([7,6]);g.strokeRect(11,13,490,486);g.setLineDash([]);
  fill('M143 131 L162 116 L388 371 Q397 383 383 394 L372 398 Z','#c88c51');
  fill('M81 161 L74 142 L139 81 L156 80 L174 98 Q196 90 206 64 Q210 101 182 133 L165 128 L144 149 L133 142 L97 177 Z','#d3dcda');
  fill('M155 346 L177 365 L125 421 Q120 427 111 420 L84 398 Q77 390 86 381 L128 343 Q139 335 155 346 Z','#dbab6e');
  fill('M132 359 L150 373 L120 402 L102 389 Z',ink);
  g.save();g.translate(154,361);g.rotate(-Math.PI/4);
  g.beginPath();g.moveTo(0,-10);g.lineTo(368,-32);g.lineTo(368,20);
  for(let x=368;x>0;x-=16){g.lineTo(x-8,31);g.lineTo(x-16,18);}
  g.closePath();g.fillStyle='#d5e0dc';g.fill();
  g.translate(337,-3);g.rotate(Math.PI/4);g.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?8:20;
    if(i)g.lineTo(r*Math.cos(a),r*Math.sin(a));else g.moveTo(r*Math.cos(a),r*Math.sin(a));}
  g.closePath();g.fillStyle='#ffc348';g.fill();g.strokeStyle='#725332';g.lineWidth=3;g.stroke();g.restore();
  const skull=new Path2D('M200 152 C222 122 287 120 319 147 C350 171 357 217 343 249 Q336 266 308 277 L297 300 L291 332 Q286 350 264 358 L220 352 L207 337 L194 338 L191 323 L178 324 L175 305 L162 304 L163 287 L148 279 L148 267 L162 246 Q156 233 166 218 L176 204 Q173 176 200 152 Z');
  g.strokeStyle=ink;g.lineWidth=13;g.lineJoin='round';g.stroke(skull);g.fillStyle=ivory;g.fill(skull);
  fill('M173 224 Q182 203 205 202 Q220 204 218 217 Q213 237 190 243 L174 239 Z',ink);
  fill('M163 247 L173 254 L159 268 L155 264 Z',ink);
  fill('M218 257 Q235 243 261 244 L267 251 Q244 252 232 267 L221 276 Z',brass);
  fill('M204 296 Q226 308 245 295 L267 269 L278 271 L255 310 Q240 328 215 322 Z',ink);
  g.strokeStyle='#665e50';g.lineWidth=3;
  const teeth=new Path2D('M164 285 L198 297 L210 296 M174 289 L173 301 M185 293 L183 305 M198 297 L196 310');
  g.stroke(teeth);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}

function lionCorsair(group,resources,progress,night){
  const positions=[],colors=[],matrices=new T.Object3D(),box=new T.BoxGeometry(),
    ball=new T.SphereGeometry(1,14,10),rod=new T.CylinderGeometry(1,1,1,10);
  function face(a,b,c,color){
    const tint=new T.Color(color);
    for(const v of [a,b,c]){positions.push(...v);colors.push(tint.r,tint.g,tint.b);}
  }
  function quad(a,b,c,d,color){face(a,b,c,color);face(a,c,d,color);}
  const parts=[];
  function solid(shape,at,scale,color,rotation=0,orientation=null){
    matrices.position.fromArray(at);matrices.rotation.set(0,0,rotation);
    if(orientation)matrices.quaternion.copy(orientation);
    matrices.scale.fromArray(scale);matrices.updateMatrix();
    parts.push([shape,matrices.matrix.clone(),new T.Color(color)]);
  }
  function spar(a,b,r,color){
    const from=new T.Vector3(...a),to=new T.Vector3(...b),dir=to.clone().sub(from);
    solid(rod,from.lerp(to,.5).toArray(),[r,dir.length(),r],color,0,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
  }
  const gold='#cc9d54',wood='#80533a',keel='#253e46',rope='#605449';
  const stations=[[-14,3.7,6],[-11,4.7,5.7],[-5,5.2,4.9],[2,5.25,4.8],[8,4.5,5.3],[13,2.8,6],[16,.12,7.1]];
  const levels=[[.08,.10],[.34,.52],[.62,.83],[.70,.89],[.92,1],[1,1.01]];
  function point([z,w,h],i,s){const [v,b]=levels[i];return [s*w*b,1+h*v+2.15*v,z];}
  for(let n=1;n<stations.length;n++){
    const a=stations[n-1],b=stations[n];
    for(const s of [-1,1]){
      for(let k=1;k<levels.length;k++)quad(point(a,k-1,s),point(b,k-1,s),point(b,k,s),point(a,k,s),
        [keel,'#734936',gold,'#22575b','#b98755'][k-1]);
      spar(point(a,5,s),point(b,5,s),.14,gold);
      const [px,py,pz]=point(a,5,s),[qx,qy,qz]=point(b,5,s);
      spar([px,py+1,pz],[qx,qy+1,qz],.09,wood);
      solid(ball,[px,py+1.18,pz],[.16,.22,.16],'#ffe6a0');
      for(const t of [0,.5]){const x=px+(qx-px)*t,y=py+(qy-py)*t,z=pz+(qz-pz)*t;spar([x,y,z],[x,y+1,z],.075,gold);}
    }
    quad(point(a,5,-1),point(a,5,1),point(b,5,1),point(b,5,-1),'#bc9367');
  }
  for(const a of [stations[0],stations.at(-1)])for(let k=1;k<levels.length;k++)
    quad(point(a,k-1,-1),point(a,k-1,1),point(a,k,1),point(a,k,-1),wood);
  const upperParts=parts.length,upperFaces=positions.length;
  solid(box,[0,8,-10],[7.2,2.8,6],'#56686a');
  for(const x of [-2.5,-1.25,0,1.25,2.5])solid(box,[x,8.3,-6.96],[.92,1.2,.13],'#b4c5b6');
  solid(box,[0,9.55,-10],[8,.4,6.8],wood);
  const sailPositions=[],sailUV=[],sailNormals=[];
  for(const [z,top,width,bottom] of [[-6,23,6.2,12],[4,19,5.3,9.6]]){
    spar([0,5,z],[0,top+1.8,z],.21,wood);spar([-width,top,z],[width,top,z],.17,wood);
    for(const s of [-1,1])spar([s*4.55,6,z-1.8],[0,top+.5,z],.055,rope);
    const cloth=(u,v)=>[u*width*(.87+.13*v),bottom+(top-bottom)*v+.65*u*u*(1-v),
      z+.20+3.15*(1-u*u)*Math.sin(Math.PI*v)+.32*Math.sin(2*Math.PI*u)*(1-v)];
    for(let col=0;col<12;col++)for(let row=0;row<8;row++){
      const u=col/6-1,v=row/8;
      const corners=[[u,v],[u+1/6,v],[u+1/6,v+.125],[u,v+.125]];
      for(const back of [false,true])for(const i of back?[2,1,0,3,2,0]:[0,1,2,0,2,3]){
        const [x,y]=corners[i];sailPositions.push(...cloth(x,y));
        const tangent=new T.Vector3(...cloth(x+.001,y)).sub(new T.Vector3(...cloth(x-.001,y)));
        const up=new T.Vector3(...cloth(x,y+.001)).sub(new T.Vector3(...cloth(x,y-.001)));
        const normal=tangent.cross(up).normalize().multiplyScalar(back?-1:1);
        sailNormals.push(normal.x,normal.y,normal.z);
        sailUV.push(back?(1-x)/2:(1+x)/2,y);
      }
    }
    quad([0,top+1.7,z],[0,top+.62,z],[.48,top+.82,z-2.7],[.48,top+1.85,z-2.7],'#c7653d');
    face([.48,top+1.85,z-2.7],[.48,top+.82,z-2.7],[-.22,top+1.36,z-6.8],'#d28448');
  }
  spar([0,6.8,12],[0,8.4,16],.22,wood);
  spar([0,8.35,15.9],[0,20.5,4],.055,rope);
  const head=17.2,y=9.1;
  for(let i=0;i<16;i++){
    const a=2*Math.PI*i/16;
    solid(ball,[2.28*Math.sin(a),y+2.15*Math.cos(a),head],[.78,1.42,.72],
      ['#985635','#b26b3d','#945033','#bd7848'][i%4],-a);
  }
  for(const s of [-1,1]){
    solid(ball,[s*1.6,y+1.82,head+.49],[.75,.77,.52],gold);
    solid(ball,[s*1.6,y+1.82,head+.91],[.40,.42,.17],'#985c49');
  }
  solid(ball,[0,y,head+.6],[2.24,2.15,1.56],'#d8a254');
  for(const s of [-1,1]){
    solid(ball,[s*.85,y+.43,head+1.99],[.30,.37,.22],'#26343a');
    solid(ball,[s*.84-.06,y+.53,head+2.19],[.085,.09,.035],'#fff7d9');
    solid(ball,[s*.55,y-.59,head+2.04],[.71,.52,.42],'#f2d293');
    solid(ball,[s*3.65,7.85,15.65],[1.12,1.9,1.55],wood,-s*.47);
    solid(ball,[s*4.1,8.98,16.84],[1.19,1.30,.76],'#d9ad71');
    solid(ball,[s*4.1,8.66,17.52],[.60,.47,.18],'#ad6660');
    for(let i=0;i<4;i++){
      const a=(i-1.5)*.58;
      solid(ball,[s*4.1+.81*Math.sin(a),9.03+.72*Math.cos(a),17.43],[.22,.31,.15],'#b56862',-a);
    }
  }
  solid(ball,[0,y-.24,head+2.4],[.49,.32,.29],'#473a36');
  for(const [,transform] of parts.slice(upperParts))transform.elements[13]+=2.15;
  for(let i=upperFaces+1;i<positions.length;i+=3)positions[i]+=2.15;
  const geom=new T.BufferGeometry(),normals=[];
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.computeVertexNormals();
  normals.push(...geom.attributes.normal.array);
  const v=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3();
  for(const [shape,m,tint] of parts){
    normalMatrix.getNormalMatrix(m);
    for(const index of shape.index.array){
      v.fromBufferAttribute(shape.attributes.position,index).applyMatrix4(m);
      n.fromBufferAttribute(shape.attributes.normal,index).applyNormalMatrix(normalMatrix);
      positions.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);colors.push(tint.r,tint.g,tint.b);
    }
  }
  for(const [name,data] of [['position',positions],['color',colors],['normal',normals]])
    geom.setAttribute(name,new T.Float32BufferAttribute(data,3));
  box.dispose();ball.dispose();rod.dispose();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78});
  useDistanceBlend(mat,progress);
  const revealHull=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'pool-hull';
  mat.onBeforeCompile=shader=>{
    revealHull(shader);shader.uniforms.linerNight=night;
    shader.vertexShader='varying float hullHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhullHeight=position.y;');
    shader.fragmentShader='uniform float linerNight; varying float hullHeight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec3 glow=mix(vec3(.16,.64,.8),vec3(.64,.39,.2),smoothstep(2.,7.,hullHeight));
      totalEmissiveRadiance+=linerNight*diffuseColor.rgb*glow;
      if(diffuseColor.r>.96&&diffuseColor.g>.74&&diffuseColor.b<.46)
        totalEmissiveRadiance+=linerNight*vec3(3.6,2.1,.81);`);
  };
  const ship=new T.Mesh(geom,mat);ship.name='海賊旗と獅子の船首像';
  const sailGeo=new T.BufferGeometry();
  sailGeo.setAttribute('position',new T.Float32BufferAttribute(sailPositions,3));
  sailGeo.setAttribute('uv',new T.Float32BufferAttribute(sailUV,2));
  sailGeo.setAttribute('normal',new T.Float32BufferAttribute(sailNormals,3));
  const map=corsairFlag(),canvasMat=new T.MeshStandardMaterial({map,roughness:1});
  useDistanceBlend(canvasMat,progress);
  const sails=new T.Mesh(sailGeo,canvasMat);sails.position.y=2.15;ship.add(sails);
  resources.push(sailGeo,canvasMat,map);
  ship.position.set(poolWater.bay.x,deck-2.2,poolWater.bay.z);ship.rotation.y=Math.PI/2;ship.scale.set(1.24,1.16,1.12);group.add(ship);resources.push(geom,mat);
}

function bowEquipment(out){
  const point=(x,y,z)=>new T.Vector3(x,deck+y,z);
  for(const side of [-1,1]){
    const z=side*32,y=3.05;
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
    const guides=[point(1034,2.1,z),point(1047,.85,z),point(1061,.85,side*28),point(1072,.67,side*24)];
    for(let j=1;j<guides.length;j++)out.cylinder(guides[j-1],guides[j],.72,'#ad936c');
    out.box(1061,deck+.37,side*28,4.5,.4,7,'#495d61');
    for(const dz of [-1.8,1.8]){
      out.round(1061,deck+1.32,side*28+dz,1.6,1.7,1.6,'#7c9190');
      out.round(1061,deck+2.23,side*28+dz,2,.27,2,'#43545a');
    }
    out.round(1072,deck+.36,side*24,5.2,.39,3.5,'#9baa9f');
    out.round(1072,deck+.58,side*24,3.8,.12,2.1,'#36474e');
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

function aftContour(){
  const rail=[[-965,-234],[-1002,-221],[-1040,-206],[-1100,-105],[-1103,-70],[-1105,0],
    [-1103,70],[-1100,105],[-1040,206],[-1002,221],[-965,234]];
  return rail.map(([x,z],i)=>{
    const outward=(a,b)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      return new T.Vector2(-dz/l,dx/l);
    };
    const before=outward(rail[Math.max(0,i-1)],rail[Math.max(1,i)]);
    const after=outward(rail[Math.min(i,rail.length-2)],rail[Math.min(i+1,rail.length-1)]);
    const corner=before.clone().add(after).normalize();
    corner.multiplyScalar(1/corner.dot(before));
    const taper=Math.min(1,Math.abs(x+965)/104);
    return (y,offset)=>new T.Vector3(x+corner.x*offset*taper,y,z+corner.y*offset*taper);
  });
}

function sternGalleries(group,out,resources,progress){
  const pos=[],colors=[],contour=aftContour();
  function quad(a,b,c,d,paint){
    const color=new T.Color(paint);
    for(const p of [a,b,c,a,c,d]){pos.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b);}
  }
  function ribbon(a,b,y0,d0,y1,d1,paint){
    quad(a(y0,d0),b(y0,d0),b(y1,d1),a(y1,d1),paint);
  }
  for(let i=1;i<contour.length;i++){
    const a=contour[i-1],b=contour[i];
    for(const [y,depth,h] of [[49.0,22,10.5],[63.0,16,9.8],[75.8,10,9.9],[88.4,3.8,.8]]){
      ribbon(a,b,y-.75,2,y-.75,depth,'#525c58');
      ribbon(a,b,y-.75,depth,y+1.0,depth,'#d5d3be');
      ribbon(a,b,y+.62,depth+.04,y+.9,depth+.04,'#ab865c');
      ribbon(a,b,y+1.0,depth,y+1.0,1.0,'#a68b67');
      if(h<1)continue;
      ribbon(a,b,y+1.05,1.15,y+h,1.15,'#254854');
      ribbon(a,b,y+1.40,1.21,y+2.25,1.21,'#577374');
      ribbon(a,b,y+h,1.22,y+h+2.1,1.22,'#829795');
      const count=Math.ceil(a(y,0).distanceTo(b(y,0))/15);
      for(let k=0;k<count;k++){
        const t=(k+.5)/count;
        const p=a(y+1.0,depth-.65).lerp(b(y+1.0,depth-.65),t);
        const q=a(y+h+2,depth*.61).lerp(b(y+h+2,depth*.61),t);
        out.beam(p,q,.85,'#cbcbb8');
      }
      out.beam(a(y+2.48,depth-.35),b(y+2.48,depth-.35),.33,'#dfd5b7');
    }
  }
  const rear=-918,cz=-30;
  function rim(tier,i,offset=0){
    const angle=(i/20-.5)*Math.PI,w=96-tier*12;
    return new T.Vector3(-960+tier*11-(113-tier*11-offset)*Math.cos(angle),0,
      cz+(w-offset*.53)*Math.sin(angle));
  }
  for(let tier=0;tier<3;tier++){
    const base=deck+tier*8.5,top=base+8.5;
    const at=(p,y)=>new T.Vector3(p.x,y,p.z);
    for(let i=0;i<20;i++){
      const a=rim(tier,i),b=rim(tier,i+1),inner=rim(tier,i,5.5),next=rim(tier,i+1,5.5);
      const ba=new T.Vector3(rear,top,a.z),bb=new T.Vector3(rear,top,b.z);
      quad(at(a,top),at(b,top),bb,ba,tier===2?'#adb5a5':'#b3a188');
      quad(at(a,top-1.18),at(b,top-1.18),at(b,top),at(a,top),'#d1d1bb');
      quad(at(a,top-1.20),at(inner,top-1.20),at(next,top-1.20),at(b,top-1.20),'#59625b');
      quad(at(inner,base+.18),at(next,base+.18),at(next,top-1.20),at(inner,top-1.20),i%4===0?'#4d747b':'#365e69');
      quad(at(inner,base+1.6),at(next,base+1.6),at(next,base+2.18),at(inner,base+2.18),'#829492');
      out.beam(at(a,top+1.16),at(b,top+1.16),.28,'#d9c5a1');
      out.box(a.x,top+.57,a.z,.22,1.14,.22,silver);
      out.box(inner.x,base+3.83,inner.z,.40,7.35,.40,'#bac5bb');
    }
    for(const k of [0,20]){
      const p=rim(tier,k);
      quad(at(p,base),new T.Vector3(rear,base,p.z),new T.Vector3(rear,top,p.z),at(p,top),'#668087');
      out.beam(at(p,top+1.16),new T.Vector3(rear,top+1.16,p.z),.28,ivory);
    }
    const a=rim(tier,0),b=rim(tier,20);
    quad(new T.Vector3(rear,base,a.z),new T.Vector3(rear,base,b.z),
      new T.Vector3(rear,top,b.z),new T.Vector3(rear,top,a.z),'#7a9494');
  }
  for(const z of [-63,-1]){
    out.box(-957,deck+25.72,z,54,.66,8,'#9a9d87');
    for(let j=0;j<7;j++)out.put('leaf',-980+j*7.4,deck+27.0,z,8.7,2.9,6.7,j%2?'#527661':'#688268');
  }
  for(const x of [-990,-965,-939])for(const z of [-50,-13]){
    out.box(x,deck+29.35,z,.70,7.7,.70,'#849694');
  }
  for(const z of [-50,-13])out.box(-964.5,deck+33.4,z,56,.74,.84,'#987955');
  for(let x=-992;x<=-937;x+=4.6)out.box(x,deck+33.95,-31.5,1.75,.58,42,'#b49a73');
  for(const side of [-1,1]){
    for(let tier=0;tier<3;tier++){
      const x=-934,top=deck+(tier+1)*8.5,end=cz+side*(96-tier*12-.50),run=13.8;
      const bottom=end+side*run;
      for(let j=1;j<=18;j++){
        const z=bottom-side*run*(j-.5)/18,y=top-8.5+j*8.5/18;
        out.box(x,y-.23,z,4.7,.46,run/18+.08,'#acaa95');
      }
      for(const dx of [-2.3,2.3]){
        const a=new T.Vector3(x+dx,top-7.3,bottom),b=new T.Vector3(x+dx,top+1.2,end);
        out.beam(a,b,.18,brass);
        for(const f of [0,.33,.67,1]){
          const p=a.clone().lerp(b,f);out.box(p.x,p.y-.57,p.z,.14,1.14,.14,silver);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76});
  useDistanceBlend(mat,progress);const mesh=new T.Mesh(geo,mat);mesh.name='船尾を包む三層の遊歩テラス';
  group.add(mesh);resources.push(geo,mat);
}

function hullFittings(out){
  const point=(x,y,z)=>new T.Vector3(x,y,z);

  for(const [y,r,d,paint] of [[15.5,.931,1.32,'#44606b'],[31.5,.956,1.12,'#3b5966'],[43.4,.976,2.05,'#526c72']]){
    out.beam(point(-1100.4,y,-105*r-.7),point(-1100.4,y,105*r+.7),d,paint);
  }
  for(const side of [-1,1]){
    for(let i=1;i<hullStations.length;i++){
      const [x0,w0]=hullStations[i-1],[x1,w1]=hullStations[i];
      for(const [y,r,d,paint] of [[15.5,.931,1.32,'#44606b'],[31.5,.956,1.12,'#3b5966'],[43.4,.976,2.05,'#526c72']]){
      out.beam(point(x0,y,side*(w0*r+.7)),point(x1,y,side*(w1*r+.7)),d,paint);
      }
    }
    const x=992,z=side*61;
    out.round(x,deck+1.05,z,8.4,2.1,8.4,'#6b7977');
    out.round(x,deck+5.55,z,4.5,8.8,4.5,'#bd9d6c');
    out.box(x,deck+10.4,z,6.2,2.1,4.2,'#8c7d65');
    const arm=point(x+7,deck+21.8,z+side*4.5),tip=point(x+19.5,deck+19.0,z+side*9.0);
    out.beam(point(x,deck+10.6,z),arm,2.65,'#c0a97b');out.beam(arm,tip,1.85,'#b8a179');
    out.cylinder(point(x+1.1,deck+10,z+side*1.15),point(x+8,deck+19.3,z+side*5.2),.88,'#687875');
    out.cylinder(tip,point(tip.x,deck+5.6,tip.z),.24,'#404e50');
    out.box(tip.x,deck+5.25,tip.z,1.25,.96,1.55,'#766a4f');
    out.box(x-11,deck+3.5,z,13.8,7,7.5,'#75908c');
    out.box(x-11,deck+5.45,z+side*3.82,11,2.23,.18,'#345860');
    out.box(x-11,deck+7.19,z,15.3,.55,8.9,ivory);
    const hatchZ=side*64;
    out.box(-1100.5,24.5,hatchZ,.65,11.2,22.8,'#49606a');
    out.box(-1100.9,24.5,hatchZ,.30,9.9,21.5,'#263f4d');
    out.box(-1101.14,24.35,hatchZ,.25,8.8,20.2,'#38545d');
    for(const dz of [-7,0,7])out.box(-1101.38,19.85,hatchZ+dz,.8,1.05,1.9,'#86928b');
  }
}
function sternLettering(group,resources,progress){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const c=canvas.getContext('2d');c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#ded9c2';c.font='bold 70px sans-serif';c.fillText('M I R A I',256,48);
  c.fillStyle='#b9c6bf';c.font='24px sans-serif';c.fillText('MIRAI ISLAND',256,103);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const geo=new T.PlaneGeometry(60,15),mat=new T.MeshBasicMaterial({map,alphaTest:.35});
  useDistanceBlend(mat,progress);const name=new T.Mesh(geo,mat);
  name.name='船尾の船名';name.position.set(-1101.63,32.9,0);name.rotation.y=-Math.PI/2;
  group.add(name);resources.push(geo,mat,map);
}

function galleryRailings(out){
  const contour=aftContour();
  for(let j=1;j<contour.length;j++){
    const a=contour[j-1],b=contour[j],len=a(0,0).distanceTo(b(0,0)),n=Math.ceil(len/4.8);
    for(const [y,depth,h] of [[49,22,10.5],[63,16,9.8],[75.8,10,9.9]]){
      for(let k=0;k<n;k++){
        const f=(k+.5)/n,post=a(y+1.69,depth-.38).lerp(b(y+1.69,depth-.38),f);
        out.box(post.x,post.y,post.z,.15,1.37,.15,silver);
        if(k%2===0){
          const mullion=a(y+h/2+.6,1.32).lerp(b(y+h/2+.6,1.32),f);
          out.box(mullion.x,mullion.y,mullion.z,.33,h-.65,.33,'#7e9694');
        }
      }
      out.beam(a(y+1.72,depth-.38),b(y+1.72,depth-.38),.095,silver);
    }
  }
}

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
  for(const side of [-1,1]){
    for(let x=-732;x<=550;x+=78){
      const z=side*265;
      out.put('leaf',x,61.3,z,19,5,7,'#e36b23');
      out.box(x,62.1,z,14.5,1.36,5.5,'#fc842e');
      out.box(x,62.82,z,14.6,.23,5.62,ink);
      out.box(x,63.6,z,11.85,1.44,4.67,ivory);
      for(let k=-2;k<=2;k++)out.box(x+k*2.1,63.7,z+side*2.36,1.63,.86,.14,'#194050');
      out.box(x,64.53,z,12.4,.45,5,'#f88b36');
      out.box(x,64.9,z,2.8,.33,2.3,ivory);
      for(const dx of [-4.6,4.6]){
        out.beam(new T.Vector3(x+dx,65,side*259),new T.Vector3(x+dx,73,side*263.7),.9,ivory);
        out.box(x+dx,72.9,side*264.6,.74,.7,2.3,ivory);
        out.box(x+dx,68.4,z,.22,8.5,.22,ink);
      }
    }
  }
  bowEquipment(out);bridgeEquipment(out);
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
  for(const {tier,a,b,outer,side,base,h} of blocks){
    const roof=deck+base+h,middle=(a+b)/2,inner=side===1?-43:-106;
    const upper=blocks.some(n=>n.tier===tier+1&&n.side===side&&middle>n.a&&middle<n.b);
    if(tier===0&&b-a>16){
      const shop=outer+(side===1?-14:4),span=side===1?14:4;
      const z=shop+side*span/2;
      out.box(middle,deck+.10,z,b-a,.18,span,'#beb9a8');
      out.box(middle,deck+.21,outer-side*.30,b-a,.08,.45,'#777f78');
      for(let x=a+2;x<b-1;x+=6)
        out.box(x,deck+.205,z,.085,.025,span-.7,'#89928a');
      const door=(a+b)/2,front=shop+side*.22;
      out.box(door,deck+1.85,front,4.2,3.55,.28,'#375059');
      for(const k of [-1,1]){
        out.box(door+k*.99,deck+1.84,front+side*.18,1.82,3.25,.12,'#76969a');
        out.box(door+k*.15,deck+1.25,front+side*.30,.065,.70,.10,brass);
      }
      for(let x=a+3;x<b-2;x+=19){
        const columnZ=outer-side*1.85;
        out.box(x,deck+3,columnZ,.72,6,.82,'#abb4ac');
        out.box(x,deck+5.8,columnZ,1.5,.4,1.45,ivory);
      }
    }
    if(b-a>22){
      for(let x=a+11;x<b-8;x+=38){
        const face=outer+side*1.42,cy=deck+base+h*.54,bay=Math.min(12,(b-a)*.34);
        out.box(x,cy,face,bay,h*.40,1.5,'#557b83');
        for(const k of [-1,0,1]){
          out.box(x,cy+k*h*.19,face+side*.81,bay+.55,.28,.52,silver);
          out.box(x+k*(bay/2-.18),cy,face+side*.8,.25,h*.40,.28,'#a0afaa');
        }
      }
    }
    if(!upper&&b-a>23){
      const width=b-a,cz=(outer+inner)/2,depth=Math.abs(outer-inner);
      const gx=a+width*.30;
      out.box(gx,roof+.19,cz,width*.42,.34,depth*.58,'#b8bcb0');
      out.box(gx,roof+.40,cz,width*.39,.12,depth*.52,'#81a183');
      out.box(gx,roof+.49,cz,width*.38,.09,1.45,'#d7ceb7');
      for(let x=a+width*.15;x<a+width*.48;x+=12){
        out.put('leaf',x,roof+1.05,cz+side*depth*.15,3.4,1.47,2.2,'#699379');
      }
      const sx=a+width*.68;
      out.box(sx,roof+.39,cz,width*.19,.75,depth*.42,'#aab8b3');
      out.box(sx,roof+.86,cz,width*.17,.21,depth*.38,'#658e99');
      for(let x=sx-width*.08;x<sx+width*.08;x+=4.2)out.box(x,roof+.99,cz,.22,.15,depth*.38,ivory);
      const hx=a+width*.89;
      out.box(hx,roof+.85,cz,width*.115,1.7,depth*.34,'#a3afab');
      out.box(hx,roof+1.75,cz,width*.126,.17,depth*.36,silver);
    }
    for(let x=a+8;x<b-6;x+=18){
      if(tier===0){
        const shop=outer+(side===1?-13:3);
        out.box(x,deck+4.46,shop,13,.55,3.1,['#bc8968','#76948a','#bbab7d'][Math.floor((x+1000)/18)%3]);
        out.box(x,deck+2.2,shop-side*.7,.23,4.1,.22,ivory);
      }
      out.box(x,deck+base+h+.45,outer-side*.6,14,.9,.30,silver);
      if(tier>0&&Math.floor(x)%2===0){
        out.box(x,deck+base+.83,outer+side*3,6,.9,1.55,'#bba789');
        out.put('leaf',x,deck+base+1.47,outer+side*3,5.8,1.25,1.45,'#71987c');
      }
    }
  }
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
  for(const [y,w,d,color] of [[2.4,124,67,ivory],[6.2,117,61,'#568693'],[9.1,123,65,ivory],
    [12.7,100,50,'#72979d'],[15.2,107,54,ivory],[17,81,39,'#829976']]){
    out.round(956,deck+y,-29,w, y===2.4?4.8:3.4,d,color);
  }
  for(let x=-840;x<=820;x+=52){
    for(const z of [33,-205]){
      out.box(x,deck+3.5,z,.34,7,.34,'#6d8081');out.box(x+.9,deck+7.1,z,2.2,.26,.6,ivory);
    }
  }
}

function shipWake(root,resources,waterLevel){
  const pos=[],uv=[],wakeData=[],indices=[];
  const origin=shipPose(0),sternX=-1100;
  function ribbon(stations,kind,side){
    const start=pos.length/3,across=6;
    for(let j=0;j<stations.length;j++){
      const [x,inner,outer,strength]=stations[j];
      const past=x<sternX?shipPose((x-sternX)/shipSpeed):null;
      for(let k=0;k<=across;k++){
        const u=k/across,z=side*(inner+(outer-inner)*u);
        if(past){
          const point=shipToWorld({x:sternX,y:0,z},past);
          pos.push(point.x-origin.x,-.92,point.z-origin.z);
        }else pos.push(x,-.92,z);
        uv.push(u,1108-x);wakeData.push(kind,strength,z);
        if(j&&k){
          const d=start+j*(across+1)+k,c=d-1,b=d-across-1,a=b-1;
          if(side>0)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
        }
      }
    }
  }
  const sides=[[1127,0,3,0],[1121,0,16,.83],[1112,0,33,1],[1100,6,53,1],[1090,19,73,1],
    [1076,44,96,1],[1055,80,138,1],[1023,119,189,1],[990,156,226,.98],[940,180,250,.92],
    [890,206,271,.84],[770,219,287,.7],[575,225,311,.59],[260,224,321,.55],
    [-100,224,322,.53],[-510,224,330,.54],[-780,224,341,.57],[-925,215,356,.66],
    [-1040,184,381,.76],[-1100,179,396,.83],[-1270,212,433,.81],[-1530,272,493,.70],
    [-1850,344,560,.57],[-2210,414,634,.39],[-2530,479,700,.18],[-2810,537,754,0]];
  for(const side of [-1,1])ribbon(sides,0,side);
  ribbon([[-1070,-65,65,0],[-1100,-91,91,.7],[-1140,-111,111,.94],[-1220,-133,133,.91],
    [-1420,-167,167,.76],[-1690,-200,200,.60],[-2020,-241,241,.38],[-2360,-280,280,.17],
    [-2700,-318,318,0]],1,1);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('wakeData',new T.Float32BufferAttribute(wakeData,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const clock={value:0};
  const material=new T.MeshLambertMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  material.onBeforeCompile=shader=>{
    shader.uniforms.wakeSeconds=clock;
    shader.vertexShader='uniform float wakeSeconds; attribute vec3 wakeData; varying vec2 crestUV; varying vec2 wakeBand; varying vec2 wakeXZ;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        crestUV=uv;wakeBand=wakeData.xy;wakeXZ=vec2(1108.-uv.y,wakeData.z);
        float shoulder=(1.-smoothstep(20.,490.,uv.y))*(1.-wakeData.x);
        float lip=1.-smoothstep(.0,.42,abs(uv.x-.37));
        transformed.y+=shoulder*wakeData.y*lip*(3.9+.7*sin(position.x*.07+wakeSeconds*.78));`);
    shader.fragmentShader=`uniform float wakeSeconds;
      varying vec2 crestUV; varying vec2 wakeBand; varying vec2 wakeXZ;
      float waterHash(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float waterNoise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(waterHash(i),waterHash(i+vec2(1,0)),f.x),
          mix(waterHash(i+vec2(0,1)),waterHash(i+vec2(1,1)),f.x),f.y);
      }
      float filament(float x,float radius){return 1.-smoothstep(0.,radius,abs(x));}
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float u=crestUV.x,behind=crestUV.y;
      vec2 advected=vec2(wakeXZ.x+wakeSeconds*8.4,wakeXZ.y);
      float eddy=waterNoise(advected*vec2(.031,.070));
      float detail=waterNoise(advected*vec2(.093,.16)+vec2(.0,wakeSeconds*.15));
      float longWave=waterNoise(advected*vec2(.005,.014));
      float crest,water;
      if(wakeBand.x<.5){
        float trailing=smoothstep(1100.,2450.,behind);
        float ridge=mix(.23,.50,trailing)+.17*(longWave-.5)+.11*(eddy-.5);
        float spread=.08+.11*trailing;
        float first=filament(u-ridge,spread);
        float second=filament(u-ridge-.24-.045*sin(behind*.024-wakeSeconds*.2),spread*.78);
        crest=first*(.52+.48*eddy)+second*(.16+.42*longWave);
        float bow=1.-smoothstep(25.,455.,behind);
        crest+=bow*filament(u-.37-.10*(eddy-.5),.36)*(.62+.45*detail);
        water=filament(u-ridge,.52)*(.28+.44*eddy);
      }else{
        float crossFlow=abs(u*2.-1.);
        float strands=1.-smoothstep(.015,.19,abs(crossFlow-.41-.30*(longWave-.5)-.16*(eddy-.5)));
        crest=(.32+.53*strands)*smoothstep(.30,.83,eddy*.65+detail*.35);
        water=(1.-smoothstep(.12,1.,crossFlow))*(.33+.6*eddy);
      }
      float edges=smoothstep(.0,.09,u)*(1.-smoothstep(.83,1.,u));
      float foam=crest*(.40+.60*smoothstep(.17,.86,detail));
      float fleck=waterNoise(advected*vec2(.61,.92)+vec2(wakeSeconds*.46,eddy*4.));
      float flank=(1.-wakeBand.x)*smoothstep(300.,600.,behind)*(1.-smoothstep(1880.,2150.,behind));
      float wash=filament(u-.136-.056*(eddy-.5),.13);
      foam+=flank*wash*(.48+.68*fleck)+.64*crest*smoothstep(.27,.76,fleck+detail*.4);
      water+=flank*wash*.58;
      diffuseColor.rgb=mix(vec3(.19,.49,.49),vec3(.86,.93,.87),min(1.,foam*1.65));
      diffuseColor.a=clamp(wakeBand.y*edges*(water*.51+foam*1.26),0.,.94);
    `);
  };
  material.customProgramCacheKey=()=>'city-ship-waterline';
  const mesh=new T.Mesh(geometry,material);mesh.name='船首波・舷側の引き波・船尾の航跡';
  mesh.position.y=waterLevel+1+(waterLevel===0 ? .19 : 0);
  root.add(mesh);resources.push(geometry,material);
  return clock;
}

function buildDeckCafe(parent,kit,resources,night){
  const group=new T.Group();group.position.set(840,deck+.26,58.2);group.name='歩道沿いの渚カフェ';parent.add(group);
  const material=new T.MeshStandardMaterial({roughness:.72});
  material.onBeforeCompile=shader=>{
    shader.uniforms.cafeNight=night;
    shader.vertexShader='varying vec3 cafePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncafePoint=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 cafePoint;uniform float cafeNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      vec3 p=cafePoint;
      float inside=1.-smoothstep(2.,3.6,abs(p.z));
      float glow=inside*(1.-smoothstep(.2,2.,abs(p.y-1.6)));
      float lamp=step(.96,diffuseColor.r)*step(.8,diffuseColor.g)*(1.-step(.55,diffuseColor.b));
      totalEmissiveRadiance+=cafeNight*(diffuseColor.rgb*(vec3(.14,.17,.23)+vec3(1.05,.61,.27)*glow)
                                       +lamp*vec3(2.,1.25,.48));`);
  };
  resources.push(material);
  const out=batch(group,{...kit,material}),{box,round}=out;
  const oak='#b46137',teak='#763b29',jade='#09665f',dark='#0b363b',milk='#fff1cb',light='#fff3ac';
  const leaf=(...a)=>out.put('leaf',...a);
  box(0,1.49,-1.53,6.5,2.98,.18,teak);
  for(let i=-16;i<=16;i++)box(i*.19,1.48,-1.42,.175,2.95,.08,i%3?oak:'#cf8453');
  for(const x of [-3.08,3.08])for(const z of [-1.38,1.47]){
    box(x,1.5,z,.21,3,.21,dark);box(x,1.25,z,.23,.09,.23,brass);
  }
  box(0,3,0,7.2,.26,3.96,teak);box(0,3.18,0,7.28,.14,4.06,jade);
  box(0,3.27,0,7.32,.055,4.1,brass);
  for(let i=-9;i<=9;i++){
    const color=i%2?jade:milk;
    box(i*.38,2.81,2.31,.38,.085,1.18,color,0,.39);
    box(i*.38,2.49,2.84,.38,.22,.055,color);
    round(i*.38,2.39,2.84,.376,.055,.16,color,0,Math.PI/2);
  }
  box(0,.53,1.46,6.12,1.06,.63,jade);
  for(let i=-25;i<=25;i++)box(i*.117,.53,1.78,.063,.89,.04,'#11857a');
  box(0,1.065,1.47,6.56,.115,.99,oak);box(0,.99,1.81,6.1,.04,.055,light);
  box(0,.21,1.91,5.98,.045,.045,brass);
  for(const sign of [-1,1]){
    box(sign*2.86,.52,0,.55,1.04,2.49,jade);box(sign*2.87,1.065,0,.74,.115,2.3,oak);
    box(sign*1.99,1.68,-1.28,1.94,1.64,.12,dark);
    for(const y of [1,1.47,1.94,2.41]){
      box(sign*1.99,y,-1.11,1.9,.07,.58,oak);box(sign*1.99,y-.05,-.87,1.89,.03,.05,light);
      if(y>2.4)continue;
      for(let i=0;i<8;i++){
        const x=sign*(1.26+i*.206),h=.17+.032*((i+Math.round(y*2))%4);
        const glass=['#ffa135','#28ccbe','#e55340','#a5ca58','#ffcc76'][i%5];
        round(x,y+.035+h/2,-1.02,.137,h,.137,glass);round(x,y+.07+h,-1.02,.063,.088,.063,glass);
        round(x,y+.12,-1.02,.139,.069,.139,milk);
      }
    }
    for(const x of [sign*.61,sign*1.81])stool(x,2.58);
    const x=sign*3.63;
    round(x,.31,2,.76,.62,.76,'#cb6445');round(x,.59,2,.84,.12,.84,milk);
    for(let i=0;i<11;i++){
      const a=i*2.4,h=.61+.18*(i%4);
      leaf(x+Math.sin(a)*.25,.6+h*.39,2+Math.cos(a)*.25,.35,h,.17,['#39a870','#218458','#82bc51'][i%3],a,.55);
    }
  }
  function stool(x,z){
    round(x,.06,z,.48,.12,.48,dark);round(x,.39,z,.095,.7,.095,brass);
    round(x,.68,z,.48,.09,.48,teak);round(x,.76,z,.53,.1,.53,'#e78249');
  }
  round(5.32,.49,3.77,.14,.98,.14,dark);round(5.32,.97,3.77,1.33,.1,1.33,oak);
  for(const x of [5.03,5.6]){
    round(x,1.035,3.77,.29,.03,.29,milk);
    round(x,1.17,3.77,.18,.25,.18,x<5.3?'#ffa045':'#ef6754');
    round(x,1.3,3.77,.18,.025,.18,milk);box(x+.035,1.38,3.77,.016,.18,.016,jade);
  }
  for(const x of [4.39,6.25])stool(x,3.77);
  for(const x of [-2.35,-.98,.98,2.35]){
    round(x,2.66,1.43,.028,.57,.028,dark);round(x,2.39,1.43,.26,.17,.26,oak);
    round(x,2.31,1.43,.4,.085,.4,brass);round(x,2.22,1.43,.24,.16,.24,light);
  }
  box(-2.18,1.4,1.34,.81,.55,.53,'#d75239');box(-2.18,1.43,1.63,.71,.31,.06,dark);
  for(const x of [-2.4,-2.18,-1.96]){
    round(x,1.75,1.34,.155,.15,.155,milk);round(x,1.824,1.34,.12,.01,.12,teak);
    round(x,1.44,1.68,.07,.075,.07,brass,0,Math.PI/2);
  }
  for(const y of [1.15,1.39]){
    box(-1.13,y,1.56,.91,.04,.5,milk);
    for(let i=0;i<4;i++)leaf(-1.46+i*.22,y+.08,1.61,.21,.15,.29,'#ec9032');
  }
  for(let i=0;i<4;i++){
    const x=1.05+i*.39;
    round(x,1.27,1.56,.17,.29,.17,['#ec5853','#fda832','#75d955','#ffce61'][i]);
    round(x,1.42,1.56,.18,.028,.18,milk);box(x+.04,1.5,1.56,.018,.19,.018,jade);
    round(x-.075,1.43,1.6,.134,.027,.134,'#ffda31',0,Math.PI/2);
  }
  box(0,3.68,1.87,4.5,.99,.16,dark);box(3.56,3.16,0,.16,.74,3.32,dark);
  const shadow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 floorPoint;
      void main(){floorPoint=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 floorPoint;
      void main(){
        vec2 p=vec2(floorPoint.x+1.3,1.35-floorPoint.y);
        float body=length(max(abs(p)-vec2(2.97,1.76),0.));
        float stool=length(vec2(abs(abs(p.x)-1.21)-.60,p.y-2.58));
        float pot=length(vec2(abs(p.x)-3.63,p.y-2.));
        float patio=length(vec2(abs(p.x-5.32)-.93,p.y-3.77));
        float d=min(min(body,pot-.21),min(stool,patio));
        float a=.35*(1.-smoothstep(.08,.78,d))+.16*(1.-smoothstep(.2,1.2,length(p-vec2(5.32,3.77))));
        gl_FragColor=vec4(.095,.043,.015,a);
      }`
  });
  const floor=new T.PlaneGeometry(12,7),shade=new T.Mesh(floor,shadow);
  shade.rotation.x=-Math.PI/2;shade.position.set(1.3,.024,1.35);shade.userData.deckLight=true;
  group.add(shade);resources.push(floor,shadow);
  out.finish();
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const geometry=new T.BufferGeometry(),points=[],uv=[],indices=[];
  function panel(x,y,z,w,h,side,top,bottom){
    const i=points.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(u-.5)*w;
      points.push(x+(side?0:dx),y+(v-.5)*h,z-(side?dx:0));
      uv.push(u,1-(v?top:bottom)/canvas.height);
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  panel(0,3.68,1.96,4.44,.93,false,0,214);
  panel(3.65,3.16,0,3.28,.69,true,0,214);
  panel(0,1.83,-1.34,2,1.11,false,216,768);
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
  const face=new T.MeshBasicMaterial({map,toneMapped:false}),sign=new T.Mesh(geometry,face);
  sign.name='渚の看板とメニュー';group.add(sign);resources.push(geometry,map,face);
  let previous;
  return phase=>{
    const bar=phase==='night';
    if(previous===bar)return;
    previous=bar;
    const bg=bar?'#0c1e3c':'#074840',gold=bar?'#ffbd6a':'#ffcd76',white=bar?'#abffed':'#fff7da';
    ctx.fillStyle=bg;ctx.fillRect(0,0,1024,768);ctx.lineWidth=6;ctx.strokeStyle=gold;
    ctx.strokeRect(10,10,1004,194);ctx.strokeRect(10,226,1004,532);
    ctx.fillStyle=gold;ctx.beginPath();ctx.arc(148,86,47,0,Math.PI*2);ctx.fill();
    if(bar){ctx.fillStyle=bg;ctx.beginPath();ctx.arc(169,69,43,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle=bg;ctx.fillRect(45,112,215,80);ctx.strokeStyle=white;ctx.lineWidth=9;
    for(const y of [127,155]){
      ctx.beginPath();ctx.moveTo(58,y);ctx.bezierCurveTo(124,y-33,168,y+33,238,y);ctx.stroke();
    }
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=white;
    ctx.shadowColor='#41ffed';ctx.shadowBlur=bar?14:0;
    ctx.font='bold 129px Georgia, serif';ctx.fillText(bar?'NAGI  BAR':'NAGI  CAFÉ',620,116,700);
    ctx.shadowBlur=0;ctx.fillStyle=gold;ctx.font='bold 88px Georgia, serif';ctx.fillText(bar?'MOCKTAILS':'MENU',512,320);
    ctx.fillStyle=white;ctx.font='bold 88px sans-serif';
    const menu=bar?['マンゴーフィズ','ライムソーダ','ベリーミント']:['コーヒー','カフェラテ','オレンジジュース'];
    menu.forEach((name,i)=>ctx.fillText(name,512,448+i*118));
    map.needsUpdate=true;
  };
}

export function createCityShip({waterLevel=-1}={}){
  const root=new T.Group();root.name='海上都市船';
  const resources=[];
  const kit={box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,24),leaf:new T.IcosahedronGeometry(.5,0),
    material:new T.MeshStandardMaterial({roughness:.77}),up:new T.Vector3(0,1,0)};
  resources.push(kit.box,kit.round,kit.leaf,kit.material);
  const lighting=deckIllumination(resources);
  buildHull(root,resources,lighting);
  const wakeTime=shipWake(root,resources,waterLevel);
  const base=batch(root,kit);
  const night={value:0},windows=passengerGlass(root,kit,resources,night);
  deckOutline(base,windows);base.finish();windows.finish();
  linerCrest(root,resources);
  const progress={value:0};
  const cityKit={...kit,material:kit.material.clone(),lighting,beltLights:[]};
  resources.push(cityKit.material);
  useDistanceBlend(cityKit.material,progress);lighting.shade(cityKit.material);
  const farKit={...kit,material:kit.material.clone()};
  resources.push(farKit.material);useDistanceBlend(farKit.material,progress,true);
  const far=new T.Group();far.name='客船の四段の船室';root.add(far);
  const outline=batch(far,farKit);saloonFronts(outline);saloonMast(outline);outline.finish();
  let lobbyDoors=null,westDoor=0,eastDoor=0;
  let cafePhase=null,poolPhase=null,beacon=null,deckLights=null,walkLights=null,city=null,streets=null,transit=null,liftHeight=93.05,liftDoor=null,beltTravel=null,rider=null,walker=null;
  let radar;
  function updateVisit(state){
    westDoor=Number.isFinite(state?.lobbyDoors?.west)?state.lobbyDoors.west:0;
    eastDoor=Number.isFinite(state?.lobbyDoors?.east)?state.lobbyDoors.east:0;
    if(lobbyDoors)lobbyDoors(westDoor,eastDoor);
    if(Number.isFinite(state?.liftHeight))liftHeight=T.MathUtils.clamp(state.liftHeight,93.05,324.5);
    liftDoor=Number.isFinite(state?.liftDoor)?state.liftDoor:null;
    beltTravel=Number.isFinite(state?.beltTravel)?state.beltTravel:
      Number.isFinite(state?.seconds)?state.seconds*8:null;
    rider=state?.rider||null;
    walker=Number.isFinite(state?.walker?.x)&&Number.isFinite(state?.walker?.z)?state.walker:null;
    if(transit){transit.setHeight(liftHeight,liftDoor);transit.setRider(rider);}
  }
  function update(distance,seaSeconds=performance.now()/1000,phase='day',beaconSeconds=seaSeconds){
    if(phase==='night'&&!beacon)beacon=towerBeacon(root,resources);
    if(beacon){
      beacon.visible=phase==='night';
      beacon.rotation.y=(beaconSeconds%8)*Math.PI/4;
    }
    night.value=phase==='night'?1:phase==='sunset'?.54:0;
    wakeTime.value=seaSeconds;
    const t=T.MathUtils.clamp((2800-distance)/900,0,1);
    progress.value=t*t*(3-2*t);far.visible=t<1;
    if(t>0&&!city){
      city=new T.Group();city.name='街の窓と展望塔';root.add(city);
      const mid=batch(city,cityKit);
      basicCity(mid);tower(mid);lattice(mid);airfield(mid);seaTerminal(mid);gardenFurnishings(mid);
      sternGalleries(city,mid,resources,progress);hullFittings(mid);mid.finish();
      towerInterior(city,cityKit,resources,progress);
      gardenSurfaces(city,resources,progress,lighting);
      poolPhase=addShipPool(T,city,resources,poolWater,progress,useDistanceBlend);
      facades(city,resources,progress,night);
    }
    if(city)city.visible=t>0;
    if(t>0)poolPhase(phase);
    if(city?.visible&&night.value&&!deckLights)deckLights=nightEquipment(city,cityKit,resources,progress);
    if(deckLights)deckLights.visible=night.value>0;
    if(distance<1950&&!streets){
      streets=new T.Group();streets.name='甲板上の人の縮尺';root.add(streets);
      const near=batch(streets,cityKit);cityDetails(near);promenade(near);maritimeDetails(near);galleryRailings(near);near.finish(true);
      radar=new T.Group();radar.position.set(872,143,-30);streets.add(radar);
      const scanner=batch(radar,cityKit);
      scanner.box(0,0,0,2.2,2,23,ivory);
      scanner.box(1.15,0,0,.22,1.5,22,ink);
      scanner.finish();
      cafePhase=buildDeckCafe(streets,cityKit,resources,night);
      lionCorsair(streets,resources,progress,night);
      bowPlating(streets,resources,progress);sternLettering(streets,resources,progress);
      lobbyShipModel(streets,cityKit,resources);
      lobbyDoors=createLobbyDoors(streets,cityKit,resources);lobbyDoors(westDoor,eastDoor);
      transit=pedestrianTransit(streets,cityKit,resources);transit.setHeight(liftHeight,liftDoor);transit.setRider(rider);
    }
    if(streets){
      streets.visible=distance<2000;
      if(streets.visible)cafePhase(phase);
      lighting.power.value=night.value*(1-T.MathUtils.smoothstep(distance,1400,1900));
      if(lighting.power.value>0&&!walkLights)walkLights=lighting.build(streets,cityKit);
      if(walkLights){
        walkLights.visible=lighting.power.value>0;
        walkLights.children[0].material.color.setScalar(lighting.power.value);
      }
      radar.rotation.y=seaSeconds*1.27;
    }
    if(transit&&streets.visible)transit.moveBelts(beltTravel??(performance.now()*.008),walker);
  }
  return {root,update,updateVisit,dispose(){
    root.traverse(object=>{if(object.isInstancedMesh)object.dispose();});
    resources.forEach(r=>r.dispose());root.clear();
  }};
}
