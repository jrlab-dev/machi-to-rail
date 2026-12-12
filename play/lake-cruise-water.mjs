import * as T from 'three';
import {seaHarbour,smooth} from './lake-cruise-route.mjs?v=cruise-water-4';

// Horizontal water plane. A component's derivative gives the slope used for reflection.
const waves=`
uniform float seconds,surge,power,wet;
uniform vec2 port,centre,forward;
varying vec3 point;
varying float sounding;
vec3 swell(vec2 p, vec2 k, float speed, float height){
  float a=dot(p,k)-speed*seconds;
  return height*vec3(sin(a),cos(a)*k);
}
vec2 hullFrame(vec2 p){
  vec2 d=p-centre;
  return vec2(dot(d,vec2(forward.y,-forward.x)),dot(d,forward));
}
float bowDistance(vec2 h){
  float aft=max(0.,12.2-h.y);
  return abs(h.x)-.51*min(aft,5.)-.126*aft;
}
vec3 field(vec2 p){
  vec2 q=p;
  #ifdef TANK
    q=port-p;
    vec3 w=swell(q,vec2(.36,.57),1.94,.046)+swell(q,vec2(-.61,.34),2.16,.038)
          +swell(q,vec2(.12,-1.18),3.23,.022);
    w.yz*=-1.;
  #else
    vec3 w=swell(q,vec2(.19,.12),1.46,.215)+swell(q,vec2(-.09,.31),1.79,.119)
          +swell(q,vec2(.47,-.21),2.25,.065)+swell(q,vec2(-.64,-.41),2.73,.037);
    #ifdef LAKE
      w*=.67;
    #else
      w*=mix(.24,1.,smoothstep(80.,200.,distance(p,port)));
    #endif
  #endif
  #ifndef LAKE
    float z=port.y-p.y-16.8;
    float phase=abs(z)*1.9-seconds*4.4;
    float crest=surge*.095*exp(-abs(z)*.105)*(1.-smoothstep(9.,14.,abs(port.x-p.x)));
    w.x+=crest*sin(phase);
    w.z-=sign(z)*crest*1.9*cos(phase);
  #endif
  vec2 h=hullFrame(p);
  float b=bowDistance(h);
  w.x+=power*.16*exp(-b*b*1.4)*smoothstep(-15.,5.,h.y)*(1.-smoothstep(11.,13.,h.y));
  return w;
}
`;
const vertexShader=waves+`
#ifdef LAKE
attribute float depth;
#endif
void main(){
  vec3 world=(modelMatrix*vec4(position,1.)).xyz;
  sounding=20.;
  #ifdef LAKE
    sounding=depth;
    world.y+=.048*sin(world.x*.095+world.z*.06-seconds*1.1)*smoothstep(.2,2.,depth);
  #else
    world.y+=field(world.xz).x;
  #endif
  point=world;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fragmentShader=waves+`
