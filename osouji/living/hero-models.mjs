import {T,kit} from './room.mjs'
const pi=Math.PI,ink='#17181d',steel='#d5d9e0',gold='#ffbe1c',cream='#fff0d8'
const v=(x,y,z=0)=>new T.Vector3(x,y,z),up=v(0,1,0),zero=v(0,0,0)
const mid=(a,b,t)=>a.clone().lerp(b,t)
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const ramp=x=>{x=clamp(x);return x*x*(3-2*x)}
const back=x=>{x=clamp(x)-1;return 1+2.7*x*x*x+1.7*x*x}
const bell=(x,w)=>Math.exp(-x*x/w/w)
const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),clamp(t))

// Painted studio reflections: r is the mirrored view ray, so highlights stay put as the figure turns.
const studio=`
 vec3 nv=normalize(normal);
 vec3 rv=vec3(2.*nv.z*nv.xy,2.*nv.z*nv.z-1.);
 float win=smoothstep(-.78,-.66,rv.x)*(1.-smoothstep(-.14,-.02,rv.x))*smoothstep(.34,.44,rv.y)*(1.-smoothstep(.80,.90,rv.y));
 float slit=smoothstep(.62,.70,rv.x)*(1.-smoothstep(.80,.88,rv.x))*smoothstep(-.42,-.2,rv.y)*(1.-smoothstep(.3,.5,rv.y));
 float rim=pow(1.-clamp(nv.z,0.,1.),3.);
`
function finish(name,options,code){
 const m=new T.MeshStandardMaterial({vertexColors:true,...options})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',studio+code+'\n#include <opaque_fragment>')}
 m.customProgramCacheKey=()=>'hero-'+name
 return m
}
const mats={
 paint:finish('paint',{roughness:.2,metalness:.3},`
  outgoingLight*=mix(.58,1.14,smoothstep(-.6,.35,rv.y));
  outgoingLight+=diffuseColor.rgb*(.22*smoothstep(.05,.5,rv.y)+.5*rim)+vec3(.74)*win+vec3(.2)*slit;`),
 chrome:finish('chrome',{roughness:.24,metalness:.72},`
  float g=rv.y+.22*rv.x;
  float s=mix(.52,.13,smoothstep(-.95,-.16,g));
  s=mix(s,1.02,smoothstep(-.1,.13,g));
  s=mix(s,.46,smoothstep(.34,.96,g));
  outgoingLight=mix(outgoingLight,diffuseColor.rgb*s,.7)+vec3(.5)*win+vec3(.18)*slit;`),
 rubber:finish('rubber',{roughness:.5,metalness:.05},`
  outgoingLight+=vec3(.1)*win+vec3(.05)*rim+vec3(.03)*slit;`),
 soft:finish('soft',{roughness:.66,metalness:0},`
  outgoingLight=mix(outgoingLight,diffuseColor.rgb,.34)+diffuseColor.rgb*vec3(.26,.1,.05)*rim;`),
 hair:finish('hair',{roughness:.72,metalness:0},`
  float sheen=smoothstep(.1,.45,rv.y)*(1.-smoothstep(.5,.9,rv.y));
  outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.2,.55);
  outgoingLight+=vec3(.09,.047,.05)*sheen+vec3(.045,.022,.022)*win+diffuseColor.rgb*.6*rim;`),
 glass:finish('glass',{roughness:.08,metalness:0,transparent:true,depthWrite:false,opacity:.2},`
  outgoingLight=mix(outgoingLight,vec3(.94,.97,1.),.6);
  diffuseColor.a=clamp(.05+.34*win+.2*slit+.35*rim,0.,.6);`),
 flat:new T.MeshBasicMaterial({vertexColors:true})
}

// One mesh per finish and moving part.
function bag(){
 const kits={}
 return {
  k:name=>kits[name]??=kit(),
  into(g){for(const name in kits)g.add(new T.Mesh(kits[name].finish(),mats[name]));return g}
 }
}
function solid(p,x,n){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(x)
 if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals()
 return g
}
// Seamless closed skin; an open one stops at its last row.
function wrap(at,n,m,open){
 const p=[...at(0,0)],x=[],rows=open?n:n-1,id=(i,j)=>1+(i-1)*m+j%m
 for(let i=1;i<=rows;i++)for(let j=0;j<m;j++)p.push(...at(i/n,j/m*2*pi))
 for(let j=0;j<m;j++)x.push(0,id(1,j+1),id(1,j))
 for(let i=1;i<rows;i++)for(let j=0;j<m;j++){
  const a=id(i,j),b=id(i,j+1),c=id(i+1,j),d=id(i+1,j+1)
  x.push(a,b,c,b,d,c)
 }
 if(!open){
  const q=p.length/3;p.push(...at(1,0))
  for(let j=0;j<m;j++)x.push(q,id(rows,j),id(rows,j+1))
 }
 return solid(p,x)
}
// Superellipsoid with a width and depth profile. surf() gives its front so details can hug it.
function form(rx,ry,rz,{w=()=>1,d=()=>1,p=1,q=1,lo=1}={}){
 const pow=(a,b)=>Math.sign(a)*Math.abs(a)**b
 const at=(t,a)=>{
  const y=pow(Math.cos(t*pi),q),r=Math.abs(Math.sin(t*pi))**q
  return [rx*w(y)*r*pow(Math.cos(a),p),ry*y*(y<0?lo:1),rz*d(y)*r*pow(Math.sin(a),p)]
 }
 const surf=(x,y)=>{
  const h=clamp(y/ry,-1,1),r=(1-Math.abs(h)**(2/q))**(q/2)
  const s=Math.min(1,Math.abs(x)/Math.max(1e-4,rx*w(h)*r))
  return rz*d(h)*r*(1-s**(2/p))**(p/2)
 }
 return {at,surf,geo:(m=24,n=16)=>wrap(at,n,m)}
}
function shell(rx,ry,rz,limit,m=36,n=14){
 return wrap((t,a)=>{
  const o=t*limit(Math.sin(a)),s=t===1?.88:1
  return [rx*s*Math.sin(o)*Math.cos(a),ry*s*Math.cos(o),rz*s*Math.sin(o)*Math.sin(a)]
 },n,m,true)
}
// Skin with its own vertex colours and, for the hamster, short fur along the surface.
function skin(f,colour,m,n,count=0,len=0,skip=()=>false){
 const g=f.geo(m,n),p=[...g.attributes.position.array],q=[...g.attributes.normal.array],x=[...g.index.array],c=[]
 for(let i=0;i<p.length;i+=3)c.push(...colour(p[i],p[i+1],p[i+2]).toArray())
 for(let i=0;i<count;i++){
  const t=Math.acos(1-2*(i+.5)/count)/pi,a=i*2.39996
  if(t<.02||t>.96)continue
  const o=v(...f.at(t,a))
  if(skip(o.x,o.y,o.z))continue
  const e=v(...f.at(t,a+.02)).sub(o).normalize(),s=v(...f.at(t+.01,a)).sub(o)
  const u=e.clone().cross(s).normalize(),b=u.clone().cross(e),k=p.length/3,l=len*(.7+.6*(i*.618%1))
  const tip=o.clone().addScaledVector(u,l*.62).addScaledVector(b,l*.4)
  tip.y-=l*.5
  for(let j=0;j<3;j++)p.push(...o.clone().addScaledVector(e,Math.cos(j*2*pi/3)*l*.24).addScaledVector(b,Math.sin(j*2*pi/3)*l*.24).addScaledVector(u,-l*.05).toArray())
  p.push(...tip.toArray())
  const h=colour(o.x,o.y,o.z).multiplyScalar(.95+.1*(i*.414%1)).toArray()
  for(let j=0;j<4;j++){q.push(u.x,u.y,u.z);c.push(...h)}
  x.push(k,k+1,k+3,k+1,k+2,k+3,k+2,k,k+3)
 }
 g.dispose()
 const s=solid(p,x,q)
 s.setAttribute('color',new T.Float32BufferAttribute(c,3))
 return new T.Mesh(s,mats.soft)
}
function hug(f,x,y,lift){
 const z=f.surf(x,y),e=.004
 const n=v((f.surf(x-e,y)-f.surf(x+e,y))/2/e,(f.surf(x,y-e)-f.surf(x,y+e))/2/e,1)
 n.x=clamp(n.x,-3,3);n.y=clamp(n.y,-3,3)
 return [v(x,y,z).addScaledVector(n.normalize(),lift),n]
}
// Flat artwork wrapped over a form.
function decal(k,color,f,pts,lift,o=zero,dome=0,rings=5){
 let area=0,cx=0,cy=0
 pts.forEach(([x,y],i)=>{const [a,b]=pts[(i+1)%pts.length];area+=x*b-a*y;cx+=x/pts.length;cy+=y/pts.length})
 if(area<0)pts=[...pts].reverse()
 const p=[],q=[],x=[],m=pts.length
 const put=(a,b,r)=>{const [s,n]=hug(f,a,b,lift+dome*(1-r*r));p.push(s.x,s.y,s.z);q.push(n.x,n.y,n.z)}
 put(cx,cy,0)
 for(let i=1;i<=rings;i++)for(const [a,b] of pts)put(cx+(a-cx)*i/rings,cy+(b-cy)*i/rings,i/rings)
 for(let j=0;j<m;j++)x.push(0,1+j,1+(j+1)%m)
 for(let i=0;i<rings-1;i++)for(let j=0;j<m;j++){
  const a=1+i*m+j,b=1+i*m+(j+1)%m
  x.push(a,a+m,b,b,a+m,b+m)
 }
 k.add(solid(p,x,q),color,o.x,o.y,o.z)
}
function stroke(k,color,f,pts,w,lift,o=zero,even=false,n=14){
 const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p))),p=[],q=[],x=[]
 for(let i=0;i<=n;i++){
  const s=curve.getPoint(i/n),t=curve.getTangent(i/n),h=w*(even?1:.12+.88*Math.max(0,Math.sin(pi*i/n))**.7)
  for(const a of [1,-1]){
   const [r,u]=hug(f,s.x-t.y*h*a,s.y+t.x*h*a,lift)
   p.push(r.x,r.y,r.z);q.push(u.x,u.y,u.z)
  }
  if(i<n)x.push(2*i+1,2*i+3,2*i,2*i+3,2*i+2,2*i)
 }
 k.add(solid(p,x,q),color,o.x,o.y,o.z)
}
const oval=(x,y,a,b=a,turn=0,n=22)=>Array.from({length:n},(_,i)=>{
 const s=Math.cos(i/n*2*pi)*a,t=Math.sin(i/n*2*pi)*b
 return [x+s*Math.cos(turn)-t*Math.sin(turn),y+s*Math.sin(turn)+t*Math.cos(turn)]
})
// Counter-clockwise outline between an upper and a lower curve.
const between=(w,top,low,x=0,n=44)=>Array.from({length:n},(_,i)=>{
 const t=i/n*2*pi,d=w*Math.cos(t)
 return [x+d,Math.sin(t)>=0?top(d):low(d)]
})
// Like decal, but every vertex has its own colour, so tones blend. Collected into one mesh.
function shade(o,f,pts,lift,colour,rings=8){
 const m=pts.length,k=o.p.length/3
 const cx=pts.reduce((n,p)=>n+p[0],0)/m,cy=pts.reduce((n,p)=>n+p[1],0)/m
 const put=(x,y)=>{o.p.push(...hug(f,x,y,lift)[0].toArray());o.c.push(...colour(x,y).toArray())}
 put(cx,cy)
 for(let i=1;i<=rings;i++)for(const [x,y] of pts)put(cx+(x-cx)*i/rings,cy+(y-cy)*i/rings)
 for(let j=0;j<m;j++)o.x.push(k,k+1+j,k+1+(j+1)%m)
 for(let i=0;i<rings-1;i++)for(let j=0;j<m;j++){
  const a=k+1+i*m+j,b=k+1+i*m+(j+1)%m
  o.x.push(a,a+m,b,b,a+m,b+m)
 }
}
const loop=(pts,n=30)=>new T.CatmullRomCurve3(pts.map(p=>v(...p)),true).getPoints(n).slice(0,-1).map(p=>[p.x,p.y])
// Polygon with rounded corners, subdivided along its edges.
function panel(pts,r){
 const out=[]
 pts.forEach((c,i)=>{
  const o=v(...c),a=v(...pts.at(i-1)).sub(o),b=v(...pts[(i+1)%pts.length]).sub(o),l=b.length()
  a.normalize();b.normalize()
  for(let j=0;j<=4;j++){
   const t=j/4,p=o.clone().addScaledVector(a,r*(1-t)**2).addScaledVector(b,r*t*t)
   out.push([p.x,p.y])
  }
  for(let j=1;j<6;j++){const p=o.clone().addScaledVector(b,r+(l-2*r)*j/6);out.push([p.x,p.y])}
 })
 return out
}
const grow=(pts,s)=>{
 const x=pts.reduce((n,p)=>n+p[0],0)/pts.length,y=pts.reduce((n,p)=>n+p[1],0)/pts.length
 return pts.map(p=>[x+(p[0]-x)*s,y+(p[1]-y)*s])
}
const over=(f,pts,lift)=>pts.map(p=>hug(f,p[0],p[1],lift)[0])
const wire=(k,color,pts,r,closed=false,n=pts.length*2,m=7)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),n,r,m,closed),color,0,0,0)
// Tapered, flattened tuft: hair, brows of metal, horns.
function lock(k,color,pts,w,h,n=9,m=8,sharp=.75){
 const curve=new T.CatmullRomCurve3(pts),p=[],x=[]
 for(let i=0;i<=n;i++){
  const s=i/n,o=curve.getPoint(s),t=curve.getTangent(s)
  const r=s<.3?.7+s:Math.max(.02,Math.cos((s-.3)/.7*pi/2)**sharp)
  const e=o.clone().normalize().multiplyScalar(1.5).add(v(0,0,.5))
  e.addScaledVector(t,-e.dot(t)).normalize()
  const b=t.clone().cross(e)
  for(let j=0;j<m;j++){
   const a=j/m*2*pi
   p.push(...o.clone().addScaledVector(b,Math.cos(a)*w*r).addScaledVector(e,Math.sin(a)*h*r).toArray())
   if(i<n){
    const c=i*m+j,d=i*m+(j+1)%m
    x.push(c,c+m,d,d,c+m,d+m)
   }
  }
 }
 k.add(solid(p,x),color,0,0,0)
}
// Faceted convex plate; faces are turned outward from the centre.
function hull(k,color,pts,faces,o=zero){
 const c=pts.reduce((a,p)=>a.add(v(...p)),v(0,0,0)).divideScalar(pts.length),p=[]
 for(const f of faces){
  const [a,b,d]=f.map(i=>v(...pts[i])),n=b.clone().sub(a).cross(d.clone().sub(a))
  for(const q of n.dot(a.clone().sub(c))<0?[a,d,b]:[a,b,d])p.push(q.x,q.y,q.z)
 }
 k.add(solid(p,p.slice(0,p.length/3).map((_,i)=>i)),color,o.x,o.y,o.z)
}
// Lathe between two points. profile=[radius,distance 0..1].
function turn(k,color,a,b,profile,m=22){
 const d=b.clone().sub(a),l=d.length()
 const g=new T.LatheGeometry(profile.map(([r,s])=>new T.Vector2(r,s*l)),m)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())).translate(a.x,a.y,a.z)
 k.add(g,color,0,0,0)
}
const cuff=(a,b,e=.08)=>[[0,0],[a*.8,0],[a*.96,e*.35],[a,e],[b,1-e],[b*.96,1-e*.35],[b*.8,1],[0,1]]
const band=(k,color,a,b,s,t,r)=>turn(k,color,mid(a,b,s),mid(a,b,t),cuff(r,r,.25))
const hoop=(k,color,r,h,x,y,z,flat=1,tilt=0)=>k.add(new T.TorusGeometry(r,h,8,40),color,x,y,z,pi/2+tilt,0,0,v(1,flat,1))
function hose(k,pts,r,n){
 const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p))),g=new T.TubeGeometry(curve,n*4,r,9,false)
 const p=g.attributes.position,q=g.attributes.normal,l=curve.getLength(),a=v(0,0),b=v(0,0)
 for(let i=0;i<=n*4;i++){
  const t=curve.getTangentAt(i/n/4),s=i*pi/2
  for(let j=0;j<10;j++){
   const c=i*10+j
   a.fromBufferAttribute(p,c);b.fromBufferAttribute(q,c)
   a.addScaledVector(b,r*.17*Math.cos(s));p.setXYZ(c,a.x,a.y,a.z)
   b.addScaledVector(t,Math.sin(s)*Math.min(1.1,r*.17*2*pi*n/l)).normalize();q.setXYZ(c,b.x,b.y,b.z)
  }
 }
 k.add(g,'#24262d',0,0,0)
}

