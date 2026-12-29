import {stableWindows} from './street-view.mjs?v=1';
import * as T from 'three';

// Each tile spans this many metres along its two axes.
const metres={ballast:[2.48,5],standardBallast:[2.48,5],tactile:[.60,.30],coping:[1.2,.30],soffit:[3,1.2],granite:[4,4],glass:[6.4,7.2],stone:[5.6,7.2],shop:[7,3.65]};
// A five-metre-wide track bed. Both gauges use the same deterministic stone mix.
function trackBed(c,g,gauge){
  c.width=128;c.height=256;
  // Tokyo Flight 10's ballast, tie bevels and paired clips, rotated onto
  // the original 2.48 x 5 m tile. Retain the old texel budget and UV pitch.
  let seed=1818;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const gravel=['#8b8278','#534f4c','#696764','#817b76','#4a4947','#a19a91'];
  const layer=g.createImageData(128,256),pixels=layer.data;
  for(let y=0;y<256;y++){
    const band=14*Math.sin(y*.23);
    for(let x=0;x<128;x++){
      const i=4*(128*y+x),shade=85+36*random()-band*Math.cos(x*Math.PI/16);
      pixels[i]=shade;pixels[i+1]=shade*.957;pixels[i+2]=shade*.917;pixels[i+3]=255;
    }
  }
  g.putImageData(layer,0,0);
  for(let i=0;i<3400;i++){
    const x=random()*128,y=random()*256,w=1+random()*2,h=1+random()*2.5;
    rect(x,y+.8,w,h,'#332b2955');
    rect(x,y,w,h,gravel[Math.floor(random()*gravel.length)]);
  }
  const halfTie=gauge>1.2?65:57,offset=gauge*256/10;
  for(let x=16;x<128;x+=32){
    rect(x-7,126-halfTie,16,halfTie*2+4,'#211d1d95');
    rect(x-6,128-halfTie,13,halfTie*2,'#524c46');
    rect(x-6,128-halfTie,11,halfTie*2,'#b4aba0');
    rect(x-6,128-halfTie,1.2,halfTie*2,'#dfd8c9');
    rect(x+4,128-halfTie,1,halfTie*2,'#837b73');
    rect(x-4,139-offset,8,2*offset-22,'#a09a8f');
    for(const sign of [-1,1]){
      const rail=128+sign*offset;
      rect(x-5.5,rail-11,11,22,'#524339');
      rect(x-5,rail-10,9,20,'#736053');
      for(const side of [-1,1]){
        const clip=rail+side*7;
        rect(x-3,clip-2.5,7,5,'#362e29');
        rect(x-3,clip-2,6,4,'#9b7656');
        rect(x-3,clip-2,1,4,'#ecbb8d');
        rect(x-1,clip-1,2.5,2.5,'#353635');
        rect(x-1,clip-1,1,2,'#b4af9e');
      }
    }
  }
  for(const rail of [128-offset,128+offset]){
    const shadow=g.createLinearGradient(0,rail-10,0,rail+13);
    shadow.addColorStop(0,'#24191400');shadow.addColorStop(.5,'#201411bf');shadow.addColorStop(1,'#2b1b1200');
    rect(0,rail-10,128,23,shadow);
  }
  // Central grease trace and rusty runoff near the clips.
  const wear=g.createLinearGradient(0,128-offset-22,0,128+offset+22);
  const edge=22/(offset*2+44);
  for(const [t,c] of [[0,'#79381700'],[edge,'#8c452c61'],[.41,'#50342521'],[.5,'#281e196d'],[.59,'#50342521'],[1-edge,'#8c452c61'],[1,'#79381700']])wear.addColorStop(t,c);
  rect(0,0,128,256,wear);
  for(let i=0;i<1600;i++)rect(random()*128,random()*256,1,1,random()<.5?'#ffffff33':'#15131644');
}
// A single pattern per facade type. Floors and groups of rooms have
// different light levels, with a stable offset for each building.
function windowLights(kind,textures){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d'),stone=kind==='stone';
  g.fillStyle='#000';g.fillRect(0,0,512,512);
  let seed=stone?725:958;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<32;j++){
    const occupancy=.08+.7*rand(),cool=rand()<.48;
    for(let i=0;i<32;){
      const n=1+Math.floor(rand()*7),lit=rand()<occupancy;
      const tone=cool?(rand()<.33?'#b1d4ff':'#fffcdf'):(rand()<.5?'#ffe8ab':'#ffbd68');
      for(let k=0;k<n&&i<32;k++,i++){
        const x=i*16+(stone?3:1),y=j*16+(stone?2:1),w=stone?10:13,h=stone?9:12;
        g.globalAlpha=lit?.49+.5*rand():.1+.18*rand();
        g.fillStyle=lit?tone:'#7bade2';g.fillRect(x,y,w,h);
        if(lit){
          g.fillStyle='#fff8ea';g.fillRect(x,y,w,2);
          g.fillStyle='#261d2e';g.fillRect(x,y+h-3,w,3);
        }
      }
    }
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;textures.push(map);return map;
}

