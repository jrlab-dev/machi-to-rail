import {MOUNTAIN_HOTELS} from './mountain-data.mjs?v=drive-view-1';
import {mountainBedSection,mountainRiverSpans} from './mountain-rail-bed.mjs?v=rail-90';
import {batchMountainBoxes} from './mountain-batching.mjs?v=rail-90';
import {MUSEUM_FRONT_ROAD_SIDE,MOUNTAIN_ROAD,MOUNTAIN_MUSEUM_ROAD,MOUNTAIN_BUS_SPUR,MOUNTAIN_BUS_MERGE,MOUNTAIN_MUSEUM_TURN,museumRoadWidth,MOUNTAIN_ROAD_WIDTH,MOUNTAIN_LOWER_APRON,nearestMountainRoad,MOUNTAIN_TURNTABLE,mountainTurntableState} from './mountain-road.mjs?v=drive-view-2';
import * as T from 'three';
import {createCableCarRenderer} from './cable-car-renderer.mjs?v=cableway-1';
import {createRopewayRenderer} from './ropeway-renderer.mjs?v=lakeway-1';
import {ROPEWAY_SPAN,ROPEWAY_TOWERS,ropewayCoordinates,ropewayRopeHeight} from './ropeway-data.mjs?v=lakeway-1';
// Ground the ropeway needs clear of trees: both stations, the tower feet, and wherever a cabin passes low.
const ropewayClear=(x,y,h)=>{const [d,q]=ropewayCoordinates(x,y),a=Math.abs(q);return a<18&&((d>-14&&d<21)||(d>ROPEWAY_SPAN-21&&d<ROPEWAY_SPAN+11))||ROPEWAY_TOWERS.some(t=>Math.abs(d-t.d)<8&&a<8)||(a<9&&d>0&&d<ROPEWAY_SPAN&&ropewayRopeHeight(d)-h<24);};
import {cableCoordinates,CABLE_SPAN,CABLE_RUN,CABLE_LOWER,CABLE_DIRECTION} from './cable-car-data.mjs?v=cable-1';
const cablePoint=(u,q)=>[CABLE_LOWER[0]+CABLE_DIRECTION[0]*u-CABLE_DIRECTION[1]*q,CABLE_LOWER[1]+CABLE_DIRECTION[1]*u+CABLE_DIRECTION[0]*q];
import {summitCrossingState,SUMMIT_CROSSING,inSummitCrossingSpace} from './mountain-crossing.mjs?v=rail-90';
import {MOUNTAIN_LOWER_GATE,MOUNTAIN_UPPER_GATE} from './mountain-traffic.mjs?v=rail-90';
import {MOUNTAIN_ROUTES,MOUNTAIN_MIDDLE,MOUNTAIN_MUSEUM,museumPoint,inMuseumPlaza,MOUNTAIN_TRACKS,mountainHeight,naturalMountainHeight,MOUNTAIN_RIVER,riverFrame,riverNearest,riverWidth,RIVER_TOWN_START,terrainRandom,mountainTrackNearest,mountainSurfaceHeight} from './mountain-data.mjs?v=drive-view-1';
export function createMountainRenderer(){
 const root=new T.Group();root.name='mountain-course';const mats=[],geos=[],textures=[],labels=[],obj=new T.Object3D();
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.9,...extra});mats.push(m);return m;};
 const geo=g=>(geos.push(g),g),cube=geo(new T.BoxGeometry(1,1,1));
 const textureLoads=[],loader=new T.TextureLoader(),loadTexture=url=>{let resolve,reject;textureLoads.push(new Promise((ok,bad)=>{resolve=ok;reject=bad;}));return loader.load(url,resolve,undefined,reject);},forestTexture=loadTexture(new URL('./assets/landscape/forest-canopy-43.webp',import.meta.url).href),leafTexture=loadTexture(new URL('./assets/landscape/leaf-branch-43.webp',import.meta.url).href);textures.push(forestTexture,leafTexture);for(const tex of [forestTexture,leafTexture]){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;}forestTexture.wrapS=forestTexture.wrapT=T.RepeatWrapping;
 function groundMaterial(){const m=mat('#ffffff',{vertexColors:true});m.onBeforeCompile=shader=>{shader.uniforms.forestMap={value:forestTexture};shader.vertexShader='attribute float forestWeight; varying float vForestWeight; varying vec3 vForestPos; varying vec3 vForestNormal;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvForestPos=position;vForestNormal=normal;vForestWeight=forestWeight;');shader.fragmentShader='uniform sampler2D forestMap; varying float vForestWeight; varying vec3 vForestPos; varying vec3 vForestNormal;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 blend=pow(abs(normalize(vForestNormal)),vec3(4.0));blend/=max(dot(blend,vec3(1.0)),0.001);vec3 forestColor=texture2D(forestMap,vForestPos.yz/95.0).rgb*blend.x+texture2D(forestMap,vForestPos.xz/95.0).rgb*blend.y+texture2D(forestMap,vForestPos.xy/95.0).rgb*blend.z;float groundGrain=0.5+0.25*sin(vForestPos.x*11.0+sin(vForestPos.z*4.0))+0.25*sin(vForestPos.z*17.0+sin(vForestPos.x*3.0));diffuseColor.rgb*=0.96+groundGrain*0.08;diffuseColor.rgb=mix(diffuseColor.rgb,forestColor*1.18,clamp(vForestWeight,0.0,1.0));');};m.customProgramCacheKey=()=> 'mountain-forest-43';return m;}
 const stone=mat('#9b9d8b'),wood=mat('#664f3d'),roof=mat('#394e50'),cream=mat('#e4d4b6'),rail=mat('#758689',{metalness:.65,roughness:.3}),red=mat('#a84f36'),glass=mat('#42616b',{roughness:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),green=mat('#487449');
 function box(x,y,z,w,h,d,m,yaw=0){const o=new T.Mesh(cube,m);o.position.set(x,y,-z);o.scale.set(w,h,d);o.rotation.y=yaw;o.receiveShadow=true;root.add(o);return o;}
 function beam(a,b,width,m){const p=new T.Vector3(a[0],a[2],-a[1]),q=new T.Vector3(b[0],b[2],-b[1]),o=new T.Mesh(cube,m);o.position.copy(p).add(q).multiplyScalar(.5);o.scale.set(width,p.distanceTo(q),width);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());root.add(o);return o;}
 function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#f2eee0';ctx.fillRect(0,0,512,128);ctx.fillStyle='#294b3e';ctx.font='bold 58px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,84);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);const m=new T.SpriteMaterial({map:tex});mats.push(m);const s=new T.Sprite(m);s.position.set(x,y,-z);s.scale.set(43,10.75,1);root.add(s);labels.push(s);}
 const terrain=geo(new T.PlaneGeometry(2200,2150,366,358));terrain.rotateX(-Math.PI/2);const pos=terrain.attributes.position,colors=[],forestWeights=[];
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=-pos.getZ(i)+420,nr=riverNearest(x,y),near=mountainTrackNearest(x,y),roadNear=nearestMountainRoad(x,y),h=mountainHeight(x,y,nr,near,roadNear);pos.setXYZ(i,x,h,-y);const color=new T.Color(nr.distance<riverWidth(nr.y)/2+8?'#a29e89':h>180?'#4c6851':h>20?'#5b7850':'#7c8962');color.multiplyScalar(.88+.15*terrainRandom(Math.floor(x/9)+Math.floor(y/9)*719));colors.push(color.r,color.g,color.b);const opposite=nr.side<0&&x>nr.x+25,forest=opposite?1:Math.max(.13,Math.min(1,(near.distance-70)/110));const summit=x>445&&x<665&&y>660&&y<820;const [cableU,cableQ]=cableCoordinates(x,y),cableClear=cableU>-16&&cableU<CABLE_SPAN+14&&Math.abs(cableQ)<(cableU>CABLE_RUN-8?30:7),bare=cableClear?0:1-.75*Math.max(0,Math.min(1,(h-405)/35));if(cableClear||h>425){const rock=new T.Color(cableClear&&cableU<CABLE_RUN-8?'#7c8468':'#8d8c7c');rock.multiplyScalar(.9+.14*terrainRandom(Math.floor(x/7)+Math.floor(y/7)*613));colors.splice(-3,3,rock.r,rock.g,rock.b);}forestWeights.push(!summit&&roadNear.distance>12&&h>42&&nr.distance>riverWidth(nr.y)/2+30?forest*bare:0);}
 terrain.setAttribute('forestWeight',new T.Float32BufferAttribute(forestWeights,1));terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();const terrainMesh=new T.Mesh(terrain,groundMaterial());terrainMesh.receiveShadow=true;root.add(terrainMesh);
 // Coarse outer slopes continue beyond the detailed valley so no cut mesh edge faces the train.
 const outer=geo(new T.PlaneGeometry(9000,9000,160,160));outer.rotateX(-Math.PI/2);const op=outer.attributes.position,oi=[];
 for(let i=0;i<op.count;i++){const x=op.getX(i),y=-op.getZ(i)+420;op.setXYZ(i,x,naturalMountainHeight(x,y)-.5,-y);}
 const idx=outer.index.array;for(let i=0;i<idx.length;i+=3){const ids=[idx[i],idx[i+1],idx[i+2]],inside=ids.every(k=>Math.abs(op.getX(k))<1060&&-op.getZ(k)>-615&&-op.getZ(k)<1455);if(!inside)oi.push(...ids);}
 outer.setIndex(oi);outer.setAttribute('color',new T.Float32BufferAttribute(Array(op.count*3).fill(1),3));outer.setAttribute('forestWeight',new T.Float32BufferAttribute(Array(op.count).fill(1),1));outer.computeVertexNormals();const outerMesh=new T.Mesh(outer,groundMaterial());root.add(outerMesh);
 function ribbon(points,width,height,m){const vertices=[],indices=[];for(let i=0;i<points.length;i++){const p=points[i],q=points[Math.min(i+1,points.length-1)],a=points[Math.max(0,i-1)],yaw=Math.atan2(q[1]-a[1],q[0]-a[0]);for(const side of[-1,1])vertices.push(p[0]-Math.sin(yaw)*side*(typeof width==='function'?width(p):width)/2,p[2]+height,-p[1]-Math.cos(yaw)*side*(typeof width==='function'?width(p):width)/2);if(i){const k=2*i;indices.push(k-2,k,k-1,k-1,k,k+1);}}const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;root.add(o);}
 const riverMat=mat('#3c858b',{roughness:.38,metalness:.12}),shore=mat('#aaa28d'),road=mat('#747a72'),path=mat('#b3ac99');
 ribbon(MOUNTAIN_RIVER,p=>riverWidth(p[1])+9,-.45,shore);
 ribbon(MOUNTAIN_RIVER,p=>riverWidth(p[1]),0,riverMat);
 const bankPoint=(p,offset)=>{const x=p.x-Math.sin(p.yaw)*offset,y=p.y+Math.cos(p.yaw)*offset;return [x,y,mountainHeight(x,y)+.4];};
 const street=[],lane=[];for(let d=RIVER_TOWN_START-50;d<RIVER_TOWN_START+1030;d+=5){const p=riverFrame(d);const q=bankPoint(p,riverWidth(p.y)/2+17);
  // Keep the riverside road clear of the end of the valley track and its mast.
  if(Math.abs(q[0]-258)<40&&Math.abs(q[1]-100)<34){
   q[0]+=8*Math.pow(1-((q[1]-100)/34)**2,2);
   q[2]=Math.max(...[-3,0,3].map(dx=>mountainHeight(q[0]+dx,q[1])))+.36;
  }
  street.push(q);}
 ribbon(street,6.4,0,road);for(let i=0;i<street.length;i+=4)ribbon(street.slice(i,i+2),.18,.02,cream);
 for(let d=RIVER_TOWN_START-30;d<RIVER_TOWN_START+520;d+=5){const p=riverFrame(d);lane.push(bankPoint(p,-riverWidth(p.y)/2-13));}ribbon(lane,3.2,0,path);
 for(const d of[RIVER_TOWN_START+100,RIVER_TOWN_START+430]){const p=riverFrame(d),span=riverWidth(p.y)+38,a=bankPoint(p,-span/2),b=bankPoint(p,span/2),height=Math.max(a[2],b[2])+1;beam([a[0],a[1],height],[b[0],b[1],height],3.8,stone);for(const side of[-1,1])beam([a[0]+Math.cos(p.yaw)*side*2,a[1]+Math.sin(p.yaw)*side*2,height+2],[b[0]+Math.cos(p.yaw)*side*2,b[1]+Math.sin(p.yaw)*side*2,height+2],.17,red);}
 // Irregular boulders belong to the riverbed and banks, not a repeated border.
 const rockGeo=geo(new T.IcosahedronGeometry(1,0)),rocks=new T.InstancedMesh(rockGeo,shore,180);root.add(rocks);
 for(let i=0;i<180;i++){const p=riverFrame(RIVER_TOWN_START-100+terrainRandom(i+91)*1550),offset=(terrainRandom(i+42)-.5)*riverWidth(p.y)*1.25;obj.position.set(p.x-Math.sin(p.yaw)*offset,p.height-.2,-p.y-Math.cos(p.yaw)*offset);obj.rotation.set(i*.7,i,0);const size=.5+terrainRandom(i+610)*1.7;obj.scale.set(size*1.5,size*.6,size);obj.updateMatrix();rocks.setMatrixAt(i,obj.matrix);}rocks.instanceMatrix.needsUpdate=true;
 const ballastCanvas=document.createElement('canvas');ballastCanvas.width=ballastCanvas.height=128;const bc=ballastCanvas.getContext('2d');bc.fillStyle='#6d6b5e';bc.fillRect(0,0,128,128);for(let i=0;i<3200;i++){const c=Math.floor(70+terrainRandom(i)*95);bc.fillStyle=`rgb(${c},${c-3},${c-12})`;bc.fillRect(terrainRandom(i+1)*128,terrainRandom(i+2)*128,1+terrainRandom(i+3)*3,1+terrainRandom(i+4)*2);}const ballastTexture=new T.CanvasTexture(ballastCanvas);ballastTexture.colorSpace=T.SRGBColorSpace;ballastTexture.wrapS=ballastTexture.wrapT=T.RepeatWrapping;textures.push(ballastTexture);const ballastMat=mat('#c0bba7',{map:ballastTexture});
 function trackBed(points){const vs=[],ix=[];for(let i=0;i<points.length;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const vertex of mountainBedSection(p,yaw))vs.push(...vertex);if(i)for(let j=0;j<3;j++){const k=i*4+j;ix.push(k-4,k,k-3,k-3,k,k+1);}}const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vs,3));const uv=[];for(let i=0;i<vs.length;i+=3)uv.push(vs[i]/5,vs[i+2]/5);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();root.add(new T.Mesh(g,ballastMat));}
 const railTop=mat('#bdc9cf',{roughness:.48,metalness:.16,emissive:'#839ab1',emissiveIntensity:.15});
 const trackPoints=[];
 for(const row of MOUNTAIN_TRACKS){
  const points=row.points;for(let i=0;i<points.length;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];trackPoints.push([p[0],p[1],Math.atan2(b[1]-a[1],b[0]-a[0]),p[2],Math.atan2(b[2]-a[2],Math.hypot(b[0]-a[0],b[1]-a[1]))]);}
  // River crossings get shallow girders; never stretch the ballast down to water.
  for(const span of mountainRiverSpans(points)){
   ribbon(span,7,-1.25,stone);
   for(let i=1;i<span.length;i++){const a=span[i-1],b=span[i],yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const side of [-1,1])beam([a[0]-Math.sin(yaw)*side*2.7,a[1]+Math.cos(yaw)*side*2.7,a[2]-1.8],[b[0]-Math.sin(yaw)*side*2.7,b[1]+Math.cos(yaw)*side*2.7,b[2]-1.8],.7,rail);}
   for(const p of [span[0],span.at(-1)]){const base=mountainSurfaceHeight(p[0],p[1]),h=p[2]-1.3-base;if(h>0)box(p[0],base+h/2,p[1],3,h,6,stone);}
  }
  trackBed(points);ribbon(points,.035,5.7,rail);for(const side of[-1,1])ribbon(points.map((p,i)=>{const next=points[Math.min(i+1,points.length-1)],prev=points[Math.max(0,i-1)],a=Math.atan2(next[1]-prev[1],next[0]-prev[0]);return[p[0]-Math.sin(a)*side*.57,p[1]+Math.cos(a)*side*.57,p[2]];}),.115,.024,railTop);
 }
 const ties=new T.InstancedMesh(cube,wood,trackPoints.length);root.add(ties);trackPoints.forEach((p,i)=>{obj.position.set(p[0],p[3]-.1,-p[1]);obj.rotation.set(0,p[2],p[4]);obj.scale.set(.22,.13,2.3);obj.updateMatrix();ties.setMatrixAt(i,obj.matrix);});ties.instanceMatrix.needsUpdate=true;
 for(let i=0;i<trackPoints.length;i+=18){const p=trackPoints[i],x=p[0]-Math.sin(p[2])*3,y=p[1]+Math.cos(p[2])*3;if(inSummitCrossingSpace(x,y,1))continue;beam([x,y,p[3]],[x,y,p[3]+6.2],.16,rail);beam([x,y,p[3]+5.9],[p[0],p[1],p[3]+5.9],.12,rail);}
 for(const [j,r] of MOUNTAIN_ROUTES.entries()){if(j===3)continue;const p=r.sample(r.length);box(p[0],p[3]+.5,p[1],.3,1,2.3,red);label('折返し '+(j+1),p[0],p[3]+10,p[1]-8);}
 const bridgeHeight=MOUNTAIN_ROUTES[3].sample(MOUNTAIN_ROUTES[3].length)[3];
 // Open truss bridge connects the two mountain slopes.
 box(270,bridgeHeight-1.8,723,240,1.5,12.2,stone);
 for(const side of[-1,1]){const y=723+side*6;beam([150,y,bridgeHeight],[390,y,bridgeHeight],.45,red);beam([150,y,bridgeHeight+11],[390,y,bridgeHeight+11],.45,red);for(let x=150;x<390;x+=24){beam([x,y,bridgeHeight],[x,y,bridgeHeight+11],.35,red);beam([x,y,bridgeHeight],[x+24,y,bridgeHeight+11],.3,red);beam([x,y,bridgeHeight+11],[x+24,y,bridgeHeight],.3,red);}}
 for(const x of[150,390]){const base=mountainHeight(x,720);box(x,(bridgeHeight-2+base)/2,723,6,bridgeHeight-2-base,13,stone);}label('山あいの大橋',270,bridgeHeight+20,720);
 const deckStone=mat('#aba590',{emissive:'#efba7a'});
 const platformLight=mat('#fff1c4',{emissive:'#ffda90'}),edge=mat('#edb646',{emissive:'#ffac38'});
 const windowLight=mat('#577986',{emissive:'#ffc782'}),windowDim=mat('#446474',{emissive:'#ffb669'});
 const windowPane=(f,j,seed)=>[glass,windowLight,windowDim,glass,windowLight][Math.abs(Math.round(f*7+j*3+seed))%5];
 function stationLighting(phase){
  const power=phase==='night'?1:phase==='sunset'?.36:0;
  platformLight.emissiveIntensity=.14+power;
  edge.emissiveIntensity=power*.48;
  deckStone.emissiveIntensity=power*.14;
  red.emissive.set('#e76337');red.emissiveIntensity=power*.18;
  roof.emissive.set('#7fa9aa');roof.emissiveIntensity=power*.073;
  windowLight.emissiveIntensity=power*.8;
  windowDim.emissiveIntensity=power*.26;
 }
 stationLighting('day');
 // Keep every platform trim in the same static batches as the surrounding town.
 function stationBox(p,x,h,z,w,t,d,m){
  const c=Math.cos(p[2]),s=Math.sin(p[2]);
  return box(p[0]+x*c+z*s,p[3]+h,p[1]+x*s-z*c,w,t,d,m,p[2]);
 }
 function platformDetails(name,p,z,side,half,len,top){
  const add=(x,h,v,w,t,d,m)=>stationBox(p,x,h,z+side*v,w,t,d,m);
  add(0,top+.017,.33-half,len*2-.38,.034,.24,edge);
  add(0,top+.016,.065-half,len*2-.24,.032,.10,cream);
  for(const u of [-15,-9,-3,3,9,15]){
   add(u,4.12,-.66,4.6,.088,.19,platformLight);
   add(u,4.05,.58,4.6,.095,.12,wood);
  }
  for(const u of [-11,11]){
   add(u,top+.42,half-.68,3.8,.15,.6,wood);
   add(u,top+.74,half-.42,3.8,.54,.09,wood);
   for(const a of [-1.55,1.55])add(u+a,top+.19,half-.68,.12,.38,.43,rail);
  }
  const back=half-.34;
  for(const x of [-2.5,2.5])add(x,3.28,back,.085,1.8,.085,wood);
  add(0,2.78,back,6.54,1.31,.14,wood);
  add(0,4.31,half+.38,37,.112,.12,platformLight);
  for(const u of [-24,24]){
   add(u,2.5,half-.44,.12,4,.12,wood);
   add(u,4.44,half-1, .13,.12,1.28,wood);
   add(u,4.28,half-1.42,.42,.24,.55,platformLight);
  }
  const c=document.createElement('canvas');c.width=512;c.height=96;
  const ctx=c.getContext('2d');ctx.fillStyle='#fdf0cc';ctx.fillRect(0,0,512,96);
  ctx.fillStyle='#155347';ctx.fillRect(0,82,512,14);ctx.font='bold 60px sans-serif';ctx.textAlign='center';ctx.fillText(name,256,63,485);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;textures.push(tx);
  const m=new T.MeshBasicMaterial({map:tx});mats.push(m);
  const board=new T.Mesh(geo(new T.PlaneGeometry(6.38,1.17)),m),v=z+side*(back-.085);
  board.position.set(p[0]+v*Math.sin(p[2]),p[3]+2.78,-p[1]+v*Math.cos(p[2]));
  board.rotation.y=p[2]+(side>0?Math.PI:0);root.add(board);
  const rear=board.clone();rear.rotation.y+=Math.PI;
  rear.position.x+=.17*side*Math.sin(p[2]);rear.position.z+=.17*side*Math.cos(p[2]);root.add(rear);
 }
 function station(name,r,d,side=1){
  const p=r.sample(d),z=side===1?4.3:-10.3;
  const local=(...args)=>stationBox(p,...args);
  local(0,.25,z,62,.8,5,deckStone);local(0,4.4,z,38,.35,5.8,roof);
  for(const x of[-16,-3.5,3.5,16])local(x,2.5,z+side*1.7,.18,3.5,.18,wood);
  platformDetails(name||'山腹',p,z,side,2.5,31,.65);
  if(name)label(name,p[0],p[3]+10,p[1]-10);
 }
 station('温泉街',MOUNTAIN_ROUTES[0],38);station('山腹',MOUNTAIN_ROUTES[3],MOUNTAIN_MIDDLE);station('',MOUNTAIN_ROUTES[3],MOUNTAIN_MIDDLE,-1);station('見晴らし',MOUNTAIN_ROUTES[3],MOUNTAIN_ROUTES[3].length-36);
 const end=MOUNTAIN_ROUTES[0].sample(0);
 for(const side of [-1,1])stationBox(end,.32,.49,side*.69,.46,1.24,.24,wood);
 stationBox(end,.42,.89,0,.29,.42,2.45,red);
 stationBox(end,.58,.89,0,.045,.14,2.24,cream);
 // Exchange station and sculpture garden between the first two reversals.
 const museumYaw=MOUNTAIN_MUSEUM.pose[2],museumLevel=MOUNTAIN_MUSEUM.pose[3];
 const museumBox=(a,b,h,w,d,height,m)=>{const p=museumPoint(a,b);return box(p[0],museumLevel+h,p[1],w,height,d,m,museumYaw);};
 for(const side of[-4.6,12.6]){museumBox(0,side,.15,76,3.2,.7,deckStone);museumBox(0,side,4.3,36,4,.25,roof);for(const a of[-15,0,15])museumBox(a,side+(side<0?-1:1),2.2,.16,.16,4,wood);museumBox(-19,side,1,5,.55,.22,wood);}
 for(const offset of [-4.6,12.6])platformDetails('森の美術館前',MOUNTAIN_MUSEUM.pose,-offset,offset<0?1:-1,1.6,38,.5);
 const museumSign=museumPoint(0,-6.8);label('森の美術館前',museumSign[0],museumLevel+9,museumSign[1]);
 const pavingMuseum=mat('#d5d1bd'),museumWhite=mat('#ebe6d7'),bronze=mat('#987d54',{metalness:.55,roughness:.4});
 // The bus road runs along the garden front (MUSEUM_FRONT_ROAD_SIDE ±4); the plaza starts behind it at b=-24.5 and a crossing links the platform.
 museumBox(0,-52.75,-1.3,100,56.5,1.8,stone);museumBox(0,-52.75,-.35,100,56.5,.14,pavingMuseum);museumBox(0,(-4+MUSEUM_FRONT_ROAD_SIDE+4.2)/2,-.1,8,-4-(MUSEUM_FRONT_ROAD_SIDE+4.2),.25,pavingMuseum);
 const crossingWhite=mat('#e7e4d5');for(let b=MUSEUM_FRONT_ROAD_SIDE+3.5;b>MUSEUM_FRONT_ROAD_SIDE-3.6;b-=.9)museumBox(0,b,-.318,4,.45,.03,crossingWhite);
 // Low gallery on the far edge, with a recessed glazed frontage.
 museumBox(0,-70,2.8,44,17,6.2,museumWhite);museumBox(0,-60.9,2.8,38,.18,4.6,windowLight);museumBox(0,-68,6.1,48,22,.35,roof);
 for(const a of[-19,-9,1,11,19])museumBox(a,-59,2.7,.3,.3,5.6,wood);
 museumBox(0,-58,.15,12,5,.9,stone);museumBox(0,-55,-.08,14,3,.4,stone);
 const plazaSign=museumPoint(0,-57);label('森の美術館・ちょうこくの庭',plazaSign[0],museumLevel+11,plazaSign[1]);
 for(const [a,b,kind]of[[-28,-36,0],[0,-42,1],[28,-36,2]]){museumBox(a,b,.15,5,5,1,stone);const p=museumPoint(a,b),g=geo(kind===0?new T.TorusGeometry(2.5,.35,8,24):kind===1?new T.IcosahedronGeometry(2.4,0):new T.ConeGeometry(2.1,5,5)),o=new T.Mesh(g,kind===1?red:bronze);o.position.set(p[0],museumLevel+(kind===1?3.2:3.3),-p[1]);o.rotation.y=museumYaw;o.castShadow=true;root.add(o);}
 for(const a of[-40,40])for(const b of[-26,-48,-72]){museumBox(a,b,.7,5,.8,.25,wood);for(const da of[-1.8,1.8])museumBox(a+da,b,.2,.2,.6,.8,stone);}
 const gardenCrown=geo(new T.IcosahedronGeometry(1,1));for(const a of[-46,46])for(const b of[-20,-37,-55,-76]){const entrance=museumPoint(a,b);if(nearestMountainRoad(entrance[0],entrance[1]).distance<12)continue;museumBox(a,b,-.05,3.5,3.5,.5,stone);museumBox(a,b,2,.35,.35,4,wood);const p=museumPoint(a,b),o=new T.Mesh(gardenCrown,green);o.position.set(p[0],museumLevel+4,-p[1]);o.scale.set(2.2,2.8,2.2);root.add(o);}
 const gardenGrass=mat('#71885a'),cedarCrown=geo(new T.ConeGeometry(1,1,7));
 for(const a of[-17,17]){museumBox(a,-35,-.25,9,18,.13,gardenGrass);museumBox(a,-48,.25,8,2.2,1,stone);for(const da of[-2,0,2]){const p=museumPoint(a+da,-48),o=new T.Mesh(gardenCrown,green);o.position.set(p[0],museumLevel+.9,-p[1]);o.scale.set(1.1,.8,1.1);root.add(o);}}
 // A woodland edge around the sculpture garden, kept away from all tracks.
 for(let i=0;i<36;i++){const a=i<18?-58:58,b=-18-(i%18)*4,p=museumPoint(a,b);if(mountainTrackNearest(p[0],p[1]).distance<13||nearestMountainRoad(p[0],p[1]).distance<8)continue;const base=mountainSurfaceHeight(p[0],p[1]),height=5+terrainRandom(i+808)*4;box(p[0],base+height*.35,p[1],.3,height*.7,.3,wood);for(let j=0;j<2;j++){const crown=new T.Mesh(cedarCrown,green);crown.position.set(p[0],base+height*(.55+j*.2),-p[1]);crown.scale.set(2.4-j*.7,height*.65,2.4-j*.7);root.add(crown);}}
 const signals=[];for(const [leg,d,offset]of[[0,MOUNTAIN_LOWER_GATE,-5],[3,MOUNTAIN_UPPER_GATE,11],[MOUNTAIN_MUSEUM.leg,MOUNTAIN_MUSEUM.s+30,-4],[MOUNTAIN_MUSEUM.leg,MOUNTAIN_MUSEUM.s-30,12]]){const p=MOUNTAIN_ROUTES[leg].sample(d),x=p[0]-Math.sin(p[2])*offset,y=p[1]+Math.cos(p[2])*offset;box(x,p[3]+2,y,.15,4,.15,rail);box(x,p[3]+4.2,y,.7,1.1,.4,roof);const sm=mat('#bb3028',{emissive:'#bb3028',emissiveIntensity:.8});const lamp=new T.Mesh(geo(new T.SphereGeometry(.22,8,6)),sm);lamp.position.set(x,p[3]+4.2,-y);root.add(lamp);signals.push(sm);}label('すれちがい待ち',MOUNTAIN_ROUTES[0].sample(MOUNTAIN_LOWER_GATE)[0],MOUNTAIN_ROUTES[0].sample(MOUNTAIN_LOWER_GATE)[3]+13,MOUNTAIN_ROUTES[0].sample(MOUNTAIN_LOWER_GATE)[1]-15);
 // Small plots follow the bend of the river, with foundations anchored to each plot.
 const hotelMats=[cream,mat('#c3b299'),mat('#d3c3a5'),mat('#b7b7a4')],steamMat=mat('#eff4e8',{transparent:true,opacity:.26,depthWrite:false}),steamGeo=geo(new T.IcosahedronGeometry(1,1)),plots=[];
 for(let i=0,d=RIVER_TOWN_START;i<13;i++){
  const p=riverFrame(d),hotel=i===2||i===7||i===10,w=hotel?30+terrainRandom(i)*7:14+terrainRandom(i)*9,depth=hotel?22:15,floors=hotel?4+i%2:2,h=floors*3.1,offset=-riverWidth(p.y)/2-20-depth/2,x=p.x-Math.sin(p.yaw)*offset,y=p.y+Math.cos(p.yaw)*offset,base=mountainHeight(x,y);plots.push({x,y,r:Math.max(w,depth)*.75});
  const b=(lx,ly,lz,bw,bh,bd,m)=>box(x+Math.cos(p.yaw)*lx-Math.sin(p.yaw)*lz,base+ly,y+Math.sin(p.yaw)*lx+Math.cos(p.yaw)*lz,bw,bh,bd,m,p.yaw);
  b(0,-.8,0,w+2,2,depth+2,stone);b(0,h/2,0,w,h,depth,hotelMats[i%4]);b(0,h+.4,0,w+2,.6,depth+2,roof);
  for(let f=0;f<floors;f++)for(const side of[-1,1]){for(let j=0;j<4;j++)b(-w*.36+j*w*.24,1.6+f*3.1,side*(depth/2+.25),w*.15,1.6,.12,windowPane(f,j,i));if(hotel)b(0,.7+f*3.1,side*(depth/2+.5),w,.16,1.3,stone);}
  for(let f=0;f<floors;f++)for(const side of[-1,1])for(let j=0;j<2;j++)b(side*(w/2+.25),1.6+f*3.1,-depth*.2+j*depth*.4,.12,1.6,2.3,glass);
  b(0,1.2,depth/2+.6,3.2,2.4,1.3,wood);
  if(!hotel)for(const side of[-1,1]){const cap=b(0,h+1,side*depth/4,w+3,.3,depth*.58,roof);cap.rotateX(side*.32);}
  if(i%4===1)for(let k=0;k<3;k++){const puff=new T.Mesh(steamGeo,steamMat);puff.position.set(x,base+h+2+k*2,-y);puff.scale.set(1.2+k*.3,2,1.2+k*.3);root.add(puff);}
  d+=w+8+terrainRandom(i+70)*9;
 }
 // Five mid-rise hotels add a recognisable station-front resort district.
 for(const hotel of MOUNTAIN_HOTELS){const {x,y,width:w,depth:d,floors,base,name}=hotel,h=floors*3.2;
  plots.push({x,y,r:23});box(x,base+.1,y,w+4,.2,d+4,stone);
  box(x,base+h/2,y,w,h,d,hotelMats[floors%4]);box(x,base+h+.3,y,w+1,.6,d+1,roof);
  for(let f=0;f<floors;f++)for(const side of [-1,1])for(let j=0;j<5;j++)box(x-10+j*5,base+1.7+f*3.2,y+side*(d/2+.25),2.6,1.7,.12,windowPane(f,j,x));
  for(let f=0;f<floors;f++)for(const side of [-1,1])for(let j=0;j<3;j++)box(x+side*(w/2+.25),base+1.7+f*3.2,y-6+j*6,.12,1.7,2.5,windowPane(f,j,x));
  box(x,base+1.5,y-d/2-.4,5,3,.2,glass);box(x,base+3.2,y-d/2-1.7,9,.3,4,roof);
  // Recessed guest rooms, layered eaves and a sheltered inn entrance.
  const trim=floors%2?wood:roof,front=y-d/2;
  for(let f=1;f<=floors;f++){
    const lip=f===floors?1.6:f%2?.55:.9;
    box(x,base+f*3.2,y,w+2*lip,.27,d+2*lip,trim);
  }
  for(const sign of [-1,1]){
    box(x+sign*(w/2-.6),base+h/2,front-.35,1.1,h,.75,wood);
    box(x+sign*3.8,base+1.6,front-3.12,.36,3.2,.36,wood);
    box(x+sign*1.2,base+2.46,front-.86,2.27,.89,.12,red);
  }
  box(x,base+.23,front-1.91,8.9,.22,3.8,stone);
  box(x,base+3.46,front-1.75,9.55,.24,4.25,trim);
  // A stepped approach follows the hillside down to the bus road.
  const curb=MOUNTAIN_ROAD.reduce((a,b)=>Math.hypot(b.p[0]-x,b.p[1]-122)<Math.hypot(a.p[0]-x,a.p[1]-122)?b:a).p;
  const foot=curb[1]+MOUNTAIN_ROAD_WIDTH/2,run=front-3.7-foot;
  for(let j=0;j<28;j++){
    const v=foot+run*j/28,next=v+run/28;
    const top=Math.max(curb[2],mountainHeight(x,v)+.27,mountainHeight(x,next)+.27);
    box(x,top-.65,(v+next)/2,3.3,1.3,run/28+.015,stone);
  }
  label(name,x,base+h+3,y);
 }
 label('川沿いの温泉街',280,48,65);
 // A compact mountain resort sits on a connected terrace beyond the bridge.
 const summitBase=170.032,asphalt=mat('#777b76'),paving=mat('#c4c1ae',{emissive:'#ffc484',emissiveIntensity:0}),white=mat('#e7e4d5'),yellow=mat('#eac44a'),dark=mat('#343e39');
 box(563,summitBase+.12,696,128,.22,24,paving);box(561,summitBase+.16,734,124,.25,4,paving);box(630,summitBase+.16,727,4,.25,60,paving);box(552,summitBase+.15,760,156,.25,7,asphalt);
 box(485,summitBase+.15,723,7,.25,88,asphalt);box(553,summitBase+.15,680,143,.25,7,asphalt);
 // Open shoulders reserve a 24 m corridor; leave the railway and gates unobstructed.
 for(const y of [689,757])box(485,summitBase+.05,y,24,.1,36,paving);
 // Timber crossing panels leave rail heads visible; road approaches meet the ballast.
 box(485,bridgeHeight-.13,723,7,.12,18,wood);
 for(const side of [-1,1])ribbon([[485,723+side*9,bridgeHeight-.07],[485,723+side*20,summitBase+.29]],7,0,asphalt);
 for(const y of [710,735])box(485,summitBase+.3,y,6,.07,.4,white);
 for(let x=495;x<625;x+=12)box(x,summitBase+.3,760,5,.05,.12,white);
 const museumRoadPoints=MOUNTAIN_BUS_SPUR.map(s=>s.p);
 ribbon(museumRoadPoints,museumRoadWidth,0,asphalt);
 ribbon(MOUNTAIN_BUS_MERGE.map(s=>s.p),8,0,asphalt);
 const museumTurn=MOUNTAIN_MUSEUM_TURN,turnMesh=new T.Mesh(geo(new T.CylinderGeometry(16,16,.3,64)),asphalt);turnMesh.position.set(museumTurn.x,museumTurn.height-.15,-museumTurn.y);root.add(turnMesh);
 label('美術館 バスのりば',museumTurn.x,museumTurn.height+6,museumTurn.y);
 label('温泉街駅 バスのりば',220,29,122);
 for(let i=0;i<museumRoadPoints.length-8;i+=16){ribbon(museumRoadPoints.slice(i,i+8),.14,.025,white);const p=museumRoadPoints[i],q=museumRoadPoints[Math.min(i+16,museumRoadPoints.length-1)],yaw=Math.atan2(q[1]-p[1],q[0]-p[0]),r=riverNearest(p[0],p[1]);
  if(r.distance<riverWidth(r.y)/2+30){ribbon(museumRoadPoints.slice(i,Math.min(i+17,museumRoadPoints.length)),8.2,-.5,stone);for(const side of[-1,1])beam([p[0]-Math.sin(yaw)*side*4,p[1]+Math.cos(yaw)*side*4,p[2]+.9],[q[0]-Math.sin(yaw)*side*4,q[1]+Math.cos(yaw)*side*4,q[2]+.9],.15,rail);}
 }
 const museumRoadEnd=museumRoadPoints.at(-1);label('森の美術館 入口',museumRoadEnd[0]+6,museumRoadEnd[2]+5,museumRoadEnd[1]);
 const mountainRoadPoints=MOUNTAIN_ROAD.map(s=>s.p);
 ribbon(mountainRoadPoints,MOUNTAIN_ROAD_WIDTH,0,asphalt);
 for(let i=0;i<mountainRoadPoints.length-3;i+=10){const p=mountainRoadPoints[i];if(Math.abs(p[0]-485)<8&&p[1]>705&&p[1]<740)continue;ribbon(mountainRoadPoints.slice(i,i+5),.14,.025,white);}
 // Retaining walls meet the shaped terrain; the river bridge stays open underneath.
 for(const side of [-1,1]){const vertices=[],indices=[];for(let i=0;i<mountainRoadPoints.length;i++){const p=mountainRoadPoints[i],a=mountainRoadPoints[Math.max(0,i-1)],b=mountainRoadPoints[Math.min(i+1,mountainRoadPoints.length-1)],yaw=Math.atan2(b[1]-a[1],b[0]-a[0]),x=p[0]-Math.sin(yaw)*side*4,y=p[1]+Math.cos(yaw)*side*4,r=riverNearest(x,y),bridge=r.distance<riverWidth(r.y)/2+8;vertices.push(x,p[2]-.03,-y,x,bridge?p[2]-.4:Math.min(p[2]-.4,mountainSurfaceHeight(x,y)-.1),-y);if(i){const k=i*2;indices.push(k-2,k,k-1,k-1,k,k+1);}}const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();root.add(new T.Mesh(g,mat('#8e9286',{side:T.DoubleSide})));}
 const apron=MOUNTAIN_LOWER_APRON;
 box(apron.x,apron.height-.31,apron.y,apron.width,.60,apron.depth,asphalt);
 const roadEnd=mountainRoadPoints.at(-1);box(roadEnd[0],roadEnd[2]-.08,roadEnd[1],22,.16,22,asphalt);
 for(let i=0;i<mountainRoadPoints.length;i+=10){const p=mountainRoadPoints[i],q=mountainRoadPoints[Math.min(i+10,mountainRoadPoints.length-1)],yaw=Math.atan2(q[1]-p[1],q[0]-p[0]);if(p[0]>470&&p[1]>675)continue;for(const side of [-1,1]){const off=side*4.3,x=p[0]-Math.sin(yaw)*off,y=p[1]+Math.cos(yaw)*off;box(x,p[2]+.5,y,.12,1,.12,rail);beam([x,y,p[2]+.9],[q[0]-Math.sin(yaw)*off,q[1]+Math.cos(yaw)*off,q[2]+.9],.12,rail);}if(p[1]>265&&p[1]<300&&p[0]>265&&p[0]<325){const floor=mountainSurfaceHeight(p[0],p[1]);box(p[0],(p[2]+floor)/2,p[1],1.2,p[2]-floor,1.2,stone);}}
 // A flush bus turntable, inspired by the circular installation beside Gora crossing.
 const tt=MOUNTAIN_TURNTABLE,turntable=new T.Group();turntable.position.set(tt.x,tt.height+.03,-tt.y);root.add(turntable);
 const disk=new T.Mesh(geo(new T.CylinderGeometry(tt.radius,tt.radius,.18,96)),mat('#7c8586',{roughness:.75,metalness:.25}));disk.position.y=-.09;turntable.add(disk);
 for(const side of [-1,1]){const stripe=new T.Mesh(cube,yellow);stripe.position.set(side*1.4,.012,0);stripe.scale.set(.12,.02,12);turntable.add(stripe);}
 for(let i=0;i<8;i++){const seam=new T.Mesh(cube,dark);seam.rotation.y=i*Math.PI/4;seam.position.y=.005;seam.scale.set(.025,.01,tt.radius*2-.3);turntable.add(seam);}
 const ring=new T.Mesh(geo(new T.RingGeometry(tt.radius+.08,tt.radius+.55,96)),yellow);ring.rotation.x=-Math.PI/2;ring.position.set(tt.x,tt.height+.035,-tt.y);root.add(ring);
 for(let i=0;i<20;i++){const a=i*Math.PI/10,r=tt.radius+1.6,m=box(tt.x+Math.cos(a)*r,tt.height+.025,tt.y+Math.sin(a)*r,.18,.025,1.7,yellow);m.rotation.y=-a-Math.PI/2;}
 box(tt.x-10,tt.height+1.8,tt.y+5,.12,3.6,.12,rail);box(tt.x-10,tt.height+3.1,tt.y+5,3.8,1.5,.15,cream);
 const shopColors=[mat('#d8c6aa'),mat('#c6b99c'),mat('#e7dac2')];
 function sign(text,x,h,y,w,height=w/4){
  const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#f5ebcf';ctx.fillRect(0,0,512,128);ctx.fillStyle='#294d43';ctx.font='bold 68px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,88);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;textures.push(tx);const m=new T.MeshBasicMaterial({map:tx,side:T.DoubleSide});mats.push(m);const o=new T.Mesh(geo(new T.PlaneGeometry(w,height)),m);o.position.set(x,h,-y);root.add(o);
 }
 sign('停止位置',tt.x-10,tt.height+3.1,tt.y+4.9,3.5);
 const summitPlots=[
  [518,790,24,25,12,'山のホテル'],[607,793,30,28,12,'見晴らしホテル'],
  [550,785,18,20,2,'民宿 こもれび'],[578,785,18,20,2,'民宿 やまびこ'],[638,742,20,20,2,'民宿 そよ風'],
  [514,744,17,14,1,'山のおみやげ'],[540,744,17,14,1,'温泉まんじゅう'],[566,744,17,14,1,'山の茶屋']];
 for(const [i,p]of summitPlots.entries()){
  const [x,y,w,d,floors,name]=p,h=floors*3.3,base=summitBase;plots.push({x,y,r:Math.max(w,d)});
  box(x,base+.04,y,w+5,.1,d+5,paving);if(y>775)box(x,base+.14,(760+y-d/2)/2,3,.2,y-d/2-760,paving);box(x,base-.6,y,w+1.6,1.4,d+1.6,stone);box(x,base+h/2,y,w,h,d,shopColors[i%3]);box(x,base+h+.3,y,w+1.6,.55,d+1.6,roof);
  for(let f=0;f<floors;f++)for(const side of [-1,1])for(let j=0;j<4;j++)box(x-w*.35+j*w*.23,base+1.8+f*3.3,y+side*(d/2+.25),w*.14,1.5,.14,windowPane(f,j,i));
  box(x,base+1.4,y-d/2-.12,2.4,2.8,.2,wood);
  if(floors<3){for(const side of[-1,1]){const cap=box(x,base+h+.8,y+side*d/4,w+2,.3,d*.59,roof);cap.rotateX(side*.3);}}
  if(floors===1){box(x,base+2.9,y-d/2-1.3,w, .25,2.7,i%2?green:red);for(let j=0;j<3;j++){box(x-w*.32+j*w*.32,base+.7,y-d/2-1.2,2.5,1.4,1,wood);box(x-w*.32+j*w*.32,base+1.5,y-d/2-1.2,2,.2,.8,cream);}}
  if(floors===1)sign(name,x,base+4.18,y-d/2-2.71,Math.min(w-1,16),2.4);
  else sign(name,x,base+3.4,y-d/2-.58,Math.min(w-1,16));
 }
 // Between the tea house and the inn. Local z goes from the station towards the hotel road.
 function buildStationeryCentre(){
  const x=600,y=738,b=summitBase+.30;
  const put=(u,h,v,w,t,d,m)=>box(x+u,b+h,y+v,w,t,d,m);
  const timber=(u,h,v,U,H,V,w,m)=>beam([x+u,y+v,b+h],[x+U,y+V,b+H],w,m);
  const pine=mat('#164943'),brass=mat('#d89e54'),light=mat('#ffe3ae',{emissive:'#ffbd68',emissiveIntensity:.18});
  plots.push({x,y:y+8,r:23});
  put(0,-.48,7.9,43,.94,19.7,stone);
  put(0,0,7.9,43,.06,19.7,paving);
  put(0,4.38,8,40,8.7,15.6,cream);
  put(0,.45,8,40.25,.85,15.85,stone);
  for(const h of [4.46,8.57])put(0,h,8,40.64,.4,16.15,wood);
  for(const side of [-1,1]){
   const cap=put(0,10,8+side*4.36,41.8,.46,9.13,pine);
   cap.rotation.x=-side*Math.atan(.29);
   for(let i=-20;i<=20;i+=2)timber(i,11.5,8,i,8.96,8+side*8.75,.085,roof);
   for(let i=0;i<6;i++){
    put(side*20.08,8.86+i*.39,8,.14,.42,15.8-i*2.6,wood);
    for(const h of [2.28,6.56]){
     put(side*20.1,h,1.66+i*2.55,.22,2.66,1.97,glass);
     put(side*20.24,h,1.66+i*2.55,.1,2.66,.11,brass);
    }
   }
   for(let i=0;i<10;i++)for(const h of [2.35,6.5]){
    const u=side*(i*1.94+1.04);
    put(u,h,15.85,1.63,2.55,.2,glass);
    put(u,h+1.08,15.97,1.6,.12,.09,light);
   }
  }
  put(0,11.35,8,41.9,.38,.4,roof);
  // The cross gable is taller than both wings. The ridge runs back into the main roof.
  const shape=new T.Shape();shape.moveTo(-6.4,0);shape.lineTo(0,4.65);shape.lineTo(6.4,0);shape.closePath();
  const peak=new T.Mesh(geo(new T.ExtrudeGeometry(shape,{depth:9.5,bevelEnabled:false})),cream);
  peak.position.set(x,b+9.06,-y-7.98);root.add(peak);
  put(0,6.75,.04,12.8,4.82,3.06,pine);
  for(const s of [-1,1]){
   const cap=put(s*3.46,11.3,3.08,8.65,.36,10.58,pine);
   cap.rotation.z=-s*Math.atan(4.65/6.4);
   timber(0,13.78,-2.22,7*s,8.7,-2.22,.31,brass);
   timber(0,9.38,-1.69,3.4*s,11.64,-1.69,.22,wood);
   put(s*6.21,4.55,-1.29,.46,9.04,.5,wood);
   put(s*6.21,.71,-1.29,.82,1.42,.84,stone);
   put(s*6.21,3.15,-1.59,.22,1.86,.14,light);
   for(let j=0;j<=4;j++)put(s*(6.55+j*3.32),4.45,-.02,.26,8.82,.45,wood);
   put(s*13.24,6.55,.05,13.19,3.1,.39,glass);
   for(let i=0;i<8;i++)put(s*(7.35+i*1.66),7.78,-.17,1.41,.14,.11,light);
   put(s*13.16,6.33,-.21,13.28,.13,.17,brass);
   put(s*13.16,4.57,-.52,13.54,.23,1.73,pine);
   put(s*13.16,4.42,-1.27,13.5,.09,.14,light);
   put(s*13.16,.46,-1.16,6.2,.75,1.15,wood);
   put(s*13.16,.98,-1.16,6,.52,1,green);
   for(let j=-5;j<=5;j++)put(s*13.16+j*.52,1.31,-1.16,.36,.23,.48,j%2?yellow:red);
   for(let i=0;i<3;i++)put(s*(.88+i*1.87),2.05,-.24,1.78,3.99,.13,glass);
   for(let i=0;i<4;i++)put(s*(.04+i*1.86),2.05,-.38,.09,4.12,.14,brass);
   put(s*.23,1.68,-.49,.1,1.06,.09,light);
  }
  put(0,13.86,3.08,.24,.18,10.68,brass);
  put(0,9.24,-1.78,13.4,.3,.33,wood);
  put(0,4.17,-.87,11.98,.22,1.98,brass);
  put(0,4.02,-1.72,11.95,.1,.13,light);
  put(0,.065,-1.01,7,.07,1.67,pine);
  const welcome=mat('#1f5450',{emissive:'#14514b',emissiveIntensity:.42});
  for(const side of [-1,1])put(side*.72,1.89,-.464,1.34,3.56,.012,welcome);
  // Brass ticket-office doors and an illuminated arched fanlight.
  for(const s of [-1,1]){
   for(const u of [1.42,1.59])put(s*u,1.84,-.56,.057,3.62,.118,brass);
   put(s*1.51,1.76,-.68,.18,2.26,.21,wood);
   put(s*1.51,1.76,-.81,.083,1.78,.095,light);
   for(const h of [.27,.78,2.14,2.89])put(s*.73,h,-.58,1.32,.054,.064,brass);
   for(let i=0;i<5;i++)put(s*(.36+i*.21),.52,-.57,.042,.41,.05,wood);
   for(let i=0;i<4;i++){
    const u=1.24*Math.cos(i*.39),h=.64*Math.sin(i*.39);
    timber(0,2.93,-.52,s*u,2.93+h,-.52,.043,brass);
   }
  }
  for(let i=0;i<16;i++)timber(1.26*Math.cos(i*Math.PI/16),2.94+.65*Math.sin(i*Math.PI/16),-.57,1.26*Math.cos((i+1)*Math.PI/16),2.94+.65*Math.sin((i+1)*Math.PI/16),-.57,.06,light);
  for(let i=-7;i<=7;i++)put(i*.38,3.89,-1.57,.11,.15,.13,light);
  // Five lacquered pencils in the gable.
  for(let i=-2;i<=2;i++){
   const h=2.82-Math.abs(i)*.59,u=i*.77;
   put(u,9.41+h/2,-1.8,.57,h,.35,[red,brass,yellow,green,glass][i+2]);
   put(u,9.55,-1.8,.58,.16,.37,white);
   for(let k=0;k<4;k++)put(u,9.46+h+k*.16,-1.8,.54-k*.14,.17,.34,k===3?dark:brass);
  }
  // One atlas and one draw for both name boards and all four shopfronts.
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d'),vertices=[],uv=[],indices=[];
  g.scale(.5,.5);
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const text=(str,x,y,size,color,width)=>{g.fillStyle=color;g.font='bold '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,width);};
  function panel(u,h,v,w,height,a,t,sw,sh,direction=1){
   const k=vertices.length/3;
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
    vertices.push(x+u+direction*(i-.5)*w,b+h+(.5-j)*height,-y-v);
    uv.push((a+3+i*(sw-6))/2048,1-(t+3+j*(sh-6))/1024);
   }
   indices.push(k,k+2,k+1,k,k+3,k+2);
  }
  rect(0,0,2048,512,'#113f3e');
  for(const t of [19,481])rect(19,t,2010,10,'#e9bb6b');
  text('お文具マート',1024,213,292,'#fff3ce',1900);
  text('見 晴 ら し 駅 前   •   シ ョ ッ ピ ン グ セ ン タ ー',1024,410,71,'#ffda87',1870);
  panel(0,6.79,-1.53,11.86,3.85,0,0,2048,512);
  panel(0,2.52,-.66,2.2,.62,0,0,2048,512);
  panel(0,6.58,16.1,12,3.63,0,0,2048,512,-1);
  const colors=['#df6147','#f4ad40','#e7cb67','#75ac75','#58adc4','#bb7290'];
  ['① スーパー','② 山のお土産','③ クリーニング','色えんぴつ・ノート'].forEach((name,i)=>{
   g.save();g.translate(i*512,512);
   rect(0,0,512,512,'#203c45');rect(0,0,512,134,['#185d81','#27654c','#844464','#a14b2c'][i]);
   text(name,256,69,67,'#fff9db',471);rect(0,135,512,11,'#ffe4a2');
   for(let row=0;row<2;row++){
    const bottom=485-row*162;
    rect(0,bottom,512,14,'#c59155');
    for(let j=0;j<12;j++){
     const p=12+j*41,h=62+(j*17+row*23)%68,col=colors[(j+row*2)%6];
     if(i===2){
      if(j%2)continue;
      rect(p+35,bottom-157,4,28,'#f1ca89');rect(p+10,bottom-134,55,119,col);rect(p-1,bottom-129,78,34,col);rect(p+29,bottom-134,17,13,'#f8e7c3');
     }else if(i===0){
      for(let k=0;k<3;k++){g.beginPath();g.arc(p+17,bottom-21-k*39,19,0,Math.PI*2);g.fillStyle=colors[(Math.floor(j/3)+row)%4];g.fill();}
     }else {
      rect(p,bottom-h,32,h,col);rect(p+3,bottom-h+12,26,13,'#fae1a7');
      if(i===3){g.beginPath();g.moveTo(p,bottom-h);g.lineTo(p+16,bottom-h-29);g.lineTo(p+32,bottom-h);g.fillStyle='#f3c989';g.fill();}
     }
    }
   }
   for(let j=0;j<=4;j++)rect(j*128-4,147,8,365,'#533f32');
   g.restore();
   panel([-16.51,-9.87,9.87,16.51][i],2.56,-.29,6.42,3.46,i*512,512,512,512);
  });
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;textures.push(tx);
  const facing=geo(new T.BufferGeometry());facing.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  facing.setAttribute('uv',new T.Float32BufferAttribute(uv,2));facing.setIndex(indices);
  const lettering=new T.MeshBasicMaterial({map:tx});mats.push(lettering);
  const front=new T.Mesh(facing,lettering);front.name='見晴らし駅前・お文具マート';root.add(front);
  return phase=>{light.emissiveIntensity=phase==='night'?1.4:phase==='sunset' ? .76 : .18;};
 }
 const mallLighting=buildStationeryCentre();
 // The platform runs from x=533 to x=595. Descend on the platform side
 // and go around the buffers to the existing paved walkway at x=610.
 const high=bridgeHeight+.65,low=summitBase+.26,run=12;
 const pitch=-Math.atan2(high-low,run),span=Math.hypot(run,high-low);
 const ramp=box(601,(high+low)/2-.093,716,span,.185,4.06,paving);
 ramp.rotation.z=pitch;
 box(607.59,low-.09,716,1.28,.18,4.06,paving);
 for(const side of [-1,1]){
  const z=716+side*1.99;
  for(const h of [.43,1.01])beam([595,z,high+h],[607,z,low+h],.078,wood);
  for(let j=0;j<=6;j++)box(595+j*2,high+(low-high)*j/6+.51,z,.091,1.02,.091,wood);
  box(601,(high+low)/2+.02,716+side*1.77,span,.045,.1,yellow).rotation.z=pitch;
 }
 // Warm wayfinding stripe picks up the brass trim on the shop.
 box(610,low+.017,725.01,.16,.025,18.1,yellow);
 box(605,summitBase+.322,734,10.14,.026,.15,yellow);
 box(600,summitBase+.365,735.3,.16,.031,2.62,yellow);

 // Continue the station plaza past the buffers to the shops and the cable car.
 box(610,summitBase+.13,720,5.4,.24,24,paving);
 for(const side of [-1,1]){
  box(610+side*2.42,summitBase+.26,720,.12,.024,24,cream);
  for(const y of [711,721,731]){
   const x=610+side*3;
   box(x,summitBase+1.86,y,.15,3.66,.15,wood);
   box(x,summitBase+3.84,y,.48,.72,.48,platformLight);
   box(x,summitBase+4.26,y,.7,.15,.7,roof);
   box(x,summitBase+.48,y,.57,.96,.57,stone);
  }
 }
 for(const x of [514,540,566]){
  box(x,summitBase+2.63,736.1,9,.12,.17,platformLight);

  for(const u of [-4.45,4.45])box(x+u,summitBase+1.44,736.14,.11,2.78,.11,wood);
 }
 // Low valley-facing terrace, benches and station access preserve the vista.
 for(let x=502;x<625;x+=8){box(x,summitBase+.7,667,.12,1.4,.12,wood);if(x<620)beam([x,667,summitBase+1.2],[x+8,667,summitBase+1.2],.13,wood);}
 for(const x of[526,555,596]){box(x,summitBase+.55,672,4,.25,1.1,wood);for(const dx of[-1.4,1.4])box(x+dx,summitBase+.25,672,.18,.5,.7,dark);}
 box(594,summitBase+.22,711,8,.4,8,paving);const shrubGeo=geo(new T.IcosahedronGeometry(1,1));for(const x of[510,545,580,615]){box(x,summitBase+.35,684,3,.7,2,stone);const shrub=new T.Mesh(shrubGeo,green);shrub.position.set(x,summitBase+1.2,-684);shrub.scale.set(1.6,.8,1);root.add(shrub);}label('山の宿とおみやげ通り',563,bridgeHeight+24,785);
 const crossingArms=[],crossingLights=[];
 for(const side of[-1,1]){
  const x=485+side*4.3,y=723-side*12;box(x,bridgeHeight+2,y,.22,4,.22,yellow);
  for(let j=0;j<6;j++)box(x,bridgeHeight+.35+j*.6,y,.24,.25,.24,dark);
  for(const angle of[-.7,.7]){const cross=box(x,bridgeHeight+4.3,y,2,.18,.16,yellow);cross.rotation.z=angle;}
  for(const dx of[-.45,.45]){const m=mat('#b72624',{emissive:'#b72624',emissiveIntensity:.1});const lamp=new T.Mesh(geo(new T.SphereGeometry(.23,10,8)),m);lamp.position.set(x+dx,bridgeHeight+3.5,-y);root.add(lamp);crossingLights.push(m);}
  const pivot=new T.Group();pivot.position.set(x,bridgeHeight+1,-y);root.add(pivot);pivot.userData.side=side;crossingArms.push(pivot);
  for(let j=0;j<10;j++){const o=new T.Mesh(cube,j%2?dark:yellow);o.position.x=-side*(j*.75+.375);o.scale.set(.75,.15,.15);pivot.add(o);}
 }

 const leafMaterial=mat('#d6e5bf',{map:leafTexture,alphaTest:.35,side:T.DoubleSide,roughness:1}),leafGeo=geo(new T.PlaneGeometry(1,1)),stemGeo=geo(new T.CylinderGeometry(.55,1,1,5)),leaves=new T.InstancedMesh(leafGeo,leafMaterial,86000),stems=new T.InstancedMesh(stemGeo,wood,12000);root.add(leaves,stems);let li=0,si=0,ti=0;
 const addStem=(a,b,r)=>{if(si>=12000)return;const p=new T.Vector3(...a),q=new T.Vector3(...b);obj.position.copy(p).add(q).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize());obj.scale.set(r,p.distanceTo(q),r);obj.updateMatrix();stems.setMatrixAt(si++,obj.matrix);};
 const addLeaf=(x,h,y,w,angle,tilt,seed)=>{if(li>=86000)return;obj.position.set(x,h,-y);obj.rotation.set(tilt,angle,terrainRandom(seed)*.6-.3);obj.scale.set(w,w*.67,1);obj.updateMatrix();leaves.setMatrixAt(li,obj.matrix);leaves.setColorAt(li++,new T.Color().setHSL(.22+terrainRandom(seed+2)*.05,.2,.62+terrainRandom(seed+3)*.12));};
 function plant(i,x,y,h,low){const cedar=!low&&i%3===0,tall=low?.6+terrainRandom(i+31)*1.1:6+terrainRandom(i+31)*6,radius=low?.45+terrainRandom(i+9)*.45:cedar?tall*.18:tall*.35;
  addStem([x,h,-y],[x,h+tall*.65,-y],low?.055:.16+tall*.01);
  const tiers=low?3:cedar?7:5;for(let k=0;k<tiers;k++){const angle=i*2.399+k*2.4,level=low?.25+k*.25:cedar?.2+k*.1:.35+k*.11,spread=radius*(cedar?1-level:Math.sin(level*Math.PI)),bx=x+Math.cos(angle)*spread,by=y+Math.sin(angle)*spread,bh=h+tall*level;
   addStem([x,h+tall*(level-.12),-y],[bx,bh,-by],low?.025:.045);for(let j=0;j<3;j++)addLeaf(bx,bh+tall*.1,by,low?.8:cedar?Math.max(1,spread*1.7):radius*1.15,angle+j*Math.PI/3,.2+(j===2?1:0),i*31+k*3+j);
  }
  for(let k=0;k<(low?16:28);k++){const angle=terrainRandom(i*51+k)*Math.PI*2,level=.35+terrainRandom(i*39+k)*.65,rr=radius*Math.sin(level*Math.PI)*Math.sqrt(terrainRandom(i*71+k));addLeaf(x+Math.cos(angle)*rr,h+tall*level,y+Math.sin(angle)*rr,low?.9:cedar?1.5:2.1,angle,terrainRandom(i+k)*1.8-.9,i*19+k);}
  // Understory is made from small tilted foliage cards around real stems.
  if(!low)for(let k=0;k<3;k++){const a=k*2.1+i,xx=x+Math.cos(a)*1.1,yy=y+Math.sin(a)*1.1;addLeaf(xx,mountainHeight(xx,yy)+.35,yy,1.1,a,.7,i+k);}
 }
 for(let i=0;i<14000&&ti<1400;i++){
  const x=-510+terrainRandom(i*5+13)*850,y=-100+terrainRandom(i*5+71)*1000,near=mountainTrackNearest(x,y),river=riverNearest(x,y);if(inMuseumPlaza(x,y,5)||nearestMountainRoad(x,y).distance<14||inSummitCrossingSpace(x,y,4)||near.distance>175||near.distance<8||river.side<0||river.distance<riverWidth(river.y)/2+27||plots.some(p=>Math.hypot(x-p.x,y-p.y)<p.r+6))continue;
  const h=mountainSurfaceHeight(x,y);if(ropewayClear(x,y,h)){ti++;continue;}const valleySide=h<near.height&&y<near.y+25,townView=y>-10&&y<710&&Math.abs(x-(200+(y-100)*70/620))<55,low=near.distance<45||valleySide||townView||(x>-350&&x<350&&y>80&&y<650);plant(i,x,y,h,low);
  ti++;
 }
 // Woods beside the funicular; they thin out towards the bare summit.
 for(let i=0,n=0;i<5000&&n<260;i++){const u=46+terrainRandom(i*7+3001)*(CABLE_RUN-52),q=(terrainRandom(i*7+3002)<.5?-1:1)*(11+terrainRandom(i*7+3003)**1.6*80),[x,y]=cablePoint(u,q),h=mountainSurfaceHeight(x,y);if(h>400+terrainRandom(i*7+3004)*25||x>1085||y>1480||(x<672&&y<830))continue;if(ropewayClear(x,y,h)){n++;ti++;continue;}plant(20000+i,x,y,h,Math.abs(q)<16);n++;ti++;}
 leaves.count=li;stems.count=si;leaves.instanceMatrix.needsUpdate=stems.instanceMatrix.needsUpdate=true;
 const staticBatches=batchMountainBoxes(root,cube);
 const cable=createCableCarRenderer();root.add(cable.root);
 const ropeway=createRopewayRenderer();root.add(ropeway.root);
 // The lake ropeway (loaded later, see lakeway-renderer.mjs) shares the coarse outer ground and the tree materials.
 return {root,ready:Promise.all(textureLoads),cable,ropeway,outer:outerMesh,forest:{leaf:leafMaterial,stem:wood,leafGeo,stemGeo},setPhase(phase){stationLighting(phase);paving.emissiveIntensity=phase==='night'?.068:0;mallLighting(phase);cable.setPhase(phase);ropeway.setPhase(phase);},update(mode,control,states,visual,time=0,cableTime=time,ropewayTime=cableTime){cable.update(cableTime);ropeway.update(ropewayTime);turntable.rotation.y=mountainTurntableState(visual?.trafficTime??0).angle;const crossing=summitCrossingState(visual);crossingArms.forEach(p=>p.rotation.z=-p.userData.side*(1-crossing.close)*Math.PI/2);crossingLights.forEach((m,i)=>m.emissiveIntensity=crossing.alarm&&Math.floor(time*2)%2===i%2?2:.05);for(const label of labels)label.visible=mode==='orbit';if(states)signals.forEach((m,j)=>{const block=[0,1,1,0][j],owner=Array.isArray(control?.owners)?control.owners[block]:control?.owner,s=owner===null||owner===undefined?null:states[owner],direction=visual?.mountainSignals?.[block]??s?.trip,green=direction===(j===0||j===2?1:-1),color=green?'#40c96b':'#bb3028';m.color.set(color);m.emissive.set(color);});},dispose(){for(const b of staticBatches)b.dispose();cable.dispose();ropeway.dispose();leaves.dispose();stems.dispose();ties.dispose();rocks.dispose();for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();},treeCount:ti};
}
