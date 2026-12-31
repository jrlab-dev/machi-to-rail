import * as T from './vendor/three.module.js';
const wave={value:0},dark={value:0},dusk={value:0};
const noise=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){return .52*n(p)+.28*n(2.12*p+53.)+.14*n(4.4*p)+.06*n(9.2*p);}
`;
function shade(m,body,uniforms={}){
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uTime:wave,uDark:dark,uDusk:dusk},uniforms);
  s.vertexShader='varying vec3 vPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPos=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vPos;uniform float uTime,uDark,uDusk;\n'+noise+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body);
 };
 m.customProgramCacheKey=()=>body;
}
export function terrainMaterial(){
 const m=new T.MeshLambertMaterial({vertexColors:true});
 shade(m,`
  vec2 p=vPos.xz;
  vec2 rock=p+vPos.y*vec2(.45,.62);
  float tex=fbm(rock*.16)-.46;
  float grain=n(rock*2.3)-.5;
  float field=fbm(p*.031)-.5;
  diffuseColor.rgb*=1.+field*.49+tex*.34+grain*.14;
  float red=smoothstep(.07,.32,diffuseColor.r-diffuseColor.g);
  float strata=sin(vPos.y*1.75+tex*2.)*.07+sin(vPos.y*.63+field)*.16;
  diffuseColor.rgb*=1.+red*strata;
  // Distinct ledges share a bedding plane across the valley, even on steep slopes.
  float canyon=1.-smoothstep(.79,1.04,length((p-vec2(706.,872.))/vec2(249.,192.)));
  if(canyon>0. && vPos.y>2.){
   float h=vPos.y+2.*sin(p.x*.028+p.y*.019)+tex*1.25+grain*.35;
   float band=.5-.5*cos(h*.25+1.2*sin(.11*h)+field*.7);
   vec3 sandstone=mix(vec3(.27,.076,.057),vec3(.65,.21,.096),smoothstep(.07,.68,band));
   sandstone=mix(sandstone,vec3(.84,.47,.245),smoothstep(.73,.98,band)*(.68+.24*field));
   sandstone=mix(sandstone,vec3(.172,.087,.104),1.-smoothstep(8.,31.,h));
   sandstone=mix(sandstone,vec3(.78,.43,.23),smoothstep(75.,107.,h));
   sandstone=mix(sandstone,vec3(.29,.135,.18),.35*(1.-smoothstep(20.,58.,h)));
   float wash=n(vec2((p.x+p.y*.73)*.42,h*.041))-.5;
   float seams=sin(h*3.2+tex*2.)*.1+sin(h*1.4)*.095;
   float fissure=fbm(vec2((p.x+.64*p.y)*.47,h*.023));
   sandstone*=.72+.52*fissure+.22*smoothstep(.28,.39,fissure);
   float shelf=smoothstep(.65,.94,abs(normalize(cross(dFdx(vPos),dFdy(vPos))).y));
   sandstone*=.69+.36*shelf+tex*.51+wash*.35+seams+grain*.16;
   sandstone+=vec3(.018,.023,.052)*smoothstep(60.,370.,distance(cameraPosition,vPos));
   diffuseColor.rgb=mix(diffuseColor.rgb,sandstone,canyon*smoothstep(2.,6.,h));
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.79,.47),1.-smoothstep(.3,3.7,vPos.y+tex*.8));
 `);
 return m;
}
export function waterSurface(root,depth,w,h){
 const bytes=new Uint8Array(w*h);
 for(let i=0;i<depth.length;i++)bytes[i]=Math.min(255,Math.max(0,Math.round(80-depth[i]*6)));
 const tex=new T.DataTexture(bytes,w,h,T.RedFormat);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const m=new T.MeshPhongMaterial({color:0xffffff,shininess:62,specular:0x254156});
 shade(m,`
  vec2 p=vPos.xz;
  float d=texture2D(seabed,p/vec2(1600.,1400.)).r*255.;
  float noise1=fbm(p*.07+uTime*.07);
  float deep=smoothstep(76.,215.,d+noise1*18.);
  vec3 ocean=mix(vec3(.108,.68,.62),vec3(.013,.21,.36),deep);
  float colorado=1.-smoothstep(.77,1.,length((p-vec2(700.,893.))/vec2(249.,198.)));
  ocean=mix(ocean,mix(vec3(.096,.36,.29),vec3(.022,.15,.165),deep),colorado);
  float white=n(p*vec2(.29,1.39)+uTime*.5);
  float ripple=sin(p.y*.51+sin(p.x*.087-uTime)*1.6+noise1*5.+uTime);
  float foam=(1.-smoothstep(80.,102.,d+10.*ripple))*(.29+white*.71);
  float glint=smoothstep(.73,.95,white*.61+.39*ripple);
  diffuseColor.rgb=mix(ocean*(.78+noise1*.42+.045*ripple),vec3(.85,.97,.91),foam)+glint*.52;
  diffuseColor.rgb+=vec3(.51,.14,.02)*uDusk*noise1*smoothstep(.0,.85,ripple);
 `,{seabed:{value:tex}});
 const edit=m.onBeforeCompile;
 m.onBeforeCompile=s=>{edit(s);s.fragmentShader='uniform sampler2D seabed;\n'+s.fragmentShader};
 const water=new T.Mesh(new T.PlaneGeometry(20000,20000),m);
 water.rotation.x=-Math.PI/2;water.position.set(800,0,700);root.add(water);
}
export function atmosphere(scene,sun,renderer){
 const hemi=scene.children.find(x=>x.isHemisphereLight);
 const sky=new T.Mesh(new T.SphereGeometry(6800,40,22),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{clock:wave,night:dark,evening:dusk},
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:noise+`
   uniform float clock,night,evening;varying vec3 dir;
   void main(){
    vec3 v=normalize(dir);float y=clamp(v.y,0.,1.);
    vec3 horizon=mix(vec3(.85,.94,1.),vec3(1.,.49,.21),evening);
    vec3 zenith=mix(vec3(.055,.32,.76),vec3(.17,.18,.45),evening);
    horizon=mix(horizon,vec3(.035,.079,.155),night);
    zenith=mix(zenith,vec3(.001,.006,.032),night);
    vec3 color=mix(horizon,zenith,pow(y,.55));
    vec2 p=v.xz/(y+.053);
    float cloud=smoothstep(.47,.73,fbm(p*2.3+clock*.009))*smoothstep(.01,.16,y);
    color=mix(color,mix(vec3(1.,.98,.92),vec3(.075,.12,.19),night),cloud*.83);
    vec3 s=normalize(vec3(-.64,.42-.32*evening,-.7));
    float sun=max(0.,dot(v,s));
    color+=(pow(sun,58.)*.44+smoothstep(.9993,.9996,sun))*mix(vec3(1.,.86,.65),vec3(.73,.87,1.),night);
    color+=night*step(.9976,hash(floor(v.xy*480.)))*smoothstep(.025,.25,y);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`}));
 sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 const fog=['#c8e3ec','#efaf86','#203452'];
 let phase=0;
 return {
  change(i){
   phase=i;dark.value=+(i===2);dusk.value=+(i===1);
   scene.fog.color.set(fog[i]);sun.color.set(['#fff1d5','#ff9654','#8facff'][i]);sun.intensity=[2.22,2.05,.61][i];
   hemi.color.set(['#e1f4ff','#ffd3bd','#97afff'][i]);hemi.intensity=[1.55,1.09,.65][i];
   sun.position.set(...[[250,880,1060],[0,349,380],[180,900,240]][i]);
   renderer.shadowMap.needsUpdate=true;
  },
  update(cam,t){
   sky.position.copy(cam.position);wave.value=t;
   return phase;
  }
 };
}
