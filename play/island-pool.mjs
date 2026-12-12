function rippleMap(T){
  const n=128,bytes=new Uint8Array(n*n*4),tau=2*Math.PI;
  const centres=Array.from({length:64},(_,i)=>[.5+.36*Math.sin(i*34.83),.5+.36*Math.cos(i*17.5)]);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n,u=x*8,v=y*8;
    let a=10,b=10;
    for(let m=Math.floor(u)-1;m<=Math.floor(u)+1;m++)for(let k=Math.floor(v)-1;k<=Math.floor(v)+1;k++){
      const c=centres[(m+8)%8+(k+8)%8*8],r=(u-m-c[0])**2+(v-k-c[1])**2;
      if(r<a){b=a;a=r;}else if(r<b)b=r;
    }
    const q=(i+j*n)*4;
    const warp=.34*Math.sin(tau*(x*4+y*5))+.25*Math.cos(tau*(x*6-y*4));
    bytes[q]=128+52*Math.sin(tau*(x*7+y*2)+warp)+43*Math.cos(tau*(x*4-y*11)+warp)+29*Math.cos(tau*(x*17+y*13));
    bytes[q+1]=128+56*Math.sin(tau*(y*9-x*2)-warp)+39*Math.cos(tau*(x*5+y*3))+26*Math.sin(tau*(x*13-y*19));
    bytes[q+2]=255*Math.exp(-10*(Math.sqrt(b)-Math.sqrt(a)));
    bytes[q+3]=255;
  }
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
}

