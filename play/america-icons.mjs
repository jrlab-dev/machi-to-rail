import * as T from './vendor/three.module.js';
import {board} from './america-detail.mjs';
const {sin,cos,PI,abs,max,hypot}=Math;

// Use a single box batch for all hotel and office windows. Cell coordinates
// follow each floor's dimensions, including the setbacks at the top.
function facades(root){
 const blocks=[],night={value:0};
 function finish(){
  const mat=new T.MeshLambertMaterial();
  mat.onBeforeCompile=s=>{
   s.uniforms.uNight=night;
   s.vertexShader='varying vec2 grid; varying float key;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 size=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
    grid=uv*floor(vec2(abs(normal.x)>.5?size.z:size.x,size.y)*vec2(1.05,.77)+.5);
    if(abs(normal.y)>.5)grid=vec2(0.);
    key=instanceMatrix[3].x+instanceMatrix[3].z;`);
   s.fragmentShader='uniform float uNight;varying vec2 grid;varying float key;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 d=abs(fract(grid)-.5),aa=min(vec2(.29),fwidth(grid)*.5+.005);
    vec2 pane=1.-smoothstep(vec2(.31,.34)-aa,vec2(.31,.34)+aa,d);
    float h=fract(52.982*fract(dot(floor(grid)+key,vec2(.06711,.005837))));
    vec3 glass=mix(vec3(.045,.103,.17)*(.6+h),mix(vec3(.012,.023,.05),vec3(1.,.63,.24)*h,smoothstep(.55,.59,h)),uNight);
    outgoingLight=mix(outgoingLight+diffuseColor.rgb*uNight*(key<1000.?.56:.09),glass,pane.x*pane.y);
    #include <opaque_fragment>`);
  };
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,blocks.length);
  blocks.forEach(([x,y,z,w,h,d,c],i)=>{
   mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
   mesh.setColorAt(i,new T.Color(c));
  });
  root.add(mesh);
 }
 return {finish,night,wall:(...a)=>blocks.push(a)};
}

