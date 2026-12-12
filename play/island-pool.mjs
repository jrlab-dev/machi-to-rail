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

const vertexShader=`
  uniform float seconds;
  varying vec3 waterPoint;
  varying vec3 localEye;
  varying vec3 world;
  void main(){
    vec3 p=position;
    p.y+=.009*sin(p.x*3.1+p.z*1.4+seconds*2.)+.007*cos(p.z*5.2-p.x*1.2-seconds*2.7);
    waterPoint=p;
    world=(modelMatrix*vec4(p,1.)).xyz;
    localEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`;
const fragmentShader=`
  uniform sampler2D ripples,mirror;
  uniform mat4 mirrorVP;
  uniform float seconds,dusk,night,hasMirror;
  uniform vec3 rings[5];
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
    vec2 q=p*.19;
    vec2 s=texture2D(ripples,q+vec2(t*.021,-t*.014)).rg-.5;
    vec2 f=texture2D(ripples,q.yx*.69+vec2(t*.019,t*.025)+s*.046).rg-.5;
    vec2 slope=(s+f.yx)*.136+.029*vec2(sin(2.4*p.x+1.2*p.y+t*1.85),cos(2.9*p.y-1.35*p.x-t*1.59));
    float foam=0.;
    for(int i=0;i<5;i++){
      float age=t-rings[i].z;
      vec2 delta=p-rings[i].xy;
      float r=length(delta),w=r-age*1.38;
      float front=exp(-w*w*5.)*(1.-smoothstep(.1,2.15,age))*step(0.,age);
      slope+=delta/max(.05,r)*front*.145*sin(w*16.);
      foam+=front*(.35+.65*smoothstep(.12,.44,f.x))*(1.-smoothstep(.15,.85,age));
    }
    vec3 N=normalize(vec3(slope.x,1.,slope.y));
    float radius=length(p/vec2(51.8,16.65));
    float beach=smoothstep(-49.,-18.,p.x);
    float depth=(.46+beach*1.38)*(1.-.56*smoothstep(.72,1.,radius));
    vec3 bend=refract(-V,N,.751);
    vec2 bed=p+bend.xz*depth/max(.45,-bend.y);
    float edge=length(bed/vec2(51.8,16.65));
    vec2 tile=bed*3.4;
    float line=grout(tile);
    vec2 caustic=bed*.105+(s+f)*.047;
    float c=texture2D(ripples,caustic+vec2(t*.012,-t*.017)).b;
    float d=texture2D(ripples,caustic.yx*.85+vec2(t*.016,-t*.009)).b;
    float beams=c*.5+d*.4+c*d*1.25;
    vec3 tiles=mix(vec3(.28,.86,.78),vec3(.004,.35,.51),smoothstep(.35,1.85,depth));
    tiles*=1.-line*.32;
    tiles=mix(tiles,vec3(.045,.32,.48),smoothstep(.975,.99,edge));
    vec3 base=tiles*(.73+.44*beams)+vec3(.063,.26,.23)*beams;
    float lamps=pow(max(0.,cos(atan(p.y/16.65,p.x/51.8+.00001)*18.)),6.)*smoothstep(.56,1.,radius);
    base*=mix(vec3(1.),vec3(.84,.66,.58),dusk);
    base=mix(base,base*vec3(.22,.33,.48)+vec3(.14,.66,.87)*lamps,night);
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

export function addShipPool(T,group,resources,pool,progress,blend){
  const geometry=new T.RingGeometry(0,1,128,26).rotateX(-Math.PI/2).scale(pool.rx,1,pool.rz);
  const ripples=rippleMap(T);
  const rings=Array.from({length:5},()=>new T.Vector3(0,0,-10));
  const uniforms={seconds:{value:0},night:{value:0},dusk:{value:0},ripples:{value:ripples},
    rings:{value:rings},mirror:{value:null},mirrorVP:{value:new T.Matrix4()},hasMirror:{value:0}};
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