function palmIsland(T,group,resources,pool,progress,blend,night){
  const vertices=[],colors=[],tau=2*Math.PI;
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  const point=(o,r,a,h)=>vec(o.x+r*Math.cos(a),o.y+h,o.z+r*Math.sin(a));
  const palette=new Map();
  function tri(a,b,c,paint){
    if(!palette.has(paint))palette.set(paint,new T.Color(paint));
    const col=palette.get(paint);
    for(const v of [a,b,c]){vertices.push(v.x,v.y,v.z);colors.push(col.r,col.g,col.b);}
  }
  function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color);}
  let seed=137;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function coast(a,r,y){
    const f=r*(1+(1-r)*(.081*Math.sin(a*9)+.06*Math.cos(15*a)));
    return vec(pool.innerX*f*Math.cos(a),y,pool.innerZ*f*Math.sin(a));
  }
  const tiers=[[1.002,-.08],[.993,.055,'#c39f68'],[.95,.20,'#edd098'],[.83,.37,'#ffe1a6'],[.74,.48,'#9abc58'],[.46,.72,'#66a64b'],[0,.96,'#72ae54']];
  for(let i=0;i<128;i++){
    const a=tau*i/128,b=tau*(i+1)/128;
    for(let j=1;j<tiers.length;j++){
      const [r,y]=tiers[j-1],[s,h,color]=tiers[j];
      quad(coast(a,r,y),coast(a,s,h),coast(b,s,h),coast(b,r,y),color);
    }
  }
  const stone=new T.IcosahedronGeometry(1,0),attr=stone.attributes.position;
  function pebble(o,x,y,z,color){
    const p=i=>vec(o.x+x*attr.getX(i),o.y+y*attr.getY(i),o.z+z*attr.getZ(i));
    for(let i=0;i<attr.count;i+=3)tri(p(i),p(i+1),p(i+2),color);
  }
  function trunk(p,q,r,s,color,n=7){
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n;
      quad(point(p,r,a,0),point(q,s,a,0),point(q,s,b,0),point(p,r,b,0),color);
    }
  }
  function palm(x,z,h,lean,angle){
    const base=vec(x,.34,z),p=t=>point(base,lean*t*(1.6-.6*t),angle,h*t);
    for(let i=0;i<16;i++)trunk(p(i/16),p((i+1)/16),.34-i*.012,.31-i*.012,i%2?'#95643a':'#b68250');
    const crown=p(1);
    for(let j=0;j<13;j++){
      const a=angle+j*2.4,len=h*(.42+random()*.16);
      const b=1.2+(j%3)*.59,drop=1.91+(j%2)*.36;
      const leaf=t=>point(crown,len*t,a,len*(b*t-drop*t*t)*.53);
      const tone=['#21704d','#479344','#69b646','#33894e','#8bbb41'][j%5];
      for(const side of [-1,1])for(let k=0;k<10;k++){
        const t=k/10,u=(k+1)/10;
        const wing=(s,f)=>point(leaf(s),side*len*.135*Math.sin(Math.PI*s)**.66*f,a+Math.PI/2,-.17*f);
        quad(leaf(t),leaf(u),wing(u,1),wing(t,.76),tone);
      }
    }
    for(let i=0;i<4;i++)pebble(point(crown,.23,i*1.67,-.23),.21,.29,.22,'#be8d34');
  }
  for(const tree of [[-24,0,5.9,1.6,2.6],[-20,-1.5,7.6,1.7,4.1],[-11,2.0,6.5,1.75,1.35],[-2,-1.6,8.7,2.1,4.2],[4,.7,7.3,1.6,.8],[16,-2,6.3,1.3,4.7],[22,1.1,7.9,2.2,.6],[25,.5,5.4,1.5,2.9]])palm(...tree);
  for(let j=0;j<26;j++){
    const a=j*tau/26+.041*Math.sin(j*2.8),o=coast(a,.73,.45);
    if(j%3!==0)for(let i=0;i<4;i++){
      const size=.27+random()*.48;
      pebble(point(o,random()*1.05,random()*tau,0),size*1.3,size,size,['#ad977c','#988771','#c6ad8d','#887867'][i]);
    }
    const shrub=coast(a,.61,.52);
    for(let i=0;i<13;i++){
      const theta=i*2.4,len=.56+random()*.88;
      const tip=point(shrub,len,theta,.32+random()*.87);
      const ridge=point(shrub,len*.45,theta,tip.y-shrub.y);
      for(const dir of [-1,1])quad(shrub,ridge,tip,point(ridge,.22*dir,theta+1.57,-.15),i%2?'#13795a':'#5fa836');
    }
    for(let i=0;i<6;i++)pebble(point(shrub,.56,i*2.4,.78+random()*.4),.16,.19,.15,j%2?'#ff8061':'#ffcf47');
  }
  for(let i=0;i<14;i++){
    const o=coast((i+.5)*tau/14,.86,.26);
    trunk(o,point(o,0,0,.49),.11,.085,'#51463a');
    trunk(point(o,0,0,.49),point(o,0,0,.78),.125,.125,'#fff6b8');
    trunk(point(o,0,0,.78),point(o,0,0,.93),.2,.02,'#896b42');
  }
  const shore=i=>vec(pool.rx*Math.cos(i*tau/128),.046,pool.rz*Math.sin(i*tau/128));
  let next=.65,number=0;
  for(let j=64;j<128;j++){
    const a=shore(j),c=shore(j+1),length=a.distanceTo(c);
    const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length;
    const knot=(v,side)=>vec(v.x-dz*side,.046,v.z+dx*side);
    quad(knot(a,-.032),knot(c,-.032),knot(c,.032),knot(a,.032),'#ead6a3');
    for(;next<length;next+=2.05){
      const o=a.clone().lerp(c,next/length),color=number++%2?'#fff7d7':'#f26a38';
      const end=(s,k)=>vec(o.x+dx*s-dz*.15*Math.cos(k),.055+.15*Math.sin(k),o.z+dz*s+dx*.15*Math.cos(k));
      for(let i=0;i<8;i++){
        const l=i*tau/8,r=(i+1)*tau/8;
        quad(end(-.27,l),end(-.27,r),end(.27,r),end(.27,l),color);
        for(const s of [-.27,.27])tri(end(s,r),end(s,l),vec(o.x+dx*s,.055,o.z+dz*s),color);
      }
    }
    next-=length;
  }
  stone.dispose();
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
  blend(mat,progress);
  const reveal=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'pool-island';
  mat.onBeforeCompile=shader=>{
    reveal(shader);shader.uniforms.islandNight=night;
    shader.vertexShader='varying vec3 palmPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npalmPos=position;');
    shader.fragmentShader='uniform float islandNight; varying vec3 palmPos;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec2 bank=palmPos.xz/vec2(35.,6.7);
      float lamp=pow(max(0.,-cos(atan(bank.y,bank.x+.00001)*14.)),5.);
      float light=.18+.8*lamp*smoothstep(.42,.87,length(bank));
      totalEmissiveRadiance+=islandNight*diffuseColor.rgb*light*vec3(1.,.78,.51);
      if(diffuseColor.g>.88)totalEmissiveRadiance+=islandNight*vec3(2.4,1.56,.62);`);
  };
  const island=new T.Mesh(geo,mat);island.position.set(pool.x,pool.level,pool.z);
  island.name='流れるプールのヤシの島';island.userData.poolSurface=true;
  group.add(island);resources.push(geo,mat);
}

function channelGeometry(T,pool){
  const n=128,rows=24,geo=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  let length=0,lastX,lastZ;
  const arc=[];
  for(let i=0;i<=n;i++){
    const a=i*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a);
    const x=c*(pool.innerX+pool.rx)/2,z=s*(pool.innerZ+pool.rz)/2;
    if(i)length+=Math.hypot(x-lastX,z-lastZ);
    lastX=x;lastZ=z;arc.push(length);
  }
  const addStrip=(a,b,count)=>{
    for(let i=0;i<count;i++,a++,b++)idx.push(a,a+1,b,b,a+1,b+1);
  };
  for(let j=0;j<=rows;j++){
    const lane=j/rows,start=pos.length/3;
    for(let i=0;i<=n;i++){
      const a=i*Math.PI*2/n;
      pos.push(Math.cos(a)*T.MathUtils.lerp(pool.innerX,pool.rx,lane),0,
        Math.sin(a)*T.MathUtils.lerp(pool.innerZ,pool.rz,lane));
      uv.push(arc[i]/length,lane);
    }
    if(j)addStrip(start-n-1,start,n);
  }
  let previous=rows*(n+1)+n/2;
  for(let j=1;j<=16;j++){
    const start=pos.length/3;
    for(let i=n/2;i<=n;i++){
      const a=i*Math.PI*2/n,extra=(pool.bay.rz-pool.rz)*j/16;
      pos.push(pool.rx*Math.cos(a),0,(pool.rz+extra)*Math.sin(a));
      uv.push(arc[i]/length,1-extra*Math.sin(a)/10);
    }
    addStrip(previous,start,n/2);previous=start;
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  geo.computeBoundingSphere();return {geo,length};
}

const vertexShader=`
  uniform float seconds;
  varying vec2 course;
  varying vec3 waterPoint;
  varying vec3 localEye;
  varying vec3 world;
  void main(){
    vec3 p=position;
    p.y+=.009*sin(p.x*3.1+p.z*1.4+seconds*2.)+.007*cos(p.z*5.2-p.x*1.2-seconds*2.7);
    course=uv;waterPoint=p;
    world=(modelMatrix*vec4(p,1.)).xyz;
    localEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`;
const fragmentShader=`
  uniform sampler2D ripples,mirror;
  uniform mat4 mirrorVP;
  uniform float seconds,dusk,night,hasMirror,turns,shelfRadius;
  uniform vec2 hullCentre;
  uniform vec3 rings[5];
  varying vec2 course;
  varying vec3 waterPoint,localEye,world;
  float grout(vec2 p){
    vec2 edge=abs(fract(p+.5)-.5),aa=max(vec2(.002),fwidth(p));
    vec2 line=(1.-smoothstep(vec2(.009),vec2(.012)+aa,edge))*(1.-smoothstep(.12,.48,aa));
    return max(line.x,line.y);
  }
  void main(){
    #include <clipping_planes_fragment>
    vec2 p=waterPoint.xz;
    vec3 V=normalize(localEye-waterPoint);
    float t=seconds,dist=length(localEye-waterPoint);
    float lane=course.y;
    float arc=course.x-t*turns;
    vec2 drift=vec2(arc*27.,lane*2.);
    vec3 flow=texture2D(ripples,drift).rgb;
    vec2 q=p*.19+(flow.rg-.5)*.051;
    vec2 s=texture2D(ripples,q+vec2(t*.021,-t*.014)).rg-.5;
    vec2 f=texture2D(ripples,q.yx*.69+vec2(t*.019,t*.025)+s*.046).rg-.5;
    vec2 slope=(s+f.yx)*.136+.029*vec2(sin(2.4*p.x+1.2*p.y+t*1.85),cos(2.9*p.y-1.35*p.x-t*1.59));
    vec2 bands=vec2(arc*16.,lane*4.+flow.r*.08);
    float froth=texture2D(ripples,bands).b;
    vec2 axes=vec2(51.8,p.y<0.?shelfRadius:16.65);
    float radius=length(p/axes);
    float bay=smoothstep(.92,1.96,lane);
    float banks=1.-smoothstep(.018,.18,lane)+smoothstep(.946,.998,radius);
    float trails=smoothstep(.73,.99,flow.r)*smoothstep(.42,.88,froth);
    float foam=banks*(.06+.45*froth)+trails*.66;
    for(int i=0;i<5;i++){
      float age=t-rings[i].z;
      vec2 delta=p-rings[i].xy;
      float r=length(delta),w=r-age*1.38;
      float front=exp(-w*w*5.)*(1.-smoothstep(.1,2.15,age))*step(0.,age);
      slope+=delta/max(.05,r)*front*.145*sin(w*16.);
      foam+=front*(.35+.65*smoothstep(.12,.44,f.x))*(1.-smoothstep(.15,.85,age));
    }
    vec3 N=normalize(vec3(slope.x,1.,slope.y));
    float depth=mix(2.4,.46,bay);
    depth*=.42+.58*smoothstep(.0,.24,lane);
    vec3 bend=refract(-V,N,.751);
    vec2 bed=p+bend.xz*depth/max(.45,-bend.y);
    float edge=length(bed/axes);
    vec2 tile=bed*3.4;
    float line=grout(tile);
    vec2 caustic=bed*.105+(s+f)*.047;
    float c=texture2D(ripples,caustic+vec2(t*.012,-t*.017)).b;
    float d=texture2D(ripples,caustic.yx*.85+vec2(t*.016,-t*.009)).b;
    float beams=c*.5+d*.4+c*d*1.25;
    vec3 tiles=mix(vec3(.28,.86,.78),vec3(.004,.35,.51),smoothstep(.35,1.85,depth));
    tiles*=1.-line*.32;
    tiles=mix(tiles,vec3(.045,.32,.48),smoothstep(.975,.99,edge));
    float hull=length((p-hullCentre)/vec2(18.8,6.4));
    tiles*=1.-.55*(1.-smoothstep(.56,1.28,hull));
    vec3 base=tiles*(.73+.44*beams)+vec3(.063,.26,.23)*beams;
    float lamps=pow(max(0.,cos(atan(p.y/axes.y,p.x/51.8+.00001)*18.)),6.)*smoothstep(.8,1.,radius);
    base=mix(vec3(.51,.78,.54),base,smoothstep(0.,.11,lane));
    lamps+=pow(max(0.,-cos(atan(p.y/6.7,p.x/35.)*14.)),4.)*(1.-smoothstep(.0,.24,lane));
    lamps+=.15*bay;
    base*=mix(vec3(1.),vec3(.84,.66,.58),dusk);
    base=mix(base,base*vec3(.22,.33,.48)+vec3(.13,.47,.62)*lamps,night);
    vec3 sky=mix(vec3(.51,.77,.95),vec3(.98,.49,.29),dusk);
    sky=mix(sky,vec3(.021,.041,.085),night);
    vec4 proj=mirrorVP*vec4(world,1.);
    vec2 uv=proj.xy/max(.01,proj.w)*.5+.5;
    uv+=slope*vec2(.24,.43)*smoothstep(.1,1.6,dist);
    vec2 margin=min(uv,1.-uv);
    vec3 reflection=mix(sky,texture2D(mirror,clamp(uv,.002,.998)).rgb,
       hasMirror*smoothstep(0.,.055,min(margin.x,margin.y)));
    float fresnel=.046+.83*pow(1.-clamp(dot(N,V),0.,1.),4.);
    vec3 color=mix(base,reflection,fresnel);
    vec3 R=reflect(-V,N);
    vec3 sun=normalize(vec3(-.28,.44-.26*dusk,-.91));
    float glint=pow(max(0.,dot(R,sun)),370.);
    color+=vec3(1.,.91,.72)*glint*2.4*(1.-night)+foam*vec3(.64,.88,.93);
    color+=vec3(.2,.44,.39)*smoothstep(.993,1.,radius);
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function underwater(T,group,resources,pool,shared){
  const vertices=[],coords=[],n=128;
  const point=(i,outer,h)=>[Math.cos(i*Math.PI/64)*(outer?pool.rx:pool.innerX),h,Math.sin(i*Math.PI/64)*(outer?pool.rz:pool.innerZ)];
  function panel(a,b,c,d,kind,u,v){
    for(const p of [a,b,c,c,d,a]){
      vertices.push(...p);coords.push(kind,p===a||p===d?u:v);
    }
  }
  const bottom=-pool.depth;
  for(let i=0;i<n;i++){
    for(const y of [bottom,0])panel(point(i,0,y),point(i+1,0,y),point(i+1,1,y),point(i,1,y),y===0?1:0,0,0);
    for(const side of [0,1]){
      const run=side?228:146;
      panel(point(i,side,0),point(i+1,side,0),point(i+1,side,bottom),point(i,side,bottom),side+2,i*run/n,(i+1)*run/n);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  const uniforms={seconds:shared.seconds,ripples:shared.ripples,night:shared.night,dusk:shared.dusk};
  const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
    varying vec3 p,eye,viewPoint;
    varying vec2 face;
    void main(){
      face=uv;p=position;
      eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
      viewPoint=(modelViewMatrix*vec4(p,1.)).xyz;
      gl_Position=projectionMatrix*vec4(viewPoint,1.);
    }`,
    fragmentShader:`
    uniform sampler2D ripples;
    uniform float seconds,night,dusk;
    varying vec3 p,eye,viewPoint;
    varying vec2 face;
    vec3 lightTiles(vec2 tile,float t,float wall){
      vec2 a=tile*.135+vec2(t*.035,-t*.028);
      vec2 s=texture2D(ripples,a*.68).rg-.5;
      float c=texture2D(ripples,a+.044*s).b;
      float d=texture2D(ripples,tile.yx*.103+vec2(t*.021,t*.018)-s*.05).b;
      vec2 cell=tile*3.4,edge=abs(fract(cell+.5)-.5);
      vec2 line=1.-smoothstep(vec2(.014),vec2(.017)+fwidth(cell),edge);
      float l=(c+d)*.64+c*d*1.5;
      vec3 base=mix(vec3(.11,.57,.65),vec3(.13,.67,.73),wall);
      base*=.94+.06*sin(dot(floor(cell),vec2(112.7,28.4)));
      base*=1.-max(line.x,line.y)*.34;
      if(wall>.5){
        float trim=step(-.32,p.y)+step(p.y,-2.09);
        base*=1.-trim*.6;
        vec2 offset=vec2(mod(tile.x+5.,10.)-5.,p.y+1.15);
        float r=length(offset);
        base+=vec3(.48,.93,1.)*(exp(-r*r*1.35)*(.18+night*2.2)+3.4*(1.-smoothstep(.12,.16,r)));
      }
      return base*(.58+.27*l)+vec3(.25,.48,.42)*l;
    }
    void main(){
      float t=seconds;
      vec3 ray=p-eye,dir=normalize(ray);
      float dist=length(ray);
      float beam=0.;
      if(night>.5){
        float aim=dot(normalize(viewPoint),normalize(vec3(0.,-.23,-1.)));
        beam=.36*smoothstep(.71,.965,aim)+.64*smoothstep(.88,.997,aim);
      }
      vec3 col;
      if(face.x>.5&&face.x<1.5){
        vec2 a=texture2D(ripples,p.xz*.19+vec2(t*.034,t*.017)).rg-.5;
        vec2 b=texture2D(ripples,p.zx*.11+a*.042-vec2(t*.026,t*.014)).rg-.5;
        vec3 normal=normalize(vec3((a.x+b.y)*.25,-1.,(a.y+b.x)*.25));
        vec3 reflected=reflect(dir,normal);
        vec2 floorHit=p.xz+reflected.xz*2.4/max(.22,-reflected.y);
        vec3 ceiling=lightTiles(floorHit,t,0.)*vec3(.42,.81,.9);
        float windowLight=smoothstep(.61,.78,-dot(normal,dir));
        vec3 sky=mix(vec3(1.3,2.,2.3),vec3(2.,1.36,.84),dusk);
        col=mix(ceiling,mix(sky,vec3(.06,.23,.52),night),windowLight);
        col+=vec3(.28,.72,.9)*smoothstep(.3,.74,a.x+b.y);
      }else{
        bool wall=face.x>1.5;
        col=lightTiles(wall?vec2(face.y,p.y):p.xz,t,wall?1.:0.);
        float power=beam*1.55/(1.+dist*dist*.025);
        vec3 illumination=vec3(.17,.41,.62)+power*vec3(2.45,1.25,.96);
        col*=mix(vec3(1.),illumination,night)*mix(vec3(1.),vec3(1.,.77,.61),dusk);
      }
      vec3 water=mix(vec3(.006,.245,.39),vec3(.002,.041,.115),night);
      vec3 transmitted=exp(-dist*vec3(.29,.116,.095));
      col=mix(water,col,transmitted);
      col+=beam*vec3(.039,.135,.155)*(1.-exp(-dist*.31));
      float shaft=texture2D(ripples,(p.xz-vec2(.6,.18)*p.y)*.069+vec2(.016,-.008)*t).b;
      col+=vec3(.025,.125,.135)*shaft*(1.-exp(-dist*.21))*exp(-dist*.065)*(1.-night);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  function attach(mesh,name){
    mesh.position.set(pool.x,pool.level,pool.z);mesh.layers.set(pool.diveLayer);
    mesh.name=name;mesh.userData.poolSurface=true;mesh.raycast=()=>{};
    group.add(mesh);resources.push(mesh.geometry,mesh.material);
  }
  const tank=new T.Mesh(geo,mat);
  tank.onBeforeRender=()=>{shared.seconds.value=performance.now()*.001;};
  attach(tank,'流れるプールの水中');
  const bubbles=[],seeds=[];
  for(let i=0;i<82;i++){
    const a=i*Math.PI*2/82,lane=.5+.35*Math.sin(i*11.8);
    const x=(pool.innerX+(pool.rx-pool.innerX)*lane)*Math.cos(a);
    const z=(pool.innerZ+(pool.rz-pool.innerZ)*lane)*Math.sin(a);
    for(let j=0;j<7;j++){
      bubbles.push(x+.16*Math.cos(j*2.3),bottom,z+.15*Math.sin(j*4.2));
      seeds.push(i*7.51+j*.37);
    }
  }
  const dots=new T.BufferGeometry();
  dots.setAttribute('position',new T.Float32BufferAttribute(bubbles,3));
  dots.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
  const film=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
    uniform float seconds;
    attribute float seed;
    varying float fade;
    void main(){
      vec3 q=position;
      float u=fract(seconds*(.31+.065*sin(seed))+seed);
      q.y*=1.-u;
      q.xz+=.083*vec2(sin(seed+seconds*3.),cos(2.*seed+seconds*2.))+u*.23;
      vec4 v=modelViewMatrix*vec4(q,1.);
      fade=smoothstep(.08,.65,-v.z)*(1.-smoothstep(5.,17.,-v.z))*smoothstep(0.,.14,u)*(1.-smoothstep(.90,1.,u));
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((38.+18.*sin(seed*9.))/max(.2,-v.z),1.,36.);
    }`,fragmentShader:`
    varying float fade;
    void main(){
      vec2 q=gl_PointCoord-.5;
      float edge=1.-smoothstep(.02,.095,abs(length(q)-.39));
      float gleam=1.-smoothstep(.04,.16,length(q+vec2(.14,.21)));
      gl_FragColor=vec4(.79,.99,1.,fade*(.64*edge+.88*gleam));
    }`});
  const points=new T.Points(dots,film);points.frustumCulled=false;attach(points,'水面にのぼる泡');
}

export function addShipPool(T,group,resources,pool,progress,blend){
  const {geo:geometry,length}=channelGeometry(T,pool);
  const ripples=rippleMap(T);
  const rings=Array.from({length:5},()=>new T.Vector3(0,0,-10));
  const uniforms={shelfRadius:{value:pool.bay.rz},hullCentre:{value:new T.Vector2(pool.bay.x-pool.x,pool.bay.z-pool.z)},
    turns:{value:pool.current/length},seconds:{value:0},night:{value:0},dusk:{value:0},ripples:{value:ripples},
    rings:{value:rings},mirror:{value:null},mirrorVP:{value:new T.Matrix4()},hasMirror:{value:0}};
  palmIsland(T,group,resources,pool,progress,blend,uniforms.night);
  underwater(T,group,resources,pool,uniforms);
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms});
  blend(mat,progress);
  mat.customProgramCacheKey=()=>'ship-pool';
  const water=new T.Mesh(geometry,mat);water.name='船上プールの水面';
  water.userData.poolSurface=true;
  water.position.set(pool.x,pool.level,pool.z);group.add(water);resources.push(geometry,ripples,mat);
  const eye=new T.Vector3(),mirror=new T.PerspectiveCamera(),dir=new T.Vector3();
  const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4();
  let target,index=0,last=-5,previous=-5;
  water.onBeforeRender=(renderer,scene,camera)=>{
    const now=performance.now()*.001;
    uniforms.seconds.value=now;
    uniforms.hasMirror.value=0;
    water.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld));
    if(eye.y<=0||eye.length()>155||!camera.isPerspectiveCamera)return;
    if(eye.y<.54&&Math.hypot(eye.x/pool.rx,eye.z/pool.rz)<1){
      const p=rings[(index+4)%5],moving=Math.hypot(eye.x-p.x,eye.z-p.y)>.18;
      if(now-previous>.15||now-last>(moving?.24:1.35)){
        rings[index].set(eye.x,eye.z,now);index=(index+1)%5;last=now;
      }
      previous=now;
    }
    if(!target){
      target=new T.WebGLRenderTarget(448,256);resources.push(target);
      uniforms.mirror.value=target.texture;
    }
    const h=water.matrixWorld.elements[13];
    mirror.position.copy(camera.position);mirror.position.y=2*h-camera.position.y;
    camera.getWorldDirection(dir);dir.y*=-1;
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1;
    mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    plane.setComponents(0,1,0,-h+.01).applyMatrix4(mirror.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const a=mirror.projectionMatrix.elements;
    corner.set((Math.sign(clip.x)+a[8])/a[0],(Math.sign(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
    if(clip.dot(corner)<.001)return;
    clip.multiplyScalar(2/clip.dot(corner));
    a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    uniforms.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
    water.visible=false;renderer.shadowMap.autoUpdate=false;
    try{
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror);
      uniforms.hasMirror.value=1;
    }finally{
      renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto;water.visible=true;
    }
  };
  return phase=>{
    uniforms.night.value=phase==='night'?1:0;
    uniforms.dusk.value=phase==='sunset'?1:0;
  };
}