// Joints measured from the illustration. arms: shoulder, elbow, wrist, hand. legs: hip, knee, ankle, foot x.
const cast=[
 {c:'#0b3df0',d:'#0726a0',light:'#d9f0ff',head:[.30,2.64,.06],tilt:-.22,x:.24,chest:1.68,belt:[1.29,.47,.40,.135],
  arm:.145,fist:.43,leg:.185,foot:[.38,.46],lift:[1.2,.6],
  arms:[[[-.28,1.88,.02],[-.33,2.2,.2],[-.57,2.6,.32],[-.72,2.86,.36]],[[.77,1.88,.02],[.9,1.46,.1],[1.05,1.66,.32],[1.14,1.84,.36]]],
  legs:[[[-.03,1.06,0],[-.34,.8,.08],[-.63,.45,.02],-.72],[[.48,1.05,0],[.71,.77,.08],[.83,.43,.02],.88]],
  wheels:[[-.5,1.17,.14,.27],[.82,1.15,.1,.22]],
  hose:[[-.1,1.9,-.42],[-.5,2.06,-.36],[-.93,1.93,-.3],[-1.08,1.54,-.26],[-.93,1.2,-.2],[-.55,1.1,-.12]]},
 {c:'#ea0c1c',d:'#8c0511',light:'#ffe3da',head:[.22,2.71,.06],tilt:.01,x:.22,chest:1.7,belt:[1.27,.49,.41,.135],
  arm:.158,fist:.46,leg:.195,foot:[.42,.48],lift:[1.2,.7],
  arms:[[[-.3,2.0,.02],[-.64,2.32,.2],[-.95,2.72,.32],[-1.05,2.94,.36]],[[.74,1.98,.02],[.85,1.58,.1],[1.09,1.84,.3],[1.19,2.1,.34]]],
  legs:[[[-.1,1.02,0],[-.49,.82,.08],[-.86,.47,.02],-.97],[[.47,1.02,0],[.62,.8,.08],[.75,.45,.02],.80]],
  wheels:[[-.62,1.3,.16,.3],[.81,1.22,.1,.25]],
  hose:[[-.1,1.95,-.42],[-.6,2.2,-.36],[-1.1,2.06,-.3],[-1.29,1.62,-.26],[-1.12,1.24,-.2],[-.7,1.18,-.12]]},
 {c:'#22242b',d:'#0d0e12',metal:'#a9abb3',light:'#ff3a1c',head:[.12,2.95,.1],tilt:0,x:.21,chest:2.06,belt:[1.48,.66,.52,.2],
  arm:.235,fist:.74,leg:.255,foot:[.53,.6],lift:[-.55,-.55],
  arms:[[[-.66,2.42,0],[-1.32,2.16,.05],[-1.33,1.94,.42],[-1.12,1.84,.72]],[[1.08,2.42,0],[1.54,2.14,.05],[1.55,1.94,.4],[1.44,1.83,.7]]],
  legs:[[[-.17,1.16,0],[-.55,.92,.1],[-.84,.5,.02],-.9],[[.6,1.16,0],[.86,.93,.1],[1,.5,.02],1.02]],
  wheels:[[-.76,1.14,.1,.3],[1.2,1.14,.1,.29]],
  hose:[[-.3,2.6,-.4],[-.8,2.98,-.42],[-1.32,2.95,-.36],[-1.5,2.5,-.3],[-1.2,2.06,-.24]]},
 {c:'#f7f4f7',d:'#c3c2cb',light:'#ffd35a',head:[.16,3.12,.02],tilt:.07,x:.1,chest:2.08,belt:[1.66,.29,.26,.125],
  arm:.112,fist:.43,leg:.155,foot:[.36,.44],lift:[0,1],
  arms:[[[-.3,2.32,.02],[-.56,2.02,.16],[-.72,2.26,.38],[-.79,2.42,.44]],[[.54,2.32,.02],[.86,2.02,.12],[1.13,2.34,.28],[1.2,2.6,.32]]],
  legs:[[[-.09,1.42,0],[-.22,.96,.08],[-.34,.5,.02],-.38],[[.31,1.42,0],[.53,.96,.08],[.74,.5,.02],.86]],
  wheels:[[-.33,1.52,.06,.22],[.6,1.52,.06,.22]],
  hose:[[.2,2.42,-.3],[.55,2.52,-.32],[.92,2.3,-.3],[1.02,1.86,-.28],[.86,1.52,-.24],[.5,1.46,-.16]]},
 {c:'#ffb800',d:'#c07700',light:'#fff3a0',head:[.02,2.62,0],tilt:-.05,x:.0,chest:1.84,belt:[1.25,.78,.64,.2],
  arm:.2,fist:.6,leg:.21,foot:[.46,.5],lift:[1,.9],
  arms:[[[-.86,2.12,.02],[-1.28,2.27,.12],[-1.46,2.7,.22],[-1.44,3.02,.26]],[[.86,2.1,.02],[1.2,2.02,.12],[1.36,2.32,.24],[1.43,2.62,.28]]],
  legs:[[[-.5,.98,0],[-.8,.72,.1],[-1.0,.43,.02],-1.05],[[.44,.98,0],[.69,.7,.1],[.8,.43,.02],.86]],
  wheels:[[-.98,1.2,.2,.33],[.97,1.2,.16,.31]],
  hose:[[-.5,2.0,-.5],[-1.0,2.0,-.42],[-1.44,1.82,-.34],[-1.55,1.45,-.28],[-1.36,1.12,-.2],[-1,1.08,-.1]]},
 {c:'#ff7a0a',d:'#b94503',light:'#fff0b0',head:[.13,2.7,.02],tilt:.05,x:.2,chest:1.62,belt:[1.13,.77,.62,.22],
  arm:.215,fist:.4,leg:.26,foot:[.44,.5],lift:[-.45,.8],fur:true,
  arms:[[[-.62,1.94,.1],[-.93,1.62,.34],[-.7,1.68,.72],[-.52,1.76,.86]],[[1,1.92,.05],[1.24,1.76,.2],[1.34,2.04,.32],[1.39,2.26,.36]]],
  legs:[[[-.3,.86,0],[-.56,.62,.08],[-.68,.42,.04],-.72],[[.68,.86,0],[.84,.62,.08],[.9,.42,.04],.93]],
  wheels:[[-.76,1.06,.24,.36],[1.14,1.06,.18,.33]],
  hose:[[-.3,2.1,-.55],[-.9,2.66,-.5],[-1.42,2.5,-.42],[-1.62,2.03,-.34],[-1.46,1.6,-.24],[-.95,1.44,-.1]]}
]

