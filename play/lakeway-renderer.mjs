import * as T from 'three';
import {mesher,buildRopewayCabin,ropewayCabinMaterials} from './ropeway-renderer.mjs?v=lakeway-1';
import {createLightKit,setGlassGlow,LAMP_WARM,LAMP_RED} from './cableway-lights.mjs?v=cableway-1';
import {terrainRandom} from './mountain-data.mjs?v=drive-view-1';
import {LAKEWAY_STATIONS,LAKEWAY_SECTIONS,LAKEWAY_YAWS,LAKEWAY_GAUGE,LAKEWAY_HANG,LAKEWAY_FLOORS,LAKEWAY_ROOF,LAKEWAY_TOWERS,LAKEWAY_TOWER_HEAD,lakewayTowerBase,LAKEWAY_CABIN_COUNT,LAKEWAY_CABIN_PAINTS,lakewayFrame,lakewaySectionPoint,lakewaySectionCoordinates,lakewayNearest} from './lakeway-data.mjs?v=lakeway-1';
import {OUTER,LAKE_PATCH,inLakePatch,lakewayTerrainHeight,lakewayGround,hellCoordinates,hellPoint,HELL,HELL_VENTS,HELL_POOLS,LAKE,LAKE_CENTRE,LAKE_AXES,LAKE_ISLANDS,lakeWobble,lakeCoordinates,QUAY,noise,smooth} from './lakeway-terrain.mjs?v=lakeway-3';
// The lake ropeway and the land it crosses: 地獄谷 (a steaming basin), the slope down to the lake, the lake and its quay.
// Built only when someone rides the ropeway; shown only while a ropeway view is on (setShown), because the
// valley and the lake lie behind the summit and nothing else looks that way.
const lin=hex=>new T.Color(hex).toArray();
const PAINT_ID={'#1f63a8':'lake-blue','#e0a21b':'lake-yellow','#d8582b':'lake-orange'};
const G=LAKEWAY_GAUGE,H=LAKEWAY_HANG;
const map3=(x,y,h)=>[x,h,-y];

