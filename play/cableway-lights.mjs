import * as T from 'three';
// Evening and night lighting for the funicular and the ropeway. No light sources are added: lamps are self-lit
// faces, the floors under them get a soft pool of light, and each lamp gets a glow sprite so it still reads from
// across the valley. Everything here stays hidden by day, so the daytime scene and its draw count do not change.
export function cablewayLightLevels(phase){
 return phase==='night'?{lit:true,lamp:1,pool:.8,halo:1,glass:.5}:phase==='sunset'?{lit:true,lamp:.6,pool:.2,halo:.35,glass:.2}:{lit:false,lamp:0,pool:0,halo:0,glass:0};
}
export const LAMP_WARM=[1,.86,.58],LAMP_WHITE=[1,.97,.88],LAMP_RED=[1,.1,.06],WINDOW_GLOW='#ffd596';
function glowTexture(inner,mid,outer){
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,inner);g.addColorStop(.35,mid);g.addColorStop(1,outer);x.fillStyle=g;x.fillRect(0,0,64,64);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
// One kit per renderer: shared materials, a builder for static or moving lamp sets, and setPhase.
export function createLightKit(){
 const textures=[],geometries=[],objects=[];
 const poolTex=glowTexture('rgba(255,221,157,.5)','rgba(255,221,157,.26)','rgba(255,221,157,0)'),haloTex=glowTexture('rgba(255,255,255,1)','rgba(255,255,255,.28)','rgba(255,255,255,0)');textures.push(poolTex,haloTex);
 // No mipmaps for the sprites: a sprite only a few pixels wide must still show its bright centre, not the blurred average.
 haloTex.generateMipmaps=false;haloTex.minFilter=T.LinearFilter;
 const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const pool=new T.MeshBasicMaterial({map:poolTex,transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 // Glow sprites shrink with distance like everything else, but never below `least` pixels, so a lamp is still a dot from far away.
 const halo=(size,least)=>{const m=new T.PointsMaterial({map:haloTex,vertexColors:true,size,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0});
  m.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('gl_PointSize *= ( scale / - mvPosition.z );','gl_PointSize = max( gl_PointSize * ( scale / - mvPosition.z ), '+least.toFixed(1)+' );');};m.customProgramCacheKey=()=>'cableway-halo-'+least;return m;};
 const halos={small:halo(1.5,4),big:halo(7,8)},materials=[lamp,pool,halos.small,halos.big];
 let level=cablewayLightLevels('day');
 function builder(){
  const L={p:[],c:[]},P={p:[],uv:[]},H={small:{p:[],c:[]},big:{p:[],c:[]}};let xf=null;
  const at=(x,y,z)=>xf?xf([x,y,z]):[x,y,z];
  // A lamp: a box w (x) by h (y) by d (z) around its centre.
  const box=(cx,cy,cz,w,h,d,col)=>{const c=[];for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])c.push(at(cx+sx*w/2,cy+sy*h/2,cz+sz*d/2));
   for(const f of[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){for(const i of[f[0],f[1],f[2],f[0],f[2],f[3]]){L.p.push(...c[i]);L.c.push(...col);}}};
  // A pool of light on a level floor, w by d, centred at (cx, y, cz).
  const floor=(cx,y,cz,w,d)=>{const q=[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].map(([a,b,u,v])=>({p:at(cx+a*w/2,y,cz+b*d/2),u,v}));for(const i of[0,2,1,0,3,2]){P.p.push(...q[i].p);P.uv.push(q[i].u,q[i].v);}};
  const glow=(x,y,z,col,big=false)=>{const h=big?H.big:H.small;h.p.push(...at(x,y,z));h.c.push(...col);};
  function build(parent,name){
   const made=[];
   if(L.p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(L.p,3));g.setAttribute('color',new T.Float32BufferAttribute(L.c,3));made.push(new T.Mesh(g,lamp));}
   if(P.p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.uv,2));const o=new T.Mesh(g,pool);o.renderOrder=1;made.push(o);}
   for(const key of['small','big'])if(H[key].p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(H[key].p,3));g.setAttribute('color',new T.Float32BufferAttribute(H[key].c,3));const o=new T.Points(g,halos[key]);o.renderOrder=4;made.push(o);}
   for(const o of made){o.name=name;o.visible=level.lit;geometries.push(o.geometry);objects.push(o);parent.add(o);}
   return made;
  }
  return {box,floor,glow,build,transform(f){xf=f;},counts:()=>({lamps:L.p.length/108,pools:P.p.length/18,halos:H.small.p.length/3+H.big.p.length/3})};
 }
 function setPhase(phase){
  level=cablewayLightLevels(phase);
  lamp.color.setScalar(level.lit?level.lamp:1);pool.opacity=level.pool;halos.small.opacity=halos.big.opacity=level.halo;
  for(const o of objects)o.visible=level.lit;
  return level;
 }
 return {builder,setPhase,get level(){return level;},objects,dispose(){for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}
// Light from inside a cabin through its glass: the glass glows warm from dusk on (seen from outside only,
// because the panes face outwards and their backs are not drawn).
// Only the see-through parts glow: solid parts drawn with the same material (door frames, alpha 1) stay as they are.
// `strength` scales the glow; `clear` (0-1) lets more of the lit inside show through dark glass from dusk on.
export function setGlassGlow(material,level,{strength=1,clear=0}={}){
 if(!material.userData.glassGlow){material.userData.glassGlow=true;material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR_ALPHA\ntotalEmissiveRadiance *= step( vColor.a, 0.97 );\n#endif');};material.customProgramCacheKey=()=>'cableway-glass';}
 material.emissive.set(WINDOW_GLOW);material.emissiveIntensity=level.glass*strength;material.opacity=1-clear*level.glass/.5;
}