// A group whose resting place and folded place are kept for absolute posing.
function joint(hero,parent,at,to=zero,scale=1,twist=[0,0,0],span=[0,1],rest=[0,0,0]){
 const g=new T.Group(),o={g,at,to,scale,twist,span,rest,move:[0,0,0]}
 g.position.copy(at);parent.add(g);hero.folds.push(o)
 return o
}
function wheel(hero,p,a){
 const r=p[3],w=r*.62,at=v(p[0],p[1],p[2]),b=bag()
 const axis=v(a*.8,-.03,.6).normalize(),s=axis.clone().multiplyScalar(-w/2),e=axis.clone().multiplyScalar(w/2)
 turn(b.k('rubber'),'#26282f',s,e,[[0,0],[r*.84,0],[r*.97,.12],[r,.3],[r,.68],[r*.96,.88],[r*.86,1],[r*.72,1],[r*.67,.86],[0,.84]],32)
 turn(b.k('chrome'),'#8f949d',s,e,[[r*.69,.86],[r*.67,1],[r*.6,1.03],[r*.54,.98],[r*.52,.84]],30)
 turn(b.k('rubber'),'#33363f',s,e,[[r*.53,.86],[r*.4,.98],[r*.26,1.05],[0,1.07]],26)
 turn(b.k('chrome'),hero.metal,s,e,[[r*.19,1],[r*.19,1.13],[r*.13,1.18],[0,1.18]],16)
 const part=joint(hero,hero.rig,at,v((hero.x-p[0])*.45,.35,-.1),.62,[0,a*-.9,0],[.15,.75])
 b.into(part.g)
 return {part,r,a}
}
function power(b,hero,y,z,r){
 const s=v(0,y,z),e=v(0,y,z+.1)
 turn(b.k('chrome'),hero.metal,s,e,[[r*.92,0],[r*1.02,.25],[r,.75],[r*.9,1],[r*.78,1],[r*.73,.7]],32)
 turn(b.k('paint'),['#2f6cff','#e90b16','#d30d0d','#a88a3e','#f0a000','#f28a00'][hero.id],s,e,[[r*.75,.7],[r*.55,.92],[0,1]],28)
 const k=b.k('flat'),f=z+.112
 k.ring(hero.light,r*.4,r*.065,0,y-r*.03,f,0,0,pi/2+.5,2*pi-1)
 k.box(hero.light,r*.13,r*.42,.018,0,y+r*.33,f,.006)
}
function fist(hero,color,s,a,name){
 const b=bag(),k=b.k(name)
 k.add(form(.43*s,.4*s,.34*s,{p:.8,q:.8}).geo(14,10),name==='paint'?hero.d:color,0,0,0)
 for(let n=0;n<4;n++){
  const x=(n-1.5)*.222*s,y=[-.02,.03,.03,-.03][a>0?n:3-n]*s
  k.box(color,.226*s,.34*s,.56*s,x,.29*s+y,.05*s,.1*s)
  k.box(color,.222*s,.4*s,.25*s,x,.1*s+y,.36*s,.1*s,-.1)
 }
 k.box(color,.54*s,.22*s,.24*s,-a*.1*s,-.17*s,.42*s,.105*s,0,a*.2,-a*.3)
 k.box(color,.25*s,.4*s,.4*s,-a*.38*s,-.12*s,.2*s,.11*s)
 if(name==='paint'&&hero.id!==3)k.box(color,.72*s,.42*s,.16*s,0,.02*s,-.3*s,.07*s)
 return b
}
function arm(hero,j){
 const {c,d,metal,x,fur}=hero,a=j?1:-1,r=hero.arm
 const [s,e,w,h]=hero.arms[j].map(p=>v(...p)),raised=h.y>s.y+.3
 const E=e.clone().sub(s),W=w.clone().sub(e),H=h.clone().sub(e)
 const shoulder=joint(hero,hero.rig,s,v((x-s.x)*.62,-.2,0),.5,[raised?2.1:-.5,-a*.5,0],[.1,.8])
 const elbow=joint(hero,shoulder.g,E,E.clone().multiplyScalar(-.45),.8,[0,0,raised?0:a*.8],[.05,.6])
 const u=bag(),f=bag()
 turn(u.k('rubber'),ink,zero,E,cuff(r*.66,r*.66))
 u.k('rubber').ball(ink,E.x,E.y,E.z,r*.8)
 if(fur)turn(u.k('soft'),cream,zero,E,cuff(r*1.02,r*1.0,.24))
 else{
  turn(u.k('chrome'),metal,mid(zero,E,.34),mid(zero,E,.9),cuff(r*.86,r*.8,.12))
  band(u.k('rubber'),ink,zero,E,.56,.62,r*.89)
 }
 const cap=form(r*1.5,r*1.4,r*1.5,{p:.9,q:.9}),o=mid(zero,E,.06)
 u.k('paint').add(cap.geo(24,16),c,o.x,o.y,o.z)
 stroke(u.k('chrome'),metal,cap,[[-r*1.1,-r*.42],[0,-r*.72],[r*1.1,-r*.42]],r*.13,r*.05,o,true)
 if(hero.id===3)u.k('rubber').ball('#4a4e59',o.x-a*r*.9,o.y+r*.1,o.z,r*1.05)
 if(hero.id===2){
  // Vented blocks over the shoulders.
  const k=u.k('paint'),q=u.k('chrome'),t=-a*.34,y=.13,z=.3
  k.box(c,.62,.5,.6,a*.02,y,.02,.09,0,a*.12,t)
  k.box(d,.68,.11,.64,-a*.1,y+.25,.02,.05,0,a*.12,t)
  q.box(metal,.46,.38,.07,a*.05,y+.0,z+.05,.05,0,a*.12,t)
  k.box(d,.34,.26,.05,a*.055,y+.0,z+.085,.03,0,a*.12,t)
  for(let n=-1;n<=1;n++)q.box('#6d7079',.31,.03,.05,a*.055-Math.sin(t)*n*.085,y+Math.cos(t)*n*.085,z+.105,.012,.35,a*.12,t)
 }
 u.into(shoulder.g)
 const big=hero.id===2?1.32:hero.id===3?1.12:1.22
 if(fur)turn(f.k('soft'),cream,mid(zero,W,-.1),W,cuff(r,r*.86,.25))
 else turn(f.k('rubber'),ink,zero,H,cuff(r*.7,r*.7))
 turn(f.k('paint'),c,mid(zero,W,fur?.42:.12),mid(zero,W,1.04),
  [[0,0],[r*.8,0],[r*1.02,.05],[r*1.08,.14],[r*big,.66],[r*big*1.02,.7],[r*(big+.13),.75],[r*(big+.15),.92],[r*(big+.04),1],[r*.7,.98],[0,.9]],26)
 band(f.k('chrome'),metal,zero,W,fur?.4:.1,fur?.5:.22,r*1.1)
 band(f.k('chrome'),metal,zero,W,.98,1.09,r*(big+(hero.id===2?.16:-.05)))
 if(hero.id===2)band(f.k('chrome'),metal,zero,W,.5,.62,r*1.36)
 f.into(elbow.g)
 const hand=new T.Group()
 hand.position.copy(H)
 hand.rotation.set(raised?0:-.12,a*(hero.id===2?-.2:-.28),j||hero.id>1?-a*.1:.42)
 fist(hero,fur?'#ff9d98':c,hero.fist,a,fur?'soft':'paint').into(hand);elbow.g.add(hand)
 if(hero.id<2&&!j)nozzle(hero,elbow.g,H,hero.id?v(-1.17,3.36,.46).sub(e):v(-.98,3.38,.46).sub(e))
 return {shoulder,elbow,hand}
}
function nozzle(hero,parent,hand,at){
 const {c,d,metal,id}=hero,w=id?1.2:1.34,h=id?.52:.44,tilt=id?.29:.2,b=bag()
 const o=hero.nozzle=joint(hero,parent,at,v(.35,-.75,0),.45,[0,1.2,.6],[0,.55],[.06,.1,tilt])
 const k=b.k('paint')
 k.box(c,w,h,.28,0,0,-.06,.12,0,0,0,5)
 k.box(d,w*.8,h*.7,.2,0,0,-.16,.09)
 const edge=(s,t,z)=>panel([[s/2,t/2],[-s/2,t/2],[-s/2,-t/2],[s/2,-t/2]],Math.min(.12,t*.4)).map(p=>v(p[0],p[1],z))
 wire(k,c,edge(w-.1,h-.1,.08),.075,true,88,9)
 wire(b.k('chrome'),metal,edge(w-.24,h-.23,.115),.014,true,88,5)
 b.k('rubber').box('#0c0d11',w-.2,h-.2,.03,0,0,.075,.012)
 if(id){
  for(const y of [-.085,.085])b.k('rubber').box('#353841',w-.28,.035,.07,0,y,.11,.012)
  for(let n=-4;n<=4;n++)b.k('rubber').box('#2b2d35',.028,h-.24,.06,n*.105,0,.1,.01)
 }else{
  const l=w/2-.15
  turn(b.k('rubber'),'#6b6f7a',v(-l,0,.08),v(l,0,.08),cuff(.085,.085,.04),16)
  for(let n=0;n<4;n++)wire(b.k('soft'),n%2?'#d9dce2':'#d2503f',
   Array.from({length:19},(_,i)=>v(-l+.04+i/18*(2*l-.08),Math.sin(i*.62+n*pi/2)*.088,.08+Math.cos(i*.62+n*pi/2)*.088)),.014,false,40,5)
 }
 // The throat meets the glove whatever the head's tilt.
 const e=hand.clone().sub(at).applyAxisAngle(v(0,0,1),-tilt),s=v(e.x*.35,-h*.36,-.06)
 turn(k,c,s,mid(s,e,.62),[[0,0],[.21,0],[.2,.12],[.125,.55],[.12,.9],[.1,1],[0,1]])
 turn(b.k('chrome'),metal,mid(s,e,.5),mid(s,e,.72),cuff(.135,.135,.2))
 turn(b.k('rubber'),ink,mid(s,e,.6),e,cuff(.105,.105))
 b.into(o.g)
}
function leg(hero,j){
 const {c,d,metal,fur,id}=hero,a=j?1:-1,r=hero.leg,[h,k,n]=hero.legs[j].slice(0,3).map(p=>v(...p))
 const K=k.clone().sub(h),N=n.clone().sub(h),fx=hero.legs[j][3]-h.x,[fw,fl]=hero.foot,b=bag()
 const o=joint(hero,hero.rig,h,v((hero.x-h.x)*.5,.42,0),.42,[-.5,a*.5,0],[0,.62])
 const dark=b.k('rubber'),paint=b.k('paint'),shine=b.k('chrome')
 turn(dark,ink,zero,K,cuff(r*.7,r*.7));turn(dark,ink,K,N,cuff(r*.75,r*.8))
 dark.ball(ink,0,0,0,r*.98);dark.ball(ink,K.x,K.y,K.z,r*.8)
 if(fur)turn(b.k('soft'),cream,mid(zero,K,-.45),mid(zero,N,.8),cuff(r*1.35,r*1.12,.25))
 else{
  turn(paint,c,mid(zero,K,-.12),mid(zero,K,.6),cuff(r*1.12,r*1.04,.16))
  band(paint,d,zero,K,.5,.66,r*1.09)
  turn(shine,metal,mid(zero,K,.66),mid(K,N,.4),cuff(r*.88,r*.92,.12))
  const cap=form(r*.74,r*.86,r*.5,{p:.85,q:.85})
  shine.add(cap.geo(18,12),metal,K.x,K.y+.01,K.z+r*.62,-.2,0,-a*.35)
  dark.ball('#3c3f48',K.x+a*r*.5,K.y,K.z+r*.88,r*.13,r*.13,r*.08)
 }
 const top=mid(K,N,fur?.1:.32),low=v(N.x,N.y-.06,N.z)
 turn(paint,c,top,low,[[0,0],[r*1.0,0],[r*1.17,.05],[r*1.2,.16],[r*1.12,.22],[r*1.32,.8],[r*1.42,.88],[r*1.42,.97],[r*1.3,1],[0,1]],28)
 band(id===2?paint:shine,id===2?d:metal,top,low,.62,.78,r*1.36)
 if(id===2)band(paint,d,top,low,.3,.45,r*1.3)
 const y=.1-h.y,z=.13,yaw=a*(id===2?.2:.26)
 hoop(dark,ink,r*1.28,.035,N.x,N.y-.07,N.z+.02)
 if(id===2){
  // Bevelled steel toes instead of round ones.
  const g=form(fw,.36,fl,{p:.62,q:.72,lo:.12,w:t=>1-.2*clamp(t),d:t=>1-.24*clamp(t)})
  paint.add(form(fw*.8,.42,fl*.72,{p:.7,q:.7,lo:.1}).geo(24,16),c,N.x*.4+fx*.6,y,-.02,0,yaw,0)
  shine.add(g.geo(32,18),"#595968",fx,y-.01,z+.08,0,yaw,0)
 }else{
  const toe=form(fw,.35,fl,{p:.92,q:.92,lo:.14}),at=v(fx,y,z)
  paint.add(toe.geo(30,18),c,at.x,at.y,at.z,0,yaw,0)
  // Instep plate and its bright seam.
  paint.add(form(fw*.78,.4,fl*.62,{p:.9,q:.8,lo:.1}).geo(24,14),c,mid(N,at,.45).x,y,-.03,0,yaw,0)
  shine.add(new T.TorusGeometry(fw*.97,.026,7,26,pi),metal,fx+Math.sin(yaw)*.16,y,z+.16,-.3,yaw,0,v(1,.4/fw/.97,1))
 }
 shine.add(form(fw*1.07,.07,fl*1.06,{p:.88,q:.45}).geo(32,10),metal,fx,.085-h.y,z+(id===2?.08:0),0,yaw,0)
 dark.add(form(fw*1.03,.035,fl*1.02,{p:.88,q:.45}).geo(28,8),ink,fx,.035-h.y,z+(id===2?.08:0),0,yaw,0)
 if(id!==2)for(const q of [-1,1])dark.ball('#33363f',N.x+q*r*1.05,N.y+.05,N.z+r*.86,.02,.02,.014)
 b.into(o.g)
 return o
}
// Dust tank: layered frame, backing, crumbs, whirl and a domed pane.
function tank(b,hero,f,y,wide,low,h){
 const {c,d,metal,id}=hero
 const edge=panel([[wide/2,y+h/2],[-wide/2,y+h/2],[-low/2,y-h/2],[low/2,y-h/2]],.075)
 wire(b.k('paint'),d,over(f,grow(edge,1.13),.004),.036,true,edge.length*2,7)
 wire(b.k('chrome'),metal,over(f,edge,.022),.034,true,edge.length*2,8)
 decal(b.k('soft'),'#24272e',f,edge,.012)
 decal(b.k('soft'),'#484d57',f,grow(edge,.72).map(p=>[p[0],p[1]+h*.1]),.016)
 let seed=17+id*31
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 for(let n=0;n<42;n++){
  const s=rnd()*2-1,t=rnd()**1.5,x=s*low*(.43-.12*t),q=y-h/2+.055+t*h*.34*(1-.55*Math.abs(s))
  const p=hug(f,x,q,.03+rnd()*.022)[0],r=.017+rnd()*.017
  b.k('paint').box([gold,'#ffd969','#d68a10','#fff0ae'][n%4],r*2.1,r*1.5,r*1.4,p.x,p.y,p.z,r*.6,rnd()*3,rnd()*3,rnd()*3,2)
 }
 if(id===1)for(let n=0;n<5;n++)
  wire(b.k('flat'),n%2?'#ffffff':'#dfe5ec',over(f,oval(.012*Math.sin(n*2),y+.2-n*.075,wide*(.35-n*.05),.03,.1,18),.05),.0085,true,40,5)
 decal(b.k('glass'),'#ffffff',f,grow(edge,.98),.05,zero,.035)
 const u=t=>wide/2+(low-wide)/2*t
 for(const a of [-1,1])stroke(b.k('flat'),a<0?'#ffffff':'#e3e9f0',f,[[a*(u(.12)-.055),y+h*.36],[a*(u(.4)-.055),y+h*.1],[a*(u(.62)-.055),y-h*.12]],a<0?.017:.009,.062)
 stroke(b.k('flat'),'#f6f9fc',f,[[-wide*.36,y+h*.415],[0,y+h*.425],[wide*.2,y+h*.415]],.011,.062)
}
function turbine(hero,body,b,y,z,r){
 const {c,metal,id}=hero,s=v(0,y,z-.1),e=v(0,y,z+.12),boss=id===2
 turn(b.k('paint'),hero.d,v(0,y,z-.42),v(0,y,z-.03),[[0,0],[r*.9,0],[r*1.06,.3],[r*1.08,1]],44)
 turn(b.k('chrome'),metal,s,e,[[r*1.02,0],[r*1.03,.6],[r*1.01,.82],[r*.95,.98],[r*.9,1],[r*.85,.92],[r*.83,.3]],48)
 turn(b.k('rubber'),ink,s,e,[[r*1.1,0],[r*1.1,.42],[r*1.02,.56]],44)
 if(boss)turn(b.k('flat'),'#8e0606',s,e,[[r*.85,.42],[0,.42]],36)
 else turn(b.k('chrome'),'#a87d22',s,e,[[r*.85,.42],[0,.42]],36)
 for(let n=0;n<10;n++)b.k('rubber').ball('#3b3e47',Math.cos(n*pi/5)*r*.95,y+Math.sin(n*pi/5)*r*.95,z+.118,.017,.017,.01)
 const fan=new T.Group(),q=bag(),k=q.k('paint'),m=boss?12:11
 for(let n=0;n<m;n++){
  const p=[],x=[]
  for(let i=0;i<=7;i++)for(let l=0;l<=3;l++){
   const t=i/7,g=n/m*2*pi+t*t*.75+l/3*(.5-.06*t),o=r*(.17+.65*t)
   p.push(Math.cos(g)*o,Math.sin(g)*o,.02+l/3*.075*(.4+t*.6)+.02*Math.sin(l/3*pi))
   if(i<7&&l<3){const w=i*4+l;x.push(w,w+4,w+1,w+1,w+4,w+5)}
  }
  k.add(solid(p,x),boss?'#ff1713':c,0,0,0)
 }
 turn(k,boss?'#e90d0d':gold,v(0,0,0),v(0,0,.15),[[r*.24,0],[r*.24,.55],[r*.18,.85],[r*.08,1],[0,1.02]],26)
 fan.position.set(0,y,z);q.into(fan);body.add(fan)
 if(!boss){
  const g=new T.SphereGeometry(1,36,8,0,2*pi,0,pi/2)
  b.k('glass').add(g,'#ffffff',0,y,z+.1,pi/2,0,0,v(r*.85,.1,r*.85))
  const flat={surf:(x,t)=>.1*Math.sqrt(Math.max(0,1-(x*x+t*t)/r/r/.73))}
  stroke(b.k('flat'),'#fffdf0',flat,[[-r*.68,r*.1],[-r*.55,r*.42],[-r*.24,r*.66]],.018,.01,v(0,y,z+.1))
 }
 return fan
}
function torso(hero){
 const {id,c,d,metal,x,chest}=hero,b=bag()
 const body=joint(hero,hero.rig,v(x,chest),v(0,.06,0),.84,[0,0,0],[.3,1])
 const k=b.k('paint'),s=b.k('chrome'),dark=id===5?null:b.k('rubber')
 if(id<2){
  const f=form(.53,.47,.42,{p:.84,q:.8,w:t=>1.02+.09*t,d:t=>1+.05*t})
  k.add(f.geo(40,26),c,0,0,0)
  k.box(d,.82,.72,.32,0,.02,-.38,.13);k.box(c,.62,.56,.2,0,.06,-.52,.1)
  tank(b,hero,f,0,id?.75:.69,id?.5:.46,id?.6:.56)
  hoop(s,metal,.31,.05,0,.44,.03,.92,.1);hoop(k,c,.36,.05,0,.385,.03,.95,.1)
  turn(dark,ink,v(0,.3,0),v(0,.6,0),cuff(.24,.22))
  for(const a of [-1,1]){
   // Raised breast plates and the bright line that runs under them.
   k.add(form(.17,.16,.12,{p:.8,q:.8}).geo(18,12),c,a*.41,.24,.2,-.25,a*.6,a*.3)
   wire(s,metal,over(f,[[a*.47,.12],[a*.43,-.06],[a*.36,-.22],[a*.33,-.36]],.012),.017,false,16)
   stroke(k,d,f,[[a*.5,.02],[a*.465,-.14],[a*.41,-.28]],.03,.006)
  }
 }else if(id===2){
  const f=form(.74,.68,.52,{p:.8,q:.82,w:t=>1+.16*t})
  k.add(f.geo(44,28),c,0,0,0)
  k.box(d,1.2,.95,.4,0,.1,-.5,.16)
  hero.fan=turbine(hero,body.g,b,.05,.5,.55)
  hoop(s,metal,.5,.045,-.08,.6,.06,.9,.14);hoop(k,d,.56,.075,-.08,.52,.05,.9,.14)
  turn(dark,ink,v(-.09,.4,0),v(-.09,.8,0),cuff(.4,.36))
  for(const a of [-1,1]){
   lock(s,metal,[v(a*.05,.5,.56),v(a*.34,.56,.5),v(a*.68,.7,.24)],.055,.035)
   wire(s,metal,over(f,[[a*.68,.24],[a*.66,-.08],[a*.52,-.4]],.012),.02,false,18)
   for(let n=0;n<3;n++)stroke(k,d,f,[[a*(.6-n*.05),-.22-n*.09],[a*(.44-n*.05),-.34-n*.07]],.022,.008)
   // Exhaust stacks, glowing through their slots.
   const p=v(a>0?.62:-.95,.72,-.3),q=v(a>0?.72:-1.15,1.52,-.24),w=.185
   turn(dark,ink,v(a*.39,.26,-.27),p,cuff(.17,.17))
   turn(k,c,p,q,[[0,0],[w,0],[w*1.03,.03],[w,.8],[w*.8,.8]],26)
   turn(s,metal,mid(p,q,.76),q,[[w*1.02,0],[w*1.17,.08],[w*1.17,.9],[w*1.08,1],[w*.9,1],[w*.86,.3]],28)
   turn(s,metal,mid(p,q,.02),mid(p,q,.14),cuff(w*1.12,w*1.12,.2),26)
   turn(b.k('flat'),'#ff3414',mid(p,q,.9),mid(p,q,.92),[[w*.88,0],[0,1]],22)
   const lean=-Math.atan2(q.x-p.x,q.y-p.y)
   for(let n=0;n<4;n++){
    const o=mid(p,q,.27+n*.125)
    k.box(d,.225,.07,.05,o.x+.02,o.y,o.z+w*.93,.02,0,0,lean)
    b.k('flat').box(n%2?'#ff4a22':'#ff2d12',.18,.038,.05,o.x+.02,o.y,o.z+w*.96,.014,0,0,lean)
   }
  }
 }else if(id===3){
  const f=form(.4,.44,.31,{p:.84,q:.8,w:t=>1+.24*t})
  k.add(f.geo(36,24),c,0,0,0)
  s.box('#80858f',.52,.5,.28,0,.06,-.3,.12)
  tank(b,hero,f,.0,.56,.3,.62)
  turn(dark,'#4a4e59',v(0,.3,0),v(.04,.66,0),cuff(.17,.12));hoop(s,metal,.2,.035,0,.42,0,.95)
  hoop(s,metal,.125,.022,.03,.54,0)
  for(const a of [-1,1]){
   k.add(form(.12,.21,.1,{p:.8,q:.8}).geo(16,12),c,a*.4,.16,.12,0,a*.5,-a*.24)
   wire(s,'#8b909a',over(f,[[a*.4,.2],[a*.33,-.05],[a*.23,-.33]],.01),.014,false,16)
  }
 }else if(id===4){
  const f=form(1,.8,.76,{p:.94,q:.92})
  k.add(f.geo(52,32),c,0,0,0)
  hero.fan=turbine(hero,body.g,b,.05,.74,.6)
  hoop(s,metal,.745,.05,0,.62,.0,.86);hoop(k,d,.8,.04,0,.55,0,.86)
  k.box(c,1.05,.8,.35,0,.05,-.66,.16)
  for(const a of [-1,1]){
   wire(k,d,over(f,[[a*.62,.5],[a*.79,.24],[a*.82,-.08],[a*.7,-.42]],.0),.014,false,20)
   dark.ball('#8d5c08',a*.68,.42,f.surf(.68,.42),.03,.03,.02)
  }
  hose(b.k('rubber'),[[.25,.9,-.68],[.08,1.6,-.62],[.4,1.84,-.5],[.78,1.5,-.42],[.94,.9,-.42],[.74,.3,-.5]],.105,34)
 }else{
  const f=form(.84,.64,.7,{p:.9,q:.86,w:t=>1-.05*t})
  k.add(f.geo(48,30),c,0,0,0)
  k.box(d,1,.8,.36,0,.04,-.62,.16)
  tank(b,hero,f,-.04,.98,.7,.7)
  hoop(s,metal,.66,.045,-.03,.47,.03,.85,.08);hoop(k,c,.72,.055,-.03,.41,.03,.86,.08)
  for(const a of [-1,1]){
   wire(k,d,over(f,[[a*.62,.38],[a*.7,.1],[a*.62,-.3]],.0),.018,false,18)
   wire(s,metal,over(f,[[a*.69,.34],[a*.765,.08],[a*.7,-.28]],.004),.014,false,18)
  }
 }
 b.into(body.g)
 return body
}
function waist(hero){
 const {id,c,d,metal,x,fur}=hero,[y,w,z,r]=hero.belt,b=bag()
 const o=joint(hero,hero.rig,v(x,y),v(0,.35,0),.72,[0,.6,0],[.1,.8])
 const ring=[[w-.05,-.1],[w+.01,-.09],[w+.035,-.05],[w+.04,.05],[w+.01,.09],[w-.05,.1]].map(p=>new T.Vector2(...p))
 b.k('chrome').add(new T.LatheGeometry(ring,44),metal,0,0,0,0,0,0,v(1,id===2?1.25:1,z/w))
 b.k('rubber').add(form(w*.94,.2,z*.94,{q:.6}).geo(28,12),ink,0,0,0)
 if(fur){
  const f=form(.8,.45,.62)
  const m=skin(f,()=>new T.Color(cream),34,22,420,.075)
  m.position.set(0,-.14,0);o.g.add(m)
  for(const a of [-1,1])b.k('paint').add(form(.27,.13,.2,{p:.8,q:.8}).geo(20,12),c,a*.52,-.19,.36,.2,a*.75,a*.42)
 }else{
  const h=id===3?.17:.22
  b.k('paint').add(form(w*.8,h,z*.86,{p:.85,q:.8,w:t=>1+.2*t}).geo(28,16),c,0,-h*.85,0)
  if(id===2)hull(b.k('chrome'),metal,[[-.17,-.12,.46],[.17,-.12,.46],[.1,-.46,.38],[-.1,-.46,.38],[0,-.28,.56],[0,-.28,.2]],[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[0,1,5],[1,2,5],[2,3,5],[3,0,5]])
 }
 for(const a of [-1,1])b.k('paint').box(id===3?d:metal===steel?d:'#555861',.1,.13,.05,a*(r+.1),0,z*Math.sqrt(1-((r+.1)/w)**2)+.03,.02,0,a*.35)
 power(b,hero,0,z+.0,r)
 b.into(o.g)
 return o
}