export function createLakewayWorld({outer=null,forest=null}={}){
 const root=new T.Group();root.name='lakeway';const geos=[],mats=[],textures=[];
 const geo=g=>{geos.push(g);return g;},mat=m=>{mats.push(m);return m;};

 // ---- Ground ---------------------------------------------------------------------------------------------
 const P=LAKE_PATCH,cells=4,nx=(P.ix1-P.ix0)*cells,ny=(P.iy1-P.iy0)*cells,W=P.x1-P.x0,Hh=P.y1-P.y0,cx=(P.x0+P.x1)/2,cy=(P.y0+P.y1)/2;
 const ground=geo(new T.PlaneGeometry(W,Hh,nx,ny));ground.rotateX(-Math.PI/2);
 const gp=ground.attributes.position,colors=new Float32Array(gp.count*3),weights=new Float32Array(gp.count);
 const palette={crust:lin('#e0d48a'),forest:lin('#4c6851'),forestDark:lin('#3d5843'),olive:lin('#64714a'),rock:lin('#7b766c'),rockLight:lin('#948d7f'),rim:lin('#7e7a62'),hell:lin('#9b968a'),ochre:lin('#988870'),sulphur:lin('#cbc59f'),white:lin('#dcd9cc'),dark:lin('#6f6a60'),shore:lin('#b2a98e'),bed:lin('#6c7766'),quay:lin('#b8b5aa')};
 const ventMap=HELL_VENTS.map(([r,a])=>hellPoint(r,a)),poolMap=HELL_POOLS.map(([r,a,size])=>[...hellPoint(r,a),size]);
 // Heights first, so the slope is known when the colours are chosen.
 // West of the notch (far hills, away from the line) the ground is drawn twice as coarse (28 m): only every other
 // vertex is used there. Where it meets the fine ground, the fine ground's in-between vertices are put on the
 // straight line between their neighbours, so no crack opens along the seam.
 const WEST={ni:(P.notch.ix-P.ix0)*cells,nj:(P.notch.iy-P.iy0)*cells,step:2},vi=(i,j)=>j*(nx+1)+i;
 // Vertices the coarse ground does not use: not worked out, only put on the coarse surface (so the normals of their
 // neighbours are those of the drawn ground).
 const unused=k=>{const i=k%(nx+1),j=Math.floor(k/(nx+1));return i<WEST.ni&&j<WEST.nj&&(i%2||j%2);};
 for(let i=0;i<gp.count;i++){const x=gp.getX(i)+cx,y=cy-gp.getZ(i);gp.setXYZ(i,x,unused(i)?0:lakewayTerrainHeight(x,y),-y);}
 for(let j=0;j<WEST.nj;j++)for(let i=0;i<WEST.ni;i++){const k=vi(i,j);if(!unused(k))continue;const a=i-i%2,b=j-j%2,u=(i%2)/2,v=(j%2)/2,H=(p,q)=>gp.getY(vi(p,q));
  gp.setY(k,u+v<=1?H(a,b)+(H(a+2,b)-H(a,b))*u+(H(a,b+2)-H(a,b))*v:H(a+2,b+2)+(H(a,b+2)-H(a+2,b+2))*(1-u)+(H(a+2,b)-H(a+2,b+2))*(1-v));}
 for(let j=1;j<WEST.nj;j+=2)gp.setY(vi(WEST.ni,j),(gp.getY(vi(WEST.ni,j-1))+gp.getY(vi(WEST.ni,j+1)))/2);
 ground.computeVertexNormals();const gn=ground.attributes.normal;
 // Colour and forest weight of the ground at (x,y): fine says the vertex belongs to the fine 地獄谷 mesh, which has room
 // for small things (cracks, crusts, wet ground by the pools).
 function shade(x,y,h,ny,fine=false){const kind=lakewayGround(x,y,h);
  let c=palette.forest,w=1;const jitter=.9+.16*terrainRandom(Math.floor(x/8)+Math.floor(y/8)*733);
  if(kind==='lake-bed'){c=palette.bed;w=0;}else if(kind==='quay'){c=palette.quay;w=0;}
  else if(kind==='shore'||kind==='forest'){// sand by the water fading into the woods by distance, so the beach edge is smooth, not cell-stepped
   const lc=lakeCoordinates(x,y),shore=lc.shore,isle=lc.island>-30,t=Math.max(isle?1-smooth((shore-1)/7):1-smooth((shore-6)/26),1-smooth((h-LAKE.level-1.2)/(isle?2:4)));c=palette.forest.map((v,k)=>v+(palette.shore[k]-v)*t);w=1-t;if(t<.5&&h>LAKE.level+3&&h<LAKE.level+12)w=Math.min(w,.5+t);}
  else if(kind==='hell'||kind==='rim'){const b=hellCoordinates(x,y),vent=Math.min(...ventMap.map(v=>Math.hypot(x-v[0],y-v[1]))),n=noise(x/38,y/38),streak=noise(x/14,y/90);
   const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);c=mix(mix(palette.hell,palette.dark,1-smooth((streak-.24)/.1)),palette.ochre,smooth((n-.57)/.1));c=mix(c,palette.sulphur,Math.max(1-smooth((vent-16)/10),(1-smooth((vent-28)/10))*smooth((n-.5)/.1)));c=mix(c,palette.white,1-smooth((vent-7)/7));
   w=kind==='rim'?Math.min(1,.15+.85*Math.max(0,b.r-1.02)/.28)*(.7+.3*noise(x/20,y/20)):0;if(kind==='rim'&&b.r>1.02)c=c.map((v,k)=>v*.6+palette.rim[k]*.4);
   if(kind==='rim'&&b.r>=1.02&&Math.hypot(x-LAKEWAY_STATIONS[1].x,y-LAKEWAY_STATIONS[1].y)<70)w=Math.min(w,.35);
   if(fine&&kind==='hell'){const crack=Math.abs(noise(x/2.6,y/2.6)-.5)<.035&&vent>14,crust=smooth((noise(x/7+5,y/7+2)-.7)/.1)*Math.exp(-vent/30)*.8,pool=Math.min(...poolMap.map(([px,py,ps])=>Math.hypot(x-px,y-py)/ps));
    if(crust>0)c=c.map((v,k)=>v+(palette.crust[k]-v)*crust);if(pool<1.7)c=c.map((v,k)=>v*(.62+.38*smooth((pool-1.15)/.5)));if(crack)c=c.map(v=>v*.62);
    c=c.map(v=>v*(.92+.16*noise(x/1.7,y/1.7)));}}
  // The woods vary from patch to patch (darker hollows, lighter clearings); steep ground and the high tops are bare rock.
  if(kind==='forest'||kind==='shore'){const n=noise(x/340,y/310),m=noise(x/95+7,y/110+3);if(w>.5){const dark=1-smooth((n-.3)/.15),light=smooth((n-.55)/.15);c=c.map((v,k)=>v+(palette.forestDark[k]-v)*dark*.85+(palette.olive[k]-v)*light*.85);w=Math.min(w,.8+.2*m);}
   const steep=smooth((.76-ny)/.14)*smooth((noise(x/45,y/45)-.25)/.4)+smooth((h-850)/250)*.7,t=Math.min(1,steep);if(t>0){const lt=smooth((m-.4)/.3),rock=palette.rock.map((v,k)=>v+(palette.rockLight[k]-v)*lt);c=c.map((v,k)=>v+(rock[k]-v)*t);w=w*(1-t*.9);}}
  return [c.map(v=>v*jitter),w];}
 for(let i=0;i<gp.count;i++){if(unused(i))continue;const [c,w]=shade(gp.getX(i),-gp.getZ(i),gp.getY(i),gn.getY(i));colors[i*3]=c[0];colors[i*3+1]=c[1];colors[i*3+2]=c[2];weights[i]=w;}

 ground.setAttribute('color',new T.BufferAttribute(colors,3));ground.setAttribute('forestWeight',new T.BufferAttribute(weights,1));ground.computeVertexNormals();
 const groundMat=outer?.material||mat(new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 const groundMesh=new T.Mesh(ground,groundMat);groundMesh.receiveShadow=true;root.add(groundMesh);
 // 地獄谷 gets a ground four times finer: its cells are cut out of the patch and a fine mesh fills the hole. The fine
 // mesh's border follows the patch's cell edges exactly (heights interpolated along them), so no crack opens.
 const hellFine=(()=>{const dx=W/nx,dy=Hh/ny,SUB=4;let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(let a=0;a<64;a++){const [x,y]=hellPoint(1.3,a/64*Math.PI*2);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const i0=Math.max((P.notch.ix-P.ix0)*cells,Math.floor((x0-P.x0)/dx)),i1=Math.min(nx,Math.ceil((x1-P.x0)/dx)),j0=Math.max(0,Math.floor((P.y1-y1)/dy)),j1=Math.min(ny,Math.ceil((P.y1-y0)/dy));
  // The notch (see LAKE_PATCH) has no patch ground either: the mountain map's own ground stays there.
  // West of it (WEST) the coarse cells are added below.
  const keep=[],idx=ground.index.array;for(let t=0;t<idx.length;t+=6){const cell=t/6,ci=cell%nx,cj=Math.floor(cell/nx);if(ci>=i0&&ci<i1&&cj>=j0&&cj<j1)continue;if(ci<WEST.ni)continue;for(let k=0;k<6;k++)keep.push(idx[t+k]);}
  const S=WEST.step;for(let j=0;j<WEST.nj;j+=S)for(let i=0;i<WEST.ni;i+=S){const a=vi(i,j),b=vi(i,j+S),c=vi(i+S,j+S),d=vi(i+S,j);keep.push(a,b,d,b,c,d);}
  ground.setIndex(keep);
  const fx=(i1-i0)*SUB,fy=(j1-j0)*SUB,coarse=(ci,cj)=>gp.getY(cj*(nx+1)+ci),pos=[],col=[],wt=[],ix=[];
  for(let b=0;b<=fy;b++)for(let a=0;a<=fx;a++){const x=P.x0+(i0*SUB+a)*dx/SUB,y=P.y1-(j0*SUB+b)*dy/SUB;let h;
   if(a===0||a===fx||b===0||b===fy){// on the border: along the patch's cell edge
    const ci=i0+Math.floor(a/SUB),cj=j0+Math.floor(b/SUB),u=(a%SUB)/SUB,v=(b%SUB)/SUB;
    h=(a===0||a===fx)?coarse(ci,cj)+(coarse(ci,Math.min(ny,cj+1))-coarse(ci,cj))*v:coarse(ci,cj)+(coarse(Math.min(nx,ci+1),cj)-coarse(ci,cj))*u;}
   else{h=lakewayTerrainHeight(x,y);const r=hellCoordinates(x,y).r;if(r<1.05)h+=((noise(x/5,y/5)-.5)*1.1+(noise(x/1.6,y/1.6)-.5)*.35)*smooth((1.05-r)/.1);}
   pos.push(x,h,-y);}
  for(let b=0;b<fy;b++)for(let a=0;a<fx;a++){const k=b*(fx+1)+a;ix.push(k,k+fx+1,k+1,k+1,k+fx+1,k+fx+2);}
  const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
  if(g.attributes.normal.getY(0)<0){for(let t=0;t<ix.length;t+=3){const q=ix[t+1];ix[t+1]=ix[t+2];ix[t+2]=q;}g.setIndex(ix);g.computeVertexNormals();}
  const n=g.attributes.normal;for(let k=0;k<pos.length/3;k++){const [c,w]=shade(pos[k*3],-pos[k*3+2],pos[k*3+1],n.getY(k),true);col.push(...c);wt.push(w);}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('forestWeight',new T.Float32BufferAttribute(wt,1));
  const mesh=new T.Mesh(g,groundMat);mesh.receiveShadow=true;mesh.name='hell-ground';root.add(mesh);return {mesh,x0:P.x0+i0*dx,x1:P.x0+i1*dx,y0:P.y1-j1*dy,y1:P.y1-j0*dy};})();
 // The outer mesh loses the cells the patch covers while the patch is shown.
 // The outer ground's own triangles under the patch are put last in its index (the same triangles, so it looks the
 // same), and while the lake map shows only the ones before them are drawn. Reordering in place keeps one index
 // buffer: a second index swapped in would stay in the GPU's memory after the lake map is thrown away.
 let outsideCount=0;
 if(outer){const g=outer.geometry,idx=g.index.array,pos=g.attributes.position,keep=[],cut=[],e=.01;
  const inside=k=>inLakePatch(pos.getX(k),-pos.getZ(k),e);
  for(let i=0;i<idx.length;i+=3)(inside(idx[i])&&inside(idx[i+1])&&inside(idx[i+2])?cut:keep).push(idx[i],idx[i+1],idx[i+2]);
  idx.set(keep,0);idx.set(cut,keep.length);g.index.needsUpdate=true;outsideCount=keep.length;}

 // ---- The lake --------------------------------------------------------------------------------------------
 // A grid over the lake that keeps only the cells over water, so the shore is wherever the ground rises out of it
 // (islands included). Each vertex knows the depth under it: shallows show turquoise over sand, the middle is deep blue.
 // Ripples, the sky's reflection at a glancing angle and the sun's glitter are all made in the shader.
 const waterUniforms={time:{value:0},sky:{value:new T.Color('#b9d3e6')},deep:{value:new T.Color('#1d5e86')},shallow:{value:new T.Color('#4f9ea6')}};
 {const step=12,U=LAKE.along*1.32,V=LAKE.across*1.45,nu=Math.ceil(2*U/step),nv=Math.ceil(2*V/step),p=[],depth=[],ix=[],id=new Int32Array((nu+1)*(nv+1)).fill(-1),wet=new Uint8Array((nu+1)*(nv+1));
  const at=(a,b)=>{const u=-U+a*step,v=-V+b*step;return [LAKE_CENTRE[0]+u*LAKE_AXES[0]-v*LAKE_AXES[1],LAKE_CENTRE[1]+u*LAKE_AXES[1]+v*LAKE_AXES[0]];};
  const hs=new Float32Array((nu+1)*(nv+1));for(let a=0;a<=nu;a++)for(let b=0;b<=nv;b++){const k=a*(nv+1)+b,[x,y]=at(a,b),h=inLakePatch(x,y)?lakewayTerrainHeight(x,y):1e4;hs[k]=h;wet[k]=h<LAKE.level+.4?1:0;}
  const vert=k=>{if(id[k]<0){const a=Math.floor(k/(nv+1)),b=k%(nv+1),[x,y]=at(a,b);id[k]=p.length/3;p.push(...map3(x,y,LAKE.level));depth.push(Math.max(0,LAKE.level-hs[k]));}return id[k];};
  for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){const k00=a*(nv+1)+b,k10=k00+nv+1,k01=k00+1,k11=k10+1;if(!(wet[k00]|wet[k10]|wet[k01]|wet[k11]))continue;
   const A=vert(k00),B=vert(k10),C=vert(k11),D=vert(k01);ix.push(A,C,B,A,D,C);}
  const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('depth',new T.Float32BufferAttribute(depth,1));g.setIndex(ix);g.computeVertexNormals();
  if(g.attributes.normal.getY(0)<0){for(let t=0;t<ix.length;t+=3){const q=ix[t+1];ix[t+1]=ix[t+2];ix[t+2]=q;}g.setIndex(ix);g.computeVertexNormals();}
  const wm=mat(new T.MeshStandardMaterial({color:'#ffffff',roughness:.16,metalness:0}));
  wm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,waterUniforms);
   sh.vertexShader='attribute float depth;varying float vDepth;varying vec3 vWPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDepth=depth;vWPos=(modelMatrix*vec4(transformed,1.)).xyz;');
   sh.fragmentShader='uniform float time;uniform vec3 sky,deep,shallow;varying float vDepth;varying vec3 vWPos;vec3 waterN;\n'+sh.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\nfloat dd=smoothstep(.0,10.,vDepth);diffuseColor.rgb=mix(shallow,deep,dd);diffuseColor.rgb=mix(diffuseColor.rgb*1.25+.06,diffuseColor.rgb,smoothstep(.2,1.4,vDepth));')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 q=vWPos.xz;vec2 g=vec2(0.);
 vec2 d1=normalize(vec2(1.,.35)),d2=normalize(vec2(-.4,1.)),d3=normalize(vec2(.8,-.7)),d4=normalize(vec2(.2,.9));
 g+=d1*.05*cos(dot(d1,q)*.21+time*1.3);g+=d2*.04*cos(dot(d2,q)*.33+time*1.7);g+=d3*.03*cos(dot(d3,q)*.57+time*2.3);g+=d4*.02*cos(dot(d4,q)*1.1+time*3.1);
 float gust=.55+.45*sin(q.x*.013+q.y*.009+time*.11)*sin(q.y*.017-q.x*.006+1.7);g*=gust;
 g+=vec2(.009*cos(q.x*1.9+q.y*.7+time*3.7+sin(q.y*.05)*3.),.009*cos(q.y*2.3-q.x*.5+time*4.1+sin(q.x*.04)*3.));
 float far=clamp(length(cameraPosition-vWPos)/900.,0.,1.);g*=1.-.7*far;
 waterN=normalize(vec3(-g.x,1.,-g.y));normal=normalize((viewMatrix*vec4(waterN,0.)).xyz);}`)
    .replace('#include <opaque_fragment>',`{vec3 V=normalize(cameraPosition-vWPos);float fr=.03+.97*pow(1.-max(dot(waterN,V),0.),5.);outgoingLight=mix(outgoingLight,sky,clamp(fr,0.,.62));
 float edge=1.-smoothstep(.05,.7,vDepth);outgoingLight=mix(outgoingLight,sky*1.05+.05,edge*.22*(.6+.4*sin(vWPos.x*.8+vWPos.z*.6+time*1.5)));}
