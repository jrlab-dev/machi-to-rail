import * as T from 'three';
import {createSurfaceArt} from './tokyo-surface-art.mjs?v=glow-1229';
import {platformSlab} from './tokyo-surface-platform.mjs?v=rail-90';
import {createPlatformInteriors} from './tokyo-platform-interior.mjs?v=glow-1229';
import {tokyoStations,tokyoLength,tokyoTrackSpacing,tokyoInnerDistance,tokyoPose} from './tokyo-route.mjs?v=rail-90';
import {tokyoTrainVisible,tokyoVisibility,tokyoSectionState,tokyoHoldMs} from './tokyo-visibility.mjs?v=metro-load-1';

function tunnelLining(lit){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const g=canvas.getContext('2d'),base=g.createLinearGradient(0,0,0,256);
  base.addColorStop(0,'#41474a');base.addColorStop(.45,'#656a69');base.addColorStop(1,'#343e40');
  g.fillStyle=base;g.fillRect(0,0,256,256);
  let seed=842;
  for(let i=0;i<2800;i++){
    seed=(1664525*seed+1013904223)>>>0;g.fillStyle=i%2?'#b8bab31d':'#18242826';
    g.fillRect(seed%256,(seed>>>12)%256,1+(seed>>>24)%3,2);
  }
  if(lit){
    const glow=g.createRadialGradient(128,147,5,128,147,130);
    glow.addColorStop(0,'#fff1cbce');glow.addColorStop(.34,'#efdbac80');glow.addColorStop(1,'#eed8a100');
    g.fillStyle=glow;g.fillRect(0,0,256,256);
  }
  for(const x of [1,128,254]){
    g.fillStyle='#2c373c88';g.fillRect(x,0,2,256);
    for(const y of [58,105,205]){g.fillStyle='#404947';g.fillRect(x<128?x+4:x-6,y,3,3);}
  }
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
}
function signTexture(station){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=176;
  const g=canvas.getContext('2d');g.fillStyle='#f3f2e9';g.fillRect(0,0,768,176);
  g.fillStyle='#057e7c';g.fillRect(0,130,768,22);g.fillStyle='#1b3437';
  g.font='bold 83px system-ui';g.textAlign='center';g.fillText(station,384,102);
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
}
// Track and scenery own separate resources so unloading the surface cannot
// dispose a material still used by the underground train or platform.
function createParts(root){
  const cube=new T.BoxGeometry(),dummy=new T.Object3D(),materials=new Map(),textures=[];
  let group=root;
  const batches=new Map(),instanceTints=new Map();
  function material(color,kind='plain'){
    if(materials.has(kind))return materials.get(kind);
    if(kind==='plain'||kind==='lawn'||kind==='plaza'||kind==='steel'||kind==='lamp'){
      const m=kind==='lamp'?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.83});
      // Rails stay in the existing plain batch. Negative red tags their
      // instances only; decode it before the standard lighting pass.
      if(kind==='plain')m.onBeforeCompile=shader=>{
        // Fold the canopy penumbra into the paving. The stair opening splits
        // the island into four pieces, so measure from the station axis.
        const floor='varying vec4 canopy;\n';
        shader.fragmentShader=floor+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          if(canopy.z>0.0){
            float shade=smoothstep(-.55,1.25,canopy.z-abs(canopy.x))*
              smoothstep(.32,2.5,canopy.w-abs(canopy.y));
            // Keep the joints continuous across the opening and fade before
            // their width becomes subpixel on the approach.
            vec2 grid=abs(fract(canopy.xy*vec2(1.,2.)+.5)-.5);
            float seam=1.-smoothstep(.006,.024,min(grid.x,grid.y*.5));
            float post=length(vec2(canopy.x,mod(canopy.y+canopy.w-3.+7.5,15.)-7.5));
            float contact=1.-smoothstep(.13,1.16,post);
            float fade=1.-smoothstep(7.,32.,vViewPosition.z);
            diffuseColor.rgb*=mix(vec3(1.),vec3(.49,.57,.65),shade);
            diffuseColor.rgb*=1.-fade*(.19*seam+.32*contact);
          }`);
        shader.vertexShader=floor+shader.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
          #ifdef USE_INSTANCING_COLOR
            canopy=vec4(0.);
            if(instanceColor.r< -2.5){
              float range=length(cameraPosition-instanceMatrix[3].xyz);
              vColor.rgb=mix(vec3(.07,.08,.08),vec3(.45,.49,.51),smoothstep(32.,175.,range));
            }else if(instanceColor.r< -1.5){
              vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
              canopy=vec4(p.z+instanceColor.g,p.x-(p.x>400.?760.:0.),instanceColor.b>180.?4.5:4.,instanceColor.b);
              vColor.rgb=vec3(.535,.527,.477);
            }else if(instanceColor.r<0.0){
              vColor.rgb=normal.y>.5 ? vec3(.75,.77,.78) : vec3(.25,.16,.115);
            }
          #endif`);
      };
      materials.set(kind,m);instanceTints.set(m,[]);return m;
    }
    const key=kind+'/'+color;
    if(!materials.has(key)){
      const art=createSurfaceArt(kind,textures);
      const m=art||new T.MeshStandardMaterial({color,roughness:.83});
      if(art){materials.set(kind,m);instanceTints.set(m,[]);}
      else materials.set(key,m);
      return m;
    }
    return materials.get(key);
  }
  function box(x,y,z,length,width,height,color,angle=0,pitch=0,kind='plain',roll=0){
    const rail=kind==='runningRail';
    const m=material(color,rail||kind==='wire'?'plain':kind);
    if(!batches.has(m))batches.set(m,[]);
    dummy.position.set(x,z,-y);dummy.rotation.set(roll,angle,pitch,'YXZ');dummy.scale.set(length,height,width);dummy.updateMatrix();
    batches.get(m).push(dummy.matrix.clone());
    instanceTints.get(m)?.push(rail?null:kind==='wire'?new T.Color(-3,0,0):color);
  }
  function flush(){
    for(const [m,list] of batches){
      const mesh=new T.InstancedMesh(cube,m,list.length);
      const tints=instanceTints.get(m);
      if(tints){const tint=new T.Color();tints.forEach((color,i)=>mesh.setColorAt(i,color===null?tint.setRGB(-1,0,0):tint.set(color)));tints.length=0;}
      list.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();group.add(mesh);
    }
    batches.clear();
  }
  function at(s,offset,z,length,width,height,color,kind){
    const [x,y,a,h,p]=tokyoPose(s);
    box(x-offset*Math.sin(a),y+offset*Math.cos(a),h+z,length,width,height,color,a,p,kind);
  }
  function stationPlatform(x,y,z,length,width,name,angle=0,underground=false,roof='#79918d',tokyoIsland=false){
    function part(u,v,h,l,w,b,color,kind){box(x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle),z+h,l,w,b,color,angle,0,kind);}
    const paving=underground?'#c1c0b5':new T.Color(-2,y,length/2-6);
    if(tokyoIsland){
      platformSlab(box,y,z+.43,length,width,1.2,'#aaa9a1');
      platformSlab(box,y,z+1.09,length,width,.16,paving);
    }else{
      part(0,0,.43,length,width,1.20,'#aaa9a1');part(0,0,1.09,length,width,.16,paving);
    }
    for(const side of [-1,1])part(0,side*(width/2-.45),1.18,length,.31,.035,tokyoIsland?'#ffffff':'#f1c444',tokyoIsland?'tactile':'plain');
    if(!underground)part(0,0,5.55,length-12,width-.4,.25,roof);
    if(tokyoIsland)part(0,0,5.412,length-12,width-.42,.025,'#ffffff','soffit');
    if(underground)return;
    for(let u=-length/2+9;u<length/2-6;u+=15){
      if(tokyoIsland&&Math.abs(u+48)<7.2)continue;
      part(u,0,3.28,.26,.27,4.3,'#61817d');part(u,0,5.33,.24,width-.55,.20,'#b9c7c3');
      if(!tokyoIsland&&Math.round((u+length/2-9)/15)%3===0){
        part(u,1,1.66,3.2,.57,.22,'#96755d');part(u,1.30,2.0,3.2,.12,.68,'#a28367');
      }
    }
    if(name==='有楽町'){
      const key='yurakucho-sign';
      if(!materials.has(key)){
        const t=signTexture(name);textures.push(t);materials.set(key,new T.MeshBasicMaterial({map:t}));
      }
      const boards=[];
      for(const u of [-108,-48,42,108]){
        part(u,0,4.32,.15,3.56,.83,'#364142');
        for(const side of [-1,1]){
          part(u,side*1.18,5.03,.07,.07,.68,'#788985');
          dummy.position.set(x+u+side*.085,z+4.32,-y);dummy.rotation.set(0,side*Math.PI/2,0);
          dummy.scale.set(3.48,.77,1);dummy.updateMatrix();boards.push(dummy.matrix.clone());
        }
      }
      for(const u of [-72,0,72]){
        part(u,0,3.56,4.1,.15,1.02,'#364142');
        for(const side of [-1,1]){
          part(u+side*1.5,0,4.75,.07,.07,1.33,'#788985');
          dummy.position.set(x+u,z+3.56,-y+side*.085);dummy.rotation.set(0,side>0?0:Math.PI,0);
          dummy.scale.set(4,.96,1);dummy.updateMatrix();boards.push(dummy.matrix.clone());
        }
      }
      for(let u=-108;u<=108;u+=18)for(const side of [-1,1])part(u,side*1.86,5.18,4.8,.15,.08,'#fff3cc');
      const signs=new T.InstancedMesh(new T.PlaneGeometry(),materials.get(key),boards.length);
      boards.forEach((m,i)=>signs.setMatrixAt(i,m));signs.computeBoundingSphere();group.add(signs);
      return;
    }
    if(!name)return;
    const t=signTexture(name);textures.push(t);
    const m=new T.MeshBasicMaterial({map:t,side:T.DoubleSide});materials.set('sign-'+name+'-'+x,m);
    for(const u of [-length*.34,0,length*.34]){
      const sign=new T.Mesh(new T.PlaneGeometry(4.6,1.1),m);
      sign.position.set(x+u*Math.cos(angle),z+3.2,-y-u*Math.sin(angle));sign.rotation.y=angle+(Math.cos(angle)>0?0:Math.PI);
      group.add(sign);
    }
  }
  return {box,at,stationPlatform,flush,materials,textures,dummy,setGroup(value){group=value;},dispose(){
    cube.dispose();
    for(const m of materials.values())m.dispose();
    for(const t of textures)t.dispose();
    root.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.userData.landmarkGeometry||o.userData.terrain||o.geometry?.type==='PlaneGeometry')o.geometry.dispose();
    });
  }};
}