uniform vec3 sky,deep,lightColor;
uniform float brightness,reflected,drain;
uniform sampler2D mirror;
uniform mat4 mirrorVP;
float grain(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec4 a=fract(vec4(0.,.1031,.11369,.21679)+dot(mod(i,257.),vec2(.1031,.11369)));
  a=fract(a*(a+33.33)*(a+7.1));
  return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
}
void main(){
  vec2 p=point.xz;
  vec2 dock=port-p;
  vec3 eye=cameraPosition-point;
  float range=length(eye);
  eye/=max(.01,range);
  vec2 h=hullFrame(p);
  float closeUp=1.-smoothstep(40.,270.,range);
  vec3 w=field(p);
  vec2 slope=w.yz;
  float t=seconds;
  vec2 q=p+vec2(.59*sin(p.y*.91+t),.78*cos(p.x*.62-t*1.12));
  vec2 micro=swell(q,vec2(1.57,.84),3.9,.032).yz+swell(q,vec2(-.81,2.25),4.8,.021).yz
            +swell(q,vec2(3.75,-2.4),6.2,.009).yz;
  slope+=micro*closeUp;
  slope*=1.-.8*smoothstep(180.,950.,range);
  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 ray=reflect(-eye,N);
  float grazing=pow(1.-max(0.,dot(eye,N)),4.);
  vec3 reflection=sky*(1.-.43*max(0.,ray.y));
  #ifdef LAKE
    float ridge=.18+.07*sin(ray.x*9.+ray.z*5.)+.04*sin(ray.z*21.);
    reflection=mix(vec3(.065,.148,.102)*brightness,reflection,smoothstep(ridge-.06,ridge+.035,ray.y));
  #endif
  if(reflected>.0){
    vec4 projected=mirrorVP*vec4(point.x,point.y-w.x,point.z,1.);
    vec2 uv=.5+.5*projected.xy/projected.w+slope*vec2(.086,.155);
    vec2 edge=min(uv,1.-uv);
    reflection=mix(reflection,texture2D(mirror,clamp(uv,.001,.999)).rgb,reflected*smoothstep(0.,.05,min(edge.x,edge.y)));
  }
  float haze=.61*smoothstep(450.,4800.,range);
  float angle=.095+.65*grazing*(1.-.47*smoothstep(95.,1050.,range));
  vec3 body=mix(vec3(.042,.39,.365)*brightness,deep,smoothstep(.3,12.,sounding));
  float froth=0.;
  #ifdef TANK
    float wall=min(10.28-abs(dock.x),15.94-abs(dock.y));
    body=vec3(.014,.265,.287)*brightness*(.56+.44*smoothstep(0.,2.,wall));
    angle=.29+.54*grazing;
    froth+=.48*exp(-max(0.,wall)*2.45)*(.65+.35*sin(t*3.+p.x*2.+p.y));
  #endif
  #ifdef SEA
    float wall=abs(abs(dock.x)-12.88);
    float quay=smoothstep(13.,20.,dock.y)*(1.-smoothstep(120.,128.,dock.y));
    body*=1.-.55*exp(-wall*.36)*quay;
    froth+=quay*.64*exp(-wall*1.7);
  #endif
  #ifndef LAKE
    float gap=abs(dock.y-16.8)+.65*sin(dock.x*.85+t)+.39*sin(dock.x*2.6-.7*t);
    float jets=surge*exp(-abs(gap)*.145)*(1.-smoothstep(9.,12.,abs(dock.x)));
    froth+=jets*(.39+.33*sin(gap*1.9-t*4.4+.65*sin(p.x*2.3))+.4*exp(-abs(gap)));
  #else
    froth+=.55*(1.-smoothstep(.1,.85,sounding))*(.7+.3*sin(t*2.+p.x+p.y));
  #endif
  float hull=length(vec2(h.x*.273,(h.y-.2)*.092));
  body*=1.-.71*wet*(1.-smoothstep(.82,1.43,hull));
  vec3 color=mix(body*(1.+.82*w.x+.54*slope.y),reflection,angle);
  vec3 sun=normalize(vec3(-.56,.42,.71));
  float spec=max(0.,dot(ray,sun));
  color+=lightColor*(.21*pow(spec,35.)+2.25*pow(spec,310.))*(1.-haze);
  if(closeUp>.0){
    float b=bowDistance(h);
    float run=power*smoothstep(-15.,-4.,h.y)*(1.-smoothstep(11.8,12.95,h.y));
    float noise=grain(q*2.8+vec2(0.,t*1.8));
    float broken=b+(noise-.5)*.72;
    froth+=run*(exp(-broken*broken*1.72)+.34*exp(-pow(abs(broken-1.18)*2.,2.)));
    froth+=.71*power*exp(-abs(h.y+10.2)*.63)*(1.-smoothstep(2.6,3.8,abs(h.x)));
    froth+=.34*wet*exp(-abs(hull-1.)*16.);
    if(drain>0.){
      vec2 gap=abs(h)-vec2(3.35,12.4);
      float edge=length(max(gap,0.))+min(max(gap.x,gap.y),0.)-3.-1.9*(1.-drain)+1.35*(noise-.5)+.42*sin(h.x+h.y*.91+t*2.);
      float ripple=fract(edge*.32-t*.58);
      froth+=drain*((.44+noise)*exp(-abs(edge)*1.24)+.55*smoothstep(.65,1.,ripple)*exp(-abs(edge)*.21));
    }
    float lace=grain(q*8.7+micro*5.-t);
    float bubbles=smoothstep(.15,.82,froth*(.34+.87*noise+.51*lace));
    color=mix(color,vec3(.79,.96,.99)*brightness,bubbles*closeUp*.93);
  }
  gl_FragColor=vec4(mix(color,sky,haze),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Keep dense vertices around the vessel and stretch the outer rings to the horizon.
function oceanGrid(){
  const g=new T.PlaneGeometry(2,2,144,144).rotateX(-Math.PI/2),a=g.attributes.position;
  const span=n=>Math.sign(n)*(Math.abs(n)*45+180*n**6+17000*n**32);
  for(let i=0;i<a.count;i++)a.setXYZ(i,span(a.getX(i)),0,span(a.getZ(i)));
  return g;
}
export function cruiseWater(root){
  const lake=root.getObjectByName('lake-water'),original=lake?.material;
  const u={},materials=[];
  for(const [key,value] of Object.entries({seconds:0,surge:0,power:0,wet:1,brightness:1,
    port:new T.Vector2(seaHarbour.x,seaHarbour.z),centre:new T.Vector2(),forward:new T.Vector2(),
    sky:new T.Color(),deep:new T.Color(),lightColor:new T.Color(),drain:0,reflected:0,mirror:null,mirrorVP:new T.Matrix4()}))u[key]={value};
  function surface(type){
    const m=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:u,defines:{[type]:1},side:T.DoubleSide});
    materials.push(m);return m;
  }
  if(lake)lake.material=surface('LAKE');
  let ocean,tank,target,mirrorCamera,plane;
  function attach(scene,platform){
    ocean=new T.Mesh(oceanGrid(),surface('SEA'));scene.add(ocean);
    tank=new T.Mesh(new T.PlaneGeometry(20.7,32,50,76).rotateX(-Math.PI/2),surface('TANK'));
    platform.add(tank);
    target=new T.WebGLRenderTarget(448,256,{depthBuffer:true});
    mirrorCamera=new T.PerspectiveCamera();
    plane=new T.Plane();u.mirror.value=target.texture;
  }
  // Render only the harbour and lift into a small mirror. Clip everything below the surface.
  const dir=new T.Vector3(),clip=new T.Vector4(),corner=new T.Vector4();
  function reflect(renderer,camera,scene,height){
    if(!renderer||camera.position.y<=height+.2)return;
    const m=mirrorCamera;
    m.position.copy(camera.position);m.position.y=2*height-camera.position.y;
    camera.getWorldDirection(dir);dir.y*=-1;
    m.up.set(0,1,0).applyQuaternion(camera.quaternion);m.up.y*=-1;
    m.lookAt(dir.add(m.position));m.updateMatrixWorld();
    m.projectionMatrix.copy(camera.projectionMatrix);
    plane.setComponents(0,1,0,-height+.045).applyMatrix4(m.matrixWorldInverse);
    clip.set(...plane.normal.toArray(),plane.constant);
    const a=m.projectionMatrix.elements;
    corner.set((Math.sign(clip.x)+a[8])/a[0],(Math.sign(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
    clip.multiplyScalar(2/clip.dot(corner));
    a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w;
    m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    u.mirrorVP.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse);
    const prev=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,visible=tank.visible;
    tank.visible=ocean.visible=false;renderer.shadowMap.autoUpdate=false;
    try{
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,m);
      u.reflected.value=1;
    }finally{
      renderer.setRenderTarget(prev);renderer.shadowMap.autoUpdate=auto;
      ocean.visible=true;tank.visible=visible;
    }
  }
  function update(seconds,light,boat,yaw,power,wet,scene,camera,renderer,phase,p,recovery){
    const night=light==='night',dusk=light==='sunset';
    u.seconds.value=seconds;u.power.value=power;u.wet.value=wet;
    u.centre.value.set(boat.x,boat.z);u.forward.value.set(Math.sin(yaw),Math.cos(yaw));
    u.brightness.value=night?.21:dusk?.74:1;
    u.sky.value.set(night?'#253c58':dusk?'#efb082':'#c7e3ef');
    u.deep.value.set(night?'#10304b':dusk?'#245875':scene?'#075574':'#096787');
    u.lightColor.value.set(night?'#627b99':dusk?'#ffae66':'#ffefce');
    u.reflected.value=0;
    u.drain.value=recovery?(1-recovery.float)*(1-smooth(boat.y/10)):0;
    if(!scene)return;
    const inLift=phase==='raising'||phase==='lowering';
    tank.visible=inLift&&boat.y>.24;
    ocean.position.set(boat.x,0,boat.z);
    const gate=phase==='seaGate'||phase==='seaGateHome';
    u.surge.value=gate?Math.sin(Math.PI*p)**.7:phase==='harbour'?(1-smooth(p*5))*.18:0;
    const range=u.centre.value.distanceTo(u.port.value);
    if(recovery&&boat.y<13){
      reflect(renderer,camera,scene,0);
      u.reflected.value*=1-smooth((boat.y-6)/7);
    }else if(inLift||gate||((phase==='harbour'||phase==='harbourHome')&&range<200)){
      reflect(renderer,camera,scene,tank.visible?boat.y:0);
      u.reflected.value*=1-smooth((range-145)/55);
    }
  }
  return {attach,update,dispose(){
    if(lake)lake.material=original;
    for(const m of materials)m.dispose();
    for(const mesh of [ocean,tank])if(mesh){mesh.removeFromParent();mesh.geometry.dispose();}
    target?.dispose();
  }};
}
