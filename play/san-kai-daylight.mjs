import * as T from 'three';

// Keyframes use the same linear-light interpolation for scenery and sky.
const palette={
 night: ['#536d89','#c6dcff','#adbfd7','#697b90',.94,1.09,.97,100],
 dawn:  ['#9eb1c4','#ffd9ae','#b6c4dc','#65737a',1.05,.91,.98,85],
 morning:['#f2dbbc','#ffdfaf','#dce4ee','#929486',2.05,1.27,1.03,145],
 day:   ['#d8e8f0','#fff4dc','#d7ecff','#8a927d',2.6,1.5,1.05,240],
 sunset:['#eac4a3','#ffb469','#c6c6de','#8a927d',2.3,1.05,1.05,75],
 dusk:  ['#706e88','#d29d99','#aaa6c6','#505766',.88,.77,.93,60]
};
const stops=[[0,'night'],[4,'night'],[5.4,'dawn'],[6.35,'morning'],[8,'day'],[15.5,'day'],[17.65,'sunset'],[18.85,'dusk'],[20.15,'night'],[24,'night']];
const colors=Object.fromEntries(Object.entries(palette).map(([key,row])=>[key,row.slice(0,4).map(hex=>new T.Color(hex))]));
export function tripDaylight(hour){
 const h=(hour%24+24)%24;
 let i=1;while(h>stops[i][0])i++;
 const [start,a]=stops[i-1],[end,b]=stops[i],x=(h-start)/(end-start);
 return {a,b,t:x*x*(3-2*x),period:h<4||h>=20?'夜':h<6?'夜明け':h<8?'朝':h<16?'昼':h<18.5?'夕方':'薄暮'};
}
export function createTripSky(scene,day,sunset,night){
 const slots={day:0,sunset:1,night:2,dawn:3,morning:4,dusk:5};
 const uniforms={day:{value:day},sunset:{value:sunset},night:{value:night},a:{value:0},b:{value:0},t:{value:0}};
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms,
  vertexShader:`varying vec3 dir; void main(){dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`uniform sampler2D day,sunset,night;uniform int a,b;uniform float t;varying vec3 dir;
 vec3 sky(int k,vec2 uv,vec3 d){
  if(k==0)return texture2D(day,uv).rgb;
  if(k==1)return texture2D(sunset,uv).rgb;
  if(k==2){
   float horizon=1.-smoothstep(0.,.72,d.y);
   vec3 blue=texture2D(night,uv).rgb+mix(vec3(.009,.018,.039),vec3(.064,.10,.145),horizon);
   float alignment=dot(d,normalize(vec3(.24,.19,-.95)));
   float disc=smoothstep(.99991,.99995,alignment);
   float halo=smoothstep(.984,1.,alignment);
   return blue+vec3(.11,.15,.20)*halo*halo+vec3(.95,.98,.90)*disc;
  }
  float up=smoothstep(.50,.80,uv.y);
  if(k==3)return mix(vec3(.342,.440,.552),vec3(.052,.122,.263),up);
  if(k==4)return mix(vec3(.888,.708,.503),texture2D(day,uv).rgb*.78,up);
  return mix(vec3(.162,.156,.246),vec3(.036,.061,.133),up);
 }
 void main(){vec3 d=normalize(dir);vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
 gl_FragColor=vec4(mix(sky(a,uv,d),sky(b,uv,d),t),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(new T.SphereGeometry(1,24,12),material);
 mesh.frustumCulled=false;mesh.renderOrder=-10000;scene.add(mesh);
 let lastHour,last;
 return {at(hour){
  if(hour!==lastHour){lastHour=hour;last=tripDaylight(hour);}
  return last;
 },update({a,b,t},sun,ambient,renderer){
  const from=palette[a],to=palette[b],lerp=i=>from[i]+(to[i]-from[i])*t;
  uniforms.a.value=slots[a];uniforms.b.value=slots[b];uniforms.t.value=t;
  scene.fog.color.lerpColors(colors[a][0],colors[b][0],t);sun.color.lerpColors(colors[a][1],colors[b][1],t);
  ambient.color.lerpColors(colors[a][2],colors[b][2],t);ambient.groundColor.lerpColors(colors[a][3],colors[b][3],t);
  sun.intensity=lerp(4);ambient.intensity=lerp(5);renderer.toneMappingExposure=lerp(6);const moon=(a==='night'?1-t:0)+(b==='night'?t:0);
  sun.position.set(-140+460*moon,lerp(7),110-725*moon);
 },mesh,dispose(){mesh.removeFromParent();mesh.geometry.dispose();material.dispose();}};
}
