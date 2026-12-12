import * as T from 'three';
import {createDeckWalk, bodyRadius} from './island-deck-walk.mjs?v=grand-fountain-2';

export const shipFloorNames = {1:'入口・ショップ',2:'ショッピング',3:'レストラン',4:'オフィス',8:'オフィス'};
const liftX = 7.6, liftZ = -8.6, rise = 5.2;
const liftFront = -6.7, liftSeat = -9.55;
const upX = -2.35, downX = .05, lowZ = 5.95, highZ = -6.22;
const stepZ = 5.34, stepEndZ = -6.48, upperYaw = 1.98, liftExitYaw = 2.64;
const hallWidth=44, hallRear=-11, hallFront=29, hallHeight=16, entryZ=26.2;
const smooth = t => {t=clamp(t,0,1);return t*t*(3-2*t);};
const lerp = (a,b,t) => a+(b-a)*t;
const loadFloor = {
  3: () => import('./island-ship-restaurant.mjs?v=ship-dining-3'),
  4: () => import('./island-ship-offices.mjs?v=ship-chart-2'),
  8: () => import('./island-ship-offices.mjs?v=ship-chart-2')
};
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const floorY = f => (f - 1) * rise;
const pad = (floor, x, z) => ({x,y:floorY(floor),z});
const escalatorAt = floor => floor===1 ? {x:upX,z:lowZ,dir:-1} : {x:downX,z:highZ,dir:1};

function decor(scene) {
  const group = new T.Group();
  scene.add(group);
  const geometry = new T.BoxGeometry(), cylinder=new T.CylinderGeometry(.5,.5,1,20), material = new T.MeshLambertMaterial();
  const lampMaterial=new T.MeshBasicMaterial();
  const glassMaterial=new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false});
  const meshes = [], signs = [], details=[], solid = [], walking = [];
  const dummy = new T.Object3D();
  const rows = [], cylinders=[], lights=[], panes=[];
  function box(x,y,z,w,h,d,color,rotation=0) {
    rows.push([x,y,z,w,h,d,color,rotation]);
  }
  function block(x,y,z,w,h,d) { solid.push({x,y,z,w,h,d}); }
  function obstacle(x,y,z,w,h,d,color) {
    box(x,y,z,w,h,d,color);block(x,y,z,w,h,d);
  }
  const round=(...values)=>cylinders.push(values);
  const glow=(...values)=>lights.push(values);
  const glass=(...values)=>panes.push(values);
  function slab(x,y,z,w,d,color,finishHeight=0) {
    box(x,y-.14+finishHeight,z,w,.28,d,color);
    walking.push({x,y,z,w,d});
  }
  function panel(x,y,z,width,height,yaw,pixelsX,pixelsY,paint,pitch=0) {
    const canvas=document.createElement('canvas');
    canvas.width=pixelsX;canvas.height=pixelsY;
    paint(canvas.getContext('2d'));
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}));
    mesh.position.set(x,y,z);mesh.rotation.set(pitch,yaw,0);group.add(mesh);signs.push(mesh);
  }
  function sign(str,x,y,z,color='#113b43',background='#fff4da',width=4,yaw=0) {
    panel(x,y,z,width,width/4,yaw,384,96,ctx=>{
      ctx.fillStyle=background;ctx.fillRect(0,0,384,96);ctx.fillStyle=color;ctx.fillRect(17,19,5,58);
      ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(str,198,50,333);
    });
  }
  function detail(mesh){
    group.add(mesh);details.push(mesh);
  }
  function batch(items, surface=material, shape=geometry) {
    const mesh = new T.InstancedMesh(shape,surface,items.length);
    items.forEach(([x,y,z,w,h,d,color,a=0],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,0,0);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(color));
    });
    group.add(mesh);meshes.push(mesh);
    return mesh;
  }
  function finish(){
    if(rows.length)batch(rows);
    if(cylinders.length)batch(cylinders,material,cylinder);
    if(lights.length)batch(lights,lampMaterial);
    if(panes.length)batch(panes,glassMaterial);
  }
  function clear() {
    for (const mesh of meshes.splice(0)) {group.remove(mesh);mesh.dispose();}
    for (const sign of signs.splice(0)) {
      group.remove(sign);sign.material.map.dispose();sign.material.dispose();sign.geometry.dispose();
    }
    for(const mesh of details.splice(0)){group.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh.dispose?.();}
    rows.length=solid.length=walking.length=cylinders.length=lights.length=panes.length=0;
  }
  function navigation(floor) {
    const y = floorY(floor);
    const tiles = walking.filter(r=>r.y===y);
    const blockers=solid.filter(r=>r.y+r.h/2>y+.22 && r.y-r.h/2<y+1.8);
    const inside = (r,x,z,p) => Math.abs(r.x-x) < r.w/2+p && Math.abs(r.z-z) < r.d/2+p;
    const valid = (x,z) => (floor!==1 || Math.hypot(x,z-fountainZ)>=basinRadius+bodyRadius) && tiles.some(r=>inside(r,x,z,-bodyRadius)) && !blockers.some(r=>inside(r,x,z,bodyRadius));
    return {valid,route:floor===1?aroundFountain:null,floor:()=>y,move(p,dx,dz){
      const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));
      for(let i=0;i<steps;i++){
        if(valid(p.x+dx/steps,p.z))p={...p,x:p.x+dx/steps};
        if(valid(p.x,p.z+dz/steps))p={...p,z:p.z+dz/steps};
      }
      return p;
    }};
  }
  return {group,box,obstacle,block,round,glow,glass,detail,slab,sign,panel,batch,finish,clear,navigation,
    dispose(){clear();geometry.dispose();cylinder.dispose();material.dispose();lampMaterial.dispose();glassMaterial.dispose();group.removeFromParent();}};
}

function liftDoors(d,y,z=liftZ){
  return d.batch([[-.56,1.3,-.03,1.08,2.58,.08,'#759195'],[.56,1.3,-.03,1.08,2.58,.08,'#759195']].map(
    ([x,h,depth,...rest])=>[liftX+x,y+h,z+depth,...rest]));
}
function liftCabin(d,y){
  const {box,glow}=d;
  const center=-9.63;
  box(liftX,y-.06,center,2.48,.12,2.64,'#d8c5ab');
  box(liftX,y+2.66,center,2.49,.13,2.68,'#eae2cf');
  for(const side of [-1,1]){
    const x=liftX+side*1.16;
    box(x,y+1.32,center,.16,2.58,2.65,'#516b6e');
    box(x-side*.083,y+.94,center,.04,.06,2.38,'#e9c897');
    box(x-side*.085,y+1.83,center,.024,1.4,2.2,'#aa8a68');
  }
  box(liftX,y+1.32,-10.97,2.45,2.64,.16,'#426364');
  box(liftX,y+1.74,-10.875,1.66,1.2,.03,'#90aaa3');
  glow(liftX,y+2.58,center,1.9,.025,.32,'#ffebc6');
}
function shell(d,y,trim,floor,grand=false) {
  const {box,block,glow,glass,sign}=d;
  if(!grand){
    box(0,y+4.9,-.25,22,.26,22,'#ebeadf');
    for (const x of [-11,11]) {
      box(x,y+2.53,-.25,.24,5.06,22,'#e4ded0');
      box(x*.987,y+.42,-.25,.10,.84,21.8,trim);
      for(const z of [-9,-4.6,-.2,4.2,8.6]){
        box(x*.985,y+2.57,z,.15,5.04,.14,'#bfad93');
        glow(x*.976,y+2.61,z,.036,2.23,.048,'#edd6ac');
      }
    }
    box(0,y+2.53,10.65,22,5.06,.3,'#d9d8c9');
    box(0,y+.43,10.48,21.85,.86,.09,trim);
    for(const x of [-10.7,-7,-3.5,0,3.5,7,10.7]){
      box(x,y+2.51,-11,.16,5.03,.31,'#526a6f');
    }
    const sill=floor===3?.36:.56;
    box(0,y+sill/2,-11,22,sill,.3,'#d3dccd');
    box(0,y+3.95,-11,22,.19,.31,'#526a6f');
    glass(0,y+2.11,-11.1,21.4,3.55,.025,'#638b9c');
    for (const x of [-6,0,6]) for(const z of [-6,1,7]){
      box(x,y+4.73,z,3.4,.18,.36,'#c4bba8');
      glow(x,y+4.62,z,3.1,.025,.23,'#fff2d5');
    }
  }
  block(liftX,y+1.5,liftZ-.72,2.75,3,1.48);
  liftCabin(d,y);
  // The doorway has an actual opening. Its movable leaves sit in front of the jamb.
  for(const side of [-1,1]){
    box(liftX+side*1.2,y+1.48,liftZ+.03,.18,2.96,.26,'#979a8a');
    glow(liftX+side*1.20,y+1.52,liftZ+.177,.038,2.34,.018,'#e9d4a4');
  }
  box(liftX,y+2.73,liftZ+.05,2.58,.29,.26,trim);
  box(liftX,y+.023,liftZ+.84,2.12,.028,1.33,'#a9a695');
  box(liftX+1.53,y+1.32,liftZ+.12,.23,.42,.075,'#2f494f');
  glow(liftX+1.53,y+1.36,liftZ+.17,.10,.10,.018,'#d9f8ac');
  sign(floor+'F  エレベーター',liftX,y+3.14,liftZ+.13,'#fff0ce',trim,3.05);
  return liftDoors(d,y);
}