export function cityIcons({root,box,part,light,tube,beam,ball},protect){
 const {wall,night,finish}=facades(root);
 const gold='#ffcf73',silver='#dce7ef',stone='#ebd7ba';
 function mast(x,z,y,h){
  for(let i=0;i<4;i++)part(tube,x,y+h*(i+.5)/4,z,1.2-.31*i,h/4+.1,1.2-.31*i,silver);
  light(x,y+h,z,.41,.56,.41,'#ff382c');
  protect(x,z,7,y+h+1);
 }
 function tower(x,z,empire){
  const tiers=empire?[[22,13],[39,11.8],[96,10.2],[112,8.8],[122,7.3],[128,5.8]]:[[26,13],[41,12],[89,10.5],[97,9.8],[103,9]];
  let base=8;
  for(const [top,w] of tiers){
   const h=top-base,y=base+h/2;
   wall(x,y,z,w,h,w,empire?stone:'#cac8bc');
   for(let side of [-1,1])for(let j=-3;j<=3;j++){
    const u=j*w*.153,r=abs(j)===3?.56:.21;
    box(x+u,y,z+side*w/2,r,h,.44,empire?stone:silver);
    box(x+side*w/2,y,z+u,.44,h,r,empire?stone:silver);
   }
   box(x,top-.44,z,w+.6,.54,w+.6,'#928776');
   light(x,top-.08,z,w+.59,.19,w+.59,empire?gold:silver);
   base=top;
  }
  if(empire){
   for(let i=0;i<6;i++){
    let w=5.2-i*.68;
    part(tube,x,129.5+i*3,z,w,3,w,'#ada598');
    light(x,130.6+i*3,z,w,.4,w,i<3?gold:'#fff8e9');
   }
   for(let i=0;i<12;i++)box(x+1.72*cos(i*PI/6),134,z+1.72*sin(i*PI/6),.22,10,.22,silver);
   mast(x,z,146,16);
  }else{
   // Four stepped fans. Dark triangular windows follow each circular rib.
   const pane=new T.ConeGeometry(.5,1,3);
   for(let j=0;j<7;j++){
    const r=4.7-j*.57,y=102+j*3.15;
    box(x,y,z,2*r,5,2*r,'#a3aeb5');
    for(let side=0;side<4;side++){
     const a=side*PI/2;
     const at=(u,v,d)=>[x+u*cos(a)+d*sin(a),y+v,z+d*cos(a)-u*sin(a)];
     for(let k=0;k<=16;k++){
      const q=k*PI/16;
      box(...at(.5*r*cos(q),.5*r*sin(q),r+.04),r,.22*r,.25,k%2?'#edf3f8':'#c8d0d7',a,0,q);
      if(k%2===1)part(pane,...at(.7*r*cos(q),.7*r*sin(q),r+.22),.26*r,.5*r,.2,'#192d43',a,0,q-PI/2);
      light(...at(r*cos(q),r*sin(q),r+.15),.16,.21*r,.16,'#f0fbff',a,0,q);
     }
    }
   }
   mast(x,z,122,18);
  }
 }
 // The Paris resort's lattice tower, on one lot away from the station.
 function paris(x,z){
  const levels=[[8,6],[19,3.5],[23,2.7],[32,1.65],[49,.85],[59,.48]];
  for(let i=1;i<levels.length;i++){
   const [y,w]=levels[i-1],[top,r]=levels[i];
   for(let a=0;a<4;a++){
    const q=a*PI/2;
    function point(t,s){
     const d=w+(r-w)*t;
     return [x+d*(cos(q)+s*sin(q)),y+(top-y)*t,z+d*(sin(q)-s*cos(q))];
    }
    beam(point(0,1),point(1,1),.54,.54,'#ffad52');
    for(let k=0;k<4;k++)for(let s of [-1,1]){
     const p=point(k/4,s),b=point((k+1)/4,-s);
     beam(p,b,.18,.18,'#e6a050');
     light(...p,.33,.37,.33,gold);
    }
   }
   if(i!==3&&i!==5){
    box(x,top,z,r*2+1.6,1.3,r*2+1.6,'#ba6c2d');
    light(x,top+.68,z,r*2+2,.35,r*2+2,gold);
   }
  }
  light(x,59,z,2.3,1.3,2.3,gold);
  mast(x,z,60,6);
 }
 function hotel(x,z,h,b){
  if(x===437&&z===732)return paris(x,z);
  if(z<=732&&x>=471||x===471&&z===766)h*=.46;
  if(x===454&&z===732)h*=.64;
  const style=(b+Math.floor(z/34))%4,neon=[gold,'#f162af','#2be2ff','#ffd584'][style];
  const w=12.6,top=h+8;
  wall(x,8+h/2,z,w,h,11,['#e5a951','#762052','#154e71','#ebbf84'][style]);
  for(let y of [11,top-2,top])light(x,y,z,w+.42,.36,11.36,neon);
  for(let side of [-1,1]){
   for(let u of [-6.27,6.27])light(x+u,8+h/2,z+side*5.5,.29,h,.29,neon);
   if(style===0||style===3){
    for(let u=-5;u<=5;u+=2)box(x+u,8+h/2,z+side*5.5,.26,h,.26,stone);
    for(let i=-5;i<=5;i++)light(x+i,top-1,z+side*5.6,.16,2,.21,gold);
   }else for(let y=14;y<top-3;y+=4)light(x,y,z+side*5.54,w,.19,.14,neon);
  }
  for(let u of [-6.9,6.9])for(let v=-6;v<=6;v+=3)light(x+u,8.18,z+v,.32,.19,1.7,gold);
  if(style===0){
   wall(x,top+1,z,5,3,5,'#edb564');
   part(tube,x,top+3,z,4,2,4,stone);
   part(ball,x,top+4,z,4.2,2.9,4.2,'#ffbd45');
   for(let i=0;i<12;i++)light(x+2*cos(i*PI/6),top+3,z+2*sin(i*PI/6),.34,1.9,.32,gold);
  }else box(x,top+.49,z,10,.94,9,'#413645');
  if(b%5===0&&h>9){
   board(root,['PALACE','SHOW','OASIS','STAR'][style],x,top-4,z+5.92,11,3.1,0,'#251231',neon);
   for(let i=-6;i<=6;i++)light(x+i*.86,top-5.7,z+5.97,.35,.33,.2,gold);
  }
  protect(x,z,7,top+6);
 }
 function lot(id,x,z,h,b){
  if(id===8)hotel(x,z,h,b);
  else if(x===1307&&z===695||x===1375&&z===610)tower(x,z,x===1307);
  else if(b%3===0||x===1392&&z===644){
   if(x===1392&&z===644)h=55;
   wall(x,8+h/2,z,11,h,11,['#297698','#749caa','#47596a','#866e5e','#a6c1bf'][b%5]);
   for(let y=12;y<h+6;y+=b%2?5:11)box(x,y,z,11.12,.22,11.12,'#7f939e');
   box(x,9+h,z,7,2,6,'#526678');
   for(let s of [-1,1])for(let u of [-1,1])box(x+5.48*s,8+h/2,z+5.48*u,.42,h,.42,silver);
   light(x,h+8,z,11.2,.13,11.2,'#ceeaff');
   protect(x,z,7,h+11);
  }else return false;
  return true;
 }
 const clock={value:0};
 const dome=new T.Mesh(new T.SphereGeometry(21,64,40),new T.ShaderMaterial({
  uniforms:{clock,night},vertexShader:`
   varying vec3 p,n;
   void main(){p=normal;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float clock,night;
   varying vec3 p,n;
   void main(){
    float t=clock*.23,u=p.y+.24*sin(p.x*4.+t)+.15*sin(p.z*6.-t);
    float wave=.5+.5*sin(u*8.+t*2.);
    float rim=pow(1.-abs(normalize(n).z),2.);
    vec3 c=mix(vec3(.014,.03,.2),vec3(.008,.58,1.),pow(wave,3.));
    c+=vec3(.59,.05,.45)*pow(1.-wave,6.)*(.5+.5*sin(t));
    c+=vec3(.33,.7,.95)*(rim+pow(wave,28.)*.5);
    vec3 cell=floor(normalize(p)*82.);
    c+=step(.998,fract(sin(dot(cell,vec3(34.,17.,52.)))*4375.))*.95;
    gl_FragColor=vec4(c*(.63+.37*night),1.);
    #include <colorspace_fragment>
   }`
 }));
 dome.name='スフィア';dome.position.set(509,26,663);root.add(dome);
 part(tube,509,7,663,40,13,40,'#222439');
 for(let i=0;i<64;i++){
  const a=i*PI/32;
  light(509+20*cos(a),13,663+20*sin(a),.28,.49,2.05,'#67e6ff',-a);
 }
 protect(509,663,22,48);
 hollywood({root,box,part,light,beam,ball,protect});
 return {lot,finish,update(time,phase){clock.value=time;night.value=[0,.58,1][phase]}};
}