export function createTokyoRenderer(loader,onError){
  const root=new T.Group(),sections=[],parts=createParts(root);
  const {box,at,stationPlatform,flush,materials,textures,setGroup}=parts;
  for(const lit of [false,true]){
    const image=tunnelLining(lit);textures.push(image);
    materials.set((lit?'lit-wall':'wall')+'/#ffffff',new T.MeshBasicMaterial({map:image}));
  }
  function tunnelWall(i,s,side,wall,top,stride){
    // Offset opposite walls by one segment so the two windows see different landmarks.
    const bay=i+(side>0?0:1),lit=bay%2===0,niche=bay%19===5;
    const inner=wall-.175,depth=niche?.95:0;
    at(s,side*(wall+depth),top/2-.17,stride+.18,.35,top+.34,'#ffffff',lit?'lit-wall':'wall');
    if(niche){
      for(const end of [-1,1])at(s+end*(stride/2-.1),side*(inner+depth/2),top/2-.17,.22,depth+.15,top+.34,'#565f61');
      at(s,side*(inner+depth/2),top-.09,stride,depth+.35,.28,'#545e60');
      at(s,side*(inner+depth/2),.12,stride,depth+.65,.36,'#778080');
      at(s,side*(inner+depth-.05),2.18,1.15,.10,1.8,'#505d60');
      at(s,side*(inner+depth-.12),2.60,.58,.06,.25,'#a6c4ae');
    }
    const face=inner+depth;
    if(lit){
      at(s,side*(face-.085),2.65,1.65,.20,.33,'#454e52');
      at(s,side*(face-.21),2.65,1.40,.10,.18,'#ffebbe','lamp');
    }else if(bay%7===3&&!niche){
      at(s,side*(face-.1),2.0,1.06,.21,1.32,'#808c8a');
      at(s,side*(face-.23),2.2,.45,.05,.17,'#c4b78a');
    }
    for(const z of [1.1,1.33])at(s,side*(inner-.09),z,stride+.16,.085,.075,'#323e42');
    at(s-1.85,side*(inner-.16),1.22,.12,.22,.42,'#7e8988');
  }
  // Keep each stretch bounded so a cab in the tunnel only draws nearby construction.
  const steps=Math.ceil(tokyoLength/6),stride=tokyoLength/steps;
  for(let start=0;start<steps;start+=28){
    const end=Math.min(steps,start+28);
    sections.push({start,end,center:tokyoPose((start+end)*stride/2),mesh:null});
  }
  function buildTrack({start,end,center}){
    const section=new T.Group();
    section.userData.center=center;setGroup(section);
    for(let i=start;i<end;i++){
      const s=(i+.5)*stride,[x,y,heading,h,grade]=tokyoPose(s);
      const station=tokyoStations.find(t=>t.underground&&Math.abs(t.s-s)<132);
      const mid=tokyoTrackSpacing/2,wall=station?10:mid+3.55;
      for(const offset of [0,tokyoTrackSpacing]){
        const span=offset?tokyoInnerDistance(s+stride/2)-tokyoInnerDistance(s-stride/2):stride;
        if(h>=12)at(s,offset,-.39,span+.08,5,.58,'#ffffff','ballast');
        else at(s,offset,-.42,span+.08,5,.58,'#595755');
        for(const v of [-.565,.565])at(s,offset+v,-.065,span+.055,.10,.13,'#b5bec1','runningRail');
        if(h<12)for(let k=-2;k<=2;k++)at(s+k*stride/5,offset,-.15,.22,2.25,.14,'#93928a');
      }
      if(h<12){
        const ceiling=h<5.8;
        const top=ceiling?6.45:Math.max(.35,11.55-h);
        for(const side of [-1,1]){
          if(ceiling&&!station)tunnelWall(i,s,side,wall+side*mid,top,stride);
          else at(s,mid+side*wall,top/2-.17,stride+.18,.35,top+.34,station?'#b3c0ba':'#687178');
        }
        at(s,mid,-.63,stride+.24,2*wall+.55,.35,'#545956');
        if(ceiling){
          if(!station){
            at(s,mid,.12,stride+.20,1.3,.48,'#777e7d');
            if(i%4===0)at(s,mid,3.38,.55,.65,6.2,'#778080');
          }
          if(station){
            at(s,mid-wall+.22,1.1,stride+.14,.12,.23,'#718d8b');
            if(i%2===0)at(s,mid-wall+.22,3.1,.12,.17,6.2,'#96a19a');
          }
          at(s,mid,6.54,stride+.2,wall*2+.5,.35,station?'#859491':'#515d63');
          if(station&&i%2===0)at(s,4,4.6,2.6,.14,.13,'#fff1c4','lamp');
          if(station)at(s,mid-wall+.2,2.65,stride+.12,.10,.14,'#078688');
        }
      }else{
        for(const v of [0,tokyoTrackSpacing])at(s,v,-.95,stride+.14,5.7,.8,'#aaa69b');
        if(i%4===0)for(const v of [0,tokyoTrackSpacing])at(s,v,-3.7,1.45,2.8,5,'#aaa69b');
        if(i%6===0){
          at(s,tokyoTrackSpacing+2.7,3.2,.12,.15,6.4,'#566667');at(s,tokyoTrackSpacing+1.35,6,.13,2.9,.13,'#566667');
          at(s,-2.7,3.2,.12,.15,6.4,'#566667');at(s,-1.35,6,.13,2.9,.13,'#566667');
        }
        // The support is centred on every sixth segment. Short spans follow the curve.
        const sag=u=>6.06+.42*((u-3)/3)**2;
        const phase=i%6,start=sag((phase+5.5)%6),end=sag((phase+.5)%6);
        for(const v of [0,tokyoTrackSpacing]){
          const run=v?tokyoInnerDistance(s+stride/2)-tokyoInnerDistance(s-stride/2):stride;
          at(s,v,5.75,run+.035,.04,.05,'#485050','wire');
          box(x-v*Math.sin(heading),y+v*Math.cos(heading),h+(start+end)/2,
            run+.04,.042,.042,'#485050',heading,grade+Math.atan2(end-start,run),'wire');
          const rise=(start+end)/2-5.75;
          at(s,v,5.75+rise/2,.034,.034,rise,'#485050','wire');
          if(phase===0)at(s,v,6.23,.10,.12,.51,'#566667');
        }
      }
    }
    flush();return section;
  }
  const undergroundPlatforms=new T.Group();root.add(undergroundPlatforms);setGroup(undergroundPlatforms);
  for(const station of tokyoStations.filter(t=>t.underground)){
    const [x,y,a,z]=tokyoPose(station.s);
    const mid=tokyoTrackSpacing/2;
    stationPlatform(x-mid*Math.sin(a),y+mid*Math.cos(a),z,245,9,station.name,a,true);
  }
  flush();
  const interior=createPlatformInteriors(box,flush,setGroup);root.add(interior.root,interior.outdoor);
  let surface=null,pending=null,disposed=false,unusedSince=null,retryAt=0;
  function requestSurface(now){
    if(surface||pending||now<retryAt)return;
    const ticket={};
    pending=ticket;
    import('./tokyo-city.mjs?v=glow-1229').then(({createTokyoCity})=>{
      if(disposed||pending!==ticket)return;
      surface=createTokyoCity(loader,onError,createParts);
    }).catch(error=>{
      if(disposed||pending!==ticket)return;
      retryAt=performance.now()+5000;
      onError('地上の街を読み直します。'+error.message);
    }).finally(()=>{if(pending===ticket)pending=null;});
  }
  function releaseSurface(){
    pending=null;
    if(surface){surface.root.removeFromParent();surface.dispose();surface=null;}
  }
  function removeTrack(section){
    const mesh=section.mesh;
    if(!mesh)return;
    mesh.removeFromParent();
    mesh.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    section.mesh=null;
  }
  let railPhase=null;
  // The cab passes from a covered cutting onto the elevated line.
  // Apply the light only to this draw, never to editor/other town frames.
  function draw(renderer,scene,camera,phase){
    const {x,y,z}=camera.position, fog=scene.fog;
    const old=renderer.toneMappingExposure,near=fog.near,far=fog.far;
    const close=1-T.MathUtils.smoothstep(y,48,170);
    fog.near+=(155-near)*close;fog.far+=(1730-far)*close;
    if(phase!=='night'&&y<29){
      const open=T.MathUtils.smoothstep(y,6,15);
      const roof=(1-T.MathUtils.smoothstep(Math.min(Math.abs(x),Math.abs(x-760)),106,127))*
        (1-T.MathUtils.smoothstep(Math.abs(z+6.1),7,10))*T.MathUtils.smoothstep(y,15,18)*(1-T.MathUtils.smoothstep(y,22,24));
      // Straight elevated tracks at y=18. Fade at the slab edges, away
      // from the portals, and only while the eye is below the deck.
      const under=(1-T.MathUtils.smoothstep(15.,17.,y))*T.MathUtils.smoothstep(9.,11.,y)*
        (1-T.MathUtils.smoothstep(1.9,4.1,Math.min(Math.abs(z),Math.abs(z+12.2))))*
        T.MathUtils.smoothstep(-280,-225,x)*(1-T.MathUtils.smoothstep(1740,1750,x));
      renderer.toneMappingExposure=old*(1-.095*roof-.18*under+.075*open*(1-open)*4);
    }
    try{renderer.render(scene,camera);}finally{renderer.toneMappingExposure=old;fog.near=near;fog.far=far;}
  }
  return {root,draw,trainVisible:tokyoTrainVisible,update(body,mode,hidden,phase='day',tour=false,camera){
    const now=performance.now(),view=tokyoVisibility(body,mode,tour);
    root.visible=!hidden;
    if(!hidden&&view.prepare){
      unusedSince=null;
      requestSurface(now);
      surface?.update(phase,camera);
    }else if(surface||pending){
      unusedSince??=now;
      if(now-unusedSince>=tokyoHoldMs)releaseSurface();
    }
    if(surface){
      if(!hidden&&view.show){
        if(!surface.root.parent)root.add(surface.root);
      }else surface.root.removeFromParent();
    }
    if(hidden)return;
    undergroundPlatforms.visible=interior.root.visible=view.interior;
    if(view.interior)interior.update(body);
    interior.outdoor.visible=!!surface?.root.parent&&surface.platformsReady&&view.show;
    if(interior.outdoor.visible){
      // The station tour can be above ground while the train is underground.
      const visitor=view.overview&&camera;
      interior.updateOutdoor(visitor?(camera.y<45&&Math.abs(camera.z+6.1)<45?[camera.x,-camera.z]:null):body,phase);
    }
    for(const section of sections){
      const state=tokyoSectionState(section.center,body,view.overview);
      if(state==='show'){
        if(!section.mesh){
          section.mesh=buildTrack(section);
          railPhase=null;
        }
        if(!section.mesh.parent)root.add(section.mesh);
      }else if(state==='drop')removeTrack(section);
      else section.mesh?.removeFromParent();
    }
    if(phase!==railPhase){
      const ballast=materials.get('ballast');
      if(ballast){
        ballast.emissive.set('#444658');
        ballast.emissiveIntensity=.92*(phase==='night'?1:phase==='sunset'?.32:0);
      }
      railPhase=phase;
    }
    return view;
  },dispose(){
    disposed=true;releaseSurface();
    for(const section of sections)removeTrack(section);
    root.remove(interior.root,interior.outdoor);interior.dispose();parts.dispose();
  }};
}