#include <opaque_fragment>`);};
  wm.customProgramCacheKey=()=>'lakeway-water-1';
  const water=new T.Mesh(g,wm);water.receiveShadow=true;water.name='lake-water';root.add(water);}

 // ---- 地獄谷: rocks, hot pools and steam ----------------------------------------------------------------------
 const rockGeo=geo(new T.IcosahedronGeometry(1,1)),rockMat=mat(new T.MeshStandardMaterial({color:'#ffffff',roughness:.95,flatShading:true}));
 {const p=rockGeo.attributes.position;for(let i=0;i<p.count;i++){const k=.82+.3*terrainRandom(Math.round(p.getX(i)*7)+Math.round(p.getY(i)*13)*17+Math.round(p.getZ(i)*5)*131);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k);}rockGeo.computeVertexNormals();}
 const ROCKS=520,rocks=new T.InstancedMesh(rockGeo,rockMat,ROCKS);rocks.castShadow=true;rocks.receiveShadow=true;
 {const o=new T.Object3D(),tint=['#8a857b','#78726a','#9b958a','#6c665e','#8f8170'].map(h=>new T.Color(h));let n=0;
  for(let i=0;i<20000&&n<ROCKS;i++){const r=Math.sqrt(terrainRandom(i*3+11))*1.12,a=terrainRandom(i*3+12)*Math.PI*2,[x,y]=hellPoint(r,a);if(!inLakePatch(x,y,-30))continue;
   // Boulders gather at the foot of the walls and round the vents; the open floor has few.
   const vent=Math.min(...ventMap.map(v=>Math.hypot(x-v[0],y-v[1]))),wall=Math.exp(-(((r-.78)/.16)**2)),want=.08+.9*wall+.7*Math.exp(-vent/30);if(terrainRandom(i*3+14)>want)continue;
   const h=lakewayTerrainHeight(x,y),big=terrainRandom(i*3+13),s=1.2+big*big*(wall>.5?9:5);
   o.position.set(x,h-s*.3,-y);o.rotation.set(terrainRandom(i+1)*3,terrainRandom(i+2)*3,terrainRandom(i+3)*3);o.scale.set(s*(.85+terrainRandom(i+4)*.5),s*(.55+terrainRandom(i+5)*.35),s*(.85+terrainRandom(i+6)*.5));o.updateMatrix();
   rocks.setMatrixAt(n,o.matrix);rocks.setColorAt(n,tint[Math.floor(terrainRandom(i+7)*tint.length)]);n++;}
  rocks.count=n;}
 root.add(rocks);
 {const pm=mat(new T.MeshStandardMaterial({color:'#a9d2c6',roughness:.25,metalness:.05}));
  for(const [r,a,size]of HELL_POOLS){const [x,y]=hellPoint(r,a),h=lakewayTerrainHeight(x,y),m=new T.Mesh(geo(new T.CircleGeometry(size,20)),pm);m.rotation.x=-Math.PI/2;m.scale.set(1,.75,1);m.rotation.z=a;m.position.set(x,h+.6,-y);root.add(m);
   const rim=new T.Mesh(geo(new T.RingGeometry(size*.98,size*1.2,20)),mat(new T.MeshStandardMaterial({color:'#d6cf9b',roughness:1})));rim.rotation.copy(m.rotation);rim.scale.copy(m.scale);rim.position.set(x,h+.5,-y);root.add(rim);}}
 // Steam: soft puffs that rise, drift with the wind, swell and fade. All the movement happens in the shader.
 const steamTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
   for(let k=0;k<7;k++){const px=64+(k?Math.cos(k*2.1)*20:0),py=64+(k?Math.sin(k*2.1)*18:0),r=k?34:52,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;})();
 const steamUniforms={time:{value:0},map:{value:steamTex},viewH:{value:800},tint:{value:new T.Color('#f3f2ec')},wind:{value:new T.Vector2(7,3.5)}};
 const steamMat=mat(new T.ShaderMaterial({uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{}]),fog:true,transparent:true,depthWrite:false,
  vertexShader:`attribute float seed;attribute float strength;uniform float time;uniform float viewH;uniform vec2 wind;varying float vAlpha;varying float vSpin;
#include <fog_pars_vertex>
void main(){float rate=.05+.03*fract(seed*7.13);float age=fract(time*rate+seed);vec3 p=position;float k=sqrt(age);
 p.y+=k*(34.+38.*strength)+age*8.;p.x+=wind.x*age*age*26.+sin(seed*40.+time*.3)*9.*k;p.z+=-wind.y*age*age*26.+cos(seed*31.+time*.25)*9.*k;
 vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
 float size=(10.+64.*k)*strength;gl_PointSize=size*projectionMatrix[1][1]*viewH*.5/max(1.,-mvPosition.z);
 vAlpha=smoothstep(0.,.1,age)*(1.-smoothstep(.35,1.,age))*.5;vSpin=seed*6.28;
#include <fog_vertex>
}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 tint;varying float vAlpha;varying float vSpin;
#include <fog_pars_fragment>
void main(){vec2 c=gl_PointCoord-.5;float s=sin(vSpin),k=cos(vSpin);c=vec2(c.x*k-c.y*s,c.x*s+c.y*k)+.5;vec4 t=texture2D(map,c);gl_FragColor=vec4(tint,t.a*vAlpha);if(gl_FragColor.a<.004)discard;
#include <fog_fragment>
}`}));
 Object.assign(steamMat.uniforms,steamUniforms);
 {const p=[],seed=[],strength=[];HELL_VENTS.forEach(([r,a,st],v)=>{const [x,y]=hellPoint(r,a),h=lakewayTerrainHeight(x,y),n=Math.round(40+44*st);for(let k=0;k<n;k++){p.push(x+(terrainRandom(v*97+k)-.5)*8,h+1,-(y+(terrainRandom(v*61+k)-.5)*8));seed.push((k+terrainRandom(v*13+k)*.6)/n);strength.push(st*(.7+.5*terrainRandom(v*7+k)));}});
  // A few small vents at the station's feet so the steam is close by there too.
  const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('seed',new T.Float32BufferAttribute(seed,1));g.setAttribute('strength',new T.Float32BufferAttribute(strength,1));
  const steam=new T.Points(g,steamMat);steam.frustumCulled=false;steam.renderOrder=6;steam.name='hell-steam';steam.onBeforeRender=r=>{const v=new T.Vector2();r.getDrawingBufferSize(v);steamUniforms.viewH.value=v.y;};root.add(steam);}

 // ---- Trees ---------------------------------------------------------------------------------------------
 let treeCount=0;
 if(forest){const LEAVES=76000,STEMS=12500,leaves=new T.InstancedMesh(forest.leafGeo,forest.leaf,LEAVES),stems=new T.InstancedMesh(forest.stemGeo,forest.stem,STEMS);root.add(leaves,stems);
  const o=new T.Object3D(),col=new T.Color();let li=0,si=0;
  const addStem=(a,b,r)=>{if(si>=STEMS)return;const p=new T.Vector3(...a),q=new T.Vector3(...b);o.position.copy(p).add(q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize());o.scale.set(r,p.distanceTo(q),r);o.rotation.setFromQuaternion(o.quaternion);o.updateMatrix();stems.setMatrixAt(si++,o.matrix);};
  const addLeaf=(x,h,y,w,angle,tilt,seed)=>{if(li>=LEAVES)return;o.position.set(x,h,-y);o.rotation.set(tilt,angle,terrainRandom(seed)*.6-.3);o.scale.set(w,w*.67,1);o.updateMatrix();leaves.setMatrixAt(li,o.matrix);leaves.setColorAt(li++,col.setHSL(.22+terrainRandom(seed+2)*.05,.2,.62+terrainRandom(seed+3)*.12));};
  const plant=(i,x,y,h,low)=>{const cedar=!low&&i%3===0,tall=low?.6+terrainRandom(i+31)*1.1:6+terrainRandom(i+31)*6,radius=low?.45+terrainRandom(i+9)*.45:cedar?tall*.18:tall*.35;
   addStem([x,h,-y],[x,h+tall*.65,-y],low?.055:.16+tall*.01);
   const tiers=low?3:cedar?7:5;for(let k=0;k<tiers;k++){const angle=i*2.399+k*2.4,level=low?.25+k*.25:cedar?.2+k*.1:.35+k*.11,spread=radius*(cedar?1-level:Math.sin(level*Math.PI)),bx=x+Math.cos(angle)*spread,by=y+Math.sin(angle)*spread,bh=h+tall*level;
    addStem([x,h+tall*(level-.12),-y],[bx,bh,-by],low?.025:.045);for(let j=0;j<3;j++)addLeaf(bx,bh+tall*.1,by,low?.8:cedar?Math.max(1,spread*1.7):radius*1.15,angle+j*Math.PI/3,.2+(j===2?1:0),i*31+k*3+j);}
   for(let k=0;k<(low?12:22);k++){const angle=terrainRandom(i*51+k)*Math.PI*2,level=.35+terrainRandom(i*39+k)*.65,rr=radius*Math.sin(level*Math.PI)*Math.sqrt(terrainRandom(i*71+k));addLeaf(x+Math.cos(angle)*rr,h+tall*level,y+Math.sin(angle)*rr,low?.9:cedar?1.5:2.1,angle,terrainRandom(i+k)*1.8-.9,i*19+k);}};
  // Height of the drawn ground (the 14 m patch grid, split into triangles as the plane geometry splits them), so a
  // tree on a sharp crest or in a hollow stands on what is drawn, not on the smooth terrain between grid points.
  const gdx=W/nx,gdy=Hh/ny,gh=(i,j)=>gp.getY(j*(nx+1)+i);
  const drawnHeight=(x,y)=>{if(x>=hellFine.x0&&x<=hellFine.x1&&y>=hellFine.y0&&y<=hellFine.y1)return lakewayTerrainHeight(x,y);
   const k=x<P.notch.x?WEST.step:1,fx=(x-P.x0)/gdx/k,fy=(P.y1-y)/gdy/k,i=Math.max(0,Math.min(nx/k-1,Math.floor(fx))),j=Math.max(0,Math.min(ny/k-1,Math.floor(fy))),u=fx-i,v=fy-j,H=(a,b)=>gh(a*k,b*k);
   return u+v<=1?H(i,j)+(H(i+1,j)-H(i,j))*u+(H(i,j+1)-H(i,j))*v:H(i+1,j+1)+(H(i,j+1)-H(i+1,j+1))*(1-u)+(H(i+1,j)-H(i+1,j+1))*(1-v);};
  const stationClear=(x,y)=>LAKEWAY_STATIONS.some((s,k)=>Math.hypot(x-s.x,y-s.y)<(k===2?75:48));
  for(let i=0;i<60000&&treeCount<2000;i++){
   // Near the second section (the cabins pass low there), round the lake station and along the first section's ends.
   const pick=terrainRandom(i*5+1);let x,y;
   if(pick<.62){const d=terrainRandom(i*5+2)*900,q=(terrainRandom(i*5+3)-.5)*2*(40+terrainRandom(i*5+4)**1.5*230);[x,y]=lakewaySectionPoint(1,d,q);}
   else if(pick<.85){const a=terrainRandom(i*5+2)*Math.PI*2,r=60+terrainRandom(i*5+3)*260;x=LAKEWAY_STATIONS[2].x+Math.cos(a)*r;y=LAKEWAY_STATIONS[2].y+Math.sin(a)*r;}
   else if(pick<.9){// round the lake, on the slopes just above the beach
    const a=terrainRandom(i*5+2)*Math.PI*2,w=lakeWobble(a)*(1.04+terrainRandom(i*5+3)**1.4*.4),u=Math.cos(a)*LAKE.along*w,v=Math.sin(a)*LAKE.across*w;x=LAKE_CENTRE[0]+u*LAKE_AXES[0]-v*LAKE_AXES[1];y=LAKE_CENTRE[1]+u*LAKE_AXES[1]+v*LAKE_AXES[0];}
   else if(pick<.95){// on the islands
    const isl=LAKE_ISLANDS[terrainRandom(i*5+2)<.8?0:1],a=terrainRandom(i*5+3)*Math.PI*2,r=Math.sqrt(terrainRandom(i*5+4))*.85,u=isl.u+Math.cos(a)*isl.ru*r,v=isl.v+Math.sin(a)*isl.rv*r;x=LAKE_CENTRE[0]+u*LAKE_AXES[0]-v*LAKE_AXES[1];y=LAKE_CENTRE[1]+u*LAKE_AXES[1]+v*LAKE_AXES[0];}
   else{const d=terrainRandom(i*5+2)*880,q=(terrainRandom(i*5+3)-.5)*2*(30+terrainRandom(i*5+4)*260);[x,y]=lakewaySectionPoint(0,d,q);}
   if(!inLakePatch(x,y,-40)||stationClear(x,y))continue;const h=lakewayTerrainHeight(x,y),kind=lakewayGround(x,y,h);
   if(kind!=='forest'&&!(kind==='rim'&&terrainRandom(i+77)<.25))continue;if(h<LAKE.level+4)continue;
   const near=lakewayNearest(x,y);if(near.distance<9&&near.rope-h<34)continue;
   plant(i,x,y,drawnHeight(x,y)-.3,kind==='rim'||terrainRandom(i+99)<.12);treeCount++;}
  // Trees in the outer planters on the quay (16.5 m out, 42 m either side); the inner ones, in front of the station, stay low
  // so the view from the cabins over the lake is clear.
  {const L=LAKEWAY_SECTIONS[1].length;[[16.5,42],[16.5,-42]].forEach(([a,z],k)=>{const [x,y]=lakewaySectionPoint(1,L+a,z);plant(90001+k*7,x,y,QUAY.level+1.25,false);treeCount++;});}
  leaves.count=li;stems.count=si;leaves.instanceMatrix.needsUpdate=true;stems.instanceMatrix.needsUpdate=true;if(leaves.instanceColor)leaves.instanceColor.needsUpdate=true;
  leaves.castShadow=false;leaves.receiveShadow=true;}

 // ---- Line: ropes, towers, stations ---------------------------------------------------------------------
 const m=mesher(),gl=mesher(4),signs=[];
 const kit=createLightKit(),lights=kit.builder();
 const steel=lin('#c3ccca'),steelDark=lin('#56626a'),concrete=lin('#a9a89c'),concreteDark=lin('#8b8a80'),paving=lin('#c4c1ae'),cream=lin('#eadfc4'),roofCol=lin('#3e5466'),roofDark=lin('#2d3f4c'),yellow=lin('#e2bd3f'),red=lin('#b5402f'),ropeCol=lin('#23272a'),wood=lin('#7a5c40'),black=lin('#1d2023'),deck=lin('#8f7a5f');
 // A frame placed at a station: local a = along `yaw`, h = up from the station floor, z = to the right.
 const frame=(ox,oy,floor,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw);return {p:([a,h,z])=>[ox+c*a+s*z,floor+h,-(oy+s*a-c*z)],n:([a,h,z])=>[c*a+s*z,h,-(s*a-c*z)],ground:(a,z)=>lakewayTerrainHeight(ox+c*a+s*z,oy+s*a-c*z)-floor};};
 const withFrame=(f,fn)=>{m.xf=f;gl.xf=f;lights.transform(f.p);fn();m.xf=null;gl.xf=null;lights.transform(null);};
 // Ropes: two track ropes and the haul rope per lane, sampled every 4 m.
 {const rp=[];for(const s of LAKEWAY_SECTIONS){const d0=s.flat[0]*.4,d1=s.length-s.flat[1]*.4;for(const lane of[-1,1])for(const off of[-.45,.45,0]){const pts=[];for(let d=d0;d<=d1+.01;d+=4){const [x,y]=lakewaySectionPoint(s.k,Math.min(d,d1),lane*G+off);pts.push(map3(x,y,s.height(Math.min(d,d1))+(off?0:-.3)));}
   m.tube(pts,off?.05:.034,4,ropeCol);for(let i=1;i<pts.length;i++)rp.push(...pts[i-1],...pts[i]);}}
  const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(rp,3));const lines=new T.LineSegments(g,mat(new T.LineBasicMaterial({color:'#2c3135',transparent:true,opacity:.55})));lines.name='lakeway-rope-lines';root.add(lines);}
 // Towers on the slope down to the lake: steel lattice, a cross arm with a saddle per lane, red lamps on top.
 for(const t of LAKEWAY_TOWERS[1]){const s=LAKEWAY_SECTIONS[1],[x,y]=lakewaySectionPoint(1,t.d,0),g0=Math.min(...[-5,0,5].flatMap(a=>[-5,0,5].map(z=>lakewayTerrainHeight(...lakewaySectionPoint(1,t.d+a,z))))),top=t.top-1.1,height=top-g0;
  const f=frame(x,y,0,LAKEWAY_YAWS[1]);withFrame(f,()=>{const base=lakewayTowerBase(height),head=LAKEWAY_TOWER_HEAD.head,K=LAKEWAY_TOWER_HEAD;m.box(-base-1,base+1,g0-1.5,g0+.8,-base-1,base+1,concrete);
   const leg=(sa,sz,k)=>[sa*(base+(head-base)*k),g0+.8+(top-g0-.8)*k,sz*(base+(head-base)*k)];
   for(const sa of[-1,1])for(const sz of[-1,1])m.beam(leg(sa,sz,0),leg(sa,sz,1),.45,steelDark);
   const levels=Math.max(3,Math.round(height/7));for(let i=0;i<levels;i++){const k0=i/levels,k1=(i+1)/levels;for(const [sa,sz,ta,tz]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){m.beam(leg(sa,sz,k0),leg(ta,tz,k1),.16,steel);m.beam(leg(ta,tz,k0),leg(sa,sz,k1),.16,steel);m.beam(leg(sa,sz,k1),leg(ta,tz,k1),.18,steel);}}
   // The hanger hangs between each lane's two track ropes (G±.45), so nothing may stand within .3 of a lane's centre below
   // the ropes, nor within .6 of it beside the carriage. The arm carries the inner saddle; an outer stub carries the
   // outer one and is tied back over the carriage by a yoke.
   m.box(-1.2,1.2,top-.2,top+.6,-K.arm,K.arm,steelDark);
   for(const lane of[-1,1]){const at=(a,b)=>[Math.min(lane*a,lane*b),Math.max(lane*a,lane*b)];
    for(const z of[G-.45,G+.45]){m.box(-3.2,3.2,top+.6,top+.98,...at(z-.12,z+.12),steel);m.box(-.4,.4,top+.6,top+1.03,...at(z-.16,z+.16),yellow);}
    m.box(-1.2,1.2,top-.2,top+.6,...at(...K.stub),steelDark);
    for(const [z0,z1] of K.posts)m.box(-.22,.22,top+.6,top+2.7,...at(z0,z1),steelDark);m.box(-.22,.22,top+2.4,top+2.7,...at(K.posts[0][0],K.posts[1][1]),steelDark);}
   for(const s2 of[-1,1]){lights.box(0,top+2.85,s2*(G+.8),.26,.22,.26,LAMP_RED);lights.glow(0,top+2.95,s2*(G+.8),LAMP_RED,true);}});}
 // Signs: a name board drawn on a canvas.
 const sign=(text,pos,yaw,w,{bg='#f5efdc',fg='#2c4152',band='#3e5466'}={})=>{const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,128);x.fillStyle=band;x.fillRect(0,0,512,14);x.fillRect(0,114,512,14);x.fillStyle=fg;
  let size=text.length>8?48:64;x.font=`bold ${size}px sans-serif`;x.textAlign='center';x.textBaseline='middle';while(x.measureText(text).width>480&&size>20){size-=4;x.font=`bold ${size}px sans-serif`;}x.fillText(text,256,68);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.push(t);const mm=mat(new T.MeshBasicMaterial({map:t})),g=geo(new T.PlaneGeometry(w,w/4)),o=new T.Group();for(const flip of[0,Math.PI]){const s=new T.Mesh(g,mm);s.rotation.y=flip;s.position.z=flip?-.02:.02;o.add(s);}o.position.set(...pos);o.rotation.y=yaw;root.add(o);signs.push(o);return o;};
 // A station: a deck on pillars (or a solid base on low ground), a pit for the cabins, platforms each side and
 // in the middle, glazed side walls, a slate roof. `len` = roof length from the centre; `back` = how far behind it reaches.
 // Floors laid with stone slabs (one mesh, built with the lake quay below): [frame, a0, a1, z0, z1, height].
 const paved=[];
 function stationBody(f,{len,back,turn,width=10.5,name,yawWorld,entrance=0,endWall=true}){
  const top=8.6,roofY=8.2,floorPit=-1.05;
  for(const [z0,z1] of[[-width,-4.75],[4.75,width]])paved.push([f,-back,len,z0,z1,.012]);paved.push([f,turn?3.6:-back,len,-1.75,1.75,.012]);if(turn)paved.push([f,-back,-4.9,-width,width,.012]);
  // Supports: concrete under the deck down to the ground.
  for(let a=-back+1.5;a<=len-1;a+=5.5)for(const z of[-width+1.2,0,width-1.2]){const g=f.ground(a,z);if(g<floorPit-1.5)m.box(a-.55,a+.55,g-1,floorPit-1.2,z-.55,z+.55,concrete);}
  m.box(-back,len,floorPit-1.25,floorPit,-width,width,concreteDark);
  // Lane pits at -1.05, platforms at 0.
  m.box(turn?3.6:-back,len,floorPit,0,-1.75,1.75,paving);
  for(const sd of[-1,1]){m.box(-back+(turn?0:0),len,floorPit,0,sd*4.65,sd*width,paving);m.box(-back,len,0,.05,sd*4.62,sd*4.75,yellow);}
  if(turn)m.box(-back,-3.6-1.3,floorPit,0,-width,width,paving);
  m.box(3.6,len,0,.05,1.62,1.75,yellow);m.box(3.6,len,0,.05,-1.75,-1.62,yellow);
  // Columns, the roof and the glass walls.
  for(let a=-back;a<=len+.01;a+=(len+back)/Math.max(2,Math.round((len+back)/7)))for(const sd of[-1,1]){m.box(a-.18,a+.18,0,roofY,sd*width-.18,sd*width+.18,steelDark);}
  m.box(-back-.8,len+1.2,roofY,top,-width-1,width+1,roofCol);m.box(-back-.8,len+1.2,top,top+.15,-width-.6,width+.6,roofDark);
  m.box(-back,len,roofY-.25,roofY,-width,width,lin('#e9e6dc'));
  for(const sd of[-1,1]){m.box(-back,len,0,1,sd*width-.12,sd*width+.12,cream);gl.quad([[-back,1,sd*width],[len,1,sd*width],[len,roofY-.3,sd*width],[-back,roofY-.3,sd*width]],[.62,.74,.8,.32],[0,0,sd]);}
  // The end wall behind the wheel: waist-high, then glass, so a rider going round sees out (at the lake: the lake).
  if(endWall){m.box(-back-.12,-back+.12,0,1,-width,width,cream);gl.quad([[-back,1,width],[-back,1,-width],[-back,roofY-.3,-width],[-back,roofY-.3,width]],[.62,.74,.8,.32],[-1,0,0]);}
  // The guide rail the cabins run on inside, at the hanger pivot height, and its hangers from the roof.
  for(const sd of[-1,1]){m.box(turn?0:-back,len,H-.18,H+.06,sd*G-.16,sd*G+.16,steelDark);for(let a=(turn?1:-back+1);a<len;a+=5)m.box(a-.07,a+.07,H+.06,roofY-.25,sd*G-.07,sd*G+.07,steel);}
  if(turn){const n=18;for(let i=0;i<n;i++){const a0=Math.PI/2+i/n*Math.PI,a1=Math.PI/2+(i+1)/n*Math.PI;m.beam([Math.cos(a0)*G,H-.06,Math.sin(a0)*G],[Math.cos(a1)*G,H-.06,Math.sin(a1)*G],.3,steelDark,.24);}
   m.cyl([0,H+.7,0],1,G-.15,.35,28,red);m.cyl([0,H+.7,0],1,.8,.6,12,steelDark);m.box(-2.2,2.2,H+1.1,roofY-.25,-2.2,2.2,lin('#78808a'));}
  // Lamps under the roof and pools of light on the platforms.
  for(let a=4;a<len;a+=7)for(const z of[-7.3,0,7.3]){lights.box(a,roofY-.32,z,1.6,.06,.26,LAMP_WARM);lights.glow(a,roofY-.38,z,LAMP_WARM);lights.floor(a,.06,z,4,z?3.4:2.6);}
 }
 const S=LAKEWAY_STATIONS;
 // 山頂: beside the big ropeway's top station; a covered walkway joins the two platforms.
 {const st=S[0],f=frame(st.x,st.y,LAKEWAY_FLOORS[0],LAKEWAY_YAWS[0]);
  withFrame(f,()=>{stationBody(f,{len:LAKEWAY_ROOF.end,back:7,turn:true});
   // Walkway to the big ropeway: from the left platform out to the side and back towards it.
   m.box(-6,-1,-1.05,0,10.5,17,paving);m.box(-6,-1,0,.9,16.9,17.1,steel);m.box(-6,-1,3.1,3.35,10.5,17.2,roofCol);for(const a of[-5.8,-1.2])m.box(a-.1,a+.1,0,3.1,16.9,17.1,steelDark);
   for(let a=-5;a<0;a+=2.5){const g=f.ground(a,14);if(g<-2.5)m.box(a-.3,a+.3,g-1,-1.1,13.7,14.3,concrete);}});
  sign('ロープウェイ 地獄谷・湖ゆき',f.p([LAKEWAY_ROOF.end+1.25,7.2,0]),LAKEWAY_YAWS[0]+Math.PI/2,10);
  sign('山頂',f.p([LAKEWAY_ROOF.end/2,9.3,-11.6]),LAKEWAY_YAWS[0]+Math.PI,8);
  sign('山頂',f.p([LAKEWAY_ROOF.end/2,9.3,11.6]),LAKEWAY_YAWS[0],8);}
 // 地獄谷: a through station on the knoll, bent in the middle, with a viewing deck over the basin.
 {const st=S[1];
  for(const [k,yaw,len] of[[0,LAKEWAY_YAWS[0]+Math.PI,LAKEWAY_ROOF.middle],[1,LAKEWAY_YAWS[1],LAKEWAY_ROOF.middle]]){const f=frame(st.x,st.y,LAKEWAY_FLOORS[1]-(k?.001:0),yaw);withFrame(f,()=>stationBody(f,{len,back:k?0:2,turn:false,endWall:false}));
   sign(k?'地獄谷':'地獄谷',f.p([len+1.25,7.2,0]),yaw+Math.PI/2,7);}
  // Where the two halves meet at an angle: a round pit floor and roof cover the joint (no walls across the lanes).
  {const f=frame(st.x,st.y,LAKEWAY_FLOORS[1],0);withFrame(f,()=>{m.cyl([0,-1.65,0],1,10.4,.6,28,paving);m.cyl([0,8.42,0],1,11.4,.2,28,roofCol);m.cyl([0,8.03,0],1,10.4,.17,28,lin('#e9e6dc'));});}
  // Viewing deck on the basin side (to the right going out = the left side of the reversed frame).
  const f=frame(st.x,st.y,LAKEWAY_FLOORS[1],LAKEWAY_YAWS[0]+Math.PI);
  withFrame(f,()=>{m.box(6,26,-1.25,0,-10.5,-22,deck);for(const a of[6.2,26])m.box(a-.08,a+.08,0,1.1,-22,-10.5,steel);m.box(6,26,1.02,1.12,-22.1,-21.9,steel);for(let a=8;a<26;a+=4.5){const g=f.ground(a,-20);if(g<-1.5)m.box(a-.35,a+.35,g-1,-1.25,-20.4,-19.6,concrete);}
   for(let a=6.5;a<26;a+=1.5)m.box(a-.03,a+.03,0,1.05,-21.98,-21.92,steel);});
  sign('地獄谷',f.p([16,2.6,-22.3]),LAKEWAY_YAWS[0],6,{bg:'#3a2f28',fg:'#f6e7bf',band:'#c0442c'});}
 // 湖: the terminus on the quay, the harbour building and a pier into the lake.
 {const st=S[2],yaw=LAKEWAY_YAWS[1]+Math.PI,f=frame(st.x,st.y,LAKEWAY_FLOORS[2],yaw);
  withFrame(f,()=>{stationBody(f,{len:LAKEWAY_ROOF.end,back:7,turn:true});
   // Steps down to the quay at the back.
   for(let i=0;i<6;i++){const y0=-1.05-(i+1)*.6;m.box(-7.5-i*.8-.8,-7.5-i*.8,Math.max(QUAY.level-LAKEWAY_FLOORS[2]-.2,y0-.4),y0+.6,-4,4,paving);}});
  sign('湖',f.p([LAKEWAY_ROOF.end+1.25,7.2,0]),yaw+Math.PI/2,6);sign('湖',f.p([LAKEWAY_ROOF.end/2,9.3,-11.6]),yaw+Math.PI,6);sign('湖',f.p([LAKEWAY_ROOF.end/2,9.3,11.6]),yaw,6);
  // The quay edge, the pier and a harbour building to the side.
  const q=frame(st.x,st.y,QUAY.level,LAKEWAY_YAWS[1]);
  withFrame(q,()=>{m.box(12,24,-7,.15,-46,46,concrete);m.box(23.6,24.1,.15,.45,-46,46,concreteDark);
   m.box(14,92,-.5,.35,-5,5,deck);for(let a=18;a<92;a+=6)for(const z of[-4.4,4.4])m.box(a-.3,a+.3,-6,-.5,z-.3,z+.3,concreteDark);
   for(let a=20;a<92;a+=12)for(const z of[-4.6,4.6]){m.cyl([a,.55,z],1,.22,.2,8,black);}
   m.box(78,96,-.3,.45,-10,10,deck);for(const z of[-9.6,9.6])m.box(78,96,.45,1.4,z-.06,z+.06,steel);
   for(let a=26;a<92;a+=16){m.box(a-.08,a+.08,.35,4.6,-4.85,-4.7,steelDark);lights.box(a,4.7,-4.78,.35,.2,.35,LAMP_WARM);lights.glow(a,4.6,-4.78,LAMP_WARM,true);lights.floor(a,.4,-3.5,4,4);}
   // The quay front: railings either side of the pier, lamps, benches facing the lake, planters and paving joints.
   for(const sz of[-1,1]){const za=sz*6.5,zb=sz*45;for(let z=Math.min(za,zb);z<=Math.max(za,zb)+.01;z+=2.4)m.box(22.95,23.1,.15,1.2,z-.05,z+.05,steelDark);
    for(const y of[.62,1.15])m.box(22.92,23.13,y,y+.07,Math.min(za,zb),Math.max(za,zb),steel);
    for(const z of[12,24,36]){m.box(17.88,18.12,.15,4.6,sz*z-.12,sz*z+.12,steelDark);m.box(17.6,18.4,.15,.45,sz*z-.4,sz*z+.4,steelDark);m.box(17.7,18.3,4.55,4.7,sz*z-.3,sz*z+.3,steelDark);m.box(17.85,18.15,4.7,4.85,sz*z-.15,sz*z+.15,steelDark);lights.box(18,4.22,sz*z,.48,.62,.48,LAMP_WARM);lights.glow(18,4.2,sz*z,LAMP_WARM,true);lights.floor(18,.2,sz*z,7,7);}
    for(const z of[18,30]){m.box(20.4,21.1,.5,.58,sz*z-1.2,sz*z+1.2,wood);m.box(21,21.1,.58,1.05,sz*z-1.2,sz*z+1.2,wood);for(const e of[-1,1])m.box(20.5,21,.15,.5,sz*z+e*1-.06,sz*z+e*1+.06,steelDark);}
    for(const z of[8,42]){m.box(15.5,17.5,.15,.75,sz*z-1,sz*z+1,concreteDark);m.box(15.6,17.4,.75,1.25,sz*z-.9,sz*z+.9,lin('#4f7a45'));}}
   // Harbour building (waiting room and ticket office) on the quay beside the station.
   m.box(-24,-4,.15,5.6,-36,-20,cream);m.box(-25,-3,5.6,6.1,-37,-19,roofCol);gl.quad([[-4,1,-36],[-4,1,-20],[-4,4.8,-20],[-4,4.8,-36]],[.62,.74,.8,.32],[1,0,0]);
   for(const [a,z]of[[-6,-12],[-10,-12],[2,-12]])m.box(a-.9,a+.9,.15,.6,z-.25,z+.25,wood);});
  // Stone paving on the plaza round the station and on the quay, so the ground in front of the cabins reads as a
  // harbour square, not a bare floor: slabs 1.2 m square in a 4.8 m texture, each a slightly different shade.
  {const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#8f8b80';x.fillRect(0,0,512,512);
   for(let i=0;i<4;i++)for(let j=0;j<8;j++){const off=(j%2)*64,r=terrainRandom(i*13+j*7+5),g=176+Math.round(r*34);x.fillStyle=`rgb(${g+8},${g+4},${g-8})`;for(const dx of[0,512])x.fillRect(i*128+off+3-dx,j*64+3,122,58);
    x.fillStyle=`rgba(0,0,0,${.04+.05*terrainRandom(i*5+j*11)})`;x.fillRect(i*128+off+20,j*64+14,40,20);}
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;textures.push(tex);
   const pm=mat(new T.MeshStandardMaterial({map:tex,roughness:.85})),pos=[],uv=[],ix=[];
   const quad=(f,a0,a1,z0,z1,h)=>{const k=pos.length/3;for(const [a,z] of[[a0,z0],[a1,z0],[a1,z1],[a0,z1]]){pos.push(...f.p([a,h,z]));uv.push(a/4.8,z/4.8);}ix.push(k,k+1,k+2,k,k+2,k+3);};
   quad(q,-58,12,-42,42,.04);quad(q,12,23.6,-46,46,.155);for(const v of paved)quad(...v);
   const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
   // Each quad faces up whichever way its frame turns.
   {const nm=g.attributes.normal;for(let t=0;t<ix.length;t+=6)if(nm.getY(ix[t])<0)for(const o of[0,3]){const v=ix[t+o+1];ix[t+o+1]=ix[t+o+2];ix[t+o+2]=v;}g.setIndex(ix);g.computeVertexNormals();}
   const paving=new T.Mesh(g,pm);paving.receiveShadow=true;paving.name='quay-paving';root.add(paving);}
  sign('湖の港',q.p([-3.8,5.2,-28]),LAKEWAY_YAWS[1]+Math.PI/2,7,{bg:'#f5efdc',fg:'#1f4f78',band:'#1f63a8'});}
 lights.build(root,'lakeway-night');
 const staticMat=mat(new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.1})),glassMat=mat(new T.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.08,metalness:.3,depthWrite:false}));
 const statics=new T.Mesh(geo(m.geometry()),staticMat);statics.castShadow=true;statics.receiveShadow=true;root.add(statics);
 const glazing=new T.Mesh(geo(gl.geometry()),glassMat);glazing.renderOrder=2;root.add(glazing);

 // ---- Cabins ----------------------------------------------------------------------------------------------
 // One built cabin per paint gives the shapes; every cabin on the loop is an instance of them (closed doors).
 // The cabin someone rides is a real, separately built cabin so its doors open.
 const cabinMats=ropewayCabinMaterials();mats.push(cabinMats.paint,cabinMats.glass);
 const paints=[...new Set(LAKEWAY_CABIN_PAINTS)],byPaint=paints.map(p=>buildRopewayCabin(PAINT_ID[p],cabinMats));byPaint.forEach(b=>{b.setDoors(0);geos.push(...b.geometries);});
 const ref=byPaint[0],shellOf=b=>b.hang.children[0].geometry,glassOf=b=>b.hang.children[1].geometry,doorsOf=b=>b.hang.children[2].geometry;
 const paintOf=i=>paints.indexOf(LAKEWAY_CABIN_PAINTS[i%LAKEWAY_CABIN_PAINTS.length]);
 const count=paints.map((_,k)=>Array.from({length:LAKEWAY_CABIN_COUNT},(_,i)=>i).filter(i=>paintOf(i)===k).length);
 const carriages=new T.InstancedMesh(ref.carriage.geometry,cabinMats.paint,LAKEWAY_CABIN_COUNT),glassI=new T.InstancedMesh(glassOf(ref),cabinMats.glass,LAKEWAY_CABIN_COUNT),doorsI=new T.InstancedMesh(doorsOf(ref),cabinMats.glass,LAKEWAY_CABIN_COUNT);
 const shells=byPaint.map((b,k)=>new T.InstancedMesh(shellOf(b),cabinMats.paint,count[k]));
 for(const o of[carriages,glassI,doorsI,...shells]){o.frustumCulled=false;root.add(o);}shells.forEach(s=>{s.castShadow=true;});glassI.renderOrder=2;doorsI.renderOrder=3;
 // Inside lamps for the instanced cabins: their glass glows at night (setGlassGlow); the ridden one also has lamps.
 const riderCabins=byPaint.map((_,k)=>{const c=buildRopewayCabin(PAINT_ID[paints[k]],cabinMats);geos.push(...c.geometries);c.g.visible=false;root.add(c.g);const inside=kit.builder();for(const s of[-1,1])inside.box(0,-H+2.15,s*.25,3.2,.03,.14,[1,.95,.82]);inside.glow(0,-H+1.5,0,LAMP_WARM.map(v=>v*.6));inside.build(c.hang,'lakeway-cabin-lamps');return c;});
 const o=new T.Object3D(),hang=new T.Object3D();
 let shown=true,rider=-1,last=null;
 function update(time,ride=-1){
  rider=ride;const state=lakewayFrame(time),slot=paints.map(()=>0);last=state;
  state.cabins.forEach((c,i)=>{const p=c.pose,k=paintOf(i),hidden=i===rider;
   o.position.set(p[0],p[3],-p[1]);o.rotation.set(0,p[2],p[4],'YXZ');o.scale.setScalar(hidden?0:1);o.updateMatrix();carriages.setMatrixAt(i,o.matrix);
   o.rotation.set(0,p[2],c.swing,'YXZ');o.updateMatrix();glassI.setMatrixAt(i,o.matrix);doorsI.setMatrixAt(i,o.matrix);shells[k].setMatrixAt(slot[k]++,o.matrix);});
  for(const x of[carriages,glassI,doorsI,...shells])x.instanceMatrix.needsUpdate=true;
  riderCabins.forEach((r,k)=>{const on=rider>=0&&paintOf(rider)===k;r.g.visible=on;if(on){const c=state.cabins[rider],p=c.pose;r.g.position.set(p[0],p[3],-p[1]);r.g.rotation.y=p[2];r.carriage.rotation.z=p[4];r.hang.rotation.z=c.swing;r.setDoors(c.doors);}});
  steamUniforms.time.value=time;waterUniforms.time.value=time;
  return state;}
 function setShown(on){shown=on;root.visible=on;if(outer)outer.geometry.setDrawRange(0,on?outsideCount:Infinity);}
 function setPhase(phase){const level=kit.setPhase(phase);setGlassGlow(cabinMats.glass,level,{strength:.85});setGlassGlow(glassMat,level,{strength:.9});steamUniforms.tint.value.set(phase==='night'?'#7d8792':phase==='sunset'?'#f0d8c6':'#f3f2ec');waterUniforms.sky.value.set(phase==='night'?'#1b2738':phase==='sunset'?'#e4b79a':'#b9d3e6');waterUniforms.deep.value.set(phase==='night'?'#0c2232':'#1d5e86');return level;}
 update(0);setPhase('day');
 const triangles=ground.index.count/3+hellFine.mesh.geometry.index.count/3+(root.getObjectByName('lake-water')?.geometry.index.count||0)/3+m.count()+gl.count()+rocks.count*80+ref.triangles*LAKEWAY_CABIN_COUNT;
 return {root,ready:Promise.resolve(),update,setShown,setPhase,get state(){return last;},get shown(){return shown;},treeCount,triangles,
  dispose(){if(outer)outer.geometry.setDrawRange(0,Infinity);root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const g of geos)g.dispose();for(const x of mats)x.dispose();for(const t of textures)t.dispose();kit.dispose();}};
}