export function createSurfaceArt(kind,textures){
  if(!metres[kind])return null;
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d');
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const circle=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  const track=kind==='ballast'||kind==='standardBallast';
  if(track){
    trackBed(c,g,kind==='ballast'?1.13:1.435);
  }else if(kind==='tactile'){
    rect(0,0,128,128,'#deb44a');
    for(let j=0;j<5;j++)for(let i=0;i<10;i++){
      const x=(i+.5)*12.8,y=(j+.5)*25.6;
      g.save();g.translate(x,y);g.scale(1,2);circle(.6,.7,3.2,'#ae822d');circle(0,0,2.9,'#ebc354');circle(-.65,-.65,1.7,'#f8d878');g.restore();
    }
    for(const x of [0,64])rect(x,0,1,128,'#a78847');
  }else if(kind==='coping'){
    rect(0,0,128,128,'#d7d5ca');
    for(let x=3;x<128;x+=6)rect(x,10,1.4,105,'#aaa99e');
    rect(0,0,2,128,'#797c77');
  }else if(kind==='soffit'){
    rect(0,0,128,128,'#c3c9c3');
    for(let y=0;y<128;y+=16){rect(0,y,128,3,'#86938e');rect(0,y+3,128,2,'#e1e2d8');}
    rect(0,0,2,128,'#808983');
  }else if(kind==='granite'){
    rect(0,0,128,128,'#a59f93');
    const tones=['#d1c8b6','#d8cfbc','#c9c2b4','#d5ccbb','#d3cbbc'];
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=i*32+(j%2)*16;
      rect(x+1,j*16+1,31,15,tones[((i+4)%4*7+j*3)%5]);
    }
    rect(0,0,3,128,'#b9afa0');
  }else if(kind==='shop'){
    rect(0,0,128,128,'#263c42');
    for(let i=0;i<4;i++){
      rect(32*i+2,7,28,101,i%2?'#698389':'#82989a');
      rect(32*i+4,57,24,32,i%2?'#a69579':'#87968b');
      rect(32*i+3,96,26,13,'#35494b');
    }
    rect(0,28,128,3,'#36494a');rect(0,114,128,14,'#67716c');
  }else{
    const stone=kind==='stone';
    rect(0,0,128,128,stone?'#cec6b8':'#889ca2');
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const x=i*32+(stone?5:1),y=j*64+(stone?7:2),w=stone?22:30,h=stone?40:58;
      const glaze=g.createLinearGradient(x,y,x+w*.35,y+h);
      glaze.addColorStop(0,'#a0b5bd');glaze.addColorStop(.54,'#76919c');glaze.addColorStop(1,(i+j)%3?'#566f7b':'#9aa8a9');
      rect(x,y,w,h,glaze);rect(x,y,w,2,'#51656b');rect(x+w-2,y,2,h,'#bcc8c5');
      if(stone)rect(x-2,y+h,w+4,3,'#a49f93');
    }
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;textures.push(map);
  const mat=new T.MeshStandardMaterial({map,roughness:.86});
  const offices=kind==='glass'||kind==='stone';
  if(offices)mat.emissiveMap=windowLights(kind,textures);
  if(kind==='shop')mat.emissiveMap=map;
  const [u,v]=metres[kind];
  // Use the instance's metre dimensions instead of stretching one tile across a building.
  mat.onBeforeCompile=shader=>{
    if(track){
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.167,.147,.133),.86*smoothstep(38.,135.,vViewPosition.z));`);
    }
    if(offices){
      const varying='varying vec3 officeTint;\n';
      shader.vertexShader=varying+shader.vertexShader;
      shader.fragmentShader=varying+shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance *= officeTint;');
    }
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec2 span=abs(normal.y)>.5 ? size.xz : abs(normal.x)>.5 ? size.zy : size.xy;
      vMapUv=uv*span/vec2(${u.toFixed(3)},${v.toFixed(3)});
      ${offices ? `
        vec2 shift=floor(mod(instanceMatrix[3].xz,32.));
        float floorLight=fract(dot(shift,vec2(.347,.713)));
        officeTint=mix(vec3(1.,.85,.65),vec3(.72,.89,1.),fract(shift.x*.316))*(.32+.96*floorLight);
        if(abs(normal.y)>.5)officeTint=vec3(0.);
        vEmissiveMapUv=(vMapUv*vec2(4.,2.)+shift)/32.;` : kind==='shop'?'vEmissiveMapUv=vMapUv;':''}
      ${track ? 'vMapUv=normal.y>.5 ? vec2(uv.x*floor(size.x/.62+.5)/4.,(uv.y-.5)*size.z/5.+.5) : vec2(vMapUv.x,.07+fract(vMapUv.y)*.10);' : ''}`);
  };
  mat.customProgramCacheKey=()=>kind;
  if(offices)stableWindows(mat);
  return mat;
}