// Reuse the illustrated expressions on the curved skin. The hair and ears
// remain separate volumes and the head can still turn through a full circle.
const portraits=await new T.TextureLoader().loadAsync(new URL('./squad.webp',import.meta.url).href).catch(()=>null)
if(portraits)portraits.colorSpace=T.SRGBColorSpace
function portraitSkin(g,b,girl){
 const f=form(.593,.625,.543,{p:.9,q:.94,w:t=>1+.04*bell(t+.46,.28)})
 const geo=f.geo(96,72),pos=geo.attributes.position
 const uv=[],colors=[],blend=[]
 const roll=girl?.22:-.01,cs=Math.cos(roll),sn=Math.sin(roll)
 const cx=girl?296:794,cy=girl?158:139
 const peach=new T.Color('#ffcbab'),shadow=new T.Color('#a35044')
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const a=x*cs+y*sn,d=x*sn-y*cs
  // Compensate for the slight downward view of the orthographic camera.
  const u=cx+(a-.0026*z)*116,vv=cy+(.9905*d+.0814*z)*116
  uv.push(u/1536,1-vv/1024)
  // Fade into the modeled jaw before the illustration reaches the raised arm.
  const jaw=Math.hypot(x/.54,Math.min(0,y+.12)/.435)
  const guard=girl?ramp((y+.40+.31*x)/.1+1.0):1
  const weight=guard*ramp((1.01-jaw)/.14)*ramp((z-.04)/.16)*ramp((.545-.1*ramp((-y-.095)/.165)-Math.abs(x))/.060)*ramp((y+.545)/.085)*ramp((.49-y)/.12)
  blend.push(weight)
  const tone=peach.clone().lerp(shadow,.52*ramp((Math.abs(x)-.43)/.19)+.68*ramp((-y-.32)/.31)+.47*ramp((y-.09)/.32))
  colors.push(tone.r,tone.g,tone.b)
  if(z>0){
   const nose=.05*bell(u-(girl?294:798),5)*bell(vv-(girl?174:156),5)
   const cheek=.016*bell(Math.abs(x)-.37,.14)*bell(y+.19,.14)
   pos.setZ(i,z+(nose+cheek)*weight)
  }
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('artWeight',new T.Float32BufferAttribute(blend,1))
 geo.computeVertexNormals()
 const mat=new T.MeshBasicMaterial({vertexColors:true,map:portraits})
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute float artWeight; varying float vInk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vInk=artWeight;')
  s.fragmentShader='varying float vInk;\n'+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 painted=texture2D(map,vMapUv);
   diffuseColor.rgb=mix(diffuseColor.rgb,painted.rgb,vInk*painted.a);`)
 }
 g.add(new T.Mesh(geo,mat))
 const k=b.k('soft')
 for(const side of [-1,1]){
  k.ball('#ffbf98',side*.57,-.301,.112,.126,.172,.093,0,0,-side*.28)
  k.ball('#cd6545',side*.575,-.292,.15,.083,.117,.066,0,0,-side*.28)
  k.ball('#ffad80',side*.561,-.331,.184,.047,.062,.037,0,0,-side*.48)
  k.ball('#ffa982',side*.584,-.363,.17,.055,.062,.038)
 }
}
// Keep the previous modeled expressions if the texture is unavailable.
function fallbackFace(g,b,girl){
 const flat=b.k('flat'),tone=girl?'#ffd3b4':'#ffc9a2',brown=girl?'#3f241b':'#33211c'
 const f=form(.6,.6,.55,{p:.93,q:.96,w:t=>1+.075*bell(t+.34,.4)})
 const art={p:[],c:[],x:[]},y=girl?-.03:-.06,w=.138,h=girl?.165:.151,slant=girl?.02:.07
 // Warm shadow under the fringe, round the sockets, jaw and sides; blush melts into it.
 g.add(skin(f,(x,t,z)=>{
  const s=Math.abs(x)
  const dim=.32*ramp((t-.08)/.3)+.32*ramp((-.44-t)/.16)+.2*ramp((s-.42)/.18)+.15*bell(s-.235,.16)*bell(t-y-.03,.18)
  return tint(tone,'#e88e68',dim).lerp(new T.Color('#ff7f72'),.55*ramp(z/.25)*bell(s-.4,.12)*bell(t+.235,.085))
 },76,56))
 for(const a of [-1,1]){
  const x=a*.237,k=b.k('soft'),lash=girl?'#2a1511':'#21130f'
  k.ball(tone,a*.625,-.1,-.01,.1,.14,.075,0,0,-a*.18)
  k.ball('#f0987a',a*.645,-.1,.045,.058,.088,.035,0,0,-a*.18)
  // The lid covers the top of the iris, so the look is lively rather than startled.
  const arc=d=>Math.max(0,1-(d/w)**2),lid=d=>y+h*(1+slant*a*d/w)*arc(d)**.44,low=d=>y-h*.94*arc(d)**.5
  shade(art,f,between(w,lid,low,x),.006,(p,q)=>tint('#ffffff','#bda9b4',.75*ramp((q-y-h*.2)/(h*.8))))
  const ix=x-a*.009,iy=y+h*.02,ir=girl?.108:.104,jr=h*.87
  shade(art,f,oval(ix,iy,ir,jr,0,40).map(([p,q])=>[p,Math.min(q,lid(p-x)-.003)]),.012,(p,q)=>{
   const u=(p-ix)/ir,t=(q-iy)/jr
   return tint('#43190a','#f0a344',ramp((.4-t)/1.2)).lerp(new T.Color('#250d07'),.88*ramp((Math.hypot(u,t)-.7)/.28))
  },12)
  shade(art,f,oval(ix,iy+.002,.053,.066,0,28),.018,(p,q)=>tint('#120605','#35150a',ramp((iy-q)/.07)),4)
  decal(flat,'#ffffff',f,oval(ix-.04,iy+h*.33,.033,.04*h/.165,.3),.024)
  decal(flat,'#fff4e0',f,oval(ix+.044,iy-h*.4,.016,.019),.024)
  decal(flat,'#ffe2ad',f,oval(ix-.03,iy-h*.55,.009),.024)
  const line=u=>[x+a*u*w,lid(a*u*w)+.006]
  stroke(flat,lash,f,[line(-.97),line(-.72),line(-.3),line(.2),line(.65),line(.93),[x+a*w*(girl?1.2:1.1),y+h*(girl?.42:.3)]],girl?.021:.019,.03,zero,false,26)
  stroke(flat,'#a8694f',f,[-.6,-.2,.3,.75].map(u=>[x+a*u*w,low(a*u*w)-.002]),.006,.024)
  if(girl){
   for(const [u,p,q] of [[.62,.155,.158],[.86,.185,.118]])stroke(flat,lash,f,[line(u),[x+a*(u*w+p)/2+a*.004,(line(u)[1]+y+q)/2-.004],[x+a*p,y+q]],.010,.031)
   stroke(flat,brown,f,[[x-a*.1,y+.222],[x,y+.262],[x+a*.125,y+.232]],.0145,.014)
  }else stroke(flat,'#2b1a15',f,[[x-a*.135,y+.178],[x-a*.045,y+.212],[x+a*.075,y+.243],[x+a*.185,y+.203]],.026,.034,zero,false,22)
 }
 b.k('soft').ball(girl?'#ffc6a6':'#ffba94',0,-.172,f.surf(0,-.172)-.004,.032,.024,.025)
 // Open smile: upturned corners, a curved row of upper teeth and a rounded tongue.
 const W=girl?.184:.198,my=girl?-.24:-.25,D=girl?.242:.236
 const lip=x=>my-.024*(1-(x/W)**2),jaw=x=>my-D*Math.max(0,1-Math.abs(x/W)**2.2)**.56
 const smile=between(W,lip,jaw,0,56)
 shade(art,f,grow(smile,1.055),.005,(x,q)=>tint('#6b241b','#b4573f',ramp((my-.08-q)/.16)))
 shade(art,f,smile,.011,(x,q)=>tint('#4f0f10','#a52d2a',ramp((my-.04-q)/.17)))
 shade(art,f,oval(0,my-D*.84,.122,.082,0,36).map(([x,q])=>[x,Math.max(q,jaw(x)+.01)]),.017,(x,q)=>
  tint('#ff9c92','#d64f50',ramp(Math.hypot(x/.13,(q-my+D*.76)/.085))))
 const tw=W*.9
 shade(art,f,between(tw,x=>lip(x)-.005,x=>lip(x)-.007-.044*Math.max(0,1-(x/tw)**2)**.4,0,44),.018,(x,q)=>
  tint('#ffffff','#d9c3bf',.8*ramp((Math.abs(x)/tw-.6)/.4)),4)
 for(const a of [-1,1])stroke(flat,'#a14c37',f,[[a*(W-.01),my-.01],[a*(W+.006),my+.002],[a*(W+.013),my+.014]],.006,.016)
 const paint=solid(art.p,art.x)
 paint.setAttribute('color',new T.Float32BufferAttribute(art.c,3))
 g.add(new T.Mesh(paint,mats.flat))
}
function childFace(hero,g,b){
 const girl=hero.id===0
 if(portraits)portraitSkin(g,b,girl)
 else fallbackFace(g,b,girl)
 // A fitted cap first, then separate locks over it.
 const scalp=form(.65,.66,.6),k=b.k('hair'),on=(x,y,l=.03)=>v(x,y,scalp.surf(x,y)+l)
 k.add(shell(.65,.66,.62,s=>s>0?1.78-.9*s**1.3:1.78-.75*s),girl?'#2e1a13':'#1a1110',0,0,0)
 const shades=girl?['#2d1714','#371d19','#25120f']:['#231413','#2d1b19','#1b0f0e']
 // Hair-only lock: slim buried root, soft belly, fine grooves running along its length.
 const lock=(k,color,pts,w,h,n=12,_=0,sharp=1)=>{
  const curve=new T.CatmullRomCurve3(pts),p=[],x=[],m=20
  n=Math.max(n,12)
  for(let i=0;i<=n;i++){
   const s=i/n,o=curve.getPoint(s),t=curve.getTangent(s)
   const r=s<.4?.08+.92*Math.sin(s/.4*pi/2):Math.max(.015,Math.cos((s-.4)/.6*pi/2)**sharp)
   const e=o.clone().normalize().multiplyScalar(1.5).add(v(0,0,.5))
   e.addScaledVector(t,-e.dot(t)).normalize()
   const q=t.clone().cross(e)
   for(let j=0;j<m;j++){
    const a=j/m*2*pi,g=1+.033*Math.cos(6*a+.65*s)+.02*Math.cos(3*a+s)
    p.push(...o.clone().addScaledVector(q,Math.cos(a)*w*r*g).addScaledVector(e,Math.sin(a)*h*r*g).toArray())
    if(i<n){const c=i*m+j,d=i*m+(j+1)%m;x.push(c,c+m,d,d,c+m,d+m)}
   }
  }
  k.add(solid(p,x),color,0,0,0)
 }
 const crown=(x,z)=>v(x,.67*Math.sqrt(Math.max(0,1-(x/.65)**2-(z/.62)**2)),z)
 for(const a of [-1,1]){
  // Combed strands over the cap knit the roots together.
  for(let n=0;n<5;n++){
   const z=.24-n*.15
   lock(k,shades[n%3],[crown(a*.01-.05,z),crown(a*.3,z*.95),crown(a*.5,z*.7),crown(a*.6,z*.35)],.115,.035)
  }
  if(girl){
   // Cheek-framing side hair, in front of the ears.
   lock(k,shades[1],[v(a*.46,.42,.3),v(a*.61,.12,.26),v(a*.6,-.16,.27),v(a*.455,-.42,.31)],.085,.045)
   lock(k,shades[2],[v(a*.5,.4,.2),v(a*.64,.08,.15),v(a*.65,-.22,.16),v(a*.54,-.56,.22)],.06,.04)
  }else for(const [z,y] of [[.16,-.22],[.03,.0],[-.13,-.24]])
   lock(k,shades[z>0?1:2],[v(a*.46,.45,z),v(a*.63,.24,z),v(a*.68,.06,z),v(a*(z>.1?.61:.7),y,z+.02)],.135,.055)
 }
 const fringe=girl?[
  [-.16,.62,-.39,.5,-.54,.35,.1],[-.14,.63,-.28,.53,-.38,.41,.09],[-.12,.63,-.14,.5,-.12,.33,.09],[-.1,.63,-.02,.47,.065,.164,.116],
  [-.08,.63,.12,.5,.17,.31,.1],[-.06,.63,.28,.52,.36,.34,.1],[-.2,.6,-.51,.37,-.59,.02,.09],[-.02,.62,.48,.42,.59,.02,.1]
 ]:[
  [.1,.63,-.3,.54,-.58,.18,.15],[.13,.63,-.16,.52,-.42,.29,.138],[.15,.63,-.013,.46,-.126,.104,.159],[.17,.63,.13,.45,.02,.2,.12],
  [.18,.62,.35,.48,.4,.26,.13],[.2,.6,.47,.4,.57,.14,.12],[-.42,.44,-.64,.1,-.58,-.26,.08],[.44,.44,.64,.1,.58,-.26,.08]
 ]
 fringe.forEach((p,n)=>lock(k,shades[n%3],[on(p[0],p[1]),on(p[2],p[3],.05),on(p[4],p[5],.035+.01*(n%2))],p[6],.045,9,8,girl?.75:1.15))
 if(girl){
  for(const a of [-1,1]){
   for(let n=0;n<10;n++){
    // Inner to outer strands; the raised side hangs lower in head space.
    const u=n/9,z=-.1+.13*Math.sin(n*2.4),drop=a<0?-.3:0
    lock(k,n%4===1?'#40231e':shades[n%3],[v(a*.57,.42,-.08),v(a*(.8+.12*u),.5+.22*u+drop*.2,z),v(a*(.95+.4*u),.24+.24*u+drop*.5,z*1.3),
     v(a*(.98+.46*u),-.08+.14*u+drop*.8,z*1.2),v(a*(.9+.44*u),-.38+.1*u+.05*Math.sin(n*2.4)+drop,z)],.15,.11,13,8,.8)
   }
   const y=b.k('paint')
   for(const [q,w,z,r] of [[.6,.53,.1,.085],[.66,.40,.13,.09],[.60,.27,.1,.08],[.7,.48,-.08,.085],[.68,.3,-.06,.08]])y.ball(gold,a*q,w,z,r,r,r,0,0,0,16)
  }
 }else{
  // Middle and tip of each silhouette lock, traced from the illustration.
  const tips=[[-.68,.08,-.95,-.06],[-.69,.34,-.94,.28],[-.6,.55,-.87,.54],[-.42,.72,-.76,.84],[-.14,.8,-.46,.98],[.34,.74,.66,.7],
   [.57,.55,.95,.38],[.69,.28,.95,.0],[.67,.04,.8,-.26],[.62,-.1,.59,-.46],[-.64,-.04,-.73,-.3]]
  tips.forEach(([x,y,p,q],n)=>{
   const low=n>7,w=low?.12:.18,z=low?-.16:.05*Math.sin(n*2.1)
   // Each arc leaves the part, rides over the cap, then bows out to its tip.
   const root=crown(.12+x*.25,z*.5+.08),side=v(x,y,z+.06)
   lock(k,shades[n%3],[root,mid(root,side,.5).setLength(.71),side,v((x+p)/2,(y+q)/2+(low?0:.025),z+.04),v(p,q,z)],w,.075,16,8,1.4)
   if(!low)lock(k,shades[(n+1)%3],[crown(x*.4,-.3),v(x*.92,y*.92,-.34),v(p*.86,q*.86,-.38)],w,.1,12,8,1.2)
  })
  lock(k,shades[0],[v(.16,.46,.28),v(.17,.77,.21),v(.09,.95,.17),v(-.11,1.04,.16)],.125,.063,16,8,1.15)
  lock(k,shades[1],[v(.14,.57,.32),v(.02,.74,.33),v(-.31,.82,.27),v(-.53,.99,.16)],.12,.05,16,8,1.18)
  // Upper layer sweeping off the crown.
  for(const [s,t,q,w] of [[-.34,.64,-.82,.36],[-.24,.76,-.7,.72],[-.06,.8,-.42,.94],[.42,.66,.8,.4]])
   lock(k,t>.7?'#3a2320':shades[1],[v(.15,.6,.24),v(s*.5+.07,t/2+.36,.3),v(s,t,.28),v(q,w,.18)],.15,.05,16,8,1.4)
 }
}
function bossFace(hero,g,b){
 const {c,d,metal}=hero,k=b.k('paint'),s=b.k('chrome')
 k.add(shell(.58,.56,.57,t=>t>0?1.95-.62*t:1.95-.5*t,44,16),c,0,0,0)
 const f=form(.52,.4,.52,{p:.88,q:.86}),o=v(0,-.16,.02)
 b.k('rubber').add(f.geo(32,20),'#101116',0,-.16,.02)
 for(const a of [-1,1]){
  decal(b.k('flat'),'#7d0a04',f,panel([[a*.07,.035],[a*.4,.19],[a*.395,.05],[a*.17,-.055]],.02),.008,o)
  decal(b.k('flat'),'#ff2d0c',f,panel([[a*.1,.035],[a*.375,.16],[a*.37,.07],[a*.18,-.03]],.02),.014,o)
  decal(b.k('flat'),'#ffc27a',f,panel([[a*.17,.045],[a*.32,.11],[a*.315,.075],[a*.2,.01]],.012),.02,o)
  // Swept steel brow.
  lock(s,metal,[v(a*.0,-.04,.62),v(a*.3,.11,.57),v(a*.52,.27,.38),v(a*.72,.42,.12)],.072,.045,12)
  lock(s,'#6f727b',[v(a*.02,.03,.6),v(a*.3,.19,.54),v(a*.56,.38,.24)],.05,.04)
  hull(k,c,[[a*.3,-.2,.5],[a*.56,-.02,.26],[a*.6,-.3,.1],[a*.42,-.5,.3],[a*.2,-.5,.46],[a*.36,-.28,.18]],[[0,1,3],[1,2,3],[0,3,4],[0,1,5],[1,2,5],[2,3,5],[3,4,5],[4,0,5]])
  turn(s,'#777a83',v(a*.5,.02,0),v(a*.64,.02,.02),[[.17,0],[.17,.5],[.13,.9],[0,1]],22)
  wire(k,d,[v(a*.2,.5,.2),v(a*.31,.34,.35),v(a*.36,.2,.43)],.016,false,12)
 }
 hull(s,'#7c7f88',[[0,.85,.16],[0,-.12,.7],[-.155,.3,.46],[.155,.3,.46],[0,.28,.7],[0,.3,.1]],[[0,2,4],[0,4,3],[1,4,2],[1,3,4],[0,5,2],[0,3,5],[1,2,5],[1,5,3]])
 for(let n=-2;n<=2;n++)k.box('#32353d',.035,.13,.05,n*.075,-.36,f.surf(n*.075,-.2)+.02,.012)
}
function whiteFace(hero,g,b){
 const f=form(.73,.645,.64,{q:.98,w:t=>1+.02*t}),k=b.k('flat')
 b.k('paint').add(f.geo(52,36),'#fbf9fb',0,0,0)
 for(const a of [-1,1]){
  decal(k,'#111118',f,oval(.03+a*.29,.01,.06,.088),.006)
  decal(k,'#ffffff',f,oval(.03+a*.29-.018,.044,.018,.023),.011)
  decal(k,'#5a5b68',f,oval(.03+a*.29+.012,-.04,.022,.018),.010)
 }
 stroke(k,'#15151c',f,[[-.1,-.105],[-.04,-.155],[.03,-.172],[.1,-.155],[.16,-.105]],.0125,.007,zero,true,20)
}
function yellowFace(hero,g,b){
 const {c,d,metal,light}=hero,f=form(.86,.86,.74,{p:.96,q:.95}),k=b.k('flat')
 b.k('paint').add(f.geo(52,36),c,0,0,0)
 for(const a of [-1,1]){
  decal(k,'#1a100a',f,oval(-.02+a*.325,.42,.078,.115),.006)
  decal(k,'#ffffff',f,oval(-.02+a*.325-.024,.47,.025,.034),.012)
  decal(k,'#6a4316',f,oval(-.02+a*.325+.012,.355,.032,.022),.011)
  // Ear pods and round antennae.
  const s=v(a*.76,.24,.06),e=v(a*.97,.24,.18),q=b.k('chrome')
  turn(b.k('paint'),c,s,e,[[.27,0],[.28,.45],[.25,.6]],30)
  turn(q,metal,s,e,[[.255,.3],[.262,.72],[.23,.94],[.18,.95],[.165,.75]],30)
  turn(b.k('paint'),gold,s,e,[[.17,.76],[.11,.98],[0,1.05]],26)
  const o=mid(s,e,1.1),t=new T.TorusGeometry(.085,.013,6,20,2*pi-1)
  t.rotateZ(pi/2+.5);t.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,0,1),e.clone().sub(s).normalize()))
  k.add(t,light,o.x,o.y,o.z)
  turn(q,metal,v(a*.82,.42,.05),v(a*.87,.62,.06),cuff(.05,.04))
  b.k('paint').ball(c,a*.88,.7,.07,.135,.135,.135,0,0,0,24)
 }
 const arch=(z,r)=>{const s=Math.sqrt(1-(z/.74)**2);return Array.from({length:19},(_,i)=>v(Math.cos(i/18*pi)*.86*s,Math.sin(i/18*pi)*.86*s+r,z))}
 wire(b.k('paint'),d,arch(.16,0),.014,false,40,6);wire(b.k('paint'),d,arch(-.12,0),.014,false,40,6)
 const mouth=loop([[.235,.255],[.12,.238],[0,.232],[-.12,.238],[-.235,.255],[-.205,.09],[-.11,-.03],[0,-.062],[.11,-.03],[.205,.09]],40).map(p=>[p[0]-.03,p[1]])
 decal(k,'#5a1a0c',f,grow(mouth,1.07),.006)
 decal(k,'#8a1f1b',f,mouth,.012)
 decal(k,'#ff8a86',f,oval(-.03,.025,.125,.066),.018)
}
function hamsterFace(hero,g,b){
 const f=form(.98,.8,.8,{q:.95,w:t=>1+.15*bell(t+.32,.45)-.12*clamp(t),d:t=>1+.05*bell(t-.05,.3)}),k=b.k('flat')
 const coat=(x,y,z)=>{
  const s=Math.abs(x),edge=y>.27?.085+.05*(y-.27):.085+(.27-y)*2.1
  const front=ramp((edge-s)/.11+.5),rear=ramp((-.3-y)/.2),h=rear+(front-rear)*ramp(z/.3+.7)
  const n=tint('#f09238',cream,h)
  return n.lerp(new T.Color('#ff8d86'),z>0?.68*bell(s-.66,.17)*bell(y+.02,.13):0)
 }
 // Fur stays clear of the eyes, nose and mouth.
 const clear=(x,y,z)=>z>0&&(Math.hypot(Math.abs(x)-.385,y-.29)<.23||Math.hypot(x,(y+.02)*.9)<.36)
 g.add(skin(f,coat,72,50,1500,.085,clear))
 for(const a of [-1,1]){
  const x=a*.385,y=.29,q=b.k('soft')
  decal(k,'#8a4a1c',f,oval(x,y,.178,.19),.005)
  decal(k,'#160b08',f,oval(x,y,.16,.172),.010)
  decal(k,'#6b3617',f,oval(x,y-.055,.118,.09),.015)
  decal(k,'#a8602a',f,oval(x,y-.09,.078,.042),.019)
  decal(k,'#0d0605',f,oval(x,y+.012,.09,.1),.022)
  decal(k,'#ffffff',f,oval(x-.055,y+.07,.05,.056,.3),.028)
  decal(k,'#ffffff',f,oval(x+.06,y-.05,.021),.028)
  stroke(k,'#a65a1d',f,[[x-a*.09,y+.27],[x+a*.02,y+.305],[x+a*.12,y+.275]],.018,.02)
  // Round ears: furred back, rolled rim, pink hollow.
  const ex=a*.68,ey=.7,turnY=a*.2,lean=-a*.22
  q.add(form(.34,.35,.11).geo(28,16),'#e88a30',ex,ey,-.15,0,turnY,lean)
  q.add(new T.TorusGeometry(.275,.062,9,32),'#f39a40',ex,ey,-.04,0,turnY,lean,v(1,1.04,1))
  q.add(form(.255,.265,.06).geo(26,12),'#ffa9a2',ex,ey-.012,-.065,0,turnY,lean)
  for(let n=0;n<3;n++)wire(b.k('rubber'),'#4a3429',[v(a*.8,-.02-n*.075,f.surf(.8,-.02-n*.075)+.01),v(a*.99,.03-n*.085,.6),v(a*1.2,.08-n*.12,.52)],.0065,false,8,4)
 }
 const mouth=loop([[.2,.075],[.1,.05],[0,.085],[-.1,.05],[-.2,.075],[-.18,-.12],[-.1,-.27],[0,-.315],[.1,-.27],[.18,-.12]],42)
 decal(k,'#5c1f18',f,grow(mouth,1.07),.010)
 decal(k,'#8d2a28',f,mouth,.016)
 decal(k,'#ff8587',f,oval(0,-.2,.105,.082),.022)
 for(const a of [-1,1])decal(k,'#fffdf6',f,panel([[a*.006,.068],[a*.078,.058],[a*.07,-.055],[a*.01,-.06]],.015),.03)
 stroke(k,'#7a3a28',f,[[0,.17],[0,.12],[0,.08]],.009,.018,zero,true,6)
 b.k('soft').add(form(.085,.058,.06,{w:t=>1+.25*t}).geo(20,12),'#ff7f86',0,.212,f.surf(0,.212)+.02)
 k.ball('#ffe0dd',-.024,.232,f.surf(0,.232)+.075,.017,.011,.008)
}
function stick(hero){
 const {c,d,metal}=hero,b=bag(),at=v(-.98,.5,.52)
 const o=joint(hero,hero.rig,at,v(.75,.8,-.1),.42,[0,.6,-.7],[0,.7])
 const p=(x,y)=>v(x-at.x,y-at.y,0),k=b.k('paint'),s=b.k('chrome'),dark=b.k('rubber')
 const top=p(-.735,2.98),neck=p(-.768,2.52),grip=p(-.8,2.1),foot=p(-.92,.84),low=p(-.985,.46)
 turn(k,c,neck,top,cuff(.115,.135,.04),24)
 turn(s,'#777c87',mid(neck,top,.84),mid(neck,top,1.06),cuff(.143,.143,.12),24)
 turn(dark,'#3a3d47',mid(neck,top,.55),mid(neck,top,.6),cuff(.128,.128,.2),22)
 turn(s,'#8b909a',grip,neck,cuff(.082,.09,.03))
 turn(s,metal,foot,grip,cuff(.072,.072,.02),20)
 turn(k,c,mid(foot,low,.95),mid(foot,low,-.12),cuff(.135,.1,.1),24)
 turn(s,'#8b909a',mid(foot,low,-.1),mid(foot,low,-.24),cuff(.105,.095,.2))
 turn(dark,ink,p(-1.09,.46),p(-.88,.46),cuff(.09,.09,.1))
 turn(k,c,p(-1.03,.26),low,cuff(.14,.1,.12))
 k.box(c,1.32,.19,.44,-.1,-.29,0,.085,.12,0,0,5)
 k.box(d,1.26,.05,.4,-.1,-.375,.03,.02)
 s.box('#9ea3ad',1.24,.03,.03,-.1,-.335,.222,.012)
 turn(dark,'#23252d',v(-.72,-.415,.16),v(.52,-.415,.16),cuff(.075,.075,.03),16)
 for(let n=0;n<24;n++)dark.box(n%2?'#4a4e5a':'#15161b',.03,.05,.03,-.69+n*.0515,-.41,.232,.008,0,0,.5)
 b.into(o.g)
 return o
}
// Build the same joints in the same order, with pauses between parts.
export function* buildSuit(id){
 const root=new T.Group(),rig=new T.Group(),hero={metal:steel,...cast[id],id,rig,folds:[],fan:null}
 root.add(rig)
 const {x}=hero
 const chest=torso(hero)
 yield
 const belt=waist(hero),legs=[],arms=[]
 yield
 for(let j=0;j<2;j++){legs.push(leg(hero,j));yield}
 for(let j=0;j<2;j++){arms.push(arm(hero,j));yield}
 const wheels=hero.wheels.map((p,j)=>wheel(hero,p,j?1:-1))
 const pipe=joint(hero,rig,v(x,1.7),v(0,.1,0),.4,[0,.8,0],[0,.6]),b=bag()
 const run=pts=>hose(b.k('rubber'),pts.map(p=>[p[0]-x,p[1]-1.7,p[2]]),id===3?.08:id>3?.115:id===2?.12:.095,28)
 run(hero.hose)
 if(id===2)run([[.7,2.6,-.4],[1.15,2.98,-.42],[1.6,2.86,-.36],[1.68,2.4,-.3],[1.4,2.04,-.24]])
 b.into(pipe.g)
 yield
 const head=joint(hero,rig,v(...hero.head),v((x-hero.head[0])*.8,-.75,0),.52,[.2,0,0],[.25,.95],[0,0,hero.tilt]),face=bag()
 ;[childFace,childFace,bossFace,whiteFace,yellowFace,hamsterFace][id](hero,head.g,face)
 face.into(head.g)
 yield
 const pole=id===3?stick(hero):null
 const actor={root,rig,id,head,chest,belt,wheels,pipe,nozzle:hero.nozzle,face:head.g,arms,legs,folds:hero.folds,fan:hero.fan,pole,lift:hero.lift}
 pose(actor,.36,0)
 return actor
}
export function suit(id){
 const work=buildSuit(id)
 let part
 do{part=work.next()}while(!part.done)
 return part.value
}
// Absolute pose: hop in, dip, strike the illustrated stance, then fold each joint home.
export function pose(actor,t,collapse=0){
 const {rig,head,arms,folds,fan,lift,id}=actor
 const f=clamp(collapse),live=1-ramp(f*2.5)
 const enter=clamp(t/.13),strike=back((t-.14)/.12),wait=1-strike
 const dip=Math.sin(pi*clamp((t-.11)/.09))*live
 const beat=Math.sin((t-.26)*pi*15)*ramp((t-.25)/.04)*live
 rig.position.set(0,.13*Math.sin(pi*enter)*live,0)
 rig.scale.set(1+.035*dip,1-.07*dip-.006*(1+beat)*live,1+.035*dip)
 rig.rotation.set(0,wait*-.32*live,0)
 for(const o of folds)o.move.fill(0)
 head.move[0]=wait*.2*live-beat*.018
 head.move[1]=wait*.25*live
 head.move[2]=beat*(id===2?.012:.035)
 arms.forEach(({shoulder,elbow},j)=>{
  const a=j?1:-1
  shoulder.move[0]=wait*lift[j]*live
  // The white cleaner's left glove stays on its stick.
  if(id!==3||j){
   shoulder.move[2]=beat*(j?.05:.025)
   elbow.move[0]=j?beat*.1:0
   elbow.move[2]=wait*a*.25*live
  }
 })
 for(const {g,at,to,scale,twist,span,rest,move} of folds){
  const u=ramp((f-span[0])/(span[1]-span[0]))
  g.position.copy(at).addScaledVector(to,u)
  g.scale.setScalar(1+(scale-1)*u)
  g.rotation.set(rest[0]+move[0]+twist[0]*u,rest[1]+move[1]+twist[1]*u,rest[2]+move[2]+twist[2]*u)
 }
 if(fan)fan.rotation.z=-t*30
}