function hollywood({root,box,part,light,beam,ball,protect}){
 const hill=new T.PlaneGeometry(112,42,56,28).rotateX(-PI/2);
 const pos=hill.attributes.position,colors=[];
 function elevation(x,z){
  const edge=max(0,1-(x/56)**8),ridge=max(0,1-(z/21)**2);
  return 2+edge*ridge*(31+x*.12+12*Math.exp(-((z+1)**2)/51)+1.7*sin(x*.21+z*.29)+1.1*cos(x*.54-z*.39)+.8*sin(x*1.6+z));
 }
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=elevation(x,z);
  pos.setY(i,y);protect(x+241,z+691,2,y+2);
  const c=new T.Color(y<7?'#85934d':sin(x*.35+z*.46)+cos(z*.94-x*.12)>.38?'#b49962':'#898044');
  c.multiplyScalar(.86+.14*cos(i*23)).toArray(colors,i*3);
  if(y>7&&sin(i*618+x*.6)+.68*cos(x*.49+z*.61)+.32*sin(z*1.26)>-.09&&abs(z-10)>2.5){
   const w=1.2+3.25*sin(i*77)**2;
   part(ball,x+241+.9*cos(i*49),y-.44,z+691+.38*sin(i*87),w,w*.72,w*1.38,sin(i*43)>.2?'#46572b':'#636f35');
  }
 }
 hill.setAttribute('color',new T.Float32BufferAttribute(colors,3));hill.computeVertexNormals();
 const ridge=new T.Mesh(hill,new T.MeshLambertMaterial({vertexColors:true}));ridge.position.set(241,0,691);root.add(ridge);
 const ring=[1,0,5,0,6,1,6,8,5,9,1,9,0,8,0,1,1,0];
 const strokes={H:[[0,0,0,9],[6,0,6,9],[0,4.5,6,4.5]],O:[ring],L:[[0,9,0,0,6,0]],Y:[[0,9,3,4,6,9],[3,4,3,0]],W:[[0,9,1,0,3,5.4,5,0,6,9]],D:[[0,0,0,9,4,9,6,7,6,2,4,0,0,0]]};
 for(let [i,ch] of [...'HOLLYWOOD'].entries()){
  const x=(i-4)*8.65,z=10+.45*cos(i*1.75),y=30+x*.10+.74*sin(i*1.9);
  for(let u of ch==='L'?[-2.8]:ch==='Y'?[0]:[-2.4,2.4]){
   const a=241+x+u;
   box(a,y-5,690.5+z,.23,23,.22,'#777369');
   beam([a,y+5,690.5+z],[a,y-9,686+z],.18,.18,'#6e645c');
  }
  for(let line of strokes[ch])for(let j=2;j<line.length;j+=2){
   let dx=line[j]-line[j-2],dy=line[j+1]-line[j-1];
   box(238+x+line[j]-dx/2,y+line[j+1]-dy/2,691+z,hypot(dx,dy)+1.15,ch==='W'?1.48:1.9,.5,'#fffdf4',0,0,Math.atan2(dy,dx));
  }
  protect(241+x,691+z,5,y+11);
 }
 const y=elevation(28,-2);
 for(let s of [-1,1])beam([269+s*1.6,y-3,689],[269,y+16,689],.31,.31,'#715343');
 for(let i=0;i<8;i++)box(269,y+i*2,689,3.3-.36*i,.23,.31,'#dcd8ce');
 box(269,y+17,689,.26,7,.26,'#cac8bd');light(269,y+21,689,.5,.48,.5,'#ff3926');
 protect(269,689,3,y+22);
}
