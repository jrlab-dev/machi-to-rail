import * as T from 'three';

export function cruiseKit(){
  const resources=new Set();
  const materials=new Map();
  const geometry=new T.BoxGeometry();resources.add(geometry);
  const material=color=>{
    if(!materials.has(color)){
      const m=new T.MeshStandardMaterial(typeof color==='string'?{color,roughness:.74}:color);
      if(typeof color==='string')m.userData.satin=true;
      materials.set(color,m);resources.add(m);
    }
    return materials.get(color);
  };
  function box(root,x,y,z,w,h,d,color){
    const mesh=new T.Mesh(geometry,material(color));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);root.add(mesh);
    return mesh;
  }
  function mesh(root,geometry,color){
    resources.add(geometry);
    const object=new T.Mesh(geometry,material(color));root.add(object);return object;
  }
  const rounds=new Map();
  function cylinder(root,x,y,z,r,h,color,top=r){
    const ratio=top/r;
    if(!rounds.has(ratio))rounds.set(ratio,new T.CylinderGeometry(ratio,1,1,12));
    const object=mesh(root,rounds.get(ratio),color);
    object.scale.set(r,h,r);object.position.set(x,y,z);return object;
  }
  function strut(root,a,b,width,color){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const object=box(root,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,Math.hypot(dx,dy,dz),width,color);
    object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,dy,dz).normalize());
    return object;
  }
  // Fixed cabin fittings share the same satin finish. Give each instance its
  // own tint, keeping illuminated, polished and textured surfaces separate.
  function bake(root,combineTints=false){
    const groups=new Map();
    for(const object of root.children){
      if(!object.isMesh||object.material.transparent)continue;
      const key=object.geometry.id+'/'+(combineTints&&object.material.userData.satin?'tint':object.material.id);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(object);
    }
    for(const same of groups.values()){
      if(same.length<4)continue;
      const tint=combineTints&&same[0].material.userData.satin;
      const batch=new T.InstancedMesh(same[0].geometry,tint?material('#ffffff'):same[0].material,same.length);resources.add(batch);
      same.forEach((object,i)=>{
        object.updateMatrix();batch.setMatrixAt(i,object.matrix);
        if(tint)batch.setColorAt(i,object.material.color);
        root.remove(object);
      });
      batch.instanceMatrix.needsUpdate=true;root.add(batch);
    }
  }
  function sign(root,text,x,y,z,w,h,angle=0){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#163b45';ctx.fillRect(0,0,512,144);
    ctx.strokeStyle='#7ac2bf';ctx.lineWidth=8;ctx.strokeRect(8,8,496,128);
    ctx.fillStyle='#fff8e5';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 52px sans-serif';ctx.fillText(text,256,74,464);
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    const g=new T.PlaneGeometry(w,h),m=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
    [texture,g,m].forEach(r=>resources.add(r));
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.rotation.y=angle;root.add(mesh);
  }
  function dispose(){resources.forEach(r=>r.dispose());}
  return {box,cylinder,sign,mesh,strut,bake,dispose};
}
// Cut the same outline into the waterline, hull, sheer stripe and deck.
const outline=[[-2.98,-10.05],[-3.63,-8.64],[-3.69,-2.8],[-3.46,4.8],[-2.7,8.48],[-1.56,10.6],[0,12.2],
  [1.56,10.6],[2.7,8.48],[3.46,4.8],[3.69,-2.8],[3.63,-8.64],[2.98,-10.05]];