function shop(d,y,x,z,title,accent) {
  const {box,obstacle,glow,glass,sign}=d;
  box(x,y+1.85,z-1.15,4.45,3.7,.2,'#d7c2a0');
  box(x,y+2.92,z+.4,4.5,.25,3.1,accent);
  obstacle(x,y+.48,z-.28,4.1,.96,1.22,'#9c6e50');
  box(x,y+1.01,z-.28,4.3,.14,1.36,'#e8d1ae');
  glow(x,y+.89,z+.414,3.9,.035,.032,'#fff0c8');
  for(const dx of [-2.1,2.1])box(x+dx,y+1.98,z+.77,.14,1.87,.18,accent);
  for(const level of [1.48,1.98,2.48]){
    box(x,y+level,z-1.0,4.0,.064,.5,'#b99875');
    glow(x,y+level-.057,z-.77,3.82,.031,.025,'#f7dca7');
  }
  glass(x,y+1.21,z+.36,3.96,.33,.027,'#a9d2d1');
  for(let i=0;i<7;i++){
    box(x-1.57+i*.52,y+1.34,z-.35,.28,.47,.32,['#d6ac5c','#e1b987','#889d88','#a06351'][i%4]);
    box(x-1.57+i*.52,y+1.9,z-1.0,.29,.49,.2,['#bf7756','#91a89e','#d7b578'][i%3]);
  }
  sign(title,x,y+2.86,z+1.98,'#fff6df',accent,3.7);
}

const fountainZ=15.2, basinRadius=4.6;

// For floor taps across the basin, follow the shortest visible part of its outer walkway.
function aroundFountain(start,end){
  const clearance=basinRadius+bodyRadius;
  function crosses(a,b){
    const dx=b.x-a.x,dz=b.z-a.z;
    const t=clamp((-a.x*dx+(fountainZ-a.z)*dz)/(dx*dx+dz*dz||1),0,1);
    return Math.hypot(a.x+t*dx,a.z+t*dz-fountainZ)<clearance;
  }
  if(!crosses(start,end))return [end];
  const count=24,r=clearance+.37;
  const ring=Array.from({length:count},(_,i)=>({x:r*Math.cos(i*2*Math.PI/count),z:fountainZ+r*Math.sin(i*2*Math.PI/count)}));
  let best=null,shortest=Infinity;
  for(let i=0;i<count;i++){
    if(crosses(start,ring[i]))continue;
    for(const dir of [-1,1]){
      const path=[];let length=Math.hypot(start.x-ring[i].x,start.z-ring[i].z);
      for(let k=0;k<count&&length<shortest;k++){
        const p=ring[(i+dir*k+count)%count];path.push(p);
        if(!crosses(p,end)){
          const total=length+Math.hypot(p.x-end.x,p.z-end.z);
          if(total<shortest){best=[...path,end];shortest=total;}
        }
        length+=2*r*Math.sin(Math.PI/count);
      }
    }
  }
  return best||[end];
}