function hullBand(bottom,top,baseWidth,topWidth){
  const vertices=[],n=outline.length;
  for(let i=0;i<n;i++){
    const [x0,z0]=outline[i],[x1,z1]=outline[(i+1)%n];
    vertices.push(x0*baseWidth,bottom,z0,x1*baseWidth,bottom,z1,x0*topWidth,top,z0,
      x1*baseWidth,bottom,z1,x1*topWidth,top,z1,x0*topWidth,top,z0);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  return geometry;
}
function deckSurface(){
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  return new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,1.38,0);
}
export function createCruiseBoat({box,cylinder,sign,mesh,strut,bake}){
  const root=new T.Group();root.name='湖と海の遊覧船';
  const navy={color:'#164b59',metalness:.23,roughness:.35,side:T.DoubleSide};
  const red={color:'#8e503e',side:T.DoubleSide},cream={color:'#f3ead5',side:T.DoubleSide};
  const wood='#ac8062',steel='#c6d7d5',dark='#274c58',seat='#307882';
  mesh(root,hullBand(-.63,.07,.63,.91),red);
  mesh(root,hullBand(.07,1.09,.91,1),navy);
  mesh(root,hullBand(1.09,1.39,1,1),cream);
  const deck=mesh(root,deckSurface(),{color:wood,roughness:.87});
  deck.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 cruisePlanks;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n cruisePlanks=position.xz;');
    shader.fragmentShader='varying vec2 cruisePlanks;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float stripe=cruisePlanks.x*6.0;
      float row=floor(stripe);
      float grain=sin(cruisePlanks.x*93.0+cruisePlanks.y*5.0+sin(cruisePlanks.y*1.4)*1.9)*.040;
      float edge=1.0-smoothstep(.0,.066,min(fract(stripe),1.0-fract(stripe)));
      float joint=1.0-smoothstep(.0,.009,abs(fract(cruisePlanks.y*.33+row*.37)-.5));
      diffuseColor.rgb*=.98+sin(row*13.4)*.061+grain-edge*.20-joint*.17;`);
  };
  const cabin=new T.Group();root.add(cabin);
  box(cabin,0,4.15,-1.63,6.48,.28,13.75,'#eae4d3');
  // The centre aisle stays clear all the way to the front of the saloon.
  const warm={color:'#fff4cc',emissive:'#ffce85',emissiveIntensity:.57};
  for(const side of [-1,1]){
    box(cabin,side*.88,3.973,-2.96,.112,.085,10.84,dark);
    for(let i=0;i<4;i++)box(cabin,side*.88,3.925,-6.97+2.65*i,.071,.022,2.16,warm);
    for(let i=0;i<5;i++)box(cabin,side*2.05,3.988,-8.27+2.65*i,2.32,.066,.093,'#a96a44');
    box(cabin,side*.92,1.409,-2.93,.041,.023,12.7,'#deb26c');
    box(cabin,side*3.12,2.382,-1.64,.244,.08,13.52,'#c0834c');
  }
  for(const x of [-3.18,3.18]){
    box(cabin,x,3.99,-1.65,.20,.39,13.55,dark);
    box(cabin,x,2.20,-1.65,.14,.34,13.52,'#884e35');
    for(const z of [-8.3,-5.55,-2.75,.05,2.85,5.12]){
      box(cabin,x,3.05,z,.18,2.25,.15,'#f0e6d1');
      if(z>-8)box(cabin,x,3.63,z-.60,.11,.08,1.21,steel);
    }
    for(const z of [-5.1,-2.2,.7,3]){
      box(cabin,x*.61,1.75,z,1.42,.39,.69,seat);
      box(cabin,x*.61,2.12,z-.31,1.42,.85,.14,dark).rotation.x=-.105;
      for(const dx of [-.35,.35]){
        const sx=x*.61+dx;
        box(cabin,sx,2.215,z-.31,.661,.67,.218,seat).rotation.x=-.105;
        box(cabin,sx,2.53,z-.338,.62,.20,.224,'#ece0c5').rotation.x=-.105;
        box(cabin,sx,2.455,z-.34,.64,.03,.229,'#d79858');
        box(cabin,sx,2.14,z-.448,.475,.245,.053,'#21565c').rotation.x=-.105;
        box(cabin,sx,2.28,z-.473,.45,.029,.021,'#d4b27a');
      }
      for(const dx of [-.71,0,.71]){
        box(cabin,x*.61+dx,2.005,z,.064,.192,.086,steel);
        box(cabin,x*.61+dx,2.118,z,.09,.073,.539,'#935c36');
      }
      box(cabin,x*.61,1.52,z-.2,1.2,.15,.45,'#857663');
    }
    for(const z of [-9.4,-8.2,5.85,7.35,8.85,10.1]){
      const r=z>7?3.5-(z-7)*.62:3.43;
      box(cabin,Math.sign(x)*r,1.94,z,.09,1.09,.09,steel);
    }
    strut(cabin,[Math.sign(x)*3.43,2.46,5.8],[Math.sign(x)*2.66,2.46,8.3],.071,steel);
    strut(cabin,[Math.sign(x)*2.66,2.46,8.3],[Math.sign(x)*.9,2.44,11.0],.071,steel);
    for(const z of [-5.65,2.3]){
      const ring=mesh(cabin,new T.TorusGeometry(.43,.105,7,14),'#cb6546');
      ring.position.set(Math.sign(x)*3.28,2.8,z);ring.rotation.y=Math.PI/2;
    }
  }
  // Wrap the bow rail around the stem and finish the roof in the hull colours.
  for(const s of [-1,1]){
    strut(cabin,[s*.9,2.44,11],[0,2.44,11.85],.075,steel);
    box(cabin,s*3.19,4.27,-1.65,.15,.13,13.58,seat);
    box(cabin,s*2.94,4.46,4.71,.34,.24,.48,
      {color:s>0?'#e04634':'#26bc86',emissive:s>0?'#e04634':'#26bc86',emissiveIntensity:.72});
    for(let z=-7;z<=3;z+=2.5)box(cabin,s*2.08,4.31,z,1.78,.055,.072,steel);
    for(const z of [-7,-1,4]){
      cylinder(cabin,s*3.6,1.32,z,.22,1.1,dark);
      cylinder(cabin,s*3.6,1.66,z,.225,.1,steel);
    }
  }
  // Timber handrail, coiled mooring lines and brass capstans seen from the deck.
  for(const side of [-1,1]){
    for(const [x,z,u,v] of [[3.43,5.8,2.66,8.3],[2.66,8.3,.9,11],[.9,11,0,11.85]]){
      strut(cabin,[side*x,2.5,z],[side*u,2.5,v],.108,'#96562e');
      strut(cabin,[side*x,2.02,z],[side*u,2.02,v],.041,steel);
    }
    cylinder(cabin,side*1.45,1.76,8.2,.208,.085,'#c89451');
    for(let i=0;i<4;i++){
      const coil=mesh(cabin,new T.TorusGeometry(.27+i*.068,.035,6,32),'#e1bc85');
      coil.position.set(side*1.45,1.44,8.2);coil.rotation.x=Math.PI/2;
    }
    box(cabin,side*2.18,4.44,-6.71,1.28,.32,2.22,cream);
    for(let i=0;i<6;i++)box(cabin,side*2.18,4.61,-7.46+i*.3,1.04,.045,.11,dark);
  }
  box(cabin,0,1.93,11.85,.085,1.04,.085,steel);
  for(const side of [-1,1]){
    box(cabin,side*3.27,4.128,-1.63,.058,.123,13.68,'#cf9d54');
    box(cabin,side*3.17,2.06,-1.63,.106,.14,13.58,'#ecc875');
    for(const z of [-6.8,-3.7,-.6,2.5]){
      box(cabin,side*3.125,3.806,z,.202,.125,2.19,'#c48a52');
      box(cabin,side*3.125,3.734,z,.18,.048,2.19,'#eadeca');
    }
  }
  box(cabin,0,4.41,1.6,2.6,.25,2.8,dark);
  for(const s of [-1,1])box(cabin,s*.62,4.55,1.6,1.16,.05,2.59,'#699fad');
  box(cabin,0,3.83,5.17,6.32,.2,.18,'#f0e6d1');
  for(const x of [-1.05,1.05])box(cabin,x,3.12,5.15,.07,1.45,.14,'#f0e6d1');
  box(cabin,0,2.34,4.75,2.92,.44,.68,dark);
  box(cabin,0,2.62,4.99,1.02,.04,.15,'#82babc');
  box(cabin,0,2.46,-9.92,4.78,.86,.10,dark);
  box(cabin,0,4.31,-3.05,2.94,.1,3.1,'#b1c5bd');
  for(const x of [-.92,0,.92])box(cabin,x,4.47,-3.1,.73,.23,1.87,'#294c62').rotation.z=-.08;
  cylinder(cabin,0,5.12,-2,.09,1.8,'#eae4d3');
  box(cabin,.54,5.84,-2,1.1,.38,.07,'#db9b50');
  for(const x of [-1.45,1.45]) {
    cylinder(cabin,x,1.57,8.2,.15,.33,dark);
    cylinder(cabin,x,1.57,-9,.17,.32,dark);
  }
  sign(root,'湖の遊覧船',0,2.48,-9.99,4.3,1.1,Math.PI);
  sign(root,'湖の遊覧船',-3.64,1.91,-3.9,3.8,.85,-Math.PI/2);
  sign(root,'湖の遊覧船',3.64,1.91,-3.9,3.8,.85,Math.PI/2);
  bake(cabin,true);
  return root;
}

// Keep the wake in world coordinates so the foam stays behind when the boat turns.
export function createCruiseWake(){
  const sampleCount=84,points=[],positions=new Float32Array((sampleCount-1)*18);
  const paint=new Float32Array((sampleCount-1)*18);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('foam',new T.BufferAttribute(paint,3).setUsage(T.DynamicDrawUsage));
  const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-3,uniforms:{clock:{value:0},luma:{value:1}},
    vertexShader:`attribute vec3 foam; varying vec3 wake; varying vec3 world;
      void main(){wake=foam;world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock,luma; varying vec3 wake; varying vec3 world;
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise2(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=world.xz;
        float swirl=noise2(p*.83+clock*.39)-.5;
        float fleck=noise2(p*3.5+swirl*2.-clock*.6);
        float d=abs(wake.x)+swirl*.26;
        float rail=exp(-pow(abs(d-.74)*9.,2.))+.39*exp(-pow(abs(d-.54)*12.,2.));
        float churn=pow(max(0.,1.-d*1.62),1.4);
        float foam=(rail+churn)*wake.y*smoothstep(.14,.93,fleck+swirl*.56+.11);
        gl_FragColor=vec4(vec3(.76,.95,.97)*luma,min(.92,foam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const root=new T.Mesh(geometry,material);root.frustumCulled=false;root.renderOrder=4;
  geometry.setDrawRange(0,0);
  // Droplets follow short ballistic arcs outwards from both sides of the bow.
  const seeds=new Float32Array(192*3);
  for(let i=0;i<192;i++)seeds.set([(i*.618034)%1,(i*.754878)%1,i%2?1:-1],3*i);
  const sprayGeometry=new T.BufferGeometry();
  sprayGeometry.setAttribute('position',new T.BufferAttribute(seeds,3));
  const sprayMaterial=new T.ShaderMaterial({
    uniforms:{clock:material.uniforms.clock,luma:material.uniforms.luma,thrust:{value:0}},
    transparent:true,depthWrite:false,
    vertexShader:`uniform float clock,thrust;varying float fade;
    void main(){
      float age=fract(position.x+clock*(1.18+.67*position.y));
      float run=1.4+position.y*4.1+age*4.5;
      float x=min(run*.68,3.2)+age*(.7+position.x*1.6);
      vec3 p=vec3(position.z*x,.06+thrust*age*(1.-age)*(1.5+position.x*2.3),12.2-run);
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((34.+position.y*52.)/max(1.,-v.z),1.,6.);
      fade=thrust*(1.-age)*.86;
    }`,
    fragmentShader:`uniform float luma; varying float fade;
    void main(){
      gl_FragColor=vec4(vec3(.82,.96,1.)*luma,fade*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5))));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const spray=new T.Points(sprayGeometry,sprayMaterial);
  spray.frustumCulled=false;spray.renderOrder=5;root.add(spray);
  let previous=null,previousTime=0,nextSample=0;
  function update(body,yaw,time,flowing,power,lighting){
    if(previous&&time<previousTime)clear();
    if(flowing&&time>=nextSample){
      const x=body.x-Math.sin(yaw)*7,z=body.z-Math.cos(yaw)*7;
      if(!previous||Math.hypot(x-previous[0],z-previous[1])>.36){
        points.unshift({x,z,y:body.y+.075,yaw,born:time,strength:.12+.88*power});
        if(points.length>sampleCount)points.pop();
        previous=[x,z];
      }
      nextSample=time+.13;
    }
    previousTime=time;
    while(points.length&&time-points.at(-1).born>11)points.pop();
    let i=0;
    function vertex(sample,side){
      const age=time-sample.born,width=6.65+age*(1.18+sample.strength),j=i*3;
      positions[j]=sample.x+Math.cos(sample.yaw)*width*side;
      positions[j+1]=sample.y;
      positions[j+2]=sample.z-Math.sin(sample.yaw)*width*side;
      paint[j]=side;paint[j+1]=sample.strength*Math.max(0,1-age/11)**1.38;i++;
    }
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j];
      vertex(a,-1);vertex(a,1);vertex(b,1);
      vertex(a,-1);vertex(b,1);vertex(b,-1);
    }
    spray.position.copy(body);spray.rotation.y=yaw;
    spray.visible=flowing&&power>.04;sprayMaterial.uniforms.thrust.value=power;
    material.uniforms.luma.value=lighting==='night'?.22:lighting==='sunset'?.73:1;
    material.uniforms.clock.value=time;
    geometry.setDrawRange(0,i);geometry.attributes.position.needsUpdate=true;geometry.attributes.foam.needsUpdate=true;
  }
  function clear(){points.length=0;previous=null;nextSample=0;geometry.setDrawRange(0,0);}
  return {root,update,clear,dispose(){root.removeFromParent();geometry.dispose();material.dispose();sprayGeometry.dispose();sprayMaterial.dispose();}};
}