function lobbyFountain(d,side){
  const x=0,z=fountainZ,waterY=.78;
  const stone=side==='west'?'#cdbba0':'#bccdc6',brass='#b5935c';
  // Turned stone profiles include the rolled lip and inside wall above the waterline.
  function carved(profile,color){
    const geometry=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),96);
    const material=new T.MeshStandardMaterial({color,roughness:.40,metalness:.05});
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 stonePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nstonePoint=position;');
      shader.fragmentShader='varying vec3 stonePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',
        `#include <color_fragment>
        float band=stonePoint.x*4.6+stonePoint.z*1.8+sin(stonePoint.y*6.+stonePoint.z*2.)*.65;
        float vein=smoothstep(.89,1.,sin(band+sin(band*.56)*1.7));
        diffuseColor.rgb*=.96-.13*vein;`);
    };
    const mesh=new T.Mesh(geometry,material);mesh.position.set(x,0,z);d.detail(mesh);
  }
  d.round(x,.09,z,basinRadius*2,.18,basinRadius*2,'#465958');
  carved([[4.44,.16],[4.48,.23],[4.43,.31],[4.45,.48],[4.52,.57],
    [4.58,.63],[4.60,.72],[4.57,.80],[4.48,.84],[4.37,.84],[4.30,.79],[4.28,.62]],stone);
  d.round(x,.49,z,9.00,.045,9.00,brass);
  carved([[1.06,.70],[1.04,.91],[.89,1.04],[.62,1.19],[.53,1.52],[.65,1.73],
    [.96,1.88],[1.35,1.99],[1.65,2.13],[1.78,2.27],[1.78,2.38],[1.71,2.44],
    [1.62,2.42],[1.56,2.28]],stone);
  carved([[.58,2.32],[.59,2.53],[.40,2.72],[.30,3.01],[.28,4.51],
    [.34,4.85],[.51,5.01],[.65,5.19],[.65,5.31],[.59,5.37],[.02,5.37]],stone);
  for(const [h,r] of [[1.09,.88],[2.27,1.78],[2.58,.55],[5.24,.66]])
    d.round(x,h,z,r*2,.05,r*2,brass);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/8;
    d.round(1.44*Math.cos(a),2.38,z+1.44*Math.sin(a),.22,.14,.22,brass);
    d.round(.518*Math.cos(b),5.37,z+.518*Math.sin(b),.12,.09,.12,brass);
  }

  const clock={value:0},daylight={value:1};
  function waterSurface(radius,height,landing,offset,name){
    const material=new T.ShaderMaterial({
      uniforms:{clock,daylight,landing:{value:landing},offset:{value:offset},rim:{value:radius}},
      vertexShader:`varying vec3 world;
        void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      fragmentShader:`uniform float clock,daylight,landing,offset,rim;varying vec3 world;
        void main(){
          vec2 p=world.xz-vec2(0.,15.2);float r=length(p);
          float a=atan(p.y,p.x)+offset;
          float sector=floor(a/.785398+.5),bearing=sector*.785398-offset;
          vec2 delta=p-landing*vec2(cos(bearing),sin(bearing));
          float dist=length(delta),phase=clock*6.+cos(sector*2.3);
          float rings=cos(dist*22.-phase)*exp(-dist*2.8);
          vec2 slope=delta/max(dist,.015)*rings*.16
            +.032*vec2(sin(p.x*4.+p.y*2.+clock),cos(p.y*5.-p.x-clock));
          vec3 N=normalize(vec3(slope.x,1.,slope.y)),V=normalize(cameraPosition-world);
          vec3 ray=reflect(-V,N);
          vec2 roof=world.xz+ray.xz*(16.-world.y)/max(ray.y,.03);
          float sky=1.-smoothstep(7.7,9.,abs(roof.x));
          float frame=smoothstep(.04,.16,abs(fract(roof.y/3.5)-.5));
          vec3 reflection=mix(vec3(.36,.28,.18),vec3(.38,.63,.74)*(.58+.42*frame),sky);
          vec3 bed=mix(vec3(.025,.17,.17),vec3(.09,.33,.31),smoothstep(0.,rim,r));
          float fresnel=.12+.72*pow(1.-max(dot(N,V),0.),3.);
          vec3 col=mix(bed,reflection,fresnel)*mix(.43,1.,daylight);
          col+=vec3(.65,.81,.77)*(.16*max(rings,0.)+.55*exp(-dist*dist*85.));
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    });
    const pool=new T.Mesh(new T.CircleGeometry(radius,96),material);
    pool.rotation.x=-Math.PI/2;pool.position.set(x,height,z);pool.name=name;d.detail(pool);
  }
  waterSurface(4.37,waterY+.035,3.66,0,'噴水の水面');
  waterSurface(1.63,2.42,3.66*.36,Math.PI/8,'上段の水面');
  const path=new T.QuadraticBezierCurve3(new T.Vector3(1.44,2.40,0),
    new T.Vector3(2.63,5.62,0),new T.Vector3(3.66,waterY+.035,0));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock,daylight},
    vertexShader:`varying vec2 flow;varying float stream;uniform float clock;
      void main(){
        flow=uv;stream=instanceMatrix[0][0]*3.+instanceMatrix[0][2]*5.;
        vec3 p=position;float fall=smoothstep(.5,1.,uv.x);
        p.z+=fall*.028*sin(uv.x*42.-clock*9.+stream);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 flow;varying float stream;uniform float clock,daylight;
      void main(){
        float t=flow.x,tail=smoothstep(.60,1.,t);
        float grain=sin(t*146.-clock*18.+stream+sin(flow.y*12.57+t*23.));
        if(tail>.34 && grain<tail*.94-.97) discard;
        float rim=pow(.5+.5*cos(flow.y*12.566+stream*.25),3.);
        float gleam=.5+.5*sin(t*51.-clock*7.+sin(flow.y*6.283)+stream);
        vec3 col=mix(vec3(.095,.34,.38),vec3(.83,.97,1.),.16+.66*rim+.18*gleam);
        gl_FragColor=vec4(col*mix(.70,1.,daylight),.36+.35*rim+.20*tail);
        #include <colorspace_fragment>
      }`
  });
  const jets=new T.InstancedMesh(new T.TubeGeometry(path,32,.065,7,false),material,16);
  const matrix=new T.Matrix4(),scale=new T.Vector3();
  for(let i=0;i<8;i++){
    jets.setMatrixAt(i,matrix.makeRotationY(i*Math.PI/4));
    // The crown rises from the central finial and falls inside the upper bowl.
    matrix.makeRotationY((i+.5)*Math.PI/4).scale(scale.set(.36,1.86,.36));
    matrix.setPosition(0,2.42-(waterY+.035)*1.86,0);
    jets.setMatrixAt(i+8,matrix);
  }
  jets.name='中央大噴水の上下二段の水流';jets.position.set(x,0,z);d.detail(jets);
  // Ballistic droplets use a single point cloud for both tiers and no per-frame allocations.
  const positions=[],seeds=[];
  for(let tier=0;tier<2;tier++)for(let nozzle=0;nozzle<8;nozzle++){
    const a=(nozzle+tier*.5)*Math.PI/4,r=tier?1.318:3.66;
    for(let k=0;k<16;k++){
      positions.push(r*Math.cos(a),tier?2.425:waterY+.04,z+r*Math.sin(a));
      seeds.push((k*.618+nozzle*.37)%1,(k*.414+nozzle*.71)%1,(k*.732+tier*.27)%1);
    }
  }
  const sprayGeometry=new T.BufferGeometry();
  sprayGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  sprayGeometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
  const spray=new T.Points(sprayGeometry,new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 seed;uniform float clock;varying float opacity;
      void main(){
        float t=fract(clock*(1.5+seed.y)+seed.x),a=seed.z*6.283;
        vec3 p=position;
        p.xz+=vec2(cos(a),sin(a))*t*(.14+.29*seed.y);
        p.y+=4.*t*(1.-t)*(.09+.31*seed.z);
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((12.+13.*seed.x)/max(-mv.z,1.),1.,5.);
        opacity=(1.-t*t)*.75;
      }`,
    fragmentShader:`varying float opacity;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
        gl_FragColor=vec4(.78,.92,.94,opacity*(1.-smoothstep(.4,1.,r)));
        #include <colorspace_fragment>
      }`
  }));
  spray.name='上下の着水しぶき';spray.renderOrder=2;d.detail(spray);
  return {clock,daylight};
}

// The entrance, rear glazing and balconies are one volume. The approach
// remains open at eye level from the front doors to the escalator landing.
// Approximate the skylight and gallery reflections on the polished stone without
// rendering a second copy of the atrium. The camera and the floor share ship coordinates.
function atriumStone(d,side){
  const material=new T.ShaderMaterial({
    uniforms:{inlay:{value:new T.Color(side==='west'?'#22464b':'#204757')},sun:{value:1}},
    vertexShader:`varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`varying vec3 world;uniform vec3 inlay;uniform float sun;
      float stripe(float x,float w){return 1.-smoothstep(w,w+max(fwidth(x),.005),abs(x));}
      void main(){
        vec2 p=world.xz;
        vec2 cell=floor(p/1.65);
        vec2 joint=abs(fract(p/1.65)-.5);
        float seed=fract(sin(dot(cell,vec2(13.12,71.78)))*483.05);
        float grain=p.x*2.+p.y*1.3+seed*3.+sin(p.x*2.7+p.y*.8)*.45+sin(p.y*5.+p.x)*.12;
        float vein=pow(.5+.5*sin(grain),16.);
        vec3 ivory=vec3(.77,.686,.55)*(.93+.09*seed-.10*vein);
        vec3 gold=vec3(.74,.46,.16);
        vec3 col=ivory;
        float r=length(p-vec2(0.,15.2));
        float side=abs(p.x);
        col=mix(col,inlay,stripe(r-5.02,.26));
        col=mix(col,gold,max(stripe(r-4.86,.026),stripe(r-5.19,.026)));
        col=mix(col,inlay,stripe(side-6.32,.19));
        col=mix(col,gold,stripe(side-6.32,.036));
        float diamond=abs(fract((p.y+.5)/1.65)-.5)+abs(side-7.43)*.606;
        col=mix(col,inlay,1.-smoothstep(.22,.235,diamond));
        col=mix(col,gold,1.-smoothstep(.105,.12,diamond));
        col*=1.-.17*smoothstep(.49,.50,max(joint.x,joint.y));
        col*=.57+.43*smoothstep(4.53,5.7,r);
        vec3 view=normalize(cameraPosition-world);
        vec2 ceiling=p-view.xz*min(46.,10./max(.05,view.y));
        float panes=1.-smoothstep(6.,9.,abs(ceiling.x));
        float bars=smoothstep(.015,.10,abs(fract(ceiling.y/3.5)-.5));
        vec3 sheen=mix(vec3(.22,.14,.09),vec3(.77,.87,.89),panes*bars);
        col=mix(col,sheen,.24*pow(1.-clamp(view.y,0.,1.),2.));
        float sconce=length(vec2(side-10.9,mod(p.y-3.,8.)-4.));
        col*=.64+.36*smoothstep(.52,1.45,sconce);
        col*=mix(.45,1.,sun);
        col+=vec3(.25,.155,.062)*exp(-sconce*.84);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const floor=new T.Mesh(new T.PlaneGeometry(43.6,18.34),material);
  floor.rotation.x=-Math.PI/2;floor.position.set(0,.032,19.57);
  floor.name='吹き抜けの象嵌大理石';d.detail(floor);
  return material.uniforms.sun;
}

function crystalChandelier(d){
  // Staggered concentric tiers hang clear of the highest fountain jets.
  const drops=[];
  for(const [radius,y,count,length] of [[4.65,10.75,80,1.28],[3.48,10.14,60,1.32],[2.22,9.60,40,1.08]]){
    const ring=new T.Mesh(new T.TorusGeometry(radius,.083,8,96),
      new T.MeshStandardMaterial({color:'#d0a054',roughness:.28,metalness:.32}));
    ring.rotation.x=Math.PI/2;ring.position.set(0,y,fountainZ);d.detail(ring);
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count,x=radius*Math.cos(a),z=fountainZ+radius*Math.sin(a);
      const h=length*(.73+.21*Math.cos(8*a)+.06*(i%2));
      if(i%(count/4)===0)d.box(x,(16+y)/2,z,.032,16-y,.032,'#998363');
      d.glow(x,y-.12,z,.085,.18,.085,'#ffe4ac');
      drops.push([x,y-.17-h/2,z,.12,h,.12,i%3===0?'#ffdf9a':'#fff4d7']);
    }
  }
  const crystals=new T.InstancedMesh(new T.OctahedronGeometry(.5),new T.MeshStandardMaterial({
    color:'#fff6d8',emissive:'#ffd28c',emissiveIntensity:.54,roughness:.18,metalness:.14
  }),drops.length);
  const m=new T.Matrix4();
  drops.forEach(([x,y,z,w,h,depth,color],i)=>{
    crystals.setMatrixAt(i,m.makeScale(w,h,depth).setPosition(x,y,z));
    crystals.setColorAt(i,new T.Color(color));
  });
  crystals.name='三連のシャンデリア';d.detail(crystals);
}

function salonTrim(d,y,side){
  const timber=side==='west'?'#684430':'#304e54',gold='#c39a60';
  for(const dir of [-1,1]){
    const x=dir*10.72;
    d.box(x,y+.65,-.2,.14,1.3,21.2,timber);
    for(const h of [.14,1.23,4.43]){
      d.box(x-dir*.1,y+h,-.2,.16,.085,21.3,gold);
    }
    for(let i=0;i<10;i++){
      const z=-9.62+i*2.12;
      d.box(x-dir*.085,y+.68,z,.07,.83,1.94,side==='west'?'#875e45':'#436568');
      d.box(x-dir*.14,y+.68,z,.05,.71,1.80,timber);
    }
    for(const z of [-7.5,-3.1,1.3,5.7,9.5]){
      d.box(x-dir*.08,y+2.64,z,.23,1.25,.39,timber);
      d.glow(x-dir*.24,y+2.67,z,.14,.87,.24,'#ffe4ab');
      for(const h of [2.21,3.13])d.box(x-dir*.24,y+h,z,.24,.08,.34,gold);
    }
    d.glow(x-dir*.15,y+4.37,-.2,.10,.045,21.3,'#ffdfac');
  }
  for(const x of [-2.32,2.32]){
    d.box(x,y+4.52,-.3,.22,.34,21.1,timber);
    d.glow(x,y+4.34,-.3,.085,.024,20.95,'#ffe0ac');
  }
}

function grandLobby(d,trim,side){
  const {box,glow,glass,round,block,slab,sign}=d;
  const length=hallFront-hallRear,mid=(hallFront+hallRear)/2;
  const stone=side==='west'?'#e3d4bc':'#d6ded8';
  const brass='#c2995e';
  const frame='#31535b';
  const height=hallHeight;
  slab(0,0,mid,hallWidth,length,stone);
  // Pale stone bands and a clear central route between the vestibule and the hall.
  box(0,.009,17,12,.014,23,'#e5dfcb');
  for(const x of [-6.08,6.08]){
    box(x,.021,17,.054,.016,23,brass);
    box(x*1.075,.019,17,.048,.013,23,trim);
  }
  for(let z=8;z<hallFront;z+=2.5)box(0,.027,z,12,.007,.021,'#bfb7a2');
  // A square terrazzo inset holds an eight-point brass and slate compass rose.
  d.panel(0,.049,23.2,4.8,4.8,0,512,512,g=>{
    g.fillStyle='#d9cdb5';g.fillRect(0,0,512,512);
    g.translate(256,256);
    for(const [r,color] of [[252,'#a89168'],[247,'#384f51'],[239,'#d8c8a6'],[210,'#997e55'],[207,'#e6d8b9']]){
      g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill();
    }
    for(let i=0;i<72;i++){
      g.save();g.rotate(i*Math.PI/36);g.fillStyle='#7c735f';
      g.fillRect(-1,-238,i%6===0?3:1,i%6===0?14:6);g.restore();
    }
    for(let i=0;i<8;i++){
      g.save();g.rotate(i*Math.PI/4);
      for(const side of [-1,1]){
        g.fillStyle=side<0?'#30565b':'#b4945d';
        g.beginPath();g.moveTo(0,0);g.lineTo(side*27,-39);g.lineTo(0,i%2?-103:-155);g.fill();
      }
      g.restore();
    }
    g.fillStyle='#355050';g.textAlign='center';g.textBaseline='middle';g.font='bold 29px serif';
    for(const [label,x,z] of [['N',0,-181],['E',181,0],['S',0,181],['W',-181,0]])g.fillText(label,x,z);
  },-Math.PI/2);
  for(const z of [10.15,12.65,15.15,17.65,20.15,22.65,25.15]){
    box(5.2,.038,z,.18,.016,.36,'#568274');
    box(5.2,.042,z-.21,.34,.012,.10,'#568274');
  }
  for(const dir of [-1,1]){
    const x=dir*22;
    box(x,8,mid,.38,height,length,stone);
    box(x-dir*.23,.52,mid,.11,1.04,length,frame);
    for(const z of [dir<0?-10:-9,dir<0?3.12:-1,7,15,23,28.5]){
      round(dir*10.9,7.64,z,.89,15.28,.89,stone);
      block(dir*10.9,.9,z,1.04,1.8,1.04);
      round(dir*10.9,.34,z,1.36,.68,1.36,frame);
      round(dir*10.9,5.10,z,1.07,.17,1.07,brass);
      round(dir*10.9,10.42,z,1.02,.20,1.02,brass);
      round(dir*10.9,15.12,z,1.15,.27,1.15,brass);
      for(const h of [0,5.2,10.4]){
        round(dir*10.9,h+.76,z,1.05,.10,1.05,'#cd9c55');
        round(dir*10.9,h+4.36,z,1.12,.19,1.12,frame);
        round(dir*10.9,h+4.55,z,1.26,.18,1.26,'#cca361');
        const inset=dir*10.43;
        box(inset,h+2.48,z,.16,1.74,.44,frame);
        glow(inset-dir*.11,h+2.48,z,.12,1.40,.26,'#ffe9b5');
        for(const edge of [-.75,.75])box(inset-dir*.11,h+2.48+edge,z,.21,.10,.43,'#d3a256');
      }
    }
    // Mezzanine paths join the compact rear shopping ring at a continuous slab.
    const galleryX=dir*15.55;
    slab(galleryX,rise,mid,13,length-.5,'#d6cabb',.012);
    box(galleryX,rise*2-.19,mid,13,.37,length-.5,'#cdbfae');
    const railX=dir*9.10;
    for(const level of [rise,rise*2]){
      const railStart=10.40,railEnd=hallFront-.4;
      const d=railEnd-railStart,z=(railStart+railEnd)/2;
      box(railX,level+.04,z,.13,.10,d,brass);
      box(railX,level+.99,z,.11,.08,d,frame);
      glass(railX,level+.50,z,.043,.85,d,'#95b8be');
      if(level===rise)block(railX,level+.55,z,.15,1.10,d);
      box(dir*8.94,level-.24,z,.26,.52,d,frame);
      box(dir*8.79,level-.04,z,.095,.095,d,'#d5ac68');
      glow(dir*8.786,level-.36,z,.065,.082,d,'#ffe2a7');
      box(railX,level+1.06,z,.15,.075,d,'#e2b96c');
      for(let a=railStart+.55;a<railEnd-.38;a+=1.05){
        for(const tilt of [-.69,.69])box(railX,level+.54,a,.048,1.01,.043,'#bf985b',tilt);
      }
      for(let a=railStart;a<railEnd;a+=2.1)box(railX,level+.47,a,.065,.92,.09,frame);
    }
    for(const h of [rise,rise*2,height]){
      for(const x of [12.4,18.1]){
        box(dir*x,h-.43,19.4,.26,.10,18.2,frame);
        glow(dir*x,h-.49,19.4,.13,.04,18.1,'#ffeac4');
      }
      for(const z of [11.2,15,18.8,22.6,26.4]){
        round(dir*15.25,h-.47,z,1.06,.18,1.06,brass);
        glow(dir*15.25,h-.58,z,.65,.085,.65,'#fff0c9');
      }
    }
    // Glazed storefront or exhibition fronts give depth to the side aisles.
    for(const z of [10.4,17.9,25.0])for(const y of [0,rise,rise*2]){
      box(dir*21.48,y+1.93,z,.25,3.86,6.45,frame);
      box(dir*21.30,y+1.87,z,.14,3.59,5.91,'#9aaba3');
      for(const panel of [-1,0,1]){
        box(dir*21.19,y+1.6,z+panel*1.92,.13,2.91,1.83,side==='west'?'#b7a37d':'#9eb7b5');
        for(const h of [.58,1.47,2.31]){
          box(dir*20.97,y+h,z+panel*1.92,.50,.13,1.74,'#9b7955');
          glow(dir*20.77,y+h-.083,z+panel*1.92,.071,.035,1.57,'#ffe4b9');
        }
      }
      for(const dz of [-3.03,-1.01,1.01,3.03])box(dir*20.71,y+1.86,z+dz,.10,3.72,.086,frame);
      glass(dir*20.68,y+1.76,z,.026,2.90,5.95,'#a6d3d1');
    }
    for(const z of [14.6,23.0]){
      const seatX=dir*14.6;
      box(seatX,.29,z,3.5,.52,1.08,brass);
      box(seatX,.58,z,3.68,.18,1.24,side==='west'?'#765c51':'#407270');
      block(seatX,.35,z,3.68,.70,1.24);
      const fabric=side==='west'?'#743e37':'#24605f';
      box(seatX,.84,z-.53,3.67,.95,.22,fabric,-.10);
      for(const end of [-1,1])box(seatX+end*1.72,.73,z,.25,.65,1.19,fabric);
      for(let i=-2;i<=2;i++){
        box(seatX+i*.63,.61,z+.04,.61,.22,.94,fabric);
        box(seatX+i*.63,1.01,z-.36,.61,.58,.21,fabric,-.13);
        box(seatX+i*.63,1.01,z-.245,.05,.05,.028,'#c69a59');
      }
      const plantX=dir*17.5;
      round(plantX,.46,z,1.19,.91,1.19,frame);
      block(plantX,.44,z,1.18,.89,1.18);
      for(let i=-2;i<=2;i++)round(plantX+i*.23,1.47+Math.abs(i)*.14,z+i*.14,.43,1.24,.41,'#66816d',i*.19);
    }
    // Side bays of the high roof, leaving a long glazed skylight over the entrance.
    box(dir*15.5,height,mid,13,.30,length,stone);
    box(dir*8.92,height-.22,mid,.26,.35,length,frame);
    glow(dir*9.10,height-.41,mid,.11,.047,length-1,'#ffebc5');
  }
  box(0,rise-.21,10.54,18,.47,.14,frame);
  for(const h of [-.40,.01,.84])box(0,rise+h,10.6,18,.065,.095,brass);
  glow(0,rise-.29,10.62,17.98,.055,.07,'#ffe1a7');
  for(let x=-8.75;x<9;x+=.50)box(x,rise+.42,10.55,.043,.78,.06,brass);
  // The rear wall rises past both galleries and meets the skylight.
  box(0,.34,hallRear,hallWidth,.66,.25,stone);
  for(const x of [-22,-17.6,-13.2,-8.8,-4.4,0,4.4,8.8,13.2,17.6,22]){
    box(x,8,hallRear,.19,height,.26,frame);
    if(x===22)continue;
    const center=x+2.2;
    glass(center,7.95,hallRear-.09,4.25,14.55,.025,'#aacbcd');
  }
  for(const y of [5.19,10.39,15.38])box(0,y,hallRear,hallWidth,.18,.27,frame);
  for(let z=-9;z<28;z+=3.5){
    box(0,height-.12,z,18,.19,.18,frame);
    glass(0,height-.015,z+1.75,17.9,.018,3.35,'#c1d9db');
  }
  // Main doors, vestibule and sign look back onto the public deck.
  box(0,.026,27.5,8,.04,2.7,'#728783');
  for(const x of [-16,-9,-3.0,3.0,9,16]){
    box(x,2.02,hallFront-.26,.24,4.1,.23,frame);
  }
  for(const x of [-16,-9,-4.55,4.55,9,16]){
    glass(x,1.96,hallFront-.24,Math.abs(x)>5?4.45:2.82,3.83,.037,'#a6cdca');
  }
  box(0,4.06,hallFront-.24,39,.27,.24,frame);
  box(0,10.14,hallFront-.24,44,11.9,.31,stone);
  sign(side==='west'?'西棟  エントランス':'東棟  エントランス',0,4.45,28.57,'#fff1cf',trim,6.0,Math.PI);
  sign('船内案内  ·  1F',-14.1,3.11,10.55,'#fff1cf',trim,4.2);
  sign('商店・レストラン  ›',14.6,3.1,11.6,'#fff1cf',trim,4.5);
  sign('2F  ショッピング',-12.9,8.54,11.55,'#fff5da',frame,4.9);
  sign('3F  レストラン',12.6,13.64,11.55,'#fff5da',frame,4.4);

  // A staffed-service counter occupies the side bay, facing arrivals.
  const deskX=side==='west'?-7.8:7.8, deskZ=11.8;
  block(deskX,.56,deskZ,3.9,1.12,1.34);
  box(deskX,.55,deskZ,3.8,1.10,1.23,frame);
  for(let j=-9;j<=9;j++)box(deskX+j*.19,.57,deskZ+.63,.09,.86,.07,brass);
  box(deskX,1.13,deskZ,3.96,.14,1.38,stone);
  glow(deskX,1.035,deskZ+.65,3.71,.043,.025,'#ffe4aa');
  box(deskX-.98,1.47,deskZ,.69,.48,.08,frame);
  round(deskX-.98,1.27,deskZ,.12,.14,.12,brass);
  box(deskX+.9,1.27,deskZ,.55,.14,.38,trim);
  const header=side==='west'?'西棟  航海案内所':'東棟  海庭案内所';
  for(const dx of [-1.74,1.74])round(deskX+dx,1.95,deskZ-.54,.08,3.9,.08,brass);
  box(deskX,3.45,deskZ-.54,3.61,.91,.17,frame);
  sign(header,deskX,3.45,deskZ-.44,'#fff2cb',frame,3.45);

  crystalChandelier(d);
  return atriumStone(d,side);
}

// Local storefronts face the escalator. Positive u is right, v runs toward the visitor.
function stationeryMall(d){
  const blue='#136993',green='#237358',plum='#804467',ink='#173e4c',gold='#d4a057',oak='#a86840',ivory='#fff1cb';
  const colors=['#ef6359','#f89736','#f6cd42','#65b979','#39adbb','#4877c7','#a675c4','#ea83a2'];
  const put=kind=>(u,h,v,w,b,t,c)=>d[kind](v-18,rise+h,-2-u,t,b,w,c);
  const box=put('box'),solid=put('obstacle'),lamp=put('glow'),round=put('round');
  function board(u,h,v,w,b,paint){
    d.panel(v-18,rise+h,-2-u,w,b,Math.PI/2,768,Math.round(768*b/w),g=>{
      g.scale(2,2);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
      const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      const label=(s,x,y,size,c,max=365)=>{g.font='bold '+size+'px sans-serif';g.fillStyle=c;g.fillText(s,x,y,max);};
      function shape(points,c){
        g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill();
      }
      function icon(i,x,y,k){
        g.save();g.translate(x,y);g.scale(k,k);
        if(i===1){
          rect(-18,-9,36,5,ivory);shape([[-16,-3],[16,-3],[12,12],[-12,12]],ivory);
          for(let j=-1;j<=1;j++)rect(j*7-1,-1,2,10,blue);
          for(const j of [-1,1]){rect(j*9-2,-15,4,9,'#ffd172');}
        }else if(i===2){
          shape([[-24,14],[-3,-16],[6,-4],[12,-11],[25,14]],'#a9df80');
          shape([[-13,-2],[-3,-16],[5,-5],[0,-6],[-4,-2],[-7,-6]],ivory);
        }else shape([[-20,-8],[-8,-15],[0,-10],[8,-15],[20,-8],[15,1],[10,-2],[10,15],[-10,15],[-10,-2],[-15,1]],'#ffd6ed');
        g.restore();
      }
      paint(rect,label,icon,shape);
    });
  }
  function logo(r,l,icon,poly){
    r(0,0,384,70,ink);r(0,2,384,2,gold);r(0,66,384,2,gold);
    for(let i=0;i<5;i++){
      const x=15+i*8,y=19+Math.abs(2-i)*4;
      r(x,y,6,54-y,colors[i]);poly([[x,y],[x+3,y-9],[x+6,y]],ivory);
    }
    l('お文具モール',200,35,41,ivory,268);l('✦',354,35,25,gold);
  }
  const stores=[['スーパー',blue],['山のお土産',green],['クリーニング',plum]];
  solid(6.46,1.55,8.1,2.44,3.1,.18,ink);
  board(6.46,1.65,8.21,2.32,2.32,(r,l,i,p)=>{
    r(0,0,384,384,ivory);logo(r,l,i,p);
    for(const [n,x,y] of [[1,12,219],[2,12,87],[3,197,87]]){
      const [name,c]=stores[n-1];r(x,y,175,122,c);i(n,x+64,y+36,1.5);
      l(String(n),x+134,y+37,42,ivory);l(name,x+87,y+90,26,ivory,162);
    }
    r(197,219,175,122,'#e7c998');l('色えんぴつ',284,264,25,ink);l('ノート',284,299,25,ink);
    l('▲  入口',192,363,22,ink);
  });
  box(0,.028,2.23,10.5,.025,10.2,'#ecd2a6');
  box(0,.05,3.05,2.05,.015,8.4,'#236570');
  for(const u of [-.94,.94])box(u,.062,3.05,.042,.012,8.39,gold);
  box(0,4.54,2.1,10.5,.18,10.2,oak);
  for(const u of [-4,-1,1,4])lamp(u,4.43,2,.12,.05,9.7,ivory);
  for(const u of [-5.1,5.1])solid(u,2.24,7.03,.22,4.48,.22,ink);
  box(0,3.83,7.04,10.5,1.2,.29,ink);
  board(0,3.83,7.2,6.6,1.2,logo);
  for(const u of [-4.2,4.2])for(const h of [3.6,3.83,4.06])box(u,h,7.2,1.58,.043,.04,gold);
  function fascia(u,v,w,n){
    const [name,c]=stores[n-1];
    box(u,2.95,v,w,.74,.26,c);
    board(u,2.95,v+.14,w,.74,(r,l,i)=>{
      r(0,0,384,100,c);i(n,32,32,1.16);l(n+'  '+name,216,32,37,ivory,306);
    });
    lamp(u,2.55,v,w,.04,.15,ivory);
    for(const s of [-1,1]){
      const x=u+s*(w/2-.07);
      if(n===1)box(x,3.88,v,.048,1.14,.048,gold);
      else solid(x,1.34,v-.09,.13,2.67,.15,oak);
    }
  }
  for(const u of [-2.55,2.55]){
    solid(u,1.73,-2.6,5.1,3.46,.15,ink);
    fascia(u,-.15,5.08,u<0?2:3);
    solid(u,.5,-.55,4,.97,.8,oak);box(u,1,-.55,4.1,.09,.89,ivory);
    for(let j=-10;j<=10;j++)box(u+j*.18,.53,-.13,.07,.74,.05,gold);
  }
  // Souvenir tins and ribboned gift boxes.
  for(const h of [.95,1.63,2.31]){
    box(-2.55,h,-2.18,4.8,.09,.66,oak);
    for(let j=0;j<10;j++){
      const u=-4.6+j*.45;
      round(u,h+.25,-2.17,.35,.43,.35,colors[(j+Math.round(h*4))%8]);
      round(u,h+.47,-2.17,.37,.05,.37,gold);
    }
  }
  for(let j=0;j<6;j++){
    const u=-4.1+j*.62;
    box(u,1.21,-.5,.52,.32,.48,j%2?green:'#cf6551');
    box(u,1.22,-.5,.07,.34,.50,ivory);
    box(u,1.23,-.5,.53,.055,.50,gold);
  }
  box(2.55,2.38,-1.93,4.72,.055,.06,gold);
  for(let j=0;j<7;j++){
    const u=.57+j*.65,c=colors[j];
    box(u,2.27,-1.93,.036,.22,.04,gold);
    box(u,1.78,-1.93,.39,.83,.18,c);
    box(u,2.11,-1.93,.59,.24,.19,c);
    box(u,2.16,-1.82,.16,.09,.035,ivory);
    for(let k=0;k<3;k++)box(u,2-k*.19,-1.827,.035,.035,.036,ivory);
  }
  for(let j=0;j<4;j++)box(3.5,1.11+j*.13,-.54,.76,.12,.49,j%2?ivory:'#99cacc');
  fascia(-3.08,5.75,3.98,1);
  solid(-3.08,.49,5.1,3.86,.92,1.09,blue);
  for(let j=0;j<4;j++){
    const u=-4.5+j*.95;
    box(u,.97,5.1,.92,.22,1,oak);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)round(u+a*.26,1.16,5.1+b*.26,.235,.23,.235,['#ec4339','#ffac22','#9ec953','#e6ce57'][j]);
  }
  // Front stationery island, with sharpened coloured pencils and bound notebooks.
  solid(3,.5,5,3.45,.95,1.18,ink);box(3,1,5,3.61,.09,1.28,ivory);
  d.sign('色えんぴつ ・ ノート',-12.39,rise+.57,-5,ivory,ink,2.52,Math.PI/2);
  for(let j=0;j<8;j++){
    const u=1.58+j*.2,h=1.75+.13*Math.sin(j*1.8);
    round(u,(1+h)/2,5,.158,h-1,.158,colors[j]);
    for(let k=0;k<5;k++){
      const w=.15-.028*k;
      round(u,h+.018+k*.035,5,w,.036,w,k<4?'#ebc58b':colors[j]);
    }
    round(u,1.24,5,.16,.046,.16,gold);
  }
  for(let j=0;j<6;j++){
    const u=3.33+j*.21;
    box(u,1.43,5,.19,.77,.66,colors[j]);box(u,1.45,5.34,.11,.33,.02,ivory);
  }
}

function shops(d,trim,side) {
  const {box,slab,obstacle,block,glass,glow,sign}=d;
  const stoneLight=grandLobby(d,trim,side);
  for(let x=-9;x<=9;x+=1.5)box(x,.003,-.13,.022,.012,20.9,'#b8b2a4');
  for(let z=-9;z<=9;z+=1.5)box(0,.003,z,21,.012,.022,'#b8b2a4');
  box(0,.018,8.8,5.8,.019,2.8,'#949d91');
  for(const x of [-3.05,3.05])box(x,.021,8.8,.041,.026,2.8,'#cfb082');
  for(const x of [-9.8,9.8])box(x,.011,-.2,1.5,.018,20.6,'#c9b49b');
  for(const x of [-7.65,6.85])slab(x,rise,0,6.4,21.6,'#decbb0');
  for(const z of [-8.7,8.4])slab(-.4,rise,z,12,4.62,'#decbb0');
  // Fill the ring seams so the walking tiles overlap by at least a body diameter.
  slab(0,rise,-8.35,19.5,5.3,'#decbb0');
  slab(0,rise,8.35,19.5,5.3,'#decbb0');
  const lifts=[shell(d,0,trim,1,true),shell(d,rise,trim,2,true)];
  for(const x of [-4.2,3.75]) {
    box(x,rise+1.07,-.1,.12,.12,11.7,trim);
    glass(x,rise+.49,-.1,.032,.85,11.6,'#8db6b7');
    glow(x,rise-.19,-.1,.09,.085,11.65,'#f4d5a1');
    for(let z=-5.7;z<=5.8;z+=2.3)box(x,rise+.45,z,.1,.9,.1,trim);
  }
  // The upper landing stays open at the two mouths of the escalators.
  for(const z of [-5.78,5.78]){
    for(const [x,w] of [[-3.86,.63],[2.11,3.27]]){
      box(x,rise+1.07,z,w,.12,.12,trim);
      glass(x,rise+.5,z,w,.9,.031,'#8db6b7');
      block(x,rise+.6,z,w,1.2,.09);
    }
  }
  for(const x of [-8.1,8.1])for(const z of [-2.5,3.1]){
    box(x,4.83,z,5.25,.17,.27,'#b7ad98');
    glow(x,4.735,z,4.98,.022,.16,'#fce4ac');
  }
  shop(d,0,-7.4,-2.8,'ベーカリー','#91553d');
  shop(d,0,7.6,-2.2,'船の案内所',trim);
  stationeryMall(d);
  shop(d,rise,-7.35,4.35,'本と文具','#4b6c70');
  shop(d,rise,7.2,1,'海の雑貨','#a76745');
  for(const [x,z] of [[-8.5,5.9],[8.5,5.5],[-9.2,-8.2]]) {
    obstacle(x,.33,z,1.6,.66,1.1,'#987358');
    for(let i=-1;i<=1;i++)box(x+i*.36,.95+i*.08,z,.52,.74,.54,'#648866',i*.18);
  }
  sign('船内案内  ·  1F',3.6,2.66,-6.3,'#fff6df',trim,3.8);
  sign('↑  エレベーター',5.19,3.27,2.75,'#fff5d9','#365d61',2.35);
  for(const z of [5.9,2.1,-1.7,-5.5]){
    box(4.25,.023,z,.23,.019,.44,'#598179');
    box(4.25,.024,z-.20,.39,.021,.15,'#598179');
  }
  sign('2F  ショッピング',-5.9,rise+3.01,-5,'#fff6df',trim,3.2);
  sign('↑  2F  商店',upX,2.66,4.84,'#fff7d9','#2d6863',1.98);
  sign('↓  1F  ロビー',downX,rise+2.23,-5.56,'#fff7d9','#8b5339',2,Math.PI);
  for(const f of [1,2]){
    const {x,z,dir}=escalatorAt(f),y=floorY(f),mark=f===1?'#2d6863':'#8b5339';
    box(x,y+.023,z-dir*.43,1.46,.027,1.57,mark);
    for(const dx of [-.52,.52])glow(x+dx,y+.049,z-dir*.2,.056,.025,1.15,'#eddcb1');
    for(const [w,n] of [[.56,0],[.33,.14],[.17,.27]])box(x,y+.044,z-dir*.43+dir*n,w,.018,.12,'#f7e9c5');
  }
  block(downX,1.1,2.91,1.32,2.15,4.36);
  block(upX,1.1,2.14,1.32,2.15,5.6);
  // The handrails and the running treads are separate instanced batches.
  const items=[],span=stepZ-stepEndZ,angle=Math.atan2(rise,span),length=Math.hypot(rise,span);
  for(const x of [upX,downX]){
    box(x,rise/2-.18,-.6,1.2,.44,length,'#41505a',angle);
    for(const s of [-1,1]){
      glass(x+s*.68,rise/2+.69,-.6,.074,.73,length,'#86a9ad',angle);
      box(x+s*.68,rise/2+.34,-.6,.13,.14,length,'#98aaa2',angle);
      box(x+s*.69,rise/2+1.15,-.6,.19,.13,length,'#31484c',angle);
    }
    for(let i=0;i<38;i++)items.push([x,0,0,1.18,.12,.33,i%5?'#a3aba3':'#bdbead']);
  }
  return {steps:d.batch(items),lifts,stoneLight};
}

export function createShipInterior({side,setFloorLabel,status}) {
  const scene=new T.Scene();
  scene.background=new T.Color('#a1beca');
  const ambient=new T.HemisphereLight('#edf7ff','#d1aa79',2.1);scene.add(ambient);
  const light=new T.DirectionalLight('#fff0ce',1.6);
  light.position.set(-6,9,-12);scene.add(light);
  const decorSet=decor(scene), exterior=decor(scene), travelSet=decor(scene);
  const trim=side==='west'?'#815b42':'#316873';
  let floor=1,walker,steps,fountainWater,hallDoors,travel=null,loading=false,closed=false,time=0,phase;
  const liftScene=new T.Scene();
  liftScene.background=new T.Color('#182f38');
  liftScene.add(new T.HemisphereLight('#fff1d7','#a4937f',2.15));
  liftScene.add(travelSet.group);
  const matrix=new T.Matrix4(),scale=new T.Vector3(1.18,.12,.33),q=new T.Quaternion(),point=new T.Vector3();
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
  function populate(next,build){
    floor=next;decorSet.clear();steps=null;fountainWater=null;
    const y=floorY(next);
    if(next<=2){
      fountainWater=lobbyFountain(decorSet,side);
      const model=shops(decorSet,trim,side);
      fountainWater.stoneLight=model.stoneLight;steps=model.steps;hallDoors=model.lifts[next-1];
    }else {
      decorSet.slab(0,y,-.2,21.6,21.6,'#d4d0c2');
      hallDoors=shell(decorSet,y,trim,next);
      salonTrim(decorSet,y,side);
      build(decorSet,y,trim,next,side);
    }
    decorSet.finish();outside(y);
  }
  function walkFrom(at,yaw){
    walker=createDeckWalk(decorSet.navigation(floor));
    walker.start(at);
    walker.teleport(at,yaw);
    setFloorLabel(floor);
  }
  populate(1);
  walkFrom(pad(1,0,entryZ),0);
  walker.look(0,-64);

  function near(p=walker.position){
    if(!p||travel||loading)return null;
    if(Math.abs(p.x-liftX)<1.45&&p.z>liftZ&&p.z<liftFront+1.10)return 'lift';
    if(floor>2)return null;
    const entry=escalatorAt(floor);
    if(Math.abs(p.x-entry.x)<.87&&Math.abs(p.z-entry.z)<1.42)return 'escalator';
    return null;
  }

  async function toFloor(next,kind,local=false){
    if(closed||loading||travel||next===floor||!Object.hasOwn(shipFloorNames,next))return false;
    if(!['lift','escalator'].includes(kind)||local&&near()!==kind)return false;
    if(kind==='escalator' && (floor>2||next>2))return false;
    loading=true;walker.clearInput();
    if(next>2)status('行き先のフロアを準備しています…');
    try {
      const build=next>2?(await loadFloor[next]()).buildFloor:null;
      if(closed)return false;
      const entry=escalatorAt(floor);
      const at=kind==='lift'?pad(floor,liftX,liftFront):pad(floor,entry.x,entry.z-entry.dir*.36);
      const from=local?walker.shot():null;
      travel={next,kind,build,t:0,origin:floor,at,from};
      if(kind==='lift'){
        travel.exitAt=3.5+Math.min(1.2,Math.abs(next-floor)*.18);
        travel.duration=travel.exitAt+1.15;
        liftCabin(travelSet,at.y);
        travel.cabDoors=liftDoors(travelSet,at.y);
        travelSet.finish();
      }else travel.duration=6.5;
      status((kind==='lift'?'エレベーター':'エスカレーター')+'で '+next+'階へ');
      return true;
    }catch(error){
      if(!closed)status('フロアを読み込めませんでした。もう一度お試しください。');
      console.error(error);
      return false;
    }finally{loading=false;}
  }

  function moveDoors(mesh,y,opening){
    for(let i=0;i<2;i++){
      matrix.makeScale(1.08,2.58,.08).setPosition(liftX+(i===0?-1:1)*(.56+opening*1.10),y+1.3,liftZ-.03);
      mesh.setMatrixAt(i,matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=false;
  }
  function tick(dt,lighting){
    if(lighting!==phase){
      phase=lighting;
      scene.background.set(phase==='night'?'#254355':phase==='sunset'?'#d2ac94':'#a1beca');
      light.intensity=phase==='night'?.38:1.48;
      ambient.intensity=phase==='night'?1.60:2.05;
    }
    time+=dt;
    if(fountainWater){
      fountainWater.clock.value=time;
      fountainWater.daylight.value=phase==='night'?0:phase==='sunset'?.58:1;
      fountainWater.stoneLight.value=fountainWater.daylight.value;
    }
    if(steps){
      for(let i=0;i<76;i++){
        const up=i<38, offset=(i%38+38+((up?1:-1)*time*(38/5.05))%38)%38/38;
        point.set(up?upX:downX,rise*offset+.08,lerp(stepZ,stepEndZ,offset));
        matrix.compose(point,q,scale);steps.setMatrixAt(i,matrix);
      }
      steps.instanceMatrix.needsUpdate=true;steps.frustumCulled=false;
    }
    if(travel){
      const ride=travel;
      ride.t=Math.min(ride.duration,ride.t+dt);
      if(ride.kind==='lift'){
        if(ride.t<1.35)moveDoors(hallDoors,ride.at.y,smooth(ride.t/.55));
        else if(ride.t<ride.exitAt){
          const open=1-smooth((ride.t-1.35)/.55)+smooth((ride.t-ride.exitAt+.55)/.55);
          moveDoors(ride.cabDoors,ride.at.y,open);
        }else{
          if(floor!==ride.next)populate(ride.next,ride.build);
          moveDoors(hallDoors,floorY(floor),1-smooth((ride.t-ride.exitAt-.76)/.39));
        }
      }
      if(ride.t>=ride.duration){
        travel=null;travelSet.clear();
        if(ride.kind==='lift')walkFrom(pad(floor,liftX,liftFront),liftExitYaw);
        else{
          populate(ride.next,ride.build);
          const up=ride.origin===1;
          walkFrom(pad(floor,up?upX:downX,up?-7.42:6.82),up?upperYaw:Math.PI);
        }
      }
    }else if(!loading){
      const before=walker.position;
      walker.tick(dt);
      if(floor<=2){
        const p=walker.position,entry=escalatorAt(floor);
        if(Math.abs(p.x-entry.x)<.65&&(before.z-entry.z)*entry.dir<0&&(p.z-entry.z)*entry.dir>=0){
          void toFloor(3-floor,'escalator',true);
        }
      }
    }
  }
  function facingShot(x,y,z,yaw,pitch=0,fov=69){
    return {position:[x,y,z],target:[x-Math.sin(yaw)*12,y+Math.tan(pitch)*12,z-Math.cos(yaw)*12],fov};
  }
  function approachShot(ride,x,y,z,yaw,pitch,portion){
    const from=ride.from;
    if(!from)return facingShot(x,y,z,yaw,pitch);
    const [a,b,c]=from.position,[u,v,w]=from.target;
    const initial=Math.atan2(a-u,c-w),tilt=Math.atan2(v-b,Math.hypot(u-a,w-c));
    const angle=initial+Math.atan2(Math.sin(yaw-initial),Math.cos(yaw-initial))*portion;
    return facingShot(lerp(a,x,portion),lerp(b,y,portion),lerp(c,z,portion),angle,lerp(tilt,pitch,portion));
  }
  function shot(aspect=1.5){
    if(!travel){
      const view=walker.shot();
      if(floor===1&&aspect<1)view.fov+=13*smooth((walker.position.z-12)/12);
      return view;
    }
    const ride=travel;
    if(ride.kind==='lift'){
      if(ride.t<1.35){
        const p=smooth(ride.t/1.35);
        return approachShot(ride,liftX,ride.at.y+1.55,liftSeat,0,0,p);
      }
      if(ride.t<ride.exitAt){
        const turn=smooth((ride.t-1.92)/1.26);
        return facingShot(liftX,ride.at.y+1.55,liftSeat,Math.PI*turn,0,69);
      }
      const exit=ride.t-ride.exitAt;
      return facingShot(liftX,floorY(ride.next)+1.55,lerp(liftSeat,liftFront,smooth(exit/1.02)),
        lerp(Math.PI,liftExitYaw,smooth((exit-.62)/.53)));
    }
    const up=ride.origin===1,x=up?upX:downX,ground=ride.at.y+1.55;
    if(ride.t<.75)return approachShot(ride,x,ground,up?stepZ:stepEndZ,up?0:Math.PI,0,smooth(ride.t/.75));
    const p=clamp((ride.t-.75)/5.05,0,1),level=up?p:1-p;
    const out=smooth((ride.t-5.8)/.7);
    return facingShot(x,1.55+rise*level,lerp(stepZ,stepEndZ,level)+out*(up?-.94:1.48),up?upperYaw*out:Math.PI,
      (up?.11:-.12)*Math.sin(p*Math.PI));
  }
  return {get floor(){return floor;},get walker(){return walker;},get moving(){return loading||!!travel;},
    get scene(){return travel?.kind==='lift'&&travel.t>=1.35&&travel.t<travel.exitAt?liftScene:scene;},
    near,shot,tick,toFloor,
    tap(ray){
      if(loading||travel)return;
      const y=floorY(floor);
      const door=ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-liftZ),new T.Vector3());
      if(door&&Math.abs(door.x-liftX)<1.18&&door.y>=y&&door.y<y+2.65){
        if(near()==='lift')return 'lift';
        walker.goTo(pad(floor,liftX,liftFront));return;
      }
      const p=ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),new T.Vector3());
      if(!p)return;
      if(floor<=2){
        const entry=escalatorAt(floor);
        if(Math.abs(p.x-entry.x)<.64&&(p.z-entry.z)*entry.dir>=0&&Math.abs(p.z-entry.z)<3){
          walker.goTo(pad(floor,entry.x,entry.z+entry.dir*.20));return;
        }
      }
      walker.goTo(p);
    },
    dispose(){closed=true;decorSet.dispose();travelSet.dispose();exterior.dispose();}};
}
